/**
 * Edit state for the image editor. Everything is stored as parameters relative to the original
 * file; the image itself is never modified, so every render starts from the full-quality source.
 */

export type Quarter = 0 | 90 | 180 | 270;
export type FitMode = "contain" | "cover" | "fill" | "original" | "fit";
export type BorderStyle = "solid" | "dashed" | "dotted" | "double";
export type BackgroundType = "none" | "white" | "black" | "color" | "gradient";
export type ResizeMode = "none" | "pixels" | "percent";
export type ExportFormat = "png" | "jpg" | "webp";

/** Crop rectangle in "oriented" pixels (after 90° turns and flips, before the fine angle). */
export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Adjustments {
  brightness: number; // -100…100
  contrast: number; // -100…100
  saturation: number; // -100…100
  exposure: number; // -2…2 EV
  temperature: number; // -100…100
  tint: number; // -100…100
  highlights: number; // -100…100
  shadows: number; // -100…100
  blur: number; // 0…20 px (output pixels)
  sharpen: number; // 0…100
  opacity: number; // 0…100
}

export interface EditState {
  quarter: Quarter;
  flipH: boolean;
  flipV: boolean;
  /** Fine rotation in degrees, applied after cropping. */
  angle: number;
  /** "expand": canvas grows to show the whole rotated image. "fit": crop to the largest upright rectangle. */
  angleMode: "expand" | "fit";
  crop: CropRect | null;
  resize: { mode: ResizeMode; width: number; height: number; lock: boolean; percent: number; fit: FitMode };
  border: { enabled: boolean; width: number; color: string; opacity: number; style: BorderStyle; placement: "inside" | "outside" };
  corners: { linked: boolean; tl: number; tr: number; br: number; bl: number };
  filter: FilterId;
  filterStrength: number; // 0…100
  adjust: Adjustments;
  background: { type: BackgroundType; color: string; from: string; to: string; angle: number; padding: number };
}

export const DEFAULT_ADJUST: Adjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  blur: 0,
  sharpen: 0,
  opacity: 100,
};

export const DEFAULT_STATE: EditState = {
  quarter: 0,
  flipH: false,
  flipV: false,
  angle: 0,
  angleMode: "expand",
  crop: null,
  resize: { mode: "none", width: 0, height: 0, lock: true, percent: 100, fit: "contain" },
  border: { enabled: false, width: 12, color: "#202124", opacity: 100, style: "solid", placement: "inside" },
  corners: { linked: true, tl: 0, tr: 0, br: 0, bl: 0 },
  filter: "original",
  filterStrength: 100,
  adjust: DEFAULT_ADJUST,
  background: { type: "none", color: "#fff5f5", from: "#e53935", to: "#b71c1c", angle: 135, padding: 0 },
};

export interface AdjustSpec {
  key: keyof Adjustments;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  hint?: string;
}

export const ADJUST_SPECS: AdjustSpec[] = [
  { key: "brightness", label: "Brightness", min: -100, max: 100, step: 1 },
  { key: "contrast", label: "Contrast", min: -100, max: 100, step: 1 },
  { key: "saturation", label: "Saturation", min: -100, max: 100, step: 1 },
  { key: "exposure", label: "Exposure", min: -2, max: 2, step: 0.05, unit: " EV" },
  { key: "temperature", label: "Temperature", min: -100, max: 100, step: 1, hint: "Cooler (blue) ↔ warmer (amber)" },
  { key: "tint", label: "Tint", min: -100, max: 100, step: 1, hint: "Green ↔ magenta" },
  { key: "highlights", label: "Highlights", min: -100, max: 100, step: 1 },
  { key: "shadows", label: "Shadows", min: -100, max: 100, step: 1 },
  { key: "blur", label: "Blur", min: 0, max: 20, step: 0.5, unit: " px" },
  { key: "sharpen", label: "Sharpen", min: 0, max: 100, step: 1 },
  { key: "opacity", label: "Opacity", min: 0, max: 100, step: 1, unit: "%" },
];

/* ───────────── filters ───────────── */

/** Extra effects only filters use (not exposed as individual sliders). */
export interface PixelParams extends Adjustments {
  grayscale: number; // 0…1
  sepia: number; // 0…1
  invert: number; // 0…1
  fade: number; // 0…1 lifts the blacks
  vignette: number; // 0…1
}

export type FilterId =
  | "original"
  | "grayscale"
  | "sepia"
  | "vintage"
  | "warm"
  | "cool"
  | "bright"
  | "dark"
  | "dramatic"
  | "bw"
  | "blur"
  | "sharpen"
  | "invert"
  | "retro";

