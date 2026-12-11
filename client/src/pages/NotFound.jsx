import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface px-4 text-center">
      <div className="pointer-events-none absolute inset-0 bg-surface-glow" />

      <div className="relative z-10 max-w-md">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-gradient shadow-glow">
          <Sparkles className="h-7 w-7 text-white" />
        </div>

        <p className="font-display text-display-lg font-bold text-transparent bg-brand-gradient bg-clip-text">404</p>
        <h1 className="mt-2 font-display text-headline-md font-bold text-on-surface">Page Not Found</h1>
        <p className="mt-3 text-body-md text-on-surface-variant">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand-gradient px-6 py-3 text-label-lg font-semibold text-white shadow-glow hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
