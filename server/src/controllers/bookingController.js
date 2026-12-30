import Booking, {
  ACTIVE_BOOKING_STATUSES,
  CANCELLABLE_STATUSES,
} from '../models/Booking.js';
import LaundrySlot from '../models/LaundrySlot.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { AppError, asyncHandler, escapeRegex } from '../middleware/errorMiddleware.js';
import { generateBookingId } from '../utils/generateBookingId.js';
import { recalculateQueue } from '../services/queueService.js';
import { generateBookingQr, extractQrToken, hashQrToken } from '../services/qrService.js';
import {
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
  sendReadyForCollectionEmail,
} from '../services/emailService.js';

const QR_ELIGIBLE_STATUSES = [
  'Confirmed',
  'In Progress',
  'Washing',
  'Drying',
  'Ready for Collection',
];

const QR_VERIFY_ALLOWED_STATUSES = [
  'Confirmed',
  'In Progress',
  'Washing',
  'Drying',
  'Ready for Collection',
];

/**
 * Atomically release one reserved unit from a LaundrySlot.
 */
async function releaseSlotCapacity(slotId) {
  return LaundrySlot.findOneAndUpdate(
    { _id: slotId, bookedCount: { $gt: 0 } },
    [
      {
        $set: {
          bookedCount: { $subtract: ['$bookedCount', 1] },
          isAvailable: { $lt: [{ $subtract: ['$bookedCount', 1] }, '$capacity'] },
        },
      },
    ],
    { new: true, updatePipeline: true }
  );
}

/**
 * POST /api/bookings
 * Student creates a booking. Uses atomic conditional slot increment so concurrent requests
 * can never exceed the slot capacity (works on standalone MongoDB and replica sets alike).
 */
export const createBooking = asyncHandler(async (req, res, next) => {
  const { slotId, laundryType, numberOfBags, specialInstructions = '' } = req.body;

  // Check slot exists and validate basic availability before atomic reservation
  const existingSlot = await LaundrySlot.findById(slotId).select('_id date isAvailable bookedCount capacity');
  if (!existingSlot) {
    return next(new AppError('Selected laundry slot does not exist.', 404));
  }

  // Prevent duplicate active booking by the same student for the same slot
  const duplicateBooking = await Booking.findOne({
    studentId: req.user._id,
    slotId,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  }).select('_id bookingId');

  if (duplicateBooking) {
    return next(
      new AppError(
        `You already have an active booking (${duplicateBooking.bookingId}) for this time slot.`,
        409
      )
    );
  }

  // Atomically reserve 1 seat ONLY if slot is available and bookedCount < capacity
  const reservedSlot = await LaundrySlot.findOneAndUpdate(
    {
      _id: slotId,
      isAvailable: true,
      $expr: { $lt: ['$bookedCount', '$capacity'] },
    },
    [
      {
        $set: {
          bookedCount: { $add: ['$bookedCount', 1] },
          isAvailable: { $lt: [{ $add: ['$bookedCount', 1] }, '$capacity'] },
        },
      },
    ],
    { new: true, updatePipeline: true }
  );

  if (!reservedSlot) {
    return next(
      new AppError('This laundry slot is unavailable or has reached maximum capacity.', 409)
    );
  }

  let booking;
  try {
    // Retry bookingId generation in the vanishingly rare case of collision
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const bookingId = generateBookingId(reservedSlot.date);
      try {
        booking = await Booking.create({
          bookingId,
          studentId: req.user._id,
          slotId: reservedSlot._id,
          bookingDate: reservedSlot.date,
          laundryType,
          numberOfBags,
          specialInstructions: specialInstructions.trim(),
          status: 'Confirmed',
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.bookingId && attempt < 2) {
          continue;
        }
        throw err;
      }
    }
  } catch (err) {
    // Roll back reserved slot capacity if booking creation failed
    await releaseSlotCapacity(reservedSlot._id);
    throw err;
  }

  // Recompute FIFO queue positions and estimated duration for the slot
  await recalculateQueue(reservedSlot._id);

  const hydratedBooking = await Booking.findById(booking._id)
    .populate('slotId', 'date startTime endTime capacity bookedCount isAvailable')
    .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber');

  await Notification.create({
    userId: req.user._id,
    title: 'Booking Confirmed',
    message: `Your laundry booking ${hydratedBooking.bookingId} for ${reservedSlot.date} (${reservedSlot.startTime} - ${reservedSlot.endTime}) is confirmed. Queue position: #${hydratedBooking.queuePosition ?? 1}.`,
    type: 'booking_confirmed',
  });

  const emailStatus = await sendBookingConfirmationEmail(req.user, hydratedBooking, reservedSlot);

  return res.status(201).json({
    success: true,
    message: 'Booking created and slot reserved successfully.',
    data: {
      booking: hydratedBooking,
      emailNotification: emailStatus,
    },
  });
});