export const FILTERS: { id: FilterId; label: string; params: Partial<PixelParams> }[] = [
  { id: "original", label: "Original", params: {} },
  { id: "grayscale", label: "Grayscale", params: { grayscale: 1 } },
  { id: "sepia", label: "Sepia", params: { sepia: 1 } },
  { id: "vintage", label: "Vintage", params: { sepia: 0.45, contrast: -12, saturation: -15, fade: 0.35, vignette: 0.45, temperature: 10 } },
  { id: "warm", label: "Warm", params: { temperature: 38, saturation: 8, tint: 4 } },
  { id: "cool", label: "Cool", params: { temperature: -38, tint: -4, saturation: 4 } },
  { id: "bright", label: "Bright", params: { brightness: 16, exposure: 0.25, shadows: 12 } },
  { id: "dark", label: "Dark", params: { brightness: -16, exposure: -0.35, contrast: 10 } },
  { id: "dramatic", label: "Dramatic", params: { contrast: 42, saturation: -18, highlights: -25, shadows: -15, vignette: 0.5 } },
  { id: "bw", label: "Black & White", params: { grayscale: 1, contrast: 48 } },
  { id: "blur", label: "Blur", params: { blur: 3 } },
  { id: "sharpen", label: "Sharpen", params: { sharpen: 70 } },
  { id: "invert", label: "Invert", params: { invert: 1 } },
  { id: "retro", label: "Retro", params: { sepia: 0.2, saturation: 25, contrast: 15, temperature: 18, tint: 8, fade: 0.25 } },
];

const NEUTRAL_PIXEL: PixelParams = { ...DEFAULT_ADJUST, grayscale: 0, sepia: 0, invert: 0, fade: 0, vignette: 0 };

/** User adjustments plus the selected filter (scaled by its strength). */
export function pixelParams(state: Pick<EditState, "adjust" | "filter" | "filterStrength">, filterOverride?: FilterId): PixelParams {
  const out: PixelParams = { ...NEUTRAL_PIXEL, ...state.adjust };
  const f = FILTERS.find((x) => x.id === (filterOverride ?? state.filter));
  const k = filterOverride ? 1 : state.filterStrength / 100;
  if (f) {
    for (const [key, v] of Object.entries(f.params) as [keyof PixelParams, number][]) {
      out[key] = (out[key] ?? 0) + v * k;
    }
  }
  return out;
}

export function isNeutralColor(p: PixelParams): boolean {
  return (
    !p.brightness && !p.contrast && !p.saturation && !p.exposure && !p.temperature && !p.tint && !p.highlights && !p.shadows &&
    !p.grayscale && !p.sepia && !p.invert && !p.fade && !p.vignette
  );
}

/* ───────────── geometry ───────────── */

export interface Geometry {
  srcW: number;
  srcH: number;
  /** Size after 90° turns. */
  oW: number;
  oH: number;
  crop: CropRect;
  /** Content size after the fine rotation. */
  rotW: number;
  rotH: number;
  /** Image box (the resized image area). */
  boxW: number;
  boxH: number;
  /** Where the content is drawn inside the box (may overflow for cover / original). */
  draw: { x: number; y: number; w: number; h: number };
  /** Space between the canvas edge and the image box (padding + outside border). */
  inset: number;
  outW: number;
  outH: number;
  radii: { tl: number; tr: number; br: number; bl: number };
}

export const MAX_OUTPUT_SIDE = 8192;
export const MAX_OUTPUT_AREA = 40_000_000;

export function orientedSize(state: Pick<EditState, "quarter">, srcW: number, srcH: number) {
  return state.quarter === 90 || state.quarter === 270 ? { oW: srcH, oH: srcW } : { oW: srcW, oH: srcH };
}

export function clampCrop(c: CropRect | null, oW: number, oH: number): CropRect {
  if (!c) return { x: 0, y: 0, w: oW, h: oH };
  const w = Math.max(1, Math.min(oW, Math.round(c.w)));
  const h = Math.max(1, Math.min(oH, Math.round(c.h)));
  const x = Math.max(0, Math.min(oW - w, Math.round(c.x)));
  const y = Math.max(0, Math.min(oH - h, Math.round(c.y)));
  return { x, y, w, h };
}

/** Size of the content after the fine rotation, for either angle mode. */
export function rotatedSize(cw: number, ch: number, angle: number, mode: EditState["angleMode"]) {
  const t = (Math.abs(angle) % 180) * (Math.PI / 180);
  const c = Math.abs(Math.cos(t));
  const s = Math.abs(Math.sin(t));
  if (s < 1e-6) return { w: cw, h: ch };
  if (mode === "expand") return { w: cw * c + ch * s, h: cw * s + ch * c };
  const k = Math.min(cw / (cw * c + ch * s), ch / (cw * s + ch * c));
  return { w: cw * k, h: ch * k };
}

