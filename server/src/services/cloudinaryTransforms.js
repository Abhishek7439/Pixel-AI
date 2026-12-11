import axios from 'axios';
import cloudinary from '../config/cloudinary.js';

export function buildResizeUrl(publicId, { width, height, crop = 'fit' }) {
  const options = {
    secure: true,
    crop,
  };
  if (width) options.width = Number(width);
  if (height) options.height = Number(height);
  return cloudinary.url(publicId, options);
}

export function buildCompressUrl(publicId, { quality = 70, autoFormat = false }) {
  const options = {
    secure: true,
    quality: Number(quality),
  };
  if (autoFormat) options.fetch_format = 'auto';
  return cloudinary.url(publicId, options);
}

export const FILTER_CONFIG = {
  grayscale: { min: 0, max: 0, default: 0, hasIntensity: false, effect: 'grayscale' },
  sepia: { min: 1, max: 100, default: 80, hasIntensity: true, effect: 'sepia' },
  blur: { min: 1, max: 2000, default: 300, hasIntensity: true, effect: 'blur' },
  sharpen: { min: 1, max: 2000, default: 200, hasIntensity: true, effect: 'sharpen' },
  brightness: { min: -99, max: 100, default: 20, hasIntensity: true, effect: 'brightness' },
  contrast: { min: -100, max: 100, default: 20, hasIntensity: true, effect: 'contrast' },
  saturation: { min: -100, max: 100, default: 30, hasIntensity: true, effect: 'saturation' },
  vignette: { min: 1, max: 100, default: 60, hasIntensity: true, effect: 'vignette' },
};

export function buildFilterUrl(publicId, { filter, intensity }) {
  const cfg = FILTER_CONFIG[filter] || FILTER_CONFIG.grayscale;
  const num = Number(intensity);
  const raw = Number.isFinite(num) ? num : cfg.default;
  const clamped = cfg.hasIntensity ? Math.min(cfg.max, Math.max(cfg.min, raw)) : 0;

  return cloudinary.url(publicId, {
    secure: true,
    effect: cfg.hasIntensity ? `${cfg.effect}:${clamped}` : cfg.effect,
  });
}

export function buildConvertUrl(publicId, { format }) {
  return cloudinary.url(publicId, {
    secure: true,
    format,
  });
}

export async function verifyTransformedUrl(url) {
  const res = await axios.head(url, { timeout: 10000 });
  const contentLength = parseInt(res.headers['content-length'] || '0', 10);
  return {
    ok: res.status >= 200 && res.status < 300,
    processedSize: Number.isNaN(contentLength) ? 0 : contentLength,
  };
}
