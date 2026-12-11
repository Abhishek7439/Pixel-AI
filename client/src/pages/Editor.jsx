import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Download,
  Loader2,
  Sparkles,
  AlertTriangle,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  RefreshCw,
  Eraser,
} from 'lucide-react';
import toast from 'react-hot-toast';
import UploadProgress from '../components/UploadProgress';
import { useAuth } from '../hooks/useAuth';
import { useSmoothPreview } from '../hooks/useSmoothPreview';
import api from '../services/api';
import { renderVignette } from '../utils/vignette';
import { FILTER_CONFIG, FILTER_LIST, buildFilterUrl } from '../utils/filterConfig';
import { downloadImage, buildFilename } from '../utils/downloadImage';

const toolTabs = [
  { id: 'bg-remove', label: 'Remove BG', icon: Eraser, cost: 2 },
  { id: 'resize', label: 'Resize', icon: Maximize2, cost: 1 },
  { id: 'compress', label: 'Compress', icon: Minimize2, cost: 1 },
  { id: 'filter', label: 'Filters', icon: SlidersHorizontal, cost: 1 },
  { id: 'convert', label: 'Convert', icon: RefreshCw, cost: 1 },
];

const resizePresets = [
  { label: 'Instagram (1080×1080)', width: 1080, height: 1080, crop: 'fill' },
  { label: 'YouTube (1280×720)', width: 1280, height: 720, crop: 'fill' },
  { label: 'Passport (413×531)', width: 413, height: 531, crop: 'fill' },
];

const formatOptions = ['jpg', 'png', 'webp', 'avif', 'gif'];
const bgSwatches = ['transparent', '#FFFFFF', '#0B0B14', '#7C3AED', '#3B82F6', '#F472B6'];

function buildPreviewUrl(originalUrl, tool, params) {
  if (!originalUrl || !originalUrl.includes('/upload/')) return originalUrl;
  const basePreview = originalUrl.replace('/upload/', '/upload/w_1000,c_limit,q_auto/');
  if (tool === 'filter') {
    return buildFilterUrl(basePreview, params.filter, params.intensity);
  }
  let segment = '';
  if (tool === 'resize') {
    const parts = [`c_${params.crop || 'fit'}`];
    if (params.width > 0) parts.push(`w_${params.width}`);
    if (params.height > 0) parts.push(`h_${params.height}`);
    segment = parts.join(',');
  } else if (tool === 'compress') {
    segment = `q_${params.quality || 70}${params.autoFormat ? ',f_auto' : ''}`;
  } else if (tool === 'convert') {
    segment = `f_${params.format || 'webp'}`;
  }

  if (!segment) return basePreview;
  return basePreview.replace('/upload/', `/upload/${segment}/`);
}

function getDownloadUrl(url, bgColor = 'transparent') {
  if (!url || !url.includes('/upload/')) return url;
  if (bgColor && bgColor !== 'transparent') {
    const hex = bgColor.replace('#', '');
    return url.replace('/upload/', `/upload/fl_attachment,b_rgb:${hex}/`);
  }
  return url.replace('/upload/', '/upload/fl_attachment/');
}