export function computeGeometry(state: EditState, srcW: number, srcH: number): Geometry {
  const { oW, oH } = orientedSize(state, srcW, srcH);
  const crop = clampCrop(state.crop, oW, oH);
  const r = rotatedSize(crop.w, crop.h, state.angle, state.angleMode);
  const rotW = Math.max(1, r.w);
  const rotH = Math.max(1, r.h);

  let boxW = rotW;
  let boxH = rotH;
  let fit: FitMode = "fill";
  const rz = state.resize;
  if (rz.mode === "percent") {
    boxW = (rotW * rz.percent) / 100;
    boxH = (rotH * rz.percent) / 100;
  } else if (rz.mode === "pixels" && rz.width > 0) {
    boxW = rz.width;
    boxH = rz.lock || !(rz.height > 0) ? (rz.width * rotH) / rotW : rz.height;
    fit = rz.lock ? "fill" : rz.fit;
  }
  boxW = Math.max(1, Math.round(boxW));
  boxH = Math.max(1, Math.round(boxH));

  let draw = { x: 0, y: 0, w: boxW, h: boxH };
  if (fit !== "fill") {
    const sx = boxW / rotW;
    const sy = boxH / rotH;
    const s = fit === "contain" || fit === "fit" ? Math.min(sx, sy) : fit === "cover" ? Math.max(sx, sy) : 1;
    const w = rotW * s;
    const h = rotH * s;
    if (fit === "fit") {
      boxW = Math.max(1, Math.round(w));
      boxH = Math.max(1, Math.round(h));
      draw = { x: 0, y: 0, w: boxW, h: boxH };
    } else {
      draw = { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
    }
  }

  const pad = Math.max(0, Math.round(state.background.padding));
  const outside = state.border.enabled && state.border.placement === "outside" ? Math.round(state.border.width) : 0;
  const inset = pad + outside;
  const outW = boxW + inset * 2;
  const outH = boxH + inset * 2;
  const maxR = Math.floor(Math.min(outW, outH) / 2);
  const c = state.corners;
  const radii = {
    tl: Math.min(maxR, Math.max(0, c.tl)),
    tr: Math.min(maxR, Math.max(0, c.linked ? c.tl : c.tr)),
    br: Math.min(maxR, Math.max(0, c.linked ? c.tl : c.br)),
    bl: Math.min(maxR, Math.max(0, c.linked ? c.tl : c.bl)),
  };
  return { srcW, srcH, oW, oH, crop, rotW, rotH, boxW, boxH, draw, inset, outW, outH, radii };
}

export function outputProblem(g: Pick<Geometry, "outW" | "outH">): string | null {
  if (g.outW > MAX_OUTPUT_SIDE || g.outH > MAX_OUTPUT_SIDE) return `The output would be ${g.outW}×${g.outH}px. The maximum is ${MAX_OUTPUT_SIDE}px per side — reduce the size or padding.`;
  if (g.outW * g.outH > MAX_OUTPUT_AREA) return `The output would be ${Math.round((g.outW * g.outH) / 1e6)} megapixels. The maximum is ${MAX_OUTPUT_AREA / 1e6} megapixels.`;
  return null;
}

/* ───────────── state transforms ───────────── */

/** Rotate everything the user sees by ±90° or 180°, keeping the crop on the same content. */
export function rotateQuarter(s: EditState, deg: 90 | -90 | 180, srcW: number, srcH: number): EditState {
  const { oW, oH } = orientedSize(s, srcW, srcH);
  let crop = s.crop;
  if (crop) {
    if (deg === 90) crop = { x: oH - (crop.y + crop.h), y: crop.x, w: crop.h, h: crop.w };
    else if (deg === -90) crop = { x: crop.y, y: oW - (crop.x + crop.w), w: crop.h, h: crop.w };
    else crop = { x: oW - (crop.x + crop.w), y: oH - (crop.y + crop.h), w: crop.w, h: crop.h };
  }
  const quarter = ((((s.quarter + deg) % 360) + 360) % 360) as Quarter;
  // Turning by 90° swaps which on-screen axis each flip applies to.
  const swap = deg !== 180;
  // A pixel size follows the turn: a 1080×1350 portrait becomes a 1350×1080 landscape.
  let resize = s.resize;
  if (swap && s.resize.mode === "pixels" && s.resize.width > 0) {
    if (s.resize.lock) {
      const g = computeGeometry(s, srcW, srcH);
      resize = { ...s.resize, width: g.boxH, height: g.boxW };
    } else {
      resize = { ...s.resize, width: s.resize.height || s.resize.width, height: s.resize.width };
    }
  }
  return {
    ...s,
    quarter,
    flipH: swap ? s.flipV : s.flipH,
    flipV: swap ? s.flipH : s.flipV,
    crop,
    resize,
  };
}

export function flip(s: EditState, axis: "h" | "v", srcW: number, srcH: number): EditState {
  const { oW, oH } = orientedSize(s, srcW, srcH);
  let crop = s.crop;
  if (crop) crop = axis === "h" ? { ...crop, x: oW - (crop.x + crop.w) } : { ...crop, y: oH - (crop.y + crop.h) };
  // Mirroring reverses the direction of a fine rotation.
  return { ...s, flipH: axis === "h" ? !s.flipH : s.flipH, flipV: axis === "v" ? !s.flipV : s.flipV, crop, angle: s.angle ? -s.angle : 0 };
}

export const CORNER_KEYS = ["tl", "tr", "br", "bl"] as const;
