import crypto from 'crypto';
import mongoose from 'mongoose';
import { getRazorpayInstance } from '../config/razorpay.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';

export const PLANS = {
  starter: {
    id: 'starter',
    name: 'Starter',
    credits: 50,
    amountInr: 99,
    description: 'Great for students and casual creators.',
    features: ['50 editing credits', 'AI Background Removal', 'High-speed Cloudinary CDN', 'One-click downloads'],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    credits: 200,
    amountInr: 299,
    description: 'Built for e-commerce sellers & bloggers.',
    features: ['200 editing credits', 'Priority AI processing', 'Full library history', 'Razorpay instant top-up'],
    popular: true,
  },
  business: {
    id: 'business',
    name: 'Business',
    credits: 600,
    amountInr: 799,
    description: 'High-volume editing for growing stores.',
    features: ['600 editing credits', 'Lowest cost per edit', 'Unlimited library retention', 'Dedicated support'],
  },
};

function timingSafeHexEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function claimAndCreditOrder({ razorpayOrderId, userId, razorpayPaymentId, razorpaySignature }) {
  const filter = { razorpayOrderId, status: 'created' };
  if (userId) filter.user = userId;

  const session = await mongoose.startSession();
  try {
    let creditedUser = null;
    let claimedTx = null;

    await session.withTransaction(async () => {
      claimedTx = await Transaction.findOneAndUpdate(
        filter,
        {
          status: 'paid',
          razorpayPaymentId: razorpayPaymentId || '',
          razorpaySignature: razorpaySignature || '',
        },
        { new: true, session }
      );

      if (claimedTx) {
        creditedUser = await User.findByIdAndUpdate(
          claimedTx.user,
          { $inc: { credits: claimedTx.credits } },
          { new: true, session }
        );
      }
    });

    if (!claimedTx) {
      const existingUser = userId ? await User.findById(userId) : null;
      return { alreadyProcessed: true, credits: existingUser?.credits ?? null };
    }

    return { alreadyProcessed: false, credits: creditedUser?.credits ?? null };
  } finally {
    await session.endSession();
  }
}

export function getPlans(req, res) {
  res.status(200).json({
    success: true,
    data: { plans: Object.values(PLANS) },
    message: 'Plans fetched',
  });
}

export async function createOrder(req, res, next) {
  try {
    const { planId } = req.body;
    const plan = PLANS[planId];
    if (!plan) {
      return res.status(400).json({ success: false, data: null, message: 'Invalid planId' });
    }

    const razorpay = getRazorpayInstance();
    const receipt = `px_${req.user._id.toString().slice(-8)}_${Date.now().toString(36)}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: plan.amountInr * 100,
      currency: 'INR',
      receipt,
    });

    await Transaction.create({
      user: req.user._id,
      type: 'purchase',
      plan: plan.name,
      credits: plan.credits,
      amount: plan.amountInr,
      razorpayOrderId: order.id,
      status: 'created',
    });

    res.status(201).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        plan,
      },
      message: 'Order created',
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, data: null, message: 'Missing payment verification fields' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ success: false, data: null, message: 'Invalid payment signature' });
    }

    const result = await claimAndCreditOrder({
      razorpayOrderId: razorpay_order_id,
      userId: req.user._id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    res.status(200).json({
      success: true,
      data: {
        credits: result.credits,
        alreadyProcessed: result.alreadyProcessed,
      },
      message: result.alreadyProcessed ? 'Payment already verified' : 'Payment verified and credits added',
    });
  } catch (err) {
    next(err);
  }
}

export async function handleWebhook(req, res) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      return res.status(400).json({ success: false, data: null, message: 'Missing webhook signature or secret' });
    }

    const expected = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex');
    if (!timingSafeHexEqual(expected, signature)) {
      return res.status(400).json({ success: false, data: null, message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(req.body.toString('utf8'));
    if (event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity;
      if (payment?.order_id) {
        await claimAndCreditOrder({
          razorpayOrderId: payment.order_id,
          userId: null,
          razorpayPaymentId: payment.id,
          razorpaySignature: signature,
        });
      }
    }

    res.status(200).json({ success: true, data: null, message: 'Webhook processed' });
  } catch {
    res.status(400).json({ success: false, data: null, message: 'Webhook error' });
  }
}

export async function getPaymentHistory(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Transaction.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        transactions,
        total,
        page,
        limit,
        hasMore: skip + transactions.length < total,
      },
      message: 'Payment history fetched',
    });
  } catch (err) {
    next(err);
  }
}
