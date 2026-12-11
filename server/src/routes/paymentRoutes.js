import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { getPlans, createOrder, verifyPayment, getPaymentHistory } from '../controllers/paymentController.js';

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  message: { success: false, data: null, message: 'Too many payment requests. Please try again later.' },
});

router.use(protect, paymentLimiter);

router.get('/plans', getPlans);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

export default router;
