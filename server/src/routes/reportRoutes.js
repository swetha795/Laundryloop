import { Router } from 'express';
import { getReports, getMonthlyReports } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/', getReports);
router.get('/monthly', getMonthlyReports);

export default router;
