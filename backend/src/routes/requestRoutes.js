import express from 'express';
import {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  addComment,
  getDashboardStats,
} from '../controllers/requestController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/stats/dashboard', getDashboardStats);
router.get('/', getRequests);
router.get('/:id', getRequestById);
router.post('/', upload.array('attachments', 5), createRequest);
router.put('/:id', authorize('admin'), updateRequest);
router.patch('/:id', authorize('admin'), updateRequest);
router.post('/:id/comments', addComment);

export default router;
