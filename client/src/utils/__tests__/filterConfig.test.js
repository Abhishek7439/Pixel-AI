import { describe, it, expect } from 'vitest';
import { FILTER_CONFIG, buildFilterUrl, clampFilterIntensity } from '../filterConfig';

const ORIGINAL = 'https://res.cloudinary.com/demo/image/upload/v1234/pixelai/sample.jpg';

describe('buildFilterUrl', () => {
  it('builds grayscale without intensity', () => {
    const url = buildFilterUrl(ORIGINAL, 'grayscale', 50);
    expect(url).toBe('https://res.cloudinary.com/demo/image/upload/e_grayscale/v1234/pixelai/sample.jpg');
  });

  it('builds each filter with its exact Cloudinary parameter', () => {
    expect(buildFilterUrl(ORIGINAL, 'sepia', 80)).toContain('/upload/e_sepia:80/');
    expect(buildFilterUrl(ORIGINAL, 'blur', 300)).toContain('/upload/e_blur:300/');
    expect(buildFilterUrl(ORIGINAL, 'sharpen', 200)).toContain('/upload/e_sharpen:200/');
    expect(buildFilterUrl(ORIGINAL, 'brightness', 20)).toContain('/upload/e_brightness:20/');
    expect(buildFilterUrl(ORIGINAL, 'contrast', -25)).toContain('/upload/e_contrast:-25/');
    expect(buildFilterUrl(ORIGINAL, 'saturation', 30)).toContain('/upload/e_saturation:30/');
    expect(buildFilterUrl(ORIGINAL, 'vignette', 60)).toContain('/upload/e_vignette:60/');
  });

  it('clamps out-of-range values', () => {
    expect(clampFilterIntensity('sepia', 999)).toBe(100);
    expect(clampFilterIntensity('sepia', -10)).toBe(1);
    expect(clampFilterIntensity('brightness', -200)).toBe(-99);
    expect(clampFilterIntensity('blur', 5000)).toBe(2000);
  });

  it('never chains more than one filter', () => {
    const url = buildFilterUrl(ORIGINAL, 'saturation', 1);
    const matches = url.match(/e_/g) || [];
    expect(matches.length).toBe(1);
  });

  it('has distinct defaults per filter', () => {
    expect(FILTER_CONFIG.grayscale.hasIntensity).toBe(false);
    expect(FILTER_CONFIG.blur.default).toBe(300);
    expect(FILTER_CONFIG.vignette.default).toBe(60);
  });
});
