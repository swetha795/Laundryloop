import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { verifyBookingQr } from './controllers/bookingController.js';
import { protect } from './middleware/authMiddleware.js';
import { authorizeRoles } from './middleware/roleMiddleware.js';
import { validateRequest } from './middleware/validationMiddleware.js';
import { verifyQrValidator } from './validators/bookingValidator.js';
import {
  sanitizeRequest,
  notFoundHandler,
  errorHandler,
} from './middleware/errorMiddleware.js';

const app = express();

app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// Strict CORS configuration using CLIENT_URL (supports comma-separated origins)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (Postman, curl, server-to-server) with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
});

// Tighter rate limiter for QR verification endpoint
const qrVerifyLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many QR verification attempts. Please wait a moment and try again.',
  },
});

app.use('/api', apiLimiter);

// Safe JSON body parsing with size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Protect against MongoDB operator injection and prototype pollution
app.use(sanitizeRequest);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'LaundryLoop API is running.',
    data: {
      service: 'laundryloop-api',
      timestamp: new Date().toISOString(),
    },
  });
});

// Core API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Admin-only QR code verification route
app.post(
  '/api/qr/verify',
  qrVerifyLimiter,
  protect,
  authorizeRoles('admin'),
  verifyQrValidator,
  validateRequest,
  verifyBookingQr
);

// 404 and centralized error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
