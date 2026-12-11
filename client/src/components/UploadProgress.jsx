import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, AlertCircle, X, RotateCcw } from 'lucide-react';
import UploadZone from './UploadZone';
import api from '../services/api';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export default function UploadProgress({ onComplete }) {
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = useState('idle'); // idle | uploading | almost-ready | success | error
  const [progress, setProgress] = useState(0);
  const [fileMeta, setFileMeta] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const abortRef = useRef(null);
  const lastFileRef = useRef(null);
  const previewUrlRef = useRef('');

  const revokePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
      setPreviewUrl('');
    }
  };

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      revokePreview();
    };
  }, []);

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    revokePreview();
    lastFileRef.current = null;
    setFileMeta(null);
    setProgress(0);
    setErrorMsg('');
    setStatus('idle');
  };

  const startUpload = async (file) => {
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setFileMeta({ name: file.name, size: file.size });
      setErrorMsg('Invalid file type. Please choose a JPG, PNG, or WebP image.');
      setStatus('error');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setFileMeta({ name: file.name, size: file.size });
      setErrorMsg('File is too large. Maximum allowed size is 10 MB.');
      setStatus('error');
      return;
    }

    lastFileRef.current = file;
    revokePreview();
    const objUrl = URL.createObjectURL(file);
    previewUrlRef.current = objUrl;
    setPreviewUrl(objUrl);
    setFileMeta({ name: file.name, size: file.size });
    setProgress(0);
    setErrorMsg('');
    setStatus('uploading');

    const controller = new AbortController();
    abortRef.current = controller;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        signal: controller.signal,
        onUploadProgress: (evt) => {
          if (!evt.total) return;
          const rawPct = Math.round((evt.loaded * 100) / evt.total);
          const capped = Math.min(97, rawPct);
          setProgress((prev) => Math.max(prev, capped));
          if (rawPct >= 97) {
            setStatus('almost-ready');
          }
        },
      });

      const uploadedImage = res.data?.data?.image;
      setProgress(100);
      setStatus('success');

      setTimeout(() => {
        onComplete?.(uploadedImage);
      }, 400);
    } catch (err) {
      if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
        return;
      }
      setErrorMsg(err.response?.data?.message || 'Upload failed. Please try again.');
      setStatus('error');
    }
  };

  const statusLabel =
    status === 'uploading'
      ? `Uploading your image... ${progress}%`
      : status === 'almost-ready'
      ? 'Almost ready...'
      : status === 'success'
      ? 'Upload complete'
      : status === 'error'
      ? errorMsg
      : '';

  return (
    <div className="min-h-[14rem]">
      <div className="sr-only" aria-live="polite">
        {statusLabel}
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' ? (
          <motion.div
            key="idle"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <UploadZone onFileSelect={startUpload} />
          </motion.div>
        ) : (
          <motion.div
            key="progress"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-[14rem] flex-col justify-center rounded-lg border border-white/10 bg-surface-container/80 p-6 backdrop-blur-xl"
          >
            <div className="flex items-center gap-4">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt={fileMeta?.name || 'Upload preview'}
                  className={`h-16 w-16 shrink-0 rounded-md border border-white/10 object-cover ${
                    status === 'uploading' || status === 'almost-ready'
                      ? reducedMotion
                        ? 'opacity-75'
                        : 'animate-pulse opacity-75'
                      : 'opacity-100'
                  }`}
                />
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-title-md font-semibold text-on-surface">
                  {fileMeta?.name}
                </p>
                {fileMeta?.size && (
                  <p className="text-label-md text-on-surface-variant">
                    {(fileMeta.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                )}
              </div>

              {(status === 'uploading' || status === 'almost-ready') && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Cancel upload"
                  className="inline-flex items-center gap-1 rounded-md border border-outline bg-surface-container-high px-3 py-1.5 text-label-sm text-on-surface-variant hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              )}

              {status === 'success' && (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
                  animate={reducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                  className="text-success"
                >
                  <CheckCircle2 className="h-7 w-7" />
                </motion.div>
              )}

              {status === 'error' && <AlertCircle className="h-7 w-7 shrink-0 text-error" />}
            </div>

            {/* Progress Bar */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-label-md">
                <span className={status === 'error' ? 'text-error' : 'text-on-surface'}>
                  {statusLabel}
                </span>
                {status !== 'error' && (
                  <span className="font-semibold text-gradient-cyan">{progress}%</span>
                )}
              </div>

              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${status === 'error' ? 100 : progress}%` }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className={`h-full rounded-full ${
                    status === 'error'
                      ? 'bg-error'
                      : status === 'almost-ready' && !reducedMotion
                      ? 'animate-shimmer bg-brand-shimmer bg-[length:200%_auto]'
                      : 'bg-brand-gradient'
                  }`}
                />
              </div>
            </div>

            {status === 'error' && (
              <div className="mt-5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-md border border-outline bg-surface-container-high px-4 py-2 text-label-md text-on-surface"
                >
                  Cancel
                </button>
                {lastFileRef.current && (
                  <button
                    type="button"
                    onClick={() => startUpload(lastFileRef.current)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-brand-gradient px-4 py-2 text-label-md font-semibold text-white shadow-glow"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
