import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { AppError, asyncHandler, escapeRegex } from '../middleware/errorMiddleware.js';
import { sendAnnouncementEmail } from '../services/emailService.js';

/**
 * GET /api/notifications
 * Fetch only the authenticated user's notifications with pagination and unread count.
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = { userId: req.user._id };
  if (req.query.unreadOnly === 'true') {
    filter.isRead = false;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId: req.user._id, isRead: false }),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Notifications fetched successfully.',
    data: {
      notifications,
      unreadCount,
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
 * PATCH /api/notifications/:id/read
 * Mark a single notification as read. Strictly verifies ownership.
 */
export const markNotificationRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!notification) {
    return next(new AppError('Notification not found.', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Notification marked as read.',
    data: { notification },
  });
});

/**
 * PATCH /api/notifications/read-all
 * Mark all notifications belonging to the authenticated user as read.
 */
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { userId: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  return res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
    data: { modifiedCount: result.modifiedCount },
  });
});

/**
 * POST /api/notifications/announcements (and POST /api/admin/announcements)
 * Admin only: broadcast an announcement notification (and optional email) to active students.
 */
export const sendAnnouncement = asyncHandler(async (req, res, next) => {
  const { title, message, hostelBlock, sendEmail = true } = req.body;

  const recipientFilter = { role: 'student', isActive: true };
  if (typeof hostelBlock === 'string' && hostelBlock.trim()) {
    recipientFilter.hostelBlock = {
      $regex: `^${escapeRegex(hostelBlock.trim())}$`,
      $options: 'i',
    };
  }

  const students = await User.find(recipientFilter).select('_id email');
  if (students.length === 0) {
    return next(new AppError('No active students matched the target criteria.', 404));
  }

  const docs = students.map((student) => ({
    userId: student._id,
    title: title.trim(),
    message: message.trim(),
    type: 'announcement',
    isRead: false,
  }));

  await Notification.insertMany(docs);

  let emailStatus = { sent: false, reason: 'Email delivery was skipped.' };
  if (sendEmail) {
    emailStatus = await sendAnnouncementEmail(students, title.trim(), message.trim());
  }

  return res.status(201).json({
    success: true,
    message: `Announcement sent to ${students.length} student(s).`,
    data: {
      recipientCount: students.length,
      emailNotification: emailStatus,
    },
  });
});
