import { Router } from 'express';
import {
  getStudents,
  getStudentById,
  updateStudent,
  updateStudentStatus,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import {
  mongoIdParamValidator,
  updateStudentValidator,
  updateStudentStatusValidator,
} from '../validators/authValidator.js';

const router = Router();

router.use(protect);

router.get('/', authorizeRoles('admin'), getStudents);
router.get('/:id', mongoIdParamValidator, validateRequest, getStudentById);
router.patch('/:id', updateStudentValidator, validateRequest, updateStudent);
router.patch(
  '/:id/status',
  authorizeRoles('admin'),
  updateStudentStatusValidator,
  validateRequest,
  updateStudentStatus
);

export default router;
