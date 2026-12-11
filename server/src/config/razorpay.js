import Razorpay from 'razorpay';

export function getRazorpayInstance() {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    const err = new Error('Razorpay is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  return new Razorpay({ key_id, key_secret });
}