/**
 * GET /api/bookings
 * Students view only their own bookings; Admins view all bookings.
 * Supports pagination, status/date/laundryType filters, and safe search.
 */
export const getBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.user.role !== 'admin') {
    filter.studentId = req.user._id;
  } else if (typeof req.query.studentId === 'string' && /^[a-f0-9]{24}$/i.test(req.query.studentId)) {
    filter.studentId = req.query.studentId;
  }

  if (typeof req.query.status === 'string' && req.query.status.trim()) {
    filter.status = req.query.status.trim();
  }

  if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date.trim())) {
    filter.bookingDate = req.query.date.trim();
  }

  if (typeof req.query.laundryType === 'string' && req.query.laundryType.trim()) {
    filter.laundryType = req.query.laundryType.trim();
  }

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const safePattern = escapeRegex(req.query.search.trim());
    if (req.user.role === 'admin') {
      const matchedStudents = await User.find({
        $or: [
          { fullName: { $regex: safePattern, $options: 'i' } },
          { registerNumber: { $regex: safePattern, $options: 'i' } },
          { email: { $regex: safePattern, $options: 'i' } },
        ],
      }).select('_id');

      filter.$or = [
        { bookingId: { $regex: safePattern, $options: 'i' } },
        { studentId: { $in: matchedStudents.map((s) => s._id) } },
      ];
    } else {
      filter.bookingId = { $regex: safePattern, $options: 'i' };
    }
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('slotId', 'date startTime endTime capacity bookedCount isAvailable')
      .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Bookings fetched successfully.',
    data: {
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

/**
 * GET /api/bookings/:id
 * Fetch a single booking. Students may only access their own bookings.
 */
export const getBookingById = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate('slotId', 'date startTime endTime capacity bookedCount isAvailable')
    .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber');

  if (!booking) {
    return next(new AppError('Booking not found.', 404));
  }

  if (req.user.role !== 'admin' && String(booking.studentId._id) !== String(req.user._id)) {
    return next(new AppError('Forbidden: You do not have access to this booking.', 403));
  }

  return res.status(200).json({
    success: true,
    message: 'Booking fetched successfully.',
    data: { booking },
  });
});

/**
 * PATCH /api/bookings/:id/status
 * Admin only: update booking status, maintain queue, invalidate QR on close, and notify student.
 */
