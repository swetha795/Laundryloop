import nodemailer from 'nodemailer';

let cachedTransporter = null;

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_PORT?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASSWORD?.trim()
  );
}

function getTransporter() {
  if (!isSmtpConfigured()) {
    return null;
  }

  if (cachedTransporter) {
    return cachedTransporter;
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = port === 465;

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return cachedTransporter;
}

/**
 * Reset cached transporter (useful if env changes in tests).
 */
export function resetEmailTransporter() {
  cachedTransporter = null;
}

/**
 * Escape HTML special characters before embedding dynamic values into HTML emails.
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFromAddress() {
  return process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || 'no-reply@laundryloop.local';
}

function wrapEmailLayout(heading, bodyHtml) {
  return `
    <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 560px; margin: 0 auto; line-height: 1.5;">
      <h2 style="color: #0f172a; margin-bottom: 12px;">${escapeHtml(heading)}</h2>
      ${bodyHtml}
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="font-size: 12px; color: #6b7280;">LaundryLoop – Smart Hostel Laundry Booking System</p>
    </div>
  `;
}

/**
 * Send a transactional email safely.
 * Returns { sent: boolean, reason?: string } and never throws or leaks SMTP secrets.
 */
export async function sendEmail({ to, subject, text, html }) {
  if (!to) {
    return { sent: false, reason: 'Recipient email is missing.' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.info('[EMAIL] SMTP is not configured; skipping email notification.');
    return { sent: false, reason: 'Email service is not configured.' };
  }

  try {
    const info = await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject,
      text,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[EMAIL] Failed to send email notification:', err.message);
    return { sent: false, reason: 'Email delivery failed.' };
  }
}

export async function sendRegistrationEmail(user) {
  const safeName = escapeHtml(user.fullName);
  const safeReg = escapeHtml(user.registerNumber);
  const safeRoom = escapeHtml(`${user.hostelBlock} - ${user.roomNumber}`);

  return sendEmail({
    to: user.email,
    subject: 'Welcome to LaundryLoop',
    text: `Hello ${user.fullName}, your LaundryLoop student account (${user.registerNumber}) is ready. Hostel: ${user.hostelBlock} - ${user.roomNumber}.`,
    html: wrapEmailLayout(
      'Welcome to LaundryLoop',
      `
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>Your hostel laundry account has been registered successfully.</p>
        <p><strong>Register Number:</strong> ${safeReg}<br/>
        <strong>Hostel / Room:</strong> ${safeRoom}</p>
        <p>You can now sign in to browse available laundry slots and reserve your wash.</p>
      `
    ),
  });
}

export async function sendBookingConfirmationEmail(user, booking, slot) {
  const safeName = escapeHtml(user.fullName);
  const safeId = escapeHtml(booking.bookingId);
  const safeDate = escapeHtml(booking.bookingDate);
  const safeWindow = slot ? escapeHtml(`${slot.startTime} - ${slot.endTime}`) : 'Scheduled Slot';
  const safeType = escapeHtml(booking.laundryType);

  return sendEmail({
    to: user.email,
    subject: `LaundryLoop Booking Confirmed – ${booking.bookingId}`,
    text: `Hi ${user.fullName}, booking ${booking.bookingId} is confirmed for ${booking.bookingDate} (${slot ? `${slot.startTime}-${slot.endTime}` : ''}). Queue Position: ${booking.queuePosition ?? 'TBD'}. Estimated Wait: ${booking.estimatedDuration} mins.`,
    html: wrapEmailLayout(
      'Booking Confirmed',
      `
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>Your laundry slot has been confirmed.</p>
        <p>
          <strong>Booking ID:</strong> ${safeId}<br/>
          <strong>Date:</strong> ${safeDate}<br/>
          <strong>Time Slot:</strong> ${safeWindow}<br/>
          <strong>Laundry Type:</strong> ${safeType}<br/>
          <strong>Bags:</strong> ${escapeHtml(booking.numberOfBags)}<br/>
          <strong>Queue Position:</strong> ${escapeHtml(booking.queuePosition ?? 'Assigned shortly')}<br/>
          <strong>Estimated Duration:</strong> ~${escapeHtml(booking.estimatedDuration)} minutes
        </p>
      `
    ),
  });
}

export async function sendBookingCancellationEmail(user, booking, slot) {
  const safeName = escapeHtml(user.fullName);
  const safeId = escapeHtml(booking.bookingId);
  const safeDate = escapeHtml(booking.bookingDate);
  const safeWindow = slot ? escapeHtml(`${slot.startTime} - ${slot.endTime}`) : 'Scheduled Slot';

  return sendEmail({
    to: user.email,
    subject: `LaundryLoop Booking Cancelled – ${booking.bookingId}`,
    text: `Hi ${user.fullName}, your booking ${booking.bookingId} for ${booking.bookingDate} (${slot ? `${slot.startTime}-${slot.endTime}` : ''}) has been cancelled and the slot capacity has been released.`,
    html: wrapEmailLayout(
      'Booking Cancelled',
      `
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>Your laundry booking <strong>${safeId}</strong> for <strong>${safeDate}</strong> (${safeWindow}) has been cancelled.</p>
        <p>The slot capacity has been released for other students.</p>
      `
    ),
  });
}

export async function sendReadyForCollectionEmail(user, booking) {
  const safeName = escapeHtml(user.fullName);
  const safeId = escapeHtml(booking.bookingId);

  return sendEmail({
    to: user.email,
    subject: `Laundry Ready for Collection – ${booking.bookingId}`,
    text: `Hi ${user.fullName}, your laundry for booking ${booking.bookingId} is ready for collection. Please bring your booking QR code to the laundry room.`,
    html: wrapEmailLayout(
      'Laundry Ready for Collection',
      `
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>Good news! Your laundry for booking <strong>${safeId}</strong> is ready for collection.</p>
        <p>Please present your active booking QR code at the hostel laundry desk for verified pickup.</p>
      `
    ),
  });
}

export async function sendAnnouncementEmail(recipients, title, message) {
  const validEmails = recipients
    .map((user) => (typeof user === 'string' ? user : user?.email))
    .filter(Boolean);

  if (validEmails.length === 0) {
    return { sent: false, reason: 'No recipients available.' };
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.info('[EMAIL] SMTP is not configured; skipping announcement email.');
    return { sent: false, reason: 'Email service is not configured.' };
  }

  try {
    await transporter.sendMail({
      from: getFromAddress(),
      bcc: validEmails,
      subject: `LaundryLoop Announcement: ${title}`,
      text: `${title}\n\n${message}`,
      html: wrapEmailLayout(
        title,
        `<p>${escapeHtml(message).replace(/\n/g, '<br/>')}</p>`
      ),
    });
    return { sent: true, recipientCount: validEmails.length };
  } catch (err) {
    console.error('[EMAIL] Failed to send announcement email:', err.message);
    return { sent: false, reason: 'Announcement email delivery failed.' };
  }
}
