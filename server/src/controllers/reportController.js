import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

/**
 * GET /api/admin/reports
 * Admin only: daily booking statistics, status distribution, laundry type breakdown,
 * and hostel block usage analytics via MongoDB aggregation pipelines.
 */
export const getReports = asyncHandler(async (req, res) => {
  const days = Math.min(90, Math.max(1, Number(req.query.days) || 30));
  const startDateObj = new Date();
  startDateObj.setDate(startDateObj.getDate() - (days - 1));
  const defaultStartDate = startDateObj.toISOString().slice(0, 10);

  const startDate =
    typeof req.query.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.startDate)
      ? req.query.startDate
      : defaultStartDate;
  const endDate =
    typeof req.query.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.endDate)
      ? req.query.endDate
      : new Date().toISOString().slice(0, 10);

  const matchStage = {
    bookingDate: { $gte: startDate, $lte: endDate },
  };

  const [dailyStats, statusBreakdown, laundryTypeUsage, hostelBlockUsage] = await Promise.all([
    Booking.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$bookingDate',
          totalBookings: { $sum: 1 },
          totalBags: { $sum: '$numberOfBags' },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          totalBookings: 1,
          totalBags: 1,
          completed: 1,
          cancelled: 1,
          pending: 1,
        },
      },
    ]),
    Booking.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]),
    Booking.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$laundryType',
          bookingsCount: { $sum: 1 },
          totalBags: { $sum: '$numberOfBags' },
        },
      },
      {
        $project: {
          _id: 0,
          laundryType: '$_id',
          bookingsCount: 1,
          totalBags: 1,
        },
      },
      { $sort: { bookingsCount: -1 } },
    ]),
    Booking.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $group: {
          _id: '$student.hostelBlock',
          bookingsCount: { $sum: 1 },
          totalBags: { $sum: '$numberOfBags' },
        },
      },
      {
        $project: {
          _id: 0,
          hostelBlock: '$_id',
          bookingsCount: 1,
          totalBags: 1,
        },
      },
      { $sort: { bookingsCount: -1 } },
    ]),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Booking reports fetched successfully.',
    data: {
      range: { startDate, endDate },
      dailyStatistics: dailyStats,
      statusBreakdown,
      laundryTypeUsage,
      hostelBlockUsage,
    },
  });
});

/**
 * GET /api/admin/reports/monthly
 * Admin only: monthly booking and usage statistics for a given year.
 */
export const getMonthlyReports = asyncHandler(async (req, res) => {
  const currentYear = new Date().getUTCFullYear();
  const parsedYear = Number(req.query.year);
  const year =
    Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= currentYear + 1
      ? parsedYear
      : currentYear;

  const yearPrefix = `${year}-`;

  const monthlyStats = await Booking.aggregate([
    {
      $match: {
        bookingDate: { $regex: `^${yearPrefix}` },
      },
    },
    {
      $group: {
        _id: { $substrBytes: ['$bookingDate', 0, 7] },
        totalBookings: { $sum: 1 },
        totalBags: { $sum: '$numberOfBags' },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
        active: {
          $sum: {
            $cond: [
              { $in: ['$status', ['Pending', 'Confirmed', 'In Progress', 'Washing', 'Drying', 'Ready for Collection']] },
              1,
              0,
            ],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        month: '$_id',
        totalBookings: 1,
        totalBags: 1,
        completed: 1,
        cancelled: 1,
        active: 1,
      },
    },
  ]);

  // Fill in all 12 months so frontend charts receive a complete time series
  const statsByMonth = new Map(monthlyStats.map((m) => [m.month, m]));
  const completeMonthlySeries = [];
  for (let m = 1; m <= 12; m += 1) {
    const key = `${year}-${String(m).padStart(2, '0')}`;
    completeMonthlySeries.push(
      statsByMonth.get(key) || {
        month: key,
        totalBookings: 0,
        totalBags: 0,
        completed: 0,
        cancelled: 0,
        active: 0,
      }
    );
  }

  return res.status(200).json({
    success: true,
    message: 'Monthly booking reports fetched successfully.',
    data: {
      year,
      monthlyStatistics: completeMonthlySeries,
    },
  });
});