export default function Editor() {
  const { tool = 'bg-remove' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, updateCredits } = useAuth();

  const imageId = searchParams.get('imageId');
  const [image, setImage] = useState(null);
  const [loadingImage, setLoadingImage] = useState(Boolean(imageId));
  const [applying, setApplying] = useState(false);
  const [insufficientCredits, setInsufficientCredits] = useState(false);
  const [savedResult, setSavedResult] = useState(null);

  // Tool states
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [crop, setCrop] = useState('fit');
  const [lockRatio, setLockRatio] = useState(true);
  const [quality, setQuality] = useState(70);
  const [autoFormat, setAutoFormat] = useState(false);
  const [filter, setFilter] = useState('grayscale');
  const [intensity, setIntensity] = useState(FILTER_CONFIG.grayscale.default);
  const [format, setFormat] = useState('webp');
  const [bgColor, setBgColor] = useState('transparent');
  const [showOriginal, setShowOriginal] = useState(false);

  const vignetteCanvasRef = useRef(null);
  const applyRequestIdRef = useRef(0);
  const isVignettePreview = tool === 'filter' && filter === 'vignette' && !showOriginal;

  // Load image from ?imageId
  useEffect(() => {
    setSavedResult(null);
    setShowOriginal(false);
    setInsufficientCredits(false);
    if (!imageId) {
      setImage(null);
      setLoadingImage(false);
      return;
    }
    let active = true;
    setLoadingImage(true);
    api
      .get(`/images/${imageId}`)
      .then((res) => {
        if (active) {
          setImage(res.data?.data?.image || null);
        }
      })
      .catch((err) => {
        if (active) toast.error(err.response?.data?.message || 'Failed to load image');
      })
      .finally(() => {
        if (active) setLoadingImage(false);
      });
    return () => {
      active = false;
    };
  }, [imageId]);

  // Clear saved banner when switching tools
  useEffect(() => {
    setSavedResult(null);
    setShowOriginal(false);
  }, [tool]);

  const currentParams = useMemo(() => {
    if (tool === 'resize') return { width, height, crop, lockRatio };
    if (tool === 'compress') return { quality, autoFormat };
    if (tool === 'filter') return { filter, intensity };
    if (tool === 'convert') return { format };
    return {};
  }, [tool, width, height, crop, lockRatio, quality, autoFormat, filter, intensity, format]);

  const requestedPreviewUrl = useMemo(() => {
    if (!image?.originalUrl) return '';
    if (showOriginal) return image.originalUrl;
    if (savedResult?.processedUrl) return savedResult.processedUrl;
    return buildPreviewUrl(image.originalUrl, tool, currentParams);
  }, [image?.originalUrl, showOriginal, savedResult?.processedUrl, tool, currentParams]);

  const {
    displayedUrl,
    isLoading: previewLoading,
    error: previewError,
    flush: flushPreview,
    retry: retryPreview,
  } = useSmoothPreview(requestedPreviewUrl, 250);

  // Vignette canvas preview
  useEffect(() => {
    if (!isVignettePreview || !image?.originalUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled || !vignetteCanvasRef.current) return;
      const rendered = renderVignette(img, {
        shape: 'radial',
        outerColor: '#000000',
        opacity: intensity / 100,
      });
      const canvas = vignetteCanvasRef.current;
      canvas.width = rendered.width;
      canvas.height = rendered.height;
      canvas.getContext('2d').drawImage(rendered, 0, 0);
    };
    img.src = image.originalUrl;
    return () => {
      cancelled = true;
    };
  }, [isVignettePreview, image?.originalUrl, intensity]);

  const handleSelectFilter = (nextFilterId) => {
    const cfg = FILTER_CONFIG[nextFilterId] || FILTER_CONFIG.grayscale;
    setFilter(cfg.id);
    setIntensity(cfg.default);
    setSavedResult(null);
  };

  const handleWidthChange = (val) => {
    const nextW = Math.max(0, Number(val) || 0);
    setSavedResult(null);
    if (lockRatio && width > 0 && nextW > 0) {
      const ratio = height / width;
      setHeight(Math.max(1, Math.round(nextW * ratio)));
    }
    setWidth(nextW);
  };

  const handleHeightChange = (val) => {
    const nextH = Math.max(0, Number(val) || 0);
    setSavedResult(null);
    if (lockRatio && height > 0 && nextH > 0) {
      const ratio = width / height;
      setWidth(Math.max(1, Math.round(nextH * ratio)));
    }
    setHeight(nextH);
  };

  const handleUploadInEditor = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await api.post('/images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploaded = res.data?.data?.image;
      setSearchParams({ imageId: uploaded._id });
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleApply = async () => {
    if (!image?._id || applying) return;
    if (tool === 'resize' && (width < 1 || height < 1)) {
      toast.error('Width and height must be at least 1 px.');
      return;
    }

    const reqId = ++applyRequestIdRef.current;
    setApplying(true);
    setInsufficientCredits(false);

    try {
      const endpoint = tool === 'bg-remove' ? '/images/remove-bg' : `/images/${tool}`;
      const payload = tool === 'bg-remove' ? { imageId: image._id } : { imageId: image._id, ...currentParams };
      const res = await api.post(endpoint, payload);

      if (reqId !== applyRequestIdRef.current) return;

      const { image: newImg, credits } = res.data.data;
      setSavedResult(newImg);
      setShowOriginal(false);
      updateCredits(Math.max(0, credits));
      toast.success(
        tool === 'bg-remove' ? 'Background removed! 2 credits used.' : `${tool} applied! 1 credit used.`
      );
    } catch (err) {
      if (reqId !== applyRequestIdRef.current) return;
      if (err.response?.status === 402) {
        setInsufficientCredits(true);
        toast.error('Insufficient credits');
      } else {
        const msg = err.response?.data?.message || 'Failed to apply edit';
        toast.error(
          tool === 'bg-remove' ? `${msg} Your 2 credits were refunded.` : `${msg} Your credit was refunded.`
        );
      }
    } finally {
      if (reqId === applyRequestIdRef.current) {
        setApplying(false);
      }
    }
  };

  const activeTab = toolTabs.find((t) => t.id === tool) || toolTabs[0];
  const activeFilterCfg = FILTER_CONFIG[filter] || FILTER_CONFIG.grayscale;

  const sizeDiff =
    savedResult?.originalSize && savedResult?.processedSize
      ? savedResult.originalSize - savedResult.processedSize
      : null;
  const sizeSavedPct =
    sizeDiff !== null && savedResult?.originalSize > 0
      ? Math.round((sizeDiff / savedResult.originalSize) * 100)
      : null;

  return (
    <>
      {/* Tool Tabs */}
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
            {toolTabs.map((t) => {
              const Icon = t.icon;
              const active = t.id === tool;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate(`/editor/${t.id}${imageId ? `?imageId=${imageId}` : ''}`)}
                  className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-label-lg font-medium transition-all ${
                    active
                      ? 'bg-primary text-white shadow-glow'
                      : 'border border-outline bg-surface-container text-on-surface-variant hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {insufficientCredits && (
            <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-warning">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span className="text-body-md font-medium">
                  You don&apos;t have enough credits for this edit.
                </span>
              </div>
              <Link
                to="/billing"
                className="rounded-md bg-brand-gradient px-4 py-2 text-label-md font-semibold text-white shadow-glow"
              >
                Buy Credits
              </Link>
            </div>
          )}

          {loadingImage ? (
            <div className="flex h-80 items-center justify-center rounded-lg border border-white/[0.08] bg-surface-container/60">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !image ? (
            <UploadProgress
              onComplete={(uploaded) => {
                setSearchParams({ imageId: uploaded._id });
                toast.success('Image uploaded!');
              }}
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Canvas Preview */}
              <div className="lg:col-span-2">
                <div
                  className={`relative flex min-h-[22.5rem] items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] p-4 ${
                    tool === 'bg-remove' && bgColor !== 'transparent' && !showOriginal ? '' : 'checkerboard-bg'
                  }`}
                  style={
                    tool === 'bg-remove' && bgColor !== 'transparent' && !showOriginal
                      ? { backgroundColor: bgColor }
                      : undefined
                  }
                >
                  {isVignettePreview ? (
                    <canvas ref={vignetteCanvasRef} className="max-h-[32.5rem] w-auto rounded object-contain" />
                  ) : displayedUrl ? (
                    <img
                      src={displayedUrl}
                      alt="Editor preview"
                      className={`max-h-[32.5rem] w-auto rounded object-contain transition-opacity duration-150 ${
                        previewLoading ? 'opacity-85' : 'opacity-100'
                      }`}
                    />
                  ) : (
                    <div className="h-64 w-full animate-pulse rounded bg-surface-container-high" />
                  )}

                  {previewError && !isVignettePreview && (
                    <button
                      type="button"
                      onClick={retryPreview}
                      className="absolute left-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-surface/90 px-3 py-1 text-label-sm text-warning backdrop-blur-md hover:border-warning"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Preview failed, retry</span>
                    </button>
                  )}

                  {previewLoading && !isVignettePreview && !applying && (
                    <div className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-surface/85 px-3 py-1 text-label-sm text-on-surface-variant backdrop-blur-md">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-gradient-cyan" />
                      <span>Updating preview...</span>
                    </div>
                  )}

                  {savedResult && tool === 'bg-remove' && !applying && (
                    <button
                      type="button"
                      onClick={() => setShowOriginal((prev) => !prev)}
                      className="absolute right-4 top-4 rounded-full border border-white/15 bg-surface/85 px-3.5 py-1.5 text-label-sm font-semibold text-white backdrop-blur-md hover:border-primary/60"
                    >
                      {showOriginal ? 'Show Result' : 'Show Original'}
                    </button>
                  )}

                  {applying && tool === 'bg-remove' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/75 backdrop-blur-sm">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 animate-scan-beam bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
                      <Loader2 className="mb-3 h-8 w-8 animate-spin text-gradient-cyan" />
                      <p className="font-display text-title-md font-semibold text-white">
                        AI is working its magic...
                      </p>
                      <div className="mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-surface-container-high">
                        <div className="h-full w-2/3 animate-pulse rounded-full bg-brand-gradient" />
                      </div>
                    </div>
                  )}
                </div>

                {savedResult && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-success/30 bg-success/10 p-4">
                    <div className="text-body-md">
                      <span className="font-semibold text-success">Edit saved!</span>
                      {tool === 'compress' && sizeSavedPct !== null && (
                        <span className="ml-2 text-on-surface-variant">
                          {(savedResult.originalSize / 1024).toFixed(1)} KB →{' '}
                          {(savedResult.processedSize / 1024).toFixed(1)} KB (
                          {sizeSavedPct >= 0 ? `${sizeSavedPct}% saved` : `${Math.abs(sizeSavedPct)}% larger`})
                        </span>
                      )}
                    </div>

                    {isVignettePreview ? (
                      <button
                        type="button"
                        onClick={() => {
                          const canvas = vignetteCanvasRef.current;
                          if (!canvas) return;
                          const link = document.createElement('a');
                          link.download = 'pixel-ai-vignette.png';
                          link.href = canvas.toDataURL('image/png');
                          link.click();
                        }}
                        className="inline-flex items-center gap-2 rounded-md bg-brand-gradient px-4 py-2 text-label-lg font-semibold text-white shadow-glow"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          downloadImage(
                            savedResult.processedUrl,
                            buildFilename(tool, savedResult._id, savedResult.processedUrl),
                            { bgColor: tool === 'bg-remove' ? bgColor : 'transparent' }
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-md bg-brand-gradient px-4 py-2 text-label-lg font-semibold text-white shadow-glow"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Controls Panel */}
              <div className="rounded-lg border border-white/[0.08] bg-surface-container/80 p-6 backdrop-blur-xl">
                <h2 className="font-display text-title-lg font-semibold text-on-surface">{activeTab.label}</h2>
                <p className="mt-1 text-label-md text-on-surface-variant">
                  Live preview is free. Applying costs {activeTab.cost}{' '}
                  {activeTab.cost === 1 ? 'credit' : 'credits'}.
                </p>

                <div className="mt-6 space-y-5">
                  {tool === 'resize' && (
                    <>
                      <div>
                        <label className="mb-2 block text-label-md text-on-surface-variant">Presets</label>
                        <div className="flex flex-wrap gap-2">
                          {resizePresets.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => {
                                setSavedResult(null);
                                setWidth(p.width);
                                setHeight(p.height);
                                setCrop(p.crop);
                              }}
                              className="rounded-sm border border-outline bg-surface-container-low px-2.5 py-1 text-label-sm text-on-surface-variant hover:border-primary/50 hover:text-white"
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-label-md text-on-surface-variant">Width (px)</label>
                          <input
                            type="number"
                            min={1}
                            value={width}
                            onChange={(e) => handleWidthChange(e.target.value)}
                            className="w-full rounded-sm border border-outline bg-surface-container-low px-3 py-2 text-body-md text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-label-md text-on-surface-variant">Height (px)</label>
                          <input
                            type="number"
                            min={1}
                            value={height}
                            onChange={(e) => handleHeightChange(e.target.value)}
                            className="w-full rounded-sm border border-outline bg-surface-container-low px-3 py-2 text-body-md text-on-surface"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-label-md text-on-surface-variant">Crop Mode</label>
                        <select
                          value={crop}
                          onChange={(e) => {
                            setSavedResult(null);
                            setCrop(e.target.value);
                          }}
                          className="w-full rounded-sm border border-outline bg-surface-container-low px-3 py-2 text-body-md text-on-surface"
                        >
                          <option value="fit">Fit</option>
                          <option value="fill">Fill</option>
                          <option value="scale">Scale</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-body-md text-on-surface-variant">
                        <input
                          type="checkbox"
                          checked={lockRatio}
                          onChange={(e) => setLockRatio(e.target.checked)}
                          className="rounded border-outline bg-surface-container-low text-primary"
                        />
                        <span>Lock aspect ratio</span>
                      </label>
                    </>
                  )}

                  {tool === 'compress' && (
                    <>
                      <div>
                        <div className="mb-2 flex justify-between text-label-md">
                          <span className="text-on-surface-variant">Quality</span>
                          <span className="font-semibold text-gradient-cyan">{quality}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={quality}
                          onChange={(e) => {
                            setSavedResult(null);
                            setQuality(Number(e.target.value));
                          }}
                          className="w-full accent-primary"
                        />
                      </div>
                      <div className="flex gap-2">
                        {[
                          { label: 'Low', val: 40 },
                          { label: 'Medium', val: 70 },
                          { label: 'High', val: 90 },
                        ].map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => {
                              setSavedResult(null);
                              setQuality(p.val);
                            }}
                            className="flex-1 rounded-sm border border-outline bg-surface-container-low py-1.5 text-label-sm text-on-surface-variant hover:border-primary/50 hover:text-white"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                      <label className="flex items-center gap-2 text-body-md text-on-surface-variant">
                        <input
                          type="checkbox"
                          checked={autoFormat}
                          onChange={(e) => {
                            setSavedResult(null);
                            setAutoFormat(e.target.checked);
                          }}
                          className="rounded border-outline bg-surface-container-low text-primary"
                        />
                        <span>Auto-optimize format (f_auto)</span>
                      </label>
                    </>
                  )}

                  {tool === 'filter' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        {FILTER_LIST.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => handleSelectFilter(f.id)}
                            className={`rounded-sm border px-3 py-2 text-label-md transition-colors ${
                              filter === f.id
                                ? 'border-primary bg-primary/20 text-white'
                                : 'border-outline bg-surface-container-low text-on-surface-variant hover:text-white'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                      {activeFilterCfg.hasIntensity && (
                        <div>
                          <div className="mb-2 flex justify-between text-label-md">
                            <span className="text-on-surface-variant">Intensity</span>
                            <span className="font-semibold text-gradient-cyan">
                              {intensity}
                              {activeFilterCfg.unit}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={activeFilterCfg.min}
                            max={activeFilterCfg.max}
                            step={activeFilterCfg.step}
                            value={intensity}
                            onChange={(e) => {
                              setSavedResult(null);
                              const raw = Number(e.target.value);
                              const stepped = Math.round(raw / activeFilterCfg.step) * activeFilterCfg.step;
                              setIntensity(stepped);
                            }}
                            onMouseUp={flushPreview}
                            onTouchEnd={flushPreview}
                            onKeyUp={flushPreview}
                            className="w-full accent-primary"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {tool === 'convert' && (
                    <div className="grid grid-cols-3 gap-2">
                      {formatOptions.map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => {
                            setSavedResult(null);
                            setFormat(fmt);
                          }}
                          className={`rounded-sm border px-3 py-2 text-label-md uppercase transition-colors ${
                            format === fmt
                              ? 'border-primary bg-primary/20 text-white'
                              : 'border-outline bg-surface-container-low text-on-surface-variant hover:text-white'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  )}

                  {tool === 'bg-remove' && (
                    <div className="space-y-4">
                      <p className="text-body-md text-on-surface-variant">
                        One-click AI background removal. Preview on transparent checkerboard or pick a solid background
                        color.
                      </p>
                      <div>
                        <label className="mb-2 block text-label-md text-on-surface-variant">
                          Background Preview &amp; Download
                        </label>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {bgSwatches.map((swatch) => (
                            <button
                              key={swatch}
                              type="button"
                              onClick={() => setBgColor(swatch)}
                              title={swatch === 'transparent' ? 'Transparent' : swatch}
                              className={`h-8 w-8 rounded-full border-2 transition-transform ${
                                bgColor === swatch ? 'scale-110 border-primary' : 'border-white/20'
                              } ${swatch === 'transparent' ? 'checkerboard-bg' : ''}`}
                              style={swatch !== 'transparent' ? { backgroundColor: swatch } : undefined}
                            />
                          ))}
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-outline bg-surface-container-low px-2.5 py-1 text-label-sm text-on-surface-variant hover:text-white">
                            <span>Custom</span>
                            <input
                              type="color"
                              value={bgColor === 'transparent' ? '#ffffff' : bgColor}
                              onChange={(e) => setBgColor(e.target.value)}
                              className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={applying}
                  onClick={handleApply}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-gradient px-4 py-3 text-label-lg font-semibold text-white shadow-glow transition-all hover:brightness-110 disabled:opacity-60"
                >
                  {applying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>
                    {applying
                      ? 'Processing...'
                      : `Apply (${activeTab.cost} ${activeTab.cost === 1 ? 'Credit' : 'Credits'})`}
                  </span>
                </button>
              </div>
            </div>
          )}
    </>
  );
}
