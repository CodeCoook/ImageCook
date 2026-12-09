/**
 * Rendering pipeline shared by the live preview and the final export.
 *
 * The original image is drawn ONCE per render through a single transform (90° turns, flips,
 * crop, fine rotation and resize combined), so pixels are resampled only one time no matter
 * how many edits were made. Colour work happens on that one layer, then the background,
 * rounded corners and border are composited around it. The preview simply runs the same code
 * at a smaller scale `k`, which is why the download always matches what you see.
 */

import { createCanvas } from "@/lib/image";
import { FILTERS, isNeutralColor, pixelParams, type EditState, type FilterId, type Geometry, type PixelParams } from "./state";

/* ───────────── source pyramid ───────────── */

interface Level {
  img: CanvasImageSource;
  w: number;
  h: number;
  /** Level pixels per original pixel. */
  scale: number;
}

/**
 * Halved copies of the original, built lazily. Large reductions are drawn from the closest
 * level (never more than 2× bigger than needed), which keeps downscaled output sharp and
 * free of aliasing while the full-resolution original stays untouched for big exports.
 */
export class SourceLevels {
  private levels: Level[];
  constructor(
    source: CanvasImageSource,
    readonly width: number,
    readonly height: number,
  ) {
    this.levels = [{ img: source, w: width, h: height, scale: 1 }];
  }

  get(f: number): Level {
    let i = 0;
    while (this.levels[i].scale / 2 >= f && this.levels[i].w >= 64 && this.levels[i].h >= 64) {
      if (!this.levels[i + 1]) {
        const prev = this.levels[i];
        const c = createCanvas(prev.w / 2, prev.h / 2);
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(prev.img, 0, 0, c.width, c.height);
        this.levels.push({ img: c, w: c.width, h: c.height, scale: (prev.scale * c.width) / prev.w });
      }
      i++;
    }
    return this.levels[i];
  }

  dispose() {
    const first = this.levels[0].img;
    if (typeof ImageBitmap !== "undefined" && first instanceof ImageBitmap) first.close();
    for (const l of this.levels.slice(1)) {
      const c = l.img as HTMLCanvasElement;
      c.width = 0;
      c.height = 0;
    }
    this.levels = this.levels.slice(0, 1);
  }
}

/* ───────────── cooperative scheduling ───────────── */

export type Steps<T = void> = Generator<void, T, void>;

export function runSync<T>(g: Steps<T>): T {
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}

/** Runs a render in slices so the page stays responsive while large images are processed. */
export async function runAsync<T>(g: Steps<T>, signal?: { cancelled: boolean }): Promise<T> {
  let t = performance.now();
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
    if (performance.now() - t > 14) {
      await new Promise((res) => setTimeout(res, 0));
      if (signal?.cancelled) throw new DOMException("Cancelled", "AbortError");
      t = performance.now();
    }
  }
}

/* ───────────── pixel operations ───────────── */

