import { motion } from 'framer-motion';
import { Download, Trash2, Wand2 } from 'lucide-react';

export default function ImageCard({
  id,
  src,
  title = 'Untitled Image',
  tool = 'bg-remove',
  date = 'Just now',
  sizeLabel = null,
  onDownload,
  onReEdit,
  onDelete,
  onPreview,
}) {
  return (
    <div className="group overflow-hidden rounded-lg border border-white/[0.08] bg-surface-container/75 backdrop-blur-xl transition-all duration-200 hover:border-primary/50 hover:shadow-glow">
      <button
        type="button"
        onClick={(e) => onPreview?.(e.currentTarget)}
        className="checkerboard-bg relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden text-left"
        aria-label={`Preview ${title}`}
      >
        <motion.img
          layoutId={id ? `lightbox-${id}` : undefined}
          src={src}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-surface/80 px-2.5 py-0.5 text-label-sm uppercase tracking-wide text-on-surface backdrop-blur-md">
          {tool}
        </span>
      </button>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate font-display text-title-md font-semibold text-on-surface">{title}</h4>
            <p className="mt-0.5 text-label-md text-on-surface-variant">
              {date}
              {sizeLabel ? ` • ${sizeLabel}` : ''}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-surface-container-high px-3 py-2 text-label-md font-semibold text-on-surface transition-colors hover:bg-primary/20 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={onReEdit}
            className="inline-flex items-center justify-center rounded-md border border-outline bg-surface-container-low p-2 text-on-surface-variant transition-colors hover:border-primary/50 hover:text-white"
            aria-label="Re-edit image"
            title="Re-edit"
          >
            <Wand2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center justify-center rounded-md border border-outline bg-surface-container-low p-2 text-on-surface-variant transition-colors hover:border-error/50 hover:bg-error/15 hover:text-error"
            aria-label="Delete image"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