export const updateBookingStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  const booking = await Booking.findById(id)
    .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber')
    .populate('slotId', 'date startTime endTime');

  if (!booking) {
    return next(new AppError('Booking not found.', 404));
  }

  const previousStatus = booking.status;
  if (previousStatus === 'Cancelled' && status !== 'Cancelled') {
    return next(new AppError('Cancelled bookings cannot be moved back to an active status.', 400));
  }
  if (previousStatus === 'Completed' && status !== 'Completed') {
    return next(new AppError('Completed bookings cannot be modified.', 400));
  }
  if (previousStatus === status) {
    return res.status(200).json({
      success: true,
      message: 'Booking is already in the requested status.',
      data: { booking },
    });
  }

  const updateSet = { status };
  if (status === 'Cancelled') {
    updateSet.cancelledAt = new Date();
    updateSet.queuePosition = null;
    updateSet.qrTokenHash = null;
    updateSet.qrCode = null;
    updateSet.qrExpiresAt = null;
  } else if (status === 'Completed') {
    updateSet.completedAt = new Date();
    updateSet.queuePosition = null;
    updateSet.qrTokenHash = null;
    updateSet.qrExpiresAt = null;
  }

  // Atomic transition checking previousStatus so concurrent updates cannot double-release capacity
  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: previousStatus },
    { $set: updateSet },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return next(new AppError('Booking status was modified concurrently. Please retry.', 409));
  }

  if (status === 'Cancelled' && ACTIVE_BOOKING_STATUSES.includes(previousStatus)) {
    await releaseSlotCapacity(booking.slotId._id);
  }

  await recalculateQueue(booking.slotId._id);

  const refreshed = await Booking.findById(booking._id)
    .populate('slotId', 'date startTime endTime capacity bookedCount isAvailable')
    .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber');

  let emailStatus = null;
  if (status === 'Ready for Collection') {
    await Notification.create({
      userId: booking.studentId._id,
      title: 'Laundry Ready for Collection',
      message: `Your laundry for booking ${booking.bookingId} is ready for pickup. Bring your QR code to the laundry desk.`,
      type: 'ready_for_collection',
    });
    emailStatus = await sendReadyForCollectionEmail(booking.studentId, refreshed);
  } else if (status === 'Cancelled') {
    await Notification.create({
      userId: booking.studentId._id,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingId} has been cancelled by the administrator.`,
      type: 'booking_cancelled',
    });
    emailStatus = await sendBookingCancellationEmail(booking.studentId, refreshed, booking.slotId);
  } else {
    await Notification.create({
      userId: booking.studentId._id,
      title: 'Booking Status Updated',
      message: `Your booking ${booking.bookingId} status is now "${status}".`,
      type: 'status_update',
    });
  }

  return res.status(200).json({
    success: true,
    message: `Booking status updated to "${status}".`,
    data: {
      booking: refreshed,
      ...(emailStatus ? { emailNotification: emailStatus } : {}),
    },
  });
});

/**
 * PATCH /api/bookings/:id/cancel
 * Student cancels their own booking (or admin cancels). Releases slot capacity safely
 * using an atomic state transition guard so concurrent cancels cannot double-release capacity.
 */
export const cancelBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).select('_id studentId slotId bookingId status');
  if (!booking) {
    return next(new AppError('Booking not found.', 404));
  }

  if (req.user.role !== 'admin' && String(booking.studentId) !== String(req.user._id)) {
    return next(new AppError('Forbidden: You cannot cancel another student\'s booking.', 403));
  }

  if (booking.status === 'Cancelled') {
    return next(new AppError('This booking has already been cancelled.', 400));
  }

  if (req.user.role !== 'admin' && !CANCELLABLE_STATUSES.includes(booking.status)) {
    return next(
      new AppError(
        `Bookings in "${booking.status}" status can no longer be cancelled by students.`,
        400
      )
    );
  }

  const allowedPriorStatuses =
    req.user.role === 'admin' ? ACTIVE_BOOKING_STATUSES : CANCELLABLE_STATUSES;

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: { $in: allowedPriorStatuses } },
    {
      $set: {
        status: 'Cancelled',
        cancelledAt: new Date(),
        queuePosition: null,
        qrTokenHash: null,
        qrCode: null,
        qrExpiresAt: null,
      },
    },
    { new: true, updatePipeline: true }
  );

  if (!cancelled) {
    return next(new AppError('Booking could not be cancelled because its status just changed.', 409));
  }

  const updatedSlot = await releaseSlotCapacity(booking.slotId);
  await recalculateQueue(booking.slotId);

  const student = await User.findById(booking.studentId).select('fullName email');
  if (student) {
    await Notification.create({
      userId: student._id,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingId} has been cancelled and the slot capacity has been released.`,
      type: 'booking_cancelled',
    });
  }

  const emailStatus = student
    ? await sendBookingCancellationEmail(student, cancelled, updatedSlot)
    : { sent: false, reason: 'Student record unavailable.' };

  const populated = await Booking.findById(cancelled._id)
    .populate('slotId', 'date startTime endTime capacity bookedCount isAvailable')
    .populate('studentId', 'fullName registerNumber email hostelBlock roomNumber');

  return res.status(200).json({
    success: true,
    message: 'Booking cancelled and slot capacity released successfully.',
    data: {
      booking: populated,
      emailNotification: emailStatus,
    },
  });
});

