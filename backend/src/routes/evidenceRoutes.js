import express from 'express';
import { uploadEvidence, getEvidence } from '../controllers/evidenceController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);
router.get('/', getEvidence);
router.post('/', upload.single('file'), uploadEvidence);

export default router;
