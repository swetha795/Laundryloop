import { AppError } from './errorMiddleware.js';

/**
 * Restrict route access to users matching one of the allowed roles.
 * Must always be mounted after `protect` middleware.
 * @param  {...string} allowedRoles
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('Forbidden: You do not have permission to perform this action.', 403)
      );
    }

    return next();
  };
}