const ROWS_PER_SLICE = 24;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function* colorPass(d: Uint8ClampedArray, w: number, h: number, p: PixelParams): Steps {
  const gray = clamp01(p.grayscale);
  const sep = clamp01(p.sepia);
  const inv = clamp01(p.invert);
  const fade = clamp01(p.fade);
  const vig = clamp01(p.vignette);
  const expo = Math.pow(2, p.exposure);
  const bright = p.brightness * 1.1;
  const c = p.contrast / 100;
  const cf = c >= 0 ? 1 + c * 1.6 : 1 + c * 0.9;
  const sat = Math.max(0, 1 + p.saturation / 100);
  const temp = p.temperature * 0.35;
  const tint = p.tint * 0.3;
  const hl = (p.highlights / 100) * 90;
  const sh = (p.shadows / 100) * 90;
  const fadeLift = fade * 48;
  const fadeKeep = 1 - fade * 0.12;

  for (let y = 0; y < h; y++) {
    const vy = (y + 0.5) / h - 0.5;
    let i = y * w * 4;
    for (let x = 0; x < w; x++, i += 4) {
      if (d[i + 3] === 0) continue;
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];
      if (gray) {
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r += (l - r) * gray;
        g += (l - g) * gray;
        b += (l - b) * gray;
      }
      if (sep) {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b;
        const sg = 0.349 * r + 0.686 * g + 0.168 * b;
        const sb = 0.272 * r + 0.534 * g + 0.131 * b;
        r += (sr - r) * sep;
        g += (sg - g) * sep;
        b += (sb - b) * sep;
      }
      if (expo !== 1) {
        r *= expo;
        g *= expo;
        b *= expo;
      }
      if (bright) {
        r += bright;
        g += bright;
        b += bright;
      }
      if (cf !== 1) {
        r = (r - 128) * cf + 128;
        g = (g - 128) * cf + 128;
        b = (b - 128) * cf + 128;
      }
      if (hl || sh) {
        const l = clamp01((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
        const delta = sh * (1 - l) * (1 - l) + hl * l * l;
        r += delta;
        g += delta;
        b += delta;
      }
      if (sat !== 1) {
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = l + (r - l) * sat;
        g = l + (g - l) * sat;
        b = l + (b - l) * sat;
      }
      if (temp) {
        r += temp;
        b -= temp;
      }
      if (tint) {
        g -= tint;
        r += tint * 0.2;
        b += tint * 0.2;
      }
      if (fade) {
        r = r * fadeKeep + fadeLift * (1 - r / 255);
        g = g * fadeKeep + fadeLift * (1 - g / 255);
        b = b * fadeKeep + fadeLift * (1 - b / 255);
      }
      if (inv) {
        r += (255 - 2 * r) * inv;
        g += (255 - 2 * g) * inv;
        b += (255 - 2 * b) * inv;
      }
      if (vig) {
        const vx = (x + 0.5) / w - 0.5;
        const dist = Math.sqrt(vx * vx + vy * vy) / 0.7071;
        const t = clamp01((dist - 0.35) / 0.65);
        const m = 1 - vig * 0.75 * t * t * (3 - 2 * t);
        r *= m;
        g *= m;
        b *= m;
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
    if (y % ROWS_PER_SLICE === 0) yield;
  }
}

function boxSizes(sigma: number): number[] {
  const n = 3;
  const ideal = Math.sqrt((12 * sigma * sigma) / n + 1);
  let wl = Math.floor(ideal);
  if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
  return Array.from({ length: n }, (_, i) => Math.max(0, ((i < m ? wl : wu) - 1) / 2));
}

/** One running-sum box blur along a line of `n` RGBA pixels (edges clamped). */
function boxLine(d: Uint8ClampedArray, start: number, stride: number, n: number, r: number, tmp: Float32Array) {
  for (let i = 0, p = start; i < n; i++, p += stride) {
    tmp[i * 4] = d[p];
    tmp[i * 4 + 1] = d[p + 1];
    tmp[i * 4 + 2] = d[p + 2];
    tmp[i * 4 + 3] = d[p + 3];
  }
  const div = 2 * r + 1;
  for (let ch = 0; ch < 4; ch++) {
    let sum = tmp[ch] * (r + 1);
    for (let j = 1; j <= r; j++) sum += tmp[Math.min(j, n - 1) * 4 + ch];
    for (let i = 0, p = start + ch; i < n; i++, p += stride) {
      d[p] = sum / div;
      sum += tmp[Math.min(i + r + 1, n - 1) * 4 + ch] - tmp[Math.max(i - r, 0) * 4 + ch];
    }
  }
}

/** Gaussian blur (three box passes) on premultiplied colour so transparent edges stay clean. */
function* blurPass(d: Uint8ClampedArray, w: number, h: number, sigma: number): Steps {
  if (sigma < 0.3) return;
  let opaque = true;
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] !== 255) {
      opaque = false;
      break;
    }
  }
  if (!opaque) {
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3] / 255;
      d[i] *= a;
      d[i + 1] *= a;
      d[i + 2] *= a;
    }
    yield;
  }
  const tmp = new Float32Array(Math.max(w, h) * 4);
  for (const r of boxSizes(sigma)) {
    const rr = Math.round(r);
    if (rr < 1) continue;
    for (let y = 0; y < h; y++) {
      boxLine(d, y * w * 4, 4, w, rr, tmp);
      if (y % ROWS_PER_SLICE === 0) yield;
    }
    for (let x = 0; x < w; x++) {
      boxLine(d, x * 4, w * 4, h, rr, tmp);
      if (x % ROWS_PER_SLICE === 0) yield;
    }
  }
  if (!opaque) {
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a === 0) continue;
      const k = 255 / a;
      d[i] *= k;
      d[i + 1] *= k;
      d[i + 2] *= k;
    }
    yield;
  }
}

