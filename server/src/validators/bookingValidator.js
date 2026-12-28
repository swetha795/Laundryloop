import { body, param, query } from 'express-validator';
import { BOOKING_STATUSES, LAUNDRY_TYPES } from '../models/Booking.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const createSlotValidator = [
  body('date')
    .isString()
    .trim()
    .matches(DATE_REGEX)
    .withMessage('Date must be in YYYY-MM-DD format.'),
  body('startTime')
    .isString()
    .trim()
    .matches(TIME_REGEX)
    .withMessage('Start time must be in 24-hour HH:mm format.'),
  body('endTime')
    .isString()
    .trim()
    .matches(TIME_REGEX)
    .withMessage('End time must be in 24-hour HH:mm format.')
    .custom((value, { req }) => {
      if (value <= req.body.startTime) {
        throw new Error('End time must be later than start time.');
      }
      return true;
    }),
  body('capacity')
    .isInt({ min: 1, max: 200 })
    .withMessage('Capacity must be an integer between 1 and 200.')
    .toInt(),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean.'),
];

export const updateSlotValidator = [
  param('id').isMongoId().withMessage('Invalid slot ID.'),
  body('date')
    .optional()
    .isString()
    .trim()
    .matches(DATE_REGEX)
    .withMessage('Date must be in YYYY-MM-DD format.'),
  body('startTime')
    .optional()
    .isString()
    .trim()
    .matches(TIME_REGEX)
    .withMessage('Start time must be in 24-hour HH:mm format.'),
  body('endTime')
    .optional()
    .isString()
    .trim()
    .matches(TIME_REGEX)
    .withMessage('End time must be in 24-hour HH:mm format.'),
  body('capacity')
    .optional()
    .isInt({ min: 1, max: 200 })
    .withMessage('Capacity must be an integer between 1 and 200.')
    .toInt(),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean.'),
];

export const createBookingValidator = [
  body('slotId')
    .isMongoId()
    .withMessage('A valid slotId is required.'),
  body('laundryType')
    .isString()
    .trim()
    .isIn(LAUNDRY_TYPES)
    .withMessage(`Laundry type must be one of: ${LAUNDRY_TYPES.join(', ')}.`),
  body('numberOfBags')
    .isInt({ min: 1, max: 10 })
    .withMessage('Number of bags must be an integer between 1 and 10.')
    .toInt(),
  body('specialInstructions')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Special instructions cannot exceed 300 characters.'),
];

export const updateBookingStatusValidator = [
  param('id').isMongoId().withMessage('Invalid booking ID.'),
  body('status')
    .isString()
    .trim()
    .isIn(BOOKING_STATUSES)
    .withMessage(`Status must be one of: ${BOOKING_STATUSES.join(', ')}.`),
];

export const listBookingsQueryValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
  query('status')
    .optional()
    .isString()
    .trim()
    .isIn(BOOKING_STATUSES)
    .withMessage(`Invalid status filter. Allowed: ${BOOKING_STATUSES.join(', ')}.`),
  query('date')
    .optional()
    .isString()
    .trim()
    .matches(DATE_REGEX)
    .withMessage('Date filter must be in YYYY-MM-DD format.'),
  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Search query cannot exceed 80 characters.'),
];

export const verifyQrValidator = [
  body('qrData')
    .optional()
    .custom((val) => typeof val === 'string' || (val && typeof val === 'object'))
    .withMessage('qrData must be a QR payload string or object.'),
  body('token')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('token must be a non-empty string.'),
  body('qrData').custom((_value, { req }) => {
    if (!req.body.qrData && !req.body.token) {
      throw new Error('Either qrData or token is required for verification.');
    }
    return true;
  }),
];
