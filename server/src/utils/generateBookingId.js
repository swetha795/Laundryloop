import crypto from 'crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generate a unique, human-readable booking reference ID.
 * Format: LL-YYYYMMDD-XXXXXX (e.g. LL-20261223-K7M4P9)
 * Uses cryptographically secure randomness to prevent enumeration.
 */
export function generateBookingId(dateInput) {
  const datePart =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? dateInput.replace(/-/g, '')
      : new Date().toISOString().slice(0, 10).replace(/-/g, '');

  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += ALPHABET[bytes[i] % ALPHABET.length];
  }

  return `LL-${datePart}-${suffix}`;
}