/** Unsharp mask: original + amount × (original − blurred). */
function* sharpenPass(d: Uint8ClampedArray, w: number, h: number, amount: number, sigma: number): Steps {
  if (amount <= 0) return;
  const blurred = new Uint8ClampedArray(d);
  yield* blurPass(blurred, w, h, Math.max(0.6, sigma));
  for (let i = 0; i < d.length; i += 4) {
    d[i] += (d[i] - blurred[i]) * amount;
    d[i + 1] += (d[i + 1] - blurred[i + 1]) * amount;
    d[i + 2] += (d[i + 2] - blurred[i + 2]) * amount;
    if ((i >> 2) % (w * ROWS_PER_SLICE) === 0) yield;
  }
}

/** Applies colour, blur and sharpen to a canvas in place. `k` scales pixel-sized effects. */
function* processPixels(canvas: HTMLCanvasElement, p: PixelParams, k: number): Steps {
  const needColor = !isNeutralColor(p);
  const blur = p.blur * k;
  const sharpen = (p.sharpen / 100) * 1.5;
  if (!needColor && blur < 0.3 && sharpen <= 0) return;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (needColor) yield* colorPass(img.data, canvas.width, canvas.height, p);
  if (blur >= 0.3) yield* blurPass(img.data, canvas.width, canvas.height, blur);
  if (sharpen > 0) yield* sharpenPass(img.data, canvas.width, canvas.height, sharpen, Math.max(0.8, k));
  ctx.putImageData(img, 0, 0);
}

/* ───────────── drawing ───────────── */

const RAD = Math.PI / 180;

/** Applies 90° turns and flips so that drawing the original at (0,0,srcW,srcH) lands in oriented space. */
function orient(ctx: CanvasRenderingContext2D, s: EditState, g: Geometry) {
  ctx.translate(g.oW / 2, g.oH / 2);
  ctx.scale(s.flipH ? -1 : 1, s.flipV ? -1 : 1);
  ctx.rotate(s.quarter * RAD);
  ctx.translate(-g.srcW / 2, -g.srcH / 2);
}

function drawLevel(ctx: CanvasRenderingContext2D, lvl: Level, g: Geometry) {
  ctx.drawImage(lvl.img, 0, 0, lvl.w, lvl.h, 0, 0, g.srcW, g.srcH);
}

/** The edited image itself (crop, rotation, resize), before colour work. */
function drawContent(ctx: CanvasRenderingContext2D, levels: SourceLevels, s: EditState, g: Geometry, k: number) {
  const d = g.draw;
  const sx = (d.w * k) / g.rotW;
  const sy = (d.h * k) / g.rotH;
  // Crop units are original pixels, so this is output pixels per original pixel.
  const lvl = levels.get(Math.min(Math.abs(sx), Math.abs(sy)));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.translate((d.x + d.w / 2) * k, (d.y + d.h / 2) * k);
  ctx.scale(sx, sy);
  ctx.rotate(s.angle * RAD);
  ctx.translate(-(g.crop.x + g.crop.w / 2), -(g.crop.y + g.crop.h / 2));
  ctx.beginPath();
  ctx.rect(g.crop.x, g.crop.y, g.crop.w, g.crop.h);
  ctx.clip();
  orient(ctx, s, g);
  drawLevel(ctx, lvl, g);
  ctx.restore();
}

