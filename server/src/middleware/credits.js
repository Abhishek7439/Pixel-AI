import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

export async function reserveCredits(userId, cost) {
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, credits: { $gte: cost } },
    { $inc: { credits: -cost } },
    { new: true }
  );

  if (!updatedUser) {
    const err = new Error('Insufficient credits. Please purchase more credits to continue.');
    err.statusCode = 402;
    throw err;
  }

  return updatedUser;
}

export async function refundCredits(userId, cost, reason = 'Processing failed') {
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId },
    { $inc: { credits: cost } },
    { new: true }
  );

  await Transaction.create({
    user: userId,
    type: 'refund',
    credits: cost,
    plan: reason.slice(0, 80),
    amount: 0,
    status: 'paid',
  });

  return updatedUser;
}

export async function logUsage(userId, cost, tool) {
  await Transaction.create({
    user: userId,
    type: 'usage',
    credits: -cost,
    plan: tool,
    amount: 0,
    status: 'paid',
  });
}
