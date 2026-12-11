import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Download, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react';
import { downloadImage, openInNewTab, buildFilename } from '../utils/downloadImage';

export default function ImageLightbox({
  images = [],
  initialIndex = 0,
  isOpen = false,
  onClose,
  triggerRef = null,
}) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const prevOverflowRef = useRef('');

  useEffect(() => {
    if (isOpen) {
      setIndex(initialIndex);
      setDirection(0);
      setHasNavigated(false);
      setZoomed(false);
      setShowOriginal(false);
      prevOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }, [isOpen, initialIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setDirection(1);
        setHasNavigated(true);
        setIndex((i) => (i + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setDirection(-1);
        setHasNavigated(true);
        setIndex((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length, onClose]);

  const handleExitComplete = () => {
    document.body.style.overflow = prevOverflowRef.current || '';
    if (triggerRef?.current && typeof triggerRef.current.focus === 'function') {
      triggerRef.current.focus();
    }
  };

  const current = images[index] || null;
  const imgId = current?._id || current?.id || index;
  const hasBoth = Boolean(current?.originalUrl && current?.processedUrl);
  const activeUrl = showOriginal
    ? current?.originalUrl
    : current?.processedUrl || current?.originalUrl || current?.src;

  const springTransition = reducedMotion
    ? { duration: 0.12 }
    : { type: 'spring', stiffness: 300, damping: 30 };

  const controlsTransition = reducedMotion
    ? { duration: 0.12 }
    : { delay: 0.1, duration: 0.2 };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isOpen && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title || 'Image preview'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Top Bar */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={controlsTransition}
            className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
          >
            <div className="flex items-center gap-3">
              <span className="font-display text-title-md font-semibold text-white">
                {current.title || current.tool || 'Preview'}
              </span>
              {images.length > 1 && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-label-sm text-on-surface-variant">
                  {index + 1} / {images.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {hasBoth && (
                <motion.button
                  whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  type="button"
                  onClick={() => setShowOriginal((v) => !v)}
                  className="rounded-full border border-white/15 bg-surface/80 px-3 py-1.5 text-label-sm font-semibold text-white backdrop-blur-md"
                >
                  {showOriginal ? 'Result' : 'Original'}
                </motion.button>
              )}

              <motion.button
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md"
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </motion.button>

              {activeUrl && (
                <>
                  <motion.button
                    whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                    type="button"
                    onClick={() => openInNewTab(activeUrl)}
                    aria-label="Open in new tab"
                    title="Open in new tab"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </motion.button>

                  <motion.button
                    whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                    type="button"
                    disabled={downloading}
                    onClick={async () => {
                      if (downloading) return;
                      setDownloading(true);
                      try {
                        await downloadImage(
                          activeUrl,
                          buildFilename(current.tool || 'preview', imgId, activeUrl)
                        );
                      } finally {
                        setDownloading(false);
                      }
                    }}
                    aria-label="Download image"
                    title="Download image"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" />
                  </motion.button>
                </>
              )}

              <motion.button
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>

          {/* Prev / Next Arrows */}
          {images.length > 1 && (
            <>
              <motion.button
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={controlsTransition}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDirection(-1);
                  setHasNavigated(true);
                  setIndex((i) => (i - 1 + images.length) % images.length);
                }}
                aria-label="Previous image"
                className="fixed left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md"
              >
                <ChevronLeft className="h-5 w-5" />
              </motion.button>

              <motion.button
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={controlsTransition}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDirection(1);
                  setHasNavigated(true);
                  setIndex((i) => (i + 1) % images.length);
                }}
                aria-label="Next image"
                className="fixed right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-surface/80 text-white backdrop-blur-md"
              >
                <ChevronRight className="h-5 w-5" />
              </motion.button>
            </>
          )}

          {/* Main Preview Image */}
          <motion.div
            key={hasNavigated ? imgId : 'shared'}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : hasNavigated
                ? { opacity: 0, x: direction * 40 }
                : { opacity: 0.8, scale: 0.96 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, x: 0, scale: zoomed ? 1.25 : 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94 }
            }
            transition={springTransition}
            onClick={onClose}
            className="relative z-10 flex max-h-[82vh] max-w-[90vw] cursor-zoom-out items-center justify-center"
          >
            <motion.img
              layoutId={!reducedMotion && !hasNavigated ? `lightbox-${imgId}` : undefined}
              src={activeUrl}
              alt={current.title || 'Preview'}
              transition={springTransition}
              className="max-h-[82vh] max-w-[90vw] rounded-lg object-contain shadow-card"
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