export function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: { tl: number; tr: number; br: number; bl: number }) {
  const max = Math.min(w, h) / 2;
  const tl = Math.max(0, Math.min(max, r.tl));
  const tr = Math.max(0, Math.min(max, r.tr));
  const br = Math.max(0, Math.min(max, r.br));
  const bl = Math.max(0, Math.min(max, r.bl));
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr) ctx.arcTo(x + w, y, x + w, y + tr, tr);
  else ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - br);
  if (br) ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  else ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + bl, y + h);
  if (bl) ctx.arcTo(x, y + h, x, y + h - bl, bl);
  else ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + tl);
  if (tl) ctx.arcTo(x, y, x + tl, y, tl);
  else ctx.lineTo(x, y);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function fillBackground(ctx: CanvasRenderingContext2D, s: EditState, w: number, h: number) {
  const bg = s.background;
  if (bg.type === "none") return;
  if (bg.type === "gradient") {
    const a = bg.angle * RAD;
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const half = Math.abs((w / 2) * dx) + Math.abs((h / 2) * dy);
    const grad = ctx.createLinearGradient(w / 2 - dx * half, h / 2 - dy * half, w / 2 + dx * half, h / 2 + dy * half);
    grad.addColorStop(0, bg.from);
    grad.addColorStop(1, bg.to);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = bg.type === "white" ? "#ffffff" : bg.type === "black" ? "#000000" : bg.color;
  }
  ctx.fillRect(0, 0, w, h);
}

function drawBorder(ctx: CanvasRenderingContext2D, s: EditState, w: number, h: number, radii: Geometry["radii"], k: number) {
  const b = s.border;
  if (!b.enabled || b.width <= 0) return;
  const bw = Math.max(1, b.width * k);
  ctx.save();
  ctx.globalAlpha = b.opacity / 100;
  ctx.strokeStyle = b.color;
  const ring = (inset: number, lw: number) => {
    const r = { tl: radii.tl * k - inset, tr: radii.tr * k - inset, br: radii.br * k - inset, bl: radii.bl * k - inset };
    roundRectPath(ctx, inset, inset, w - inset * 2, h - inset * 2, r);
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  if (b.style === "double") {
    const t = bw / 3;
    ring(t / 2, t);
    ring(bw - t / 2, t);
  } else {
    if (b.style === "dashed") ctx.setLineDash([bw * 3, bw * 2]);
    if (b.style === "dotted") {
      ctx.lineCap = "round";
      ctx.setLineDash([0.001, bw * 2]);
    }
    ring(bw / 2, bw);
  }
  ctx.restore();
}

export interface LayerCache {
  key: string;
  canvas: HTMLCanvasElement | null;
}

export interface RenderOptions {
  /** Output scale: 1 for export, smaller for the on-screen preview. */
  k: number;
  /** Colour placed behind everything (used for JPG, which has no transparency). */
  matte?: string | null;
  /** Reuses the processed image layer when only the frame (border, corners, background) changes. */
  cache?: LayerCache;
  /** Skip filters and adjustments (the "compare with original" view). */
  original?: boolean;
}

export function* renderSteps(levels: SourceLevels, s: EditState, g: Geometry, o: RenderOptions): Steps<HTMLCanvasElement> {
  const k = o.k;
  const lw = Math.max(1, Math.round(g.boxW * k));
  const lh = Math.max(1, Math.round(g.boxH * k));
  const inset = Math.round(g.inset * k);
  const ow = lw + inset * 2;
  const oh = lh + inset * 2;
  const p = o.original ? pixelParams({ adjust: { ...s.adjust, ...NEUTRAL_ADJUST }, filter: "original", filterStrength: 0 }) : pixelParams(s);

  const key = JSON.stringify([s.quarter, s.flipH, s.flipV, s.angle, s.angleMode, g.crop, g.boxW, g.boxH, g.draw, p, k]);
  let layer: HTMLCanvasElement;
  if (o.cache && o.cache.key === key && o.cache.canvas) {
    layer = o.cache.canvas;
  } else {
    layer = createCanvas(lw, lh);
    drawContent(layer.getContext("2d")!, levels, s, g, k);
    yield;
    yield* processPixels(layer, p, k);
    if (o.cache) {
      o.cache.key = key;
      o.cache.canvas = layer;
    }
  }

  const out = createCanvas(ow, oh);
  const ctx = out.getContext("2d")!;
  if (o.matte) {
    ctx.fillStyle = o.matte;
    ctx.fillRect(0, 0, ow, oh);
  }
  const r = g.radii;
  const rounded = r.tl || r.tr || r.br || r.bl;
  ctx.save();
  if (rounded) {
    roundRectPath(ctx, 0, 0, ow, oh, { tl: r.tl * k, tr: r.tr * k, br: r.br * k, bl: r.bl * k });
    ctx.clip();
  }
  fillBackground(ctx, s, ow, oh);
  ctx.globalAlpha = Math.max(0, Math.min(1, s.adjust.opacity / 100));
  ctx.drawImage(layer, inset, inset);
  ctx.globalAlpha = 1;
  drawBorder(ctx, s, ow, oh, r, k);
  ctx.restore();
  return out;
}

const NEUTRAL_ADJUST = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, tint: 0, highlights: 0, shadows: 0, blur: 0, sharpen: 0 };

