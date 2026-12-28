import User from '../models/User.js';
import { AppError, asyncHandler, escapeRegex } from '../middleware/errorMiddleware.js';

/**
 * GET /api/students
 * Admin only: list, filter, search, and paginate students.
 */
export const getStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = { role: 'student' };

  if (typeof req.query.hostelBlock === 'string' && req.query.hostelBlock.trim()) {
    filter.hostelBlock = { $regex: `^${escapeRegex(req.query.hostelBlock.trim())}$`, $options: 'i' };
  }

  if (req.query.isActive === 'true') {
    filter.isActive = true;
  } else if (req.query.isActive === 'false') {
    filter.isActive = false;
  }

  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const safePattern = escapeRegex(req.query.search.trim());
    filter.$or = [
      { fullName: { $regex: safePattern, $options: 'i' } },
      { registerNumber: { $regex: safePattern, $options: 'i' } },
      { email: { $regex: safePattern, $options: 'i' } },
      { roomNumber: { $regex: safePattern, $options: 'i' } },
    ];
  }

  const [students, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    message: 'Students fetched successfully.',
    data: {
      students,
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
 * GET /api/students/:id
 * Admin can view any student; student can only view their own profile.
 */
export const getStudentById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (req.user.role !== 'admin' && String(req.user._id) !== id) {
    return next(new AppError('Forbidden: You can only view your own profile.', 403));
  }

  const student = await User.findById(id).select('-password');
  if (!student) {
    return next(new AppError('Student not found.', 404));
  }

  if (req.user.role === 'admin' && student.role !== 'student' && String(req.user._id) !== id) {
    return next(new AppError('Student not found.', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Student details fetched successfully.',
    data: { student },
  });
});

/**
 * PATCH /api/students/:id
 * Students can update permitted profile fields (fullName, hostelBlock, roomNumber).
 * Admin can update those same profile fields for any student.
 */
export const updateStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (req.user.role !== 'admin' && String(req.user._id) !== id) {
    return next(new AppError('Forbidden: You can only update your own profile.', 403));
  }

  const allowedUpdates = {};
  if (typeof req.body.fullName === 'string') {
    allowedUpdates.fullName = req.body.fullName.trim();
  }
  if (typeof req.body.hostelBlock === 'string') {
    allowedUpdates.hostelBlock = req.body.hostelBlock.trim();
  }
  if (typeof req.body.roomNumber === 'string') {
    allowedUpdates.roomNumber = req.body.roomNumber.trim();
  }

  if (Object.keys(allowedUpdates).length === 0) {
    return next(
      new AppError('No permitted fields provided for update. Allowed: fullName, hostelBlock, roomNumber.', 400)
    );
  }

  const query = req.user.role === 'admin' ? { _id: id, role: 'student' } : { _id: id };

  const updated = await User.findOneAndUpdate(
    query,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  ).select('-password');

  if (!updated) {
    return next(new AppError('Student not found.', 404));
  }

  return res.status(200).json({
    success: true,
    message: 'Student profile updated successfully.',
    data: { student: updated },
  });
});

/**
 * PATCH /api/students/:id/status
 * Admin only: activate or deactivate a student account.
 */
export const updateStudentStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { isActive } = req.body;

  const student = await User.findOneAndUpdate(
    { _id: id, role: 'student' },
    { $set: { isActive } },
    { new: true, runValidators: true }
  ).select('-password');

  if (!student) {
    return next(new AppError('Student not found.', 404));
  }

  return res.status(200).json({
    success: true,
    message: `Student account ${isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { student },
  });
});
