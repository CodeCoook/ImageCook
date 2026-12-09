/**
 * Shared helpers for the interactive PDF tools (Edit, Sign, Redact, Compare).
 * Owned by those tools only — not a general shared module.
 *
 * Coordinate model: overlay items are stored in *normalised visual* coordinates — fractions (0–1)
 * of the page as it is displayed (after its /Rotate is applied), origin top-left. On export these
 * are mapped into PDF user space (origin bottom-left, unrotated), handling /Rotate 0/90/180/270
 * and a CropBox that does not start at (0, 0).
 */
import type { PDFPage } from "@cantoo/pdf-lib";

export interface NBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PageGeometry {
  /** CropBox origin and unrotated size in PDF points. */
  x0: number;
  y0: number;
  W: number;
  H: number;
  /** Page rotation normalised to 0, 90, 180 or 270. */
  rot: 0 | 90 | 180 | 270;
  /** Size of the page as displayed (after rotation), in points. */
  visW: number;
  visH: number;
}

export function normRotation(angle: number): 0 | 90 | 180 | 270 {
  const r = (((Math.round(angle / 90) * 90) % 360) + 360) % 360;
  return r as 0 | 90 | 180 | 270;
}

export function pageGeometry(page: PDFPage): PageGeometry {
  const box = page.getCropBox();
  const rot = normRotation(page.getRotation().angle);
  const swap = rot === 90 || rot === 270;
  return {
    x0: box.x,
    y0: box.y,
    W: box.width,
    H: box.height,
    rot,
    visW: swap ? box.height : box.width,
    visH: swap ? box.width : box.height,
  };
}

/** Map a normalised visual point (u right, v down) to a PDF user-space point. */
export function toPdfPoint(g: PageGeometry, u: number, v: number): { x: number; y: number } {
  switch (g.rot) {
    case 90:
      return { x: g.x0 + v * g.W, y: g.y0 + u * g.H };
    case 180:
      return { x: g.x0 + (1 - u) * g.W, y: g.y0 + v * g.H };
    case 270:
      return { x: g.x0 + (1 - v) * g.W, y: g.y0 + (1 - u) * g.H };
    default:
      return { x: g.x0 + u * g.W, y: g.y0 + (1 - v) * g.H };
  }
}

/** Map a normalised visual box to an axis-aligned rectangle in PDF user space. */
export function toPdfRect(g: PageGeometry, b: NBox): { x: number; y: number; width: number; height: number } {
  const p = toPdfPoint(g, b.x, b.y);
  const q = toPdfPoint(g, b.x + b.w, b.y + b.h);
  return { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), width: Math.abs(q.x - p.x), height: Math.abs(q.y - p.y) };
}

/**
 * Placement for content that must look upright to the reader (text, images): the anchor is the
 * visual bottom-left corner, and `rotate` (degrees, counter-clockwise) cancels the page rotation.
 */
export function uprightAnchor(g: PageGeometry, u: number, vBottom: number): { x: number; y: number; rotate: number } {
  const p = toPdfPoint(g, u, vBottom);
  return { ...p, rotate: g.rot };
}

export function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

/**
 * Make text safe for a standard (WinAnsi) font: keep characters the font can encode, replace
 * accented letters with their base letter where needed, and anything else with "?".
 * Returns the cleaned text and whether anything had to be replaced.
 */
export function sanitizeForFont(text: string, charset: Set<number>): { text: string; replaced: boolean } {
  let out = "";
  let replaced = false;
  for (const ch of text.replace(/[\r\n\t]+/g, " ")) {
    const cp = ch.codePointAt(0)!;
    if (charset.has(cp)) {
      out += ch;
      continue;
    }
    const base = ch.normalize("NFKD").replace(/[̀-ͯ]/g, "");
    if (base && [...base].every((c) => charset.has(c.codePointAt(0)!))) out += base;
    else out += "?";
    replaced = true;
  }
  return { text: out, replaced };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** Today's date in the visitor's locale, e.g. "2 December 2026". */
export function todayString(): string {
  try {
    return new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

/** Crop a canvas to the bounding box of its non-transparent pixels (plus padding). */
export function trimCanvas(src: HTMLCanvasElement, pad = 8, alphaThreshold = 8): HTMLCanvasElement | null {
  const ctx = src.getContext("2d");
  if (!ctx) return null;
  const { width, height } = src;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const out = document.createElement("canvas");
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext("2d")!.drawImage(src, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** True when the keyboard event came from a text-entry control (so Delete should edit text). */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
}
