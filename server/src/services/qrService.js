import crypto from 'crypto';
import QRCode from 'qrcode';

const DEFAULT_QR_EXPIRES_HOURS = 24;

function getExpiryHours() {
  const configured = Number(process.env.QR_TOKEN_EXPIRES_HOURS);
  if (Number.isFinite(configured) && configured > 0 && configured <= 168) {
    return configured;
  }
  return DEFAULT_QR_EXPIRES_HOURS;
}

/**
 * Hash a raw QR token using SHA-256 so raw tokens are never stored in the database.
 * @param {string} rawToken
 */
export function hashQrToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

/**
 * Generate a secure, unpredictable single-use QR code for a confirmed booking.
 * Never embeds sensitive student PII (name, email, registerNumber, room, or Mongo _id).
 * @param {string} bookingId Human-readable reference code (e.g. LL-20261223-A9F4K2)
 */
export async function generateBookingQr(bookingId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const qrTokenHash = hashQrToken(rawToken);
  const qrIssuedAt = new Date();
  const qrExpiresAt = new Date(qrIssuedAt.getTime() + getExpiryHours() * 60 * 60 * 1000);

  // Minimal opaque payload: version, booking reference, and random token only
  const qrPayload = JSON.stringify({
    v: 1,
    b: bookingId,
    t: rawToken,
  });

  const qrCode = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });

  return {
    qrCode,
    qrTokenHash,
    qrIssuedAt,
    qrExpiresAt,
    verificationPayload: {
      v: 1,
      b: bookingId,
      t: rawToken,
    },
  };
}

/**
 * Safely parse a QR scan payload (either the JSON string scanned from the QR image
 * or a direct object/token string) without exposing internal details.
 */
export function extractQrToken(input) {
  if (!input) {
    return null;
  }

  if (typeof input === 'object' && typeof input.t === 'string') {
    const token = input.t.trim();
    return /^[a-f0-9]{64}$/i.test(token) ? token : null;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();

    if (/^[a-f0-9]{64}$/i.test(trimmed)) {
      return trimmed;
    }

    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed.t === 'string' && /^[a-f0-9]{64}$/i.test(parsed.t.trim())) {
          return parsed.t.trim();
        }
      } catch {
        return null;
      }
    }
  }

  return null;
}
