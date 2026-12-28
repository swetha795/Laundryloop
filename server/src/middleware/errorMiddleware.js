/**
 * Custom operational error class with HTTP status code.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Wrap async route controllers so rejected promises flow to the centralized error handler.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Escape special regex metacharacters from user search input to prevent ReDoS/injection.
 */
export function escapeRegex(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Recursively remove keys starting with '$' or containing '.' to prevent MongoDB operator injection.
 * Also guards against prototype pollution keys (__proto__, constructor, prototype).
 */
function stripDangerousKeys(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }

  const cleaned = {};
  for (const [key, entry] of Object.entries(value)) {
    if (
      key.startsWith('$') ||
      key.includes('.') ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype'
    ) {
      continue;
    }
    cleaned[key] = stripDangerousKeys(entry);
  }
  return cleaned;
}

/**
 * Express middleware sanitizing body, query, and params against NoSQL operator injection.
 */
export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = stripDangerousKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = stripDangerousKeys(req.params);
  }
  next();
}

/**
 * Handle unmatched API routes with a clean 404 JSON response.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error handler.
 * Never exposes stack traces, secrets, database URIs, or internal error internals.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'An unexpected server error occurred.';

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
  }

  // MongoDB duplicate key constraint
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    if (duplicateFields.length > 0) {
      message = `A record with the same ${duplicateFields.join(', ')} already exists.`;
    } else {
      message = 'A duplicate record already exists.';
    }
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    const details = Object.values(err.errors).map((e) => e.message);
    message = details[0] || 'Validation failed.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired. Please log in again.';
  }

  // Malformed JSON request payload
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in request body.';
  }

  // CORS origin rejection
  if (err.message === 'Origin not allowed by CORS policy') {
    statusCode = 403;
    message = 'Origin not allowed by CORS policy.';
  }

  if (statusCode >= 500) {
    console.error('[ERROR]', err.message);
  }

  const responsePayload = {
    success: false,
    message,
  };

  if (Array.isArray(err.errorsList) && err.errorsList.length > 0) {
    responsePayload.errors = err.errorsList;
  }

  return res.status(statusCode).json(responsePayload);
}
