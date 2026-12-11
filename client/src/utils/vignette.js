/**
 * vignette.js
 * Non-destructive radial/square/linear vignette overlay renderer.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (t) => t * t * (3 - 2 * t);

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

let _colorCtx;
export function parseColor(css) {
  if (!_colorCtx) {
    _colorCtx = createCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  }
  _colorCtx.clearRect(0, 0, 1, 1);
  _colorCtx.fillStyle = '#000';
  _colorCtx.fillStyle = css;
  _colorCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = _colorCtx.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

export const BLEND_MODES = {
  normal: 'source-over',
  multiply: 'multiply',
  screen: 'screen',
  overlay: 'overlay',
  'soft-light': 'soft-light',
  'hard-light': 'hard-light',
  darken: 'darken',
  lighten: 'lighten',
  'color-burn': 'color-burn',
  'color-dodge': 'color-dodge',
};

export const DEFAULTS = {
  shape: 'radial',
  innerColor: null,
  outerColor: '#000000',
  blend: 'normal',
  opacity: 0.9,
  centerX: 0.5,
  centerY: 0.5,
  radiusX: 0.75,
  radiusY: 0.75,
  feather: 0.6,
  roundness: 6,
  angle: 90,
};

function mixColor(inner, outer, t) {
  const e = smoothstep(clamp(t));
  const from = inner || { r: outer.r, g: outer.g, b: outer.b, a: 0 };
  const r = Math.round(lerp(from.r, outer.r, e));
  const g = Math.round(lerp(from.g, outer.g, e));
  const b = Math.round(lerp(from.b, outer.b, e));
  const a = lerp(from.a, outer.a, e);
  return { r, g, b, a };
}

const toCss = ({ r, g, b, a }) => `rgba(${r},${g},${b},${a.toFixed(4)})`;

function addEasedStops(gradient, startPos, inner, outer) {
  const STEPS = 20;
  gradient.addColorStop(0, toCss(mixColor(inner, outer, 0)));
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const pos = startPos + (1 - startPos) * t;
    gradient.addColorStop(clamp(pos), toCss(mixColor(inner, outer, t)));
  }
}

function drawRadial(ctx, w, h, o, inner, outer) {
  const cx = o.centerX * w;
  const cy = o.centerY * h;
  const rx = Math.max(1, o.radiusX * w);
  const ry = Math.max(1, o.radiusY * h);
  const startPos = clamp(1 - o.feather);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  addEasedStops(g, startPos, inner, outer);
  ctx.fillStyle = g;
  const big = Math.max(w, h) * 4;
  ctx.fillRect(-big, -big, big * 2, big * 2);
  ctx.restore();
}

function drawLinear(ctx, w, h, o, inner, outer) {
  const rad = (o.angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const cx = o.centerX * w;
  const cy = o.centerY * h;
  const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;

  const x0 = cx + dx * half * (1 - o.feather);
  const y0 = cy + dy * half * (1 - o.feather);
  const x1 = cx + dx * half;
  const y1 = cy + dy * half;

  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  addEasedStops(g, 0, inner, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawSquare(ctx, w, h, o, inner, outer) {
  const n = Math.max(2, o.roundness);
  const cx = o.centerX * w;
  const cy = o.centerY * h;
  const rx = Math.max(1, o.radiusX * w);
  const ry = Math.max(1, o.radiusY * h);
  const start = clamp(1 - o.feather);

  const colPow = new Float32Array(w);
  const rowPow = new Float32Array(h);
  for (let x = 0; x < w; x++) colPow[x] = Math.pow(Math.abs(x - cx) / rx, n);
  for (let y = 0; y < h; y++) rowPow[y] = Math.pow(Math.abs(y - cy) / ry, n);

  const img = ctx.createImageData(w, h);
  const d = img.data;
  const inv = 1 / n;
  const span = Math.max(1e-6, 1 - start);
  let i = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      const dist = Math.pow(colPow[x] + rowPow[y], inv);
      const t = clamp((dist - start) / span);
      const c = mixColor(inner, outer, t);
      d[i] = c.r;
      d[i + 1] = c.g;
      d[i + 2] = c.b;
      d[i + 3] = Math.round(c.a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
}

const SHAPES = { radial: drawRadial, linear: drawLinear, square: drawSquare };

export function renderVignette(source, userOptions = {}) {
  const o = { ...DEFAULTS, ...userOptions };
  const w = source.naturalWidth || source.width;
  const h = source.naturalHeight || source.height;

  const out = createCanvas(w, h);
  const ctx = out.getContext('2d');
  ctx.drawImage(source, 0, 0, w, h);

  const opacity = clamp(o.opacity);
  if (opacity <= 0) return out;

  const overlay = createCanvas(w, h);
  const octx = overlay.getContext('2d');
  const inner = o.innerColor ? parseColor(o.innerColor) : null;
  const outer = parseColor(o.outerColor);
  (SHAPES[o.shape] || drawRadial)(octx, w, h, o, inner, outer);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = BLEND_MODES[o.blend] || 'source-over';
  ctx.drawImage(overlay, 0, 0);
  ctx.restore();

  return out;
}
