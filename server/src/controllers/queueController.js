import mongoose from 'mongoose';
import Booking, { QUEUE_ELIGIBLE_STATUSES } from '../models/Booking.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { getQueueConfig, PROCESSING_STAGES } from '../services/queueService.js';

/**
 * GET /api/queue
 * Display current active laundry queue, processing stages, and configurable wait assumptions.
 * Redacts other students' personal data for non-admin callers.
 */
export const getQueue = asyncHandler(async (req, res) => {
  const filter = { status: { $in: QUEUE_ELIGIBLE_STATUSES } };

  if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date.trim())) {
    filter.bookingDate = req.query.date.trim();
  }

  if (typeof req.query.slotId === 'string' && mongoose.Types.ObjectId.isValid(req.query.slotId)) {
    filter.slotId = req.query.slotId;
  }

  const queueDocs = await Booking.find(filter)
    .sort({ bookingDate: 1, queuePosition: 1, createdAt: 1 })
    .populate('slotId', 'date startTime endTime capacity bookedCount')
    .populate('studentId', 'fullName registerNumber hostelBlock roomNumber');

  const isAdmin = req.user.role === 'admin';

  const queue = queueDocs.map((item) => {
    const isOwner = String(item.studentId?._id) === String(req.user._id);

    const base = {
      id: item._id,
      bookingId: item.bookingId,
      bookingDate: item.bookingDate,
      slot: item.slotId,
      laundryType: item.laundryType,
      numberOfBags: item.numberOfBags,
      status: item.status,
      queuePosition: item.queuePosition,
      estimatedDuration: item.estimatedDuration,
      isMine: isOwner,
    };

    if (isAdmin || isOwner) {
      base.student = item.studentId;
    }

    return base;
  });

  const stageCounts = {};
  for (const status of QUEUE_ELIGIBLE_STATUSES) {
    stageCounts[status] = 0;
  }
  for (const item of queue) {
    stageCounts[item.status] = (stageCounts[item.status] || 0) + 1;
  }

  return res.status(200).json({
    success: true,
    message: 'Laundry queue fetched successfully.',
    data: {
      totalInQueue: queue.length,
      stageCounts,
      processingStages: PROCESSING_STAGES,
      estimationConfig: getQueueConfig(),
      queue,
    },
  });
});

/**
 * GET /api/queue/:bookingId
 * Fetch queue status for a specific booking (accepts bookingId code or Mongo _id).
 * Students may only inspect their own booking queue details.
 */
export const getQueueByBookingId = asyncHandler(async (req, res, next) => {
  const param = req.params.bookingId.trim();

  const query = mongoose.Types.ObjectId.isValid(param)
    ? { $or: [{ _id: param }, { bookingId: param.toUpperCase() }] }
    : { bookingId: param.toUpperCase() };

  const booking = await Booking.findOne(query)
    .populate('slotId', 'date startTime endTime capacity bookedCount')
    .populate('studentId', 'fullName registerNumber hostelBlock roomNumber');

  if (!booking) {
    return next(new AppError('Booking not found in queue.', 404));
  }

  if (req.user.role !== 'admin' && String(booking.studentId._id) !== String(req.user._id)) {
    return next(new AppError('Forbidden: You can only view queue status for your own bookings.', 403));
  }

  const aheadCount = booking.queuePosition ? Math.max(0, booking.queuePosition - 1) : 0;
  const currentStage = PROCESSING_STAGES.find((s) => s.stage === booking.status) || null;

  return res.status(200).json({
    success: true,
    message: 'Queue status fetched successfully.',
    data: {
      bookingId: booking.bookingId,
      status: booking.status,
      currentStage,
      queuePosition: booking.queuePosition,
      aheadCount,
      estimatedDuration: booking.estimatedDuration,
      bookingDate: booking.bookingDate,
      slot: booking.slotId,
      estimationConfig: getQueueConfig(),
    },
  });
});
