import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { generateToken } from '../utils/generateToken.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { sendRegistrationEmail } from '../services/emailService.js';

function sanitizeUserResponse(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    registerNumber: user.registerNumber,
    email: user.email,
    role: user.role,
    hostelBlock: user.hostelBlock,
    roomNumber: user.roomNumber,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * POST /api/auth/register
 * Public student registration. Always enforces role: 'student'.
 */
export const registerStudent = asyncHandler(async (req, res, next) => {
  const { fullName, registerNumber, email, password, hostelBlock, roomNumber } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedRegNo = registerNumber.toUpperCase().trim();

  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { registerNumber: normalizedRegNo }],
  }).select('_id email registerNumber');

  if (existing) {
    if (existing.email === normalizedEmail) {
      return next(new AppError('An account with this email address already exists.', 409));
    }
    return next(new AppError('An account with this register number already exists.', 409));
  }

  // Hardcode role to 'student' to prevent privilege escalation
  const user = await User.create({
    fullName: fullName.trim(),
    registerNumber: normalizedRegNo,
    email: normalizedEmail,
    password,
    role: 'student',
    hostelBlock: hostelBlock.trim(),
    roomNumber: roomNumber.trim(),
    isActive: true,
  });

  const token = generateToken(user);

  await Notification.create({
    userId: user._id,
    title: 'Welcome to LaundryLoop',
    message: 'Your hostel laundry account is active. You can now reserve available laundry slots.',
    type: 'registration',
  });

  const emailStatus = await sendRegistrationEmail(user);

  return res.status(201).json({
    success: true,
    message: 'Student registered successfully.',
    data: {
      token,
      user: sanitizeUserResponse(user),
      emailNotification: emailStatus,
    },
  });
});

/**
 * POST /api/auth/login
 * Student login endpoint.
 */
export const loginStudent = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (user.role !== 'student') {
    return next(new AppError('Please use the admin login endpoint for administrator accounts.', 403));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact the hostel administrator.', 403));
  }

  const token = generateToken(user);

  return res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: sanitizeUserResponse(user),
    },
  });
});

/**
 * POST /api/auth/admin/login
 * Administrator login endpoint.
 */
export const loginAdmin = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail, role: 'admin' }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid administrator credentials.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('This administrator account is currently deactivated.', 403));
  }

  const token = generateToken(user);

  return res.status(200).json({
    success: true,
    message: 'Admin login successful.',
    data: {
      token,
      user: sanitizeUserResponse(user),
    },
  });
});

/**
 * GET /api/auth/me
 * Return authenticated user's profile.
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Current user fetched successfully.',
    data: {
      user: sanitizeUserResponse(req.user),
    },
  });
});

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement. Frontend should discard the in-memory token.
 */
export const logoutUser = asyncHandler(async (_req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully. Please clear your authentication token from memory.',
    data: {},
  });
});
