export const FILTER_CONFIG = {
  grayscale: {
    id: 'grayscale',
    label: 'Grayscale',
    min: 0,
    max: 0,
    default: 0,
    step: 1,
    unit: '',
    hasIntensity: false,
    param: 'e_grayscale',
  },
  sepia: {
    id: 'sepia',
    label: 'Sepia',
    min: 1,
    max: 100,
    default: 80,
    step: 1,
    unit: '%',
    hasIntensity: true,
    param: 'e_sepia',
  },
  blur: {
    id: 'blur',
    label: 'Blur',
    min: 1,
    max: 2000,
    default: 300,
    step: 10,
    unit: '',
    hasIntensity: true,
    param: 'e_blur',
  },
  sharpen: {
    id: 'sharpen',
    label: 'Sharpen',
    min: 1,
    max: 2000,
    default: 200,
    step: 10,
    unit: '',
    hasIntensity: true,
    param: 'e_sharpen',
  },
  brightness: {
    id: 'brightness',
    label: 'Brightness',
    min: -99,
    max: 100,
    default: 20,
    step: 1,
    unit: '',
    hasIntensity: true,
    param: 'e_brightness',
  },
  contrast: {
    id: 'contrast',
    label: 'Contrast',
    min: -100,
    max: 100,
    default: 20,
    step: 1,
    unit: '',
    hasIntensity: true,
    param: 'e_contrast',
  },
  saturation: {
    id: 'saturation',
    label: 'Saturation',
    min: -100,
    max: 100,
    default: 30,
    step: 1,
    unit: '',
    hasIntensity: true,
    param: 'e_saturation',
  },
  vignette: {
    id: 'vignette',
    label: 'Vignette',
    min: 1,
    max: 100,
    default: 60,
    step: 1,
    unit: '%',
    hasIntensity: true,
    param: 'e_vignette',
  },
};

export const FILTER_LIST = Object.values(FILTER_CONFIG);

export function clampFilterIntensity(filterId, intensity) {
  const cfg = FILTER_CONFIG[filterId];
  if (!cfg || !cfg.hasIntensity) return 0;
  const num = Number(intensity);
  const val = Number.isFinite(num) ? num : cfg.default;
  return Math.min(cfg.max, Math.max(cfg.min, val));
}

export function buildFilterUrl(originalUrl, filterId, intensity) {
  if (!originalUrl || !originalUrl.includes('/upload/')) return originalUrl;
  const cfg = FILTER_CONFIG[filterId] || FILTER_CONFIG.grayscale;
  const segment = cfg.hasIntensity
    ? `${cfg.param}:${clampFilterIntensity(cfg.id, intensity)}`
    : cfg.param;
  return originalUrl.replace('/upload/', `/upload/${segment}/`);
}
