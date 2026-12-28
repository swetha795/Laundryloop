import User from '../models/User.js';
import Booking, { QUEUE_ELIGIBLE_STATUSES } from '../models/Booking.js';
import LaundrySlot from '../models/LaundrySlot.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

/**
 * GET /api/admin/dashboard
 * Admin only: summary metrics using MongoDB aggregation pipelines.
 */
export const getDashboardSummary = asyncHandler(async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const [studentCounts, bookingStatusAgg, todayBookings, todaySlotStats] = await Promise.all([
    User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: null,
          totalRegisteredStudents: { $sum: 1 },
          activeStudents: { $sum: { $cond: ['$isActive', 1, 0] } },
          inactiveStudents: { $sum: { $cond: ['$isActive', 0, 1] } },
        },
      },
    ]),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Booking.countDocuments({ bookingDate: today }),
    LaundrySlot.aggregate([
      { $match: { date: today } },
      {
        $group: {
          _id: null,
          totalSlotsToday: { $sum: 1 },
          totalCapacityToday: { $sum: '$capacity' },
          totalBookedToday: { $sum: '$bookedCount' },
        },
      },
    ]),
  ]);

  const statusMap = {};
  let totalBookings = 0;
  let currentQueueCount = 0;

  for (const row of bookingStatusAgg) {
    statusMap[row._id] = row.count;
    totalBookings += row.count;
    if (QUEUE_ELIGIBLE_STATUSES.includes(row._id)) {
      currentQueueCount += row.count;
    }
  }

  const students = studentCounts[0] || {
    totalRegisteredStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
  };

  const slotToday = todaySlotStats[0] || {
    totalSlotsToday: 0,
    totalCapacityToday: 0,
    totalBookedToday: 0,
  };

  return res.status(200).json({
    success: true,
    message: 'Admin dashboard metrics fetched successfully.',
    data: {
      totalRegisteredStudents: students.totalRegisteredStudents,
      activeStudents: students.activeStudents,
      inactiveStudents: students.inactiveStudents,
      totalBookings,
      pendingBookings: statusMap.Pending || 0,
      confirmedBookings: statusMap.Confirmed || 0,
      inProgressBookings:
        (statusMap['In Progress'] || 0) + (statusMap.Washing || 0) + (statusMap.Drying || 0),
      readyForCollectionBookings: statusMap['Ready for Collection'] || 0,
      completedBookings: statusMap.Completed || 0,
      cancelledBookings: statusMap.Cancelled || 0,
      currentQueueCount,
      today: {
        date: today,
        bookingsCount: todayBookings,
        totalSlots: slotToday.totalSlotsToday,
        totalCapacity: slotToday.totalCapacityToday,
        totalBooked: slotToday.totalBookedToday,
        availableCapacity: Math.max(0, slotToday.totalCapacityToday - slotToday.totalBookedToday),
      },
    },
  });
});
