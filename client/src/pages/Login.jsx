import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck, Zap, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { isAuthenticated, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleSuccess = async (credentialResponse) => {
    try {
      await loginWithGoogle(credentialResponse.credential);
      toast.success('Welcome to Pixel AI!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google sign-in failed');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-surface-glow" />

      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-label-lg text-on-surface-variant transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md rounded-xl border border-white/10 bg-surface-container/85 p-8 text-center shadow-glow-lg backdrop-blur-xl"
      >
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-md bg-brand-gradient shadow-glow">
          <Sparkles className="h-6 w-6 text-white" />
        </div>

        <h1 className="font-display text-headline-md font-bold text-on-surface">Sign in to Pixel AI</h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          Get <span className="font-semibold text-gradient-cyan">10 free credits</span> immediately upon signing in.
        </p>

        <div className="mt-8 flex justify-center">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => toast.error('Google sign-in was cancelled or failed')}
            theme="filled_black"
            size="large"
            shape="pill"
            text="continue_with"
          />
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.08] pt-6 text-label-md text-on-surface-variant">
          <span className="inline-flex items-center justify-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-gradient-cyan" /> One-click AI background removal & edits
          </span>
          <span className="inline-flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-success" /> Secure httpOnly session • No spam
          </span>
        </div>
      </motion.div>
    </div>
  );
}
