import express from 'express';
import { analyzeRequest, getAIInsights, generateHandover } from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/insights', authorize('admin'), getAIInsights);
router.post('/handover', generateHandover);
router.post('/analyze/:id', analyzeRequest);

export default router;