/**
 * POST /api/bookings/:id/qr
 * Generate a secure, unpredictable, time-limited QR code for a confirmed/active booking.
 * Never embeds sensitive student information inside the QR code.
 */
export const generateQrForBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).select('+qrUsedAt');
  if (!booking) {
    return next(new AppError('Booking not found.', 404));
  }

  if (req.user.role !== 'admin' && String(booking.studentId) !== String(req.user._id)) {
    return next(new AppError('Forbidden: You can only generate a QR code for your own booking.', 403));
  }

  if (!QR_ELIGIBLE_STATUSES.includes(booking.status)) {
    return next(
      new AppError(
        `QR codes can only be generated for confirmed or active bookings (current status: "${booking.status}").`,
        400
      )
    );
  }

  if (booking.qrUsedAt) {
    return next(new AppError('This booking\'s collection QR code has already been verified and used.', 409));
  }

  const { qrCode, qrTokenHash, qrIssuedAt, qrExpiresAt, verificationPayload } =
    await generateBookingQr(booking.bookingId);

  booking.qrCode = qrCode;
  booking.qrTokenHash = qrTokenHash;
  booking.qrIssuedAt = qrIssuedAt;
  booking.qrExpiresAt = qrExpiresAt;
  await booking.save();

  return res.status(200).json({
    success: true,
    message: 'QR code generated successfully.',
    data: {
      bookingId: booking.bookingId,
      status: booking.status,
      qrCode,
      qrExpiresAt,
      verificationPayload,
    },
  });
});

/**
 * POST /api/qr/verify
 * Admin only: verify a booking QR code atomically and mark the booking Collected/Completed.
 * Prevents unauthorized access, expired tokens, and duplicate verification.
 */
export const verifyBookingQr = asyncHandler(async (req, res, next) => {
  const rawInput = req.body.qrData ?? req.body.token;
  const rawToken = extractQrToken(rawInput);

  if (!rawToken) {
    return next(new AppError('Invalid QR code payload format.', 400));
  }

  const tokenHash = hashQrToken(rawToken);
  const now = new Date();

  // Atomically claim and invalidate the QR token so duplicate scans always fail
  const verified = await Booking.findOneAndUpdate(
    {
      qrTokenHash: tokenHash,
      qrUsedAt: null,
      qrExpiresAt: { $gt: now },
      status: { $in: QR_VERIFY_ALLOWED_STATUSES },
    },
    {
      $set: {
        qrUsedAt: now,
        qrTokenHash: null,
        qrExpiresAt: null,
        status: 'Completed',
        completedAt: now,
        queuePosition: null,
      },
    },
    { new: true, updatePipeline: true }
  )
    .populate('studentId', 'fullName registerNumber hostelBlock roomNumber')
    .populate('slotId', 'date startTime endTime');

  if (!verified) {
    return next(
      new AppError('QR code is invalid, expired, cancelled, or has already been used for collection.', 400)
    );
  }

  await recalculateQueue(verified.slotId?._id || null);

  await Notification.create({
    userId: verified.studentId._id,
    title: 'Laundry Collected',
    message: `Collection for booking ${verified.bookingId} was verified via QR code.`,
    type: 'status_update',
  });

  return res.status(200).json({
    success: true,
    message: 'QR code verified successfully. Booking marked as Completed.',
    data: {
      booking: verified,
      verifiedAt: now,
    },
  });
});
