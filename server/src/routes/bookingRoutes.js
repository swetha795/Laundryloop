import { Router } from 'express';
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  generateQrForBooking,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { mongoIdParamValidator } from '../validators/authValidator.js';
import {
  createBookingValidator,
  updateBookingStatusValidator,
  listBookingsQueryValidator,
} from '../validators/bookingValidator.js';

const router = Router();

router.use(protect);

router.post('/', authorizeRoles('student'), createBookingValidator, validateRequest, createBooking);
router.get('/', listBookingsQueryValidator, validateRequest, getBookings);
router.get('/:id', mongoIdParamValidator, validateRequest, getBookingById);
router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  updateBookingStatusValidator,
  validateRequest,
  updateBookingStatus
);
router.patch('/:id/cancel', mongoIdParamValidator, validateRequest, cancelBooking);
router.post('/:id/qr', mongoIdParamValidator, validateRequest, generateQrForBooking);

export default router;
