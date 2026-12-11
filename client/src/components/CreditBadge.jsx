import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CreditBadge({ credits = 10, to = '/billing', className = '' }) {
  const isLow = credits <= 2;

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-label-md font-semibold transition-all duration-150 ${
        isLow
          ? 'border-warning/40 bg-warning/10 text-warning hover:bg-warning/20'
          : 'border-primary/40 bg-primary/15 text-on-primary-container hover:border-primary/70 hover:bg-primary/25'
      } ${className}`}
      title="View credits & billing"
    >
      <Sparkles className="h-3.5 w-3.5 text-gradient-cyan" />
      <span>{credits} Credits</span>
    </Link>
  );
}