/** The oriented (turned + flipped) image with colour applied — the canvas shown while cropping. */
export function renderOriented(levels: SourceLevels, s: EditState, g: Geometry, k: number): HTMLCanvasElement {
  const c = createCanvas(g.oW * k, g.oH * k);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(c.width / g.oW, c.height / g.oH);
  orient(ctx, s, g);
  drawLevel(ctx, levels.get(k), g);
  const p = pixelParams(s);
  runSync(processPixels(c, { ...p, blur: 0, sharpen: 0 }, k));
  return c;
}

/** Small previews of every filter applied to the current crop. */
export function renderFilterThumbs(levels: SourceLevels, s: EditState, g: Geometry, size = 88): Record<FilterId, string> {
  const k = size / Math.max(g.crop.w, g.crop.h);
  const base = createCanvas(g.crop.w * k, g.crop.h * k);
  const ctx = base.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(k, k);
  ctx.translate(-g.crop.x, -g.crop.y);
  orient(ctx, s, g);
  drawLevel(ctx, levels.get(k), g);
  const out = {} as Record<FilterId, string>;
  for (const f of FILTERS) {
    const c = createCanvas(base.width, base.height);
    c.getContext("2d")!.drawImage(base, 0, 0);
    const p = pixelParams({ adjust: { ...s.adjust, ...NEUTRAL_ADJUST, opacity: 100 }, filter: f.id, filterStrength: 100 }, f.id);
    // Thumbnails are tiny, so scale blur to look like it will at full size.
    runSync(processPixels(c, { ...p, blur: p.blur * 2 }, Math.max(0.35, k * 4)));
    out[f.id] = c.toDataURL("image/png");
  }
  return out;
}

/** True when the image has any transparent pixels (checked on a small copy). */
export function hasTransparency(levels: SourceLevels): boolean {
  const lvl = levels.get(256 / Math.max(levels.width, levels.height));
  const c = createCanvas(lvl.w, lvl.h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(lvl.img, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 255) return true;
  return false;
}
