import express from 'express';
import { protect } from '../middleware/auth.js';
import { chatbotMessage, createTicket, getHistory } from '../controllers/chatbotController.js';

const router = express.Router();
router.use(protect);

router.post('/message', chatbotMessage);
router.post('/create-ticket', createTicket);
router.get('/history/:ticketId', getHistory);

export default router;
