import { Router } from 'express';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  sendAnnouncement,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { mongoIdParamValidator, announcementValidator } from '../validators/authValidator.js';

const router = Router();

router.use(protect);

router.get('/', getNotifications);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/:id/read', mongoIdParamValidator, validateRequest, markNotificationRead);
router.post(
  '/announcements',
  authorizeRoles('admin'),
  announcementValidator,
  validateRequest,
  sendAnnouncement
);

export default router;
