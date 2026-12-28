import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import 'dotenv/config';

import app from '../src/app.js';
import User from '../src/models/User.js';
import LaundrySlot from '../src/models/LaundrySlot.js';
import Booking from '../src/models/Booking.js';
import Notification from '../src/models/Notification.js';
import { hashQrToken, extractQrToken, generateBookingQr } from '../src/services/qrService.js';
import { calculateEstimatedDuration } from '../src/services/queueService.js';
import { escapeRegex } from '../src/middleware/errorMiddleware.js';

let server;
let baseUrl;

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

describe('Unit & Security Smoke Tests (No DB Required)', () => {
  it('GET /api/health returns success', async () => {
    const { status, body } = await api('/api/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'laundryloop-api');
  });

  it('Unknown route returns 404 JSON without stack trace', async () => {
    const { status, body } = await api('/api/does-not-exist');
    assert.equal(status, 404);
    assert.equal(body.success, false);
    assert.equal('stack' in body, false);
  });

  it('Protected routes reject missing Bearer token with 401', async () => {
    const checks = [
      ['/api/auth/me', 'GET'],
      ['/api/slots', 'GET'],
      ['/api/bookings', 'GET'],
      ['/api/students', 'GET'],
      ['/api/admin/dashboard', 'GET'],
      ['/api/queue', 'GET'],
      ['/api/notifications', 'GET'],
    ];

    for (const [path, method] of checks) {
      const { status, body } = await api(path, { method });
      assert.equal(status, 401, `${method} ${path} should return 401`);
      assert.equal(body.success, false);
    }
  });

  it('POST /api/auth/register validates required fields and weak passwords', async () => {
    const { status, body } = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'A',
        email: 'not-an-email',
        password: 'weak',
      }),
    });
    assert.equal(status, 400);
    assert.equal(body.success, false);
    assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
  });

  it('QR token service generates opaque non-PII tokens and hashes cleanly', async () => {
    const result = await generateBookingQr('LL-20261223-TEST01');
    assert.ok(result.qrCode.startsWith('data:image/png;base64,'));
    assert.equal(result.qrTokenHash, hashQrToken(result.verificationPayload.t));
    assert.equal(extractQrToken(JSON.stringify(result.verificationPayload)), result.verificationPayload.t);
    assert.deepEqual(Object.keys(result.verificationPayload).sort(), ['b', 't', 'v']);
  });

  it('Queue duration estimate increases with queue position and bags', () => {
    const first = calculateEstimatedDuration({ laundryType: 'Regular', numberOfBags: 1, status: 'Confirmed' }, 1);
    const later = calculateEstimatedDuration({ laundryType: 'Heavy Duty', numberOfBags: 3, status: 'Confirmed' }, 6);
    assert.ok(later > first);
  });

  it('escapeRegex neutralizes regex metacharacters', () => {
    assert.equal(escapeRegex('a.*+?^${}()|[]\\b'), 'a\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\b');
  });

  it('Malformed JSON returns 400 without exposing internals', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI?.trim();

describe(
  'Full MongoDB Integration & Concurrency Tests',
  { skip: !TEST_MONGODB_URI ? 'Set TEST_MONGODB_URI to run full MongoDB integration tests' : false },
  () => {
    const runTag = crypto.randomBytes(4).toString('hex');
    const slotDate = '2027-06-15';
    let adminToken;
    let student1Token;
    let student2Token;
    let student3Token;
    let student1Id;
    let student2Id;
    let slotId;
    let limitedSlotId;
    let booking1Id;
    let qrPayload;

    before(async () => {
      await mongoose.connect(TEST_MONGODB_URI);

      // Seed a dedicated test admin
      const adminPassword = `TestAdmin${runTag}!1`;
      await User.create({
        fullName: 'Test Admin',
        registerNumber: `ADM-${runTag.toUpperCase()}`,
        email: `admin.${runTag}@test.local`,
        password: adminPassword,
        role: 'admin',
        hostelBlock: 'ADMIN',
        roomNumber: '01',
        isActive: true,
      });

      const loginRes = await api('/api/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email: `admin.${runTag}@test.local`,
          password: adminPassword,
        }),
      });
      assert.equal(loginRes.status, 200);
      adminToken = loginRes.body.data.token;
    });

    after(async () => {
      await Notification.deleteMany({ title: /Test|Welcome|Booking|Laundry/i });
      await Booking.deleteMany({ bookingDate: slotDate });
      await LaundrySlot.deleteMany({ date: slotDate });
      await User.deleteMany({ email: new RegExp(`\\.${runTag}@test\\.local$`) });
    });

    it('Registers students, enforces role=student, and strips password hashes', async () => {
      const students = [
        { num: 1, name: 'Student One' },
        { num: 2, name: 'Student Two' },
        { num: 3, name: 'Student Three' },
      ];

      for (const s of students) {
        const res = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            fullName: s.name,
            registerNumber: `REG${s.num}${runTag}`.toUpperCase(),
            email: `student${s.num}.${runTag}@test.local`,
            password: `StudentPass${s.num}A`,
            role: 'admin', // attempted privilege escalation must be ignored
            hostelBlock: 'Block A',
            roomNumber: `10${s.num}`,
          }),
        });
        assert.equal(res.status, 201);
        assert.equal(res.body.data.user.role, 'student');
        assert.equal('password' in res.body.data.user, false);

        if (s.num === 1) {
          student1Token = res.body.data.token;
          student1Id = res.body.data.user.id;
        } else if (s.num === 2) {
          student2Token = res.body.data.token;
          student2Id = res.body.data.user.id;
        } else {
          student3Token = res.body.data.token;
        }
      }
    });

    it('Prevents students from accessing admin routes', async () => {
      const dash = await api('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${student1Token}` },
      });
      assert.equal(dash.status, 403);

      const studentsList = await api('/api/students', {
        headers: { Authorization: `Bearer ${student1Token}` },
      });
      assert.equal(studentsList.status, 403);

      const createSlot = await api('/api/slots', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student1Token}` },
        body: JSON.stringify({
          date: slotDate,
          startTime: '08:00',
          endTime: '09:00',
          capacity: 2,
        }),
      });
      assert.equal(createSlot.status, 403);
    });

    it('Admin creates slots and prevents duplicate date/time slots', async () => {
      const createRes = await api('/api/slots', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          date: slotDate,
          startTime: '09:00',
          endTime: '10:30',
          capacity: 3,
        }),
      });
      assert.equal(createRes.status, 201);
      slotId = createRes.body.data.slot._id;

      const dupRes = await api('/api/slots', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          date: slotDate,
          startTime: '09:00',
          endTime: '10:30',
          capacity: 3,
        }),
      });
      assert.equal(dupRes.status, 409);

      const limitedRes = await api('/api/slots', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          date: slotDate,
          startTime: '11:00',
          endTime: '12:00',
          capacity: 1,
        }),
      });
      assert.equal(limitedRes.status, 201);
      limitedSlotId = limitedRes.body.data.slot._id;
    });

    it('Concurrent bookings NEVER exceed slot capacity (3 requests vs capacity=1)', async () => {
      const tokens = [student1Token, student2Token, student3Token];
      const results = await Promise.all(
        tokens.map((tok) =>
          api('/api/bookings', {
            method: 'POST',
            headers: { Authorization: `Bearer ${tok}` },
            body: JSON.stringify({
              slotId: limitedSlotId,
              laundryType: 'Regular',
              numberOfBags: 2,
            }),
          })
        )
      );

      const successes = results.filter((r) => r.status === 201);
      const conflicts = results.filter((r) => r.status === 409);
      assert.equal(successes.length, 1, 'Exactly one concurrent booking should succeed');
      assert.equal(conflicts.length, 2, 'Two concurrent bookings should fail with 409');

      const slotCheck = await LaundrySlot.findById(limitedSlotId);
      assert.equal(slotCheck.bookedCount, 1);
      assert.equal(slotCheck.isAvailable, false);
    });

    it('Booking lifecycle, ownership protection, QR generation, and single-use verification', async () => {
      const created = await api('/api/bookings', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student1Token}` },
        body: JSON.stringify({
          slotId,
          laundryType: 'Express',
          numberOfBags: 1,
          specialInstructions: 'Cold wash please',
        }),
      });
      assert.equal(created.status, 201);
      booking1Id = created.body.data.booking._id;
      assert.equal(created.body.data.booking.queuePosition, 1);

      // Student 2 cannot read or cancel student 1's booking
      const forbiddenGet = await api(`/api/bookings/${booking1Id}`, {
        headers: { Authorization: `Bearer ${student2Token}` },
      });
      assert.equal(forbiddenGet.status, 403);

      const forbiddenCancel = await api(`/api/bookings/${booking1Id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${student2Token}` },
      });
      assert.equal(forbiddenCancel.status, 403);

      // Cannot delete slot with active bookings
      const delSlot = await api(`/api/slots/${slotId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(delSlot.status, 409);

      // Generate QR code for confirmed booking
      const qrRes = await api(`/api/bookings/${booking1Id}/qr`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${student1Token}` },
      });
      assert.equal(qrRes.status, 200);
      assert.ok(qrRes.body.data.qrCode.startsWith('data:image/png;base64,'));
      qrPayload = qrRes.body.data.verificationPayload;

      // Student cannot verify QR (admin only)
      const studentVerify = await api('/api/qr/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student1Token}` },
        body: JSON.stringify({ qrData: qrPayload }),
      });
      assert.equal(studentVerify.status, 403);

      // Admin verifies QR once -> succeeds & marks Completed
      const verify1 = await api('/api/qr/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ qrData: qrPayload }),
      });
      assert.equal(verify1.status, 200);
      assert.equal(verify1.body.data.booking.status, 'Completed');

      // Duplicate scan MUST fail
      const verify2 = await api('/api/qr/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ qrData: qrPayload }),
      });
      assert.equal(verify2.status, 400);
    });

    it('Student cancellation releases slot capacity cleanly', async () => {
      const bookingRes = await api('/api/bookings', {
        method: 'POST',
        headers: { Authorization: `Bearer ${student2Token}` },
        body: JSON.stringify({
          slotId,
          laundryType: 'Regular',
          numberOfBags: 1,
        }),
      });
      assert.equal(bookingRes.status, 201);
      const bId = bookingRes.body.data.booking._id;

      const slotBefore = await LaundrySlot.findById(slotId);
      const cancelRes = await api(`/api/bookings/${bId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${student2Token}` },
      });
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.body.data.booking.status, 'Cancelled');

      const slotAfter = await LaundrySlot.findById(slotId);
      assert.equal(slotAfter.bookedCount, slotBefore.bookedCount - 1);
    });

    it('Students cannot view each other profiles or notifications', async () => {
      const otherProfile = await api(`/api/students/${student2Id}`, {
        headers: { Authorization: `Bearer ${student1Token}` },
      });
      assert.equal(otherProfile.status, 403);

      const notif = await Notification.create({
        userId: student2Id,
        title: 'Private Test Notice',
        message: 'Only for student 2',
        type: 'general',
      });

      const readAttempt = await api(`/api/notifications/${notif._id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${student1Token}` },
      });
      assert.equal(readAttempt.status, 404);
    });

    it('Admin dashboard and monthly reports return aggregated statistics', async () => {
      const dash = await api('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(dash.status, 200);
      assert.ok(dash.body.data.totalRegisteredStudents >= 3);
      assert.ok(dash.body.data.totalBookings >= 2);

      const monthly = await api('/api/admin/reports/monthly?year=2027', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(monthly.status, 200);
      assert.equal(monthly.body.data.monthlyStatistics.length, 12);
    });
  }
);
