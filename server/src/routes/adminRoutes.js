import { Router } from 'express';
import { getDashboardSummary } from '../controllers/adminController.js';
import { sendAnnouncement } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { announcementValidator } from '../validators/authValidator.js';
import reportRoutes from './reportRoutes.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardSummary);
router.post('/announcements', announcementValidator, validateRequest, sendAnnouncement);
router.use('/reports', reportRoutes);

export default router;
