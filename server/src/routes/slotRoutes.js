import { Router } from 'express';
import {
  getSlots,
  getSlotById,
  createSlot,
  updateSlot,
  deleteSlot,
  generateMonthlySlots,
} from '../controllers/slotController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { mongoIdParamValidator } from '../validators/authValidator.js';
import { createSlotValidator, updateSlotValidator } from '../validators/bookingValidator.js';

const router = Router();

router.use(protect);

router.get('/', getSlots);
router.post('/generate-month', authorizeRoles('admin'), generateMonthlySlots);
router.post('/', authorizeRoles('admin'), createSlotValidator, validateRequest, createSlot);
router.patch('/:id', authorizeRoles('admin'), updateSlotValidator, validateRequest, updateSlot);
router.delete('/:id', authorizeRoles('admin'), mongoIdParamValidator, validateRequest, deleteSlot);

export default router;
