import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  registerStudent,
  loginStudent,
  loginAdmin,
  getCurrentUser,
  logoutUser,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import {
  registerValidator,
  loginValidator,
  adminLoginValidator,
} from '../validators/authValidator.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

router.post('/register', authLimiter, registerValidator, validateRequest, registerStudent);
router.post('/login', authLimiter, loginValidator, validateRequest, loginStudent);
router.post('/admin/login', authLimiter, adminLoginValidator, validateRequest, loginAdmin);
router.get('/me', protect, getCurrentUser);
router.post('/logout', protect, logoutUser);

export default router;
