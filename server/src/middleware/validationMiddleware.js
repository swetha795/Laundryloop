import { validationResult } from 'express-validator';

/**
 * Inspect express-validator results and return a consistent 400 error response if invalid.
 */
export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0]?.message || 'Invalid request data.',
    errors,
  });
}
