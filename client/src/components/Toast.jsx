import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const variantStyles = {
  success: {
    border: 'border-success/40',
    bg: 'bg-surface-container/95',
    icon: CheckCircle2,
    iconColor: 'text-success',
  },
  error: {
    border: 'border-error/40',
    bg: 'bg-surface-container/95',
    icon: AlertCircle,
    iconColor: 'text-error',
  },
  info: {
    border: 'border-primary/40',
    bg: 'bg-surface-container/95',
    icon: Info,
    iconColor: 'text-gradient-cyan',
  },
};

export default function Toast({ type = 'info', title, message, onClose }) {
  const style = variantStyles[type] || variantStyles.info;
  const Icon = style.icon;

  return (
    <div
      role="status"
      className={`flex w-full max-w-sm items-start gap-3 rounded-lg border ${style.border} ${style.bg} p-4 shadow-card backdrop-blur-xl`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-display text-label-lg font-semibold text-on-surface">{title}</p>}
        {message && <p className="mt-0.5 text-body-md text-on-surface-variant">{message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm p-1 text-on-surface-variant hover:bg-surface-container-high hover:text-white"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
