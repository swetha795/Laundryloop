import Booking, { QUEUE_ELIGIBLE_STATUSES } from '../models/Booking.js';

export const PROCESSING_STAGES = [
  { stage: 'Pending', description: 'Booking received and awaiting confirmation.' },
  { stage: 'Confirmed', description: 'Slot reserved and placed in the laundry queue.' },
  { stage: 'In Progress', description: 'Laundry checked in and queued for machine assignment.' },
  { stage: 'Washing', description: 'Active wash cycle in progress.' },
  { stage: 'Drying', description: 'Active drying cycle in progress.' },
  { stage: 'Ready for Collection', description: 'Laundry complete and ready for QR-verified pickup.' },
  { stage: 'Completed', description: 'Laundry collected and booking closed.' },
  { stage: 'Cancelled', description: 'Booking cancelled and slot capacity released.' },
];

const LAUNDRY_TYPE_MULTIPLIER = {
  Regular: 1,
  Delicates: 1.15,
  'Heavy Duty': 1.35,
  'Bed Linen': 1.25,
  Express: 0.7,
};

/**
 * Configurable operational assumptions read from environment variables.
 * These provide planning estimates only — not exact real-time telemetry.
 */
export function getQueueConfig() {
  const positiveInt = (val, fallback) => {
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
  };

  return {
    minutesPerWash: positiveInt(process.env.QUEUE_MINUTES_PER_WASH, 35),
    minutesPerDry: positiveInt(process.env.QUEUE_MINUTES_PER_DRY, 25),
    minutesPerExtraBag: positiveInt(process.env.QUEUE_MINUTES_PER_EXTRA_BAG, 10),
    activeMachines: positiveInt(process.env.QUEUE_ACTIVE_MACHINES, 4),
    note: 'Estimates are based on configured processing assumptions and may vary with actual hostel machine availability.',
  };
}

/**
 * Estimate duration (in minutes) for a booking based on its queue position, laundry type, and bag count.
 */
export function calculateEstimatedDuration(booking, queuePosition = 1) {
  const cfg = getQueueConfig();
  const baseCycle = cfg.minutesPerWash + cfg.minutesPerDry;
  const multiplier = LAUNDRY_TYPE_MULTIPLIER[booking.laundryType] ?? 1;
  const extraBags = Math.max(0, (booking.numberOfBags || 1) - 1);
  const ownCycle = Math.round(baseCycle * multiplier + extraBags * cfg.minutesPerExtraBag);

  if (booking.status === 'Drying') {
    return Math.max(5, Math.round(cfg.minutesPerDry * 0.6));
  }
  if (booking.status === 'Washing') {
    return Math.max(10, Math.round(cfg.minutesPerWash * 0.5 + cfg.minutesPerDry));
  }

  // Batches ahead in the queue based on configured parallel machine count
  const itemsAhead = Math.max(0, queuePosition - 1);
  const batchesAhead = Math.floor(itemsAhead / cfg.activeMachines);
  const waitMinutes = batchesAhead * baseCycle;

  return waitMinutes + ownCycle;
}

/**
 * Recompute FIFO queue positions and estimated durations for all active queue-eligible bookings
 * sharing a slot, and clear queuePosition for bookings outside the active queue.
 *
 * @param {string | import('mongoose').Types.ObjectId | null} slotId Optional slot filter.
 */
export async function recalculateQueue(slotId = null) {
  const filter = slotId ? { slotId } : {};

  // Clear queuePosition for bookings no longer in active processing queue
  await Booking.updateMany(
    {
      ...filter,
      status: { $nin: QUEUE_ELIGIBLE_STATUSES },
      queuePosition: { $ne: null },
    },
    { $set: { queuePosition: null } }
  );

  // Order active bookings FIFO per slot by creation time
  const activeBookings = await Booking.find({
    ...filter,
    status: { $in: QUEUE_ELIGIBLE_STATUSES },
  })
    .sort({ bookingDate: 1, createdAt: 1, _id: 1 })
    .select('_id slotId laundryType numberOfBags status queuePosition estimatedDuration');

  if (activeBookings.length === 0) {
    return { updated: 0 };
  }

  // Group queue positions by slotId so each time slot maintains a fair sequence
  const slotCounters = new Map();
  const operations = [];

  for (const booking of activeBookings) {
    const key = String(booking.slotId);
    const nextPos = (slotCounters.get(key) || 0) + 1;
    slotCounters.set(key, nextPos);

    const estimatedDuration = calculateEstimatedDuration(booking, nextPos);

    if (booking.queuePosition !== nextPos || booking.estimatedDuration !== estimatedDuration) {
      operations.push({
        updateOne: {
          filter: { _id: booking._id },
          update: {
            $set: {
              queuePosition: nextPos,
              estimatedDuration,
            },
          },
        },
      });
    }
  }

  if (operations.length > 0) {
    await Booking.bulkWrite(operations);
  }

  return { updated: operations.length, activeCount: activeBookings.length };
}
