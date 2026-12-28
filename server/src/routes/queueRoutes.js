import { Router } from 'express';
import { getQueue, getQueueByBookingId } from '../controllers/queueController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getQueue);
router.get('/:bookingId', getQueueByBookingId);

export default router;
