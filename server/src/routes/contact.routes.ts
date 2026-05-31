import { Router } from 'express';
import {
  submitContact, getMessages, updateMessageStatus,
  subscribe, unsubscribe, getSubscribers, getDashboardStats
} from '../controllers/contact.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/contact', submitContact);
router.post('/newsletter/subscribe', subscribe);
router.get('/newsletter/unsubscribe/:token', unsubscribe);

// Admin
router.get('/admin/messages', authenticate, requireAdmin, getMessages);
router.put('/admin/messages/:id/status', authenticate, requireAdmin, updateMessageStatus);
router.get('/admin/subscribers', authenticate, requireAdmin, getSubscribers);
router.get('/admin/stats', authenticate, requireAdmin, getDashboardStats);

export default router;
