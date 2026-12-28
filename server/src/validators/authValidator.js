import { body, param } from 'express-validator';

export const registerValidator = [
  body('fullName')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('registerNumber')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Register number is required.')
    .isLength({ min: 3, max: 40 })
    .withMessage('Register number must be between 3 and 40 characters.')
    .matches(/^[A-Za-z0-9/-]+$/)
    .withMessage('Register number may only contain letters, numbers, hyphens, or slashes.'),
  body('email')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.')
    .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .withMessage('Password must contain at least one letter and one number.'),
  body('hostelBlock')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Hostel block is required.')
    .isLength({ min: 1, max: 30 })
    .withMessage('Hostel block must be at most 30 characters.'),
  body('roomNumber')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Room number is required.')
    .isLength({ min: 1, max: 20 })
    .withMessage('Room number must be at most 20 characters.'),
];

export const loginValidator = [
  body('email')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.'),
];

export const adminLoginValidator = [...loginValidator];

export const updateStudentValidator = [
  param('id').isMongoId().withMessage('Invalid student ID.'),
  body('fullName')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('hostelBlock')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Hostel block must be between 1 and 30 characters.'),
  body('roomNumber')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Room number must be between 1 and 20 characters.'),
];

export const updateStudentStatusValidator = [
  param('id').isMongoId().withMessage('Invalid student ID.'),
  body('isActive')
    .isBoolean({ strict: true })
    .withMessage('isActive must be a boolean (true or false).'),
];

export const mongoIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid identifier format.'),
];

export const announcementValidator = [
  body('title')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Announcement title is required.')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.'),
  body('message')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Announcement message is required.')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Message must be between 5 and 1000 characters.'),
  body('hostelBlock')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Hostel block must be at most 30 characters.'),
  body('sendEmail')
    .optional()
    .isBoolean()
    .withMessage('sendEmail must be a boolean.'),
];
