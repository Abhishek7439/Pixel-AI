import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PricingCard({
  name,
  credits,
  price,
  description,
  features = [],
  popular = false,
  ctaLabel = 'Choose Plan',
  onSelect = null,
}) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className={`relative flex flex-col justify-between rounded-lg border p-6 backdrop-blur-xl transition-all duration-200 ${
        popular
          ? 'border-primary/60 bg-surface-container/90 shadow-glow-lg'
          : 'border-white/[0.08] bg-surface-container/75 hover:border-primary/40 hover:shadow-glow'
      }`}
    >
      {popular && (
        <span className="absolute -top-3 right-6 rounded-full border border-accent/40 bg-accent px-3 py-0.5 text-label-sm font-bold text-on-accent shadow-md">
          Most Popular
        </span>
      )}

      <div>
        <h3 className="font-display text-title-lg font-semibold text-on-surface">{name}</h3>
        <p className="mt-1 text-body-md text-on-surface-variant">{description}</p>

        <div className="mt-5 flex items-baseline gap-1.5">
          <span className="font-display text-headline-lg font-bold text-on-surface">
            {price === 0 ? 'Free' : `₹${price}`}
          </span>
          {price > 0 && <span className="text-body-md text-on-surface-variant">/ one-time</span>}
        </div>

        <p className="mt-1 text-label-lg font-semibold text-gradient-cyan">{credits} Credits</p>

        <ul className="mt-6 flex flex-col gap-3">
          {features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5 text-body-md text-on-surface-variant">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          className={`mt-8 w-full rounded-md px-4 py-2.5 text-label-lg font-semibold transition-all duration-200 ${
            popular
              ? 'bg-brand-gradient text-white shadow-glow hover:brightness-110'
              : 'border border-outline bg-surface-container-high text-on-surface hover:border-primary/50'
          }`}
        >
          {ctaLabel}
        </button>
      ) : (
        <Link
          to="/login"
          className={`mt-8 inline-flex w-full items-center justify-center rounded-md px-4 py-2.5 text-label-lg font-semibold transition-all duration-200 ${
            popular
              ? 'bg-brand-gradient text-white shadow-glow hover:brightness-110'
              : 'border border-outline bg-surface-container-high text-on-surface hover:border-primary/50'
          }`}
        >
          {ctaLabel}
        </Link>
      )}
    </motion.div>
  );
}
