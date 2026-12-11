import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, CheckCircle2, XCircle, Receipt, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PricingCard from '../components/PricingCard';
import Modal from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Billing() {
  const { user, updateCredits } = useAuth();
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [successModal, setSuccessModal] = useState(null);
  const [failureModal, setFailureModal] = useState(null);

  const fetchBillingData = useCallback(async () => {
    try {
      const [plansRes, historyRes] = await Promise.all([
        api.get('/payments/plans'),
        api.get('/payments/history?page=1&limit=20'),
      ]);
      setPlans(plansRes.data?.data?.plans || []);
      setHistory(historyRes.data?.data?.transactions || []);
    } catch {
      toast.error('Failed to load billing details');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  const handlePurchase = async (plan) => {
    setProcessingPlan(plan.id);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Failed to load Razorpay Checkout');
        return;
      }

      const orderRes = await api.post('/payments/create-order', { planId: plan.id });
      const { orderId, amount, currency, keyId } = orderRes.data.data;

      const options = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'Pixel AI',
        description: `${plan.name} Pack (${plan.credits} Credits)`,
        order_id: orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#7C3AED' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            const newCredits = verifyRes.data?.data?.credits;
            if (typeof newCredits === 'number') {
              updateCredits(newCredits);
            }
            confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
            setSuccessModal({ plan: plan.name, credits: plan.credits });
            toast.success(`${plan.credits} credits added!`);
            fetchBillingData();
          } catch (err) {
            const msg = err.response?.data?.message || 'Payment verification failed';
            setFailureModal(msg);
            toast.error(msg);
          }
        },
        modal: {
          ondismiss: () => {
            setFailureModal('Checkout was cancelled before payment completed.');
            toast.error('Checkout cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        const msg = resp.error?.description || 'Payment failed. Please try again.';
        setFailureModal(msg);
        toast.error(msg);
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate checkout');
    } finally {
      setProcessingPlan(null);
    }
  };

  return (
    <>
      {/* Credit Balance Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 flex flex-col justify-between gap-4 rounded-xl border border-primary/40 bg-surface-container/80 p-6 shadow-glow backdrop-blur-xl sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-label-md uppercase tracking-wider text-on-surface-variant">Available Balance</p>
              <div className="mt-1 flex items-center gap-2.5">
                <Sparkles className="h-6 w-6 text-gradient-cyan" />
                <span className="font-display text-headline-lg font-bold text-on-surface">
                  {user?.credits ?? 0} Credits
                </span>
              </div>
            </div>
            <p className="text-body-md text-on-surface-variant">
              Credits never expire. Razorpay is running in <span className="text-gradient-cyan">Test Mode</span>.
            </p>
          </motion.div>

          {/* Plans */}
          <section className="mb-12">
            <h2 className="mb-5 font-display text-title-lg font-semibold text-on-surface">Top Up Credits</h2>
            {loading ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {plans.map((plan) => (
                  <PricingCard
                    key={plan.id}
                    name={plan.name}
                    credits={plan.credits}
                    price={plan.amountInr}
                    description={plan.description}
                    features={plan.features}
                    popular={Boolean(plan.popular)}
                    ctaLabel={processingPlan === plan.id ? 'Opening Checkout...' : `Buy ${plan.name}`}
                    onSelect={() => handlePurchase(plan)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Payment History */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-gradient-cyan" />
              <h2 className="font-display text-title-lg font-semibold text-on-surface">Transaction History</h2>
            </div>

            <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-surface-container/75 backdrop-blur-xl">
              <table className="w-full text-left text-body-md">
                <thead className="border-b border-white/[0.08] text-label-md text-on-surface-variant">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Plan / Detail</th>
                    <th className="px-4 py-3">Credits</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-on-surface-variant">
                        No transactions yet.
                      </td>
                    </tr>
                  ) : (
                    history.map((tx) => (
                      <tr key={tx._id} className="hover:bg-surface-container-high/40">
                        <td className="px-4 py-3 text-on-surface-variant">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 capitalize">{tx.type}</td>
                        <td className="px-4 py-3">{tx.plan || '-'}</td>
                        <td
                          className={`px-4 py-3 font-semibold ${
                            tx.credits >= 0 ? 'text-success' : 'text-on-surface-variant'
                          }`}
                        >
                          {tx.credits >= 0 ? `+${tx.credits}` : tx.credits}
                        </td>
                        <td className="px-4 py-3">{tx.amount > 0 ? `₹${tx.amount}` : '—'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-label-sm capitalize ${
                              tx.status === 'paid'
                                ? 'bg-success/15 text-success'
                                : tx.status === 'failed'
                                ? 'bg-error/15 text-error'
                                : 'bg-warning/15 text-warning'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

      {/* Success Modal */}
      <Modal isOpen={Boolean(successModal)} onClose={() => setSuccessModal(null)} title="Payment Successful">
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="mb-3 h-12 w-12 text-success" />
          <p className="font-display text-title-lg font-semibold text-on-surface">
            +{successModal?.credits} Credits Added!
          </p>
          <p className="mt-1 text-body-md text-on-surface-variant">
            Your {successModal?.plan} pack is active and ready to use.
          </p>
          <button
            type="button"
            onClick={() => setSuccessModal(null)}
            className="mt-6 w-full rounded-md bg-brand-gradient px-4 py-2.5 text-label-lg font-semibold text-white shadow-glow"
          >
            Continue Editing
          </button>
        </div>
      </Modal>

      {/* Failure Modal */}
      <Modal isOpen={Boolean(failureModal)} onClose={() => setFailureModal(null)} title="Payment Not Completed">
        <div className="flex flex-col items-center text-center">
          <XCircle className="mb-3 h-12 w-12 text-error" />
          <p className="text-body-md text-on-surface-variant">{failureModal}</p>
          <button
            type="button"
            onClick={() => setFailureModal(null)}
            className="mt-6 w-full rounded-md border border-outline bg-surface-container-high px-4 py-2.5 text-label-lg font-semibold text-on-surface"
          >
            Close
          </button>
        </div>
      </Modal>
    </>
  );
}
