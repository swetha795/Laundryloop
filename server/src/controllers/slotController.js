import LaundrySlot from '../models/LaundrySlot.js';
import Booking, { ACTIVE_BOOKING_STATUSES } from '../models/Booking.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';

/**
 * GET /api/slots
 * View laundry slots with optional date, availability, and pagination filters.
 */
export const getSlots = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const skip = (page - 1) * limit;

  const filter = {};

  if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date.trim())) {
    filter.date = req.query.date.trim();
  }

  if (req.query.availableOnly === 'true') {
    filter.isAvailable = true;
    filter.$expr = { $lt: ['$bookedCount', '$capacity'] };
  } else if (req.user.role === 'student' && req.query.includeFull !== 'true') {
    // By default show all slots or allow frontend to toggle; keep date/availability clear
  }

  const [slots, total] = await Promise.all([
    LaundrySlot.find(filter)
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(limit),
    LaundrySlot.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Laundry slots fetched successfully.',
    data: {
      slots,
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
 * GET /api/slots/:id
 * Fetch a single laundry slot by ID.
 */
export const getSlotById = asyncHandler(async (req, res, next) => {
  const slot = await LaundrySlot.findById(req.params.id);
  if (!slot) {
    return next(new AppError('Laundry slot not found.', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Laundry slot fetched successfully.',
    data: { slot },
  });
});

/**
 * POST /api/slots
 * Admin only: create a new laundry slot. Prevents duplicate date+startTime+endTime.
 */
export const createSlot = asyncHandler(async (req, res, next) => {
  const { date, startTime, endTime, capacity, isAvailable } = req.body;

  const existing = await LaundrySlot.findOne({ date, startTime, endTime }).select('_id');
  if (existing) {
    return next(
      new AppError(`A slot already exists for ${date} between ${startTime} and ${endTime}.`, 409)
    );
  }

  const slot = await LaundrySlot.create({
    date,
    startTime,
    endTime,
    capacity,
    bookedCount: 0,
    isAvailable: typeof isAvailable === 'boolean' ? isAvailable : true,
  });

  return res.status(201).json({
    success: true,
    message: 'Laundry slot created successfully.',
    data: { slot },
  });
});

/**
 * PATCH /api/slots/:id
 * Admin only: update slot timing, capacity, or availability.
 * Prevents reducing capacity below current bookedCount.
 */
export const updateSlot = asyncHandler(async (req, res, next) => {
  const slot = await LaundrySlot.findById(req.params.id);
  if (!slot) {
    return next(new AppError('Laundry slot not found.', 404));
  }

  const nextDate = req.body.date ?? slot.date;
  const nextStart = req.body.startTime ?? slot.startTime;
  const nextEnd = req.body.endTime ?? slot.endTime;
  const nextCapacity = req.body.capacity ?? slot.capacity;

  if (nextEnd <= nextStart) {
    return next(new AppError('End time must be later than start time.', 400));
  }

  if (nextCapacity < slot.bookedCount) {
    return next(
      new AppError(
        `Capacity cannot be reduced below the current booked count (${slot.bookedCount}).`,
        400
      )
    );
  }

  // Check duplicate slot if date or time window changed
  if (nextDate !== slot.date || nextStart !== slot.startTime || nextEnd !== slot.endTime) {
    const duplicate = await LaundrySlot.findOne({
      _id: { $ne: slot._id },
      date: nextDate,
      startTime: nextStart,
      endTime: nextEnd,
    }).select('_id');

    if (duplicate) {
      return next(
        new AppError(`Another slot already exists for ${nextDate} between ${nextStart} and ${nextEnd}.`, 409)
      );
    }
  }

  const hasCapacityUpdate = typeof req.body.capacity === 'number';
  const requestedAvailability = typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : undefined;

  let nextIsAvailable = slot.isAvailable;
  if (requestedAvailability !== undefined) {
    nextIsAvailable = requestedAvailability && slot.bookedCount < nextCapacity;
  } else if (hasCapacityUpdate) {
    nextIsAvailable = slot.bookedCount < nextCapacity;
  }

  // Atomic update guarding bookedCount <= new capacity against concurrent bookings
  const updated = await LaundrySlot.findOneAndUpdate(
    {
      _id: slot._id,
      bookedCount: { $lte: nextCapacity },
    },
    {
      $set: {
        date: nextDate,
        startTime: nextStart,
        endTime: nextEnd,
        capacity: nextCapacity,
        isAvailable: nextIsAvailable,
      },
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return next(
      new AppError('Slot was updated concurrently and booked count now exceeds requested capacity. Please retry.', 409)
    );
  }

  return res.status(200).json({
    success: true,
    message: 'Laundry slot updated successfully.',
    data: { slot: updated },
  });
});

/**
 * DELETE /api/slots/:id
 * Admin only: delete a slot only if no active bookings reference it.
 */
export const deleteSlot = asyncHandler(async (req, res, next) => {
  const slot = await LaundrySlot.findById(req.params.id);
  if (!slot) {
    return next(new AppError('Laundry slot not found.', 404));
  }

  const activeBookingCount = await Booking.countDocuments({
    slotId: slot._id,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  });

  if (activeBookingCount > 0) {
    return next(
      new AppError(
        `Cannot delete this slot because it has ${activeBookingCount} active booking(s).`,
        409
      )
    );
  }

  await LaundrySlot.deleteOne({ _id: slot._id });

  return res.status(200).json({
    success: true,
    message: 'Laundry slot deleted successfully.',
    data: {},
  });
});
/**
 * POST /api/slots/generate-month
 * Admin only: generate daily slots for a selected month.
 * Existing slots are preserved and duplicates are skipped.
 */
export const generateMonthlySlots = asyncHandler(async (req, res, next) => {
  const year = Number(req.body.year);
  const month = Number(req.body.month);

  if (
    !Number.isInteger(year) ||
    year < 2027 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return next(new AppError('Please provide a valid year and month.', 400));
  }

  const timeWindows = [
    { startTime: '08:00', endTime: '09:00', capacity: 8 },
    { startTime: '13:00', endTime: '14:00', capacity: 10 },
    { startTime: '17:00', endTime: '18:00', capacity: 8 },
  ];

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const operations = [];

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    for (const window of timeWindows) {
      operations.push({
        updateOne: {
          filter: {
            date,
            startTime: window.startTime,
            endTime: window.endTime,
          },
          update: {
            $setOnInsert: {
              date,
              startTime: window.startTime,
              endTime: window.endTime,
              capacity: window.capacity,
              bookedCount: 0,
              isAvailable: true,
            },
          },
          upsert: true,
        },
      });
    }
  }

  const result = await LaundrySlot.bulkWrite(operations, { ordered: false });

  return res.status(200).json({
    success: true,
    message: 'Monthly slots generated successfully.',
    data: {
      created: result.upsertedCount,
      existing: operations.length - result.upsertedCount,
      total: operations.length,
    },
  });
});
