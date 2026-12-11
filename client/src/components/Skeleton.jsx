export default function Skeleton({ variant = 'card', className = '' }) {
  if (variant === 'image') {
    return (
      <div className={`overflow-hidden rounded-lg border border-white/[0.08] bg-surface-container/75 ${className}`}>
        <div className="aspect-[4/3] w-full animate-pulse bg-surface-container-high" />
        <div className="space-y-3 p-4">
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface-container-high" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-surface-container-high" />
          <div className="mt-4 flex gap-2">
            <div className="h-8 flex-1 animate-pulse rounded-md bg-surface-container-high" />
            <div className="h-8 w-8 animate-pulse rounded-md bg-surface-container-high" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'text') {
    return <div className={`h-4 w-full animate-pulse rounded bg-surface-container-high ${className}`} />;
  }

  return (
    <div className={`rounded-lg border border-white/[0.08] bg-surface-container/75 p-6 ${className}`}>
      <div className="mb-4 h-11 w-11 animate-pulse rounded-md bg-surface-container-high" />
      <div className="h-5 w-1/2 animate-pulse rounded bg-surface-container-high" />
      <div className="mt-3 space-y-2">
        <div className="h-3.5 w-full animate-pulse rounded bg-surface-container-high" />
        <div className="h-3.5 w-4/5 animate-pulse rounded bg-surface-container-high" />
      </div>
    </div>
  );
}
