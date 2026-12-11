import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { googleAuth, getMe, logout, deleteMe, getStats } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, data: null, message: 'Too many auth attempts, please try again later.' },
});

router.post('/google', authLimiter, googleAuth);
router.get('/me', protect, getMe);
router.get('/stats', protect, getStats);
router.post('/logout', protect, logout);
router.delete('/me', protect, deleteMe);

export default router;
