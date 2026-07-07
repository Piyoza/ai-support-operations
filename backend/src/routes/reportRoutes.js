import express from 'express';
import { generateReport, getReports, exportReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getReports);
router.post('/generate', generateReport);
router.get('/:id/export', exportReport);

export default router;
