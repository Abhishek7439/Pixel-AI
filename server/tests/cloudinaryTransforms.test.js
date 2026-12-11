import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import cloudinary from '../src/config/cloudinary.js';
import {
  buildResizeUrl,
  buildCompressUrl,
  buildFilterUrl,
  buildConvertUrl,
} from '../src/services/cloudinaryTransforms.js';

cloudinary.config({ cloud_name: 'demo', api_key: 'k', api_secret: 's' });

describe('cloudinaryTransforms', () => {
  it('buildResizeUrl builds valid crop/width/height URLs', () => {
    const url = buildResizeUrl('pixelai/sample', { width: 800, height: 600, crop: 'fill' });
    assert.match(url, /c_fill/);
    assert.match(url, /w_800/);
    assert.match(url, /h_600/);
  });

  it('buildCompressUrl builds quality and optional f_auto', () => {
    const url = buildCompressUrl('pixelai/sample', { quality: 65, autoFormat: true });
    assert.match(url, /q_65/);
    assert.match(url, /f_auto/);
  });

  it('buildFilterUrl builds valid effects and clamps out-of-range intensities', () => {
    assert.match(buildFilterUrl('pixelai/sample', { filter: 'grayscale' }), /e_grayscale/);
    assert.match(buildFilterUrl('pixelai/sample', { filter: 'sepia', intensity: 999 }), /e_sepia:100/);
    assert.match(buildFilterUrl('pixelai/sample', { filter: 'brightness', intensity: -500 }), /e_brightness:-99/);
    assert.match(buildFilterUrl('pixelai/sample', { filter: 'unknown', intensity: 10 }), /e_grayscale/);
  });

  it('buildConvertUrl builds target format URL', () => {
    const url = buildConvertUrl('pixelai/sample', { format: 'webp' });
    assert.match(url, /\.webp(\?|$)/);
  });
});
