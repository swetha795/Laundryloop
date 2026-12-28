import crypto from 'crypto';
import jwt from 'jsonwebtoken';

let ephemeralDevSecret = null;

/**
 * Retrieve the JWT signing secret from environment variables.
 * In production, a missing JWT_SECRET fails loudly.
 * In local development/test, an ephemeral random secret is generated in memory
 * so no hardcoded literal secret ever exists in source code.
 */
export function getJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to a strong value (at least 16 characters) in production.');
  }

  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(48).toString('hex');
    console.warn(
      '[AUTH] JWT_SECRET is not configured. Using a temporary in-memory secret for this session. ' +
      'Set JWT_SECRET in .env before deploying.'
    );
  }

  return ephemeralDevSecret;
}

/**
 * Sign a short-lived JWT containing only non-sensitive identity claims.
 * @param {{ _id: string | import('mongoose').Types.ObjectId, role: string }} user
 */
export function generateToken(user) {
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || '1d';

  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn,
      issuer: 'laundryloop-api',
      audience: 'laundryloop-client',
    }
  );
}

/**
 * Verify a JWT token and return its decoded payload.
 * @param {string} token
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    issuer: 'laundryloop-api',
    audience: 'laundryloop-client',
  });
}
