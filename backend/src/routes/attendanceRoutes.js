import express from 'express';
import { clockIn, clockOut, getCurrentSession, getHistory } from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/clock-in', clockIn);
router.post('/clock-out', clockOut);
router.get('/current-session', getCurrentSession);
router.get('/history', getHistory);

export default router;
