import User from '../models/User.js';
import { verifyToken } from '../utils/generateToken.js';
import { AppError } from './errorMiddleware.js';

/**
 * Authenticate requests using an Authorization: Bearer <token> header.
 * Also confirms the user still exists and remains active in MongoDB.
 */
export async function protect(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a valid Bearer token.', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication token is missing.', 401));
    }

    const decoded = verifyToken(token);
    if (!decoded?.sub) {
      return next(new AppError('Invalid authentication token.', 401));
    }

    const user = await User.findById(decoded.sub).select('-password');
    if (!user) {
      return next(new AppError('The account associated with this token no longer exists.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated. Please contact the hostel administrator.', 403));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}
