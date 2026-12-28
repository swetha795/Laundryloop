import 'dotenv/config';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

/**
 * CLI script to create or verify an initial administrator account.
 * Credentials are read strictly from environment variables (never hardcoded).
 *
 * Required env vars:
 *   MONGODB_URI
 *   ADMIN_EMAIL
 *   ADMIN_PASSWORD (at least 8 chars, containing letters and numbers)
 * Optional env vars:
 *   ADMIN_FULL_NAME (default: "LaundryLoop Administrator")
 *   ADMIN_REGISTER_NUMBER (default: "ADMIN-001")
 *   ADMIN_HOSTEL_BLOCK (default: "ADMIN")
 *   ADMIN_ROOM_NUMBER (default: "OFFICE")
 */
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_FULL_NAME?.trim() || 'LaundryLoop Administrator';
  const registerNumber = process.env.ADMIN_REGISTER_NUMBER?.trim().toUpperCase() || 'ADMIN-001';
  const hostelBlock = process.env.ADMIN_HOSTEL_BLOCK?.trim() || 'ADMIN';
  const roomNumber = process.env.ADMIN_ROOM_NUMBER?.trim() || 'OFFICE';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before running seed:admin.');
  }

  if (password.length < 8 || !/^(?=.*[A-Za-z])(?=.*\d).+$/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters and include letters and numbers.');
  }

  await connectDB();

  const existing = await User.findOne({
    $or: [{ email }, { registerNumber }],
  });

  if (existing) {
    if (existing.role === 'admin') {
      console.log(`[SEED] Admin account already exists for ${email}. No changes made.`);
    } else {
      throw new Error(
        'An account with ADMIN_EMAIL or ADMIN_REGISTER_NUMBER already exists with a non-admin role.'
      );
    }
    return;
  }

  await User.create({
    fullName,
    registerNumber,
    email,
    password,
    role: 'admin',
    hostelBlock,
    roomNumber,
    isActive: true,
  });

  console.log(`[SEED] Administrator account created successfully for ${email}.`);
}

seedAdmin()
  .catch((err) => {
    console.error('[SEED] Error:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
