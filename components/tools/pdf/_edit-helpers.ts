/**
 * Geometry helpers shared by the Page Numbers, Watermark and Crop tools.
 *
 * "Viewed" coordinates describe the page as a reader sees it (after /Rotate is applied),
 * in PDF points with the origin at the bottom-left. pdf-lib draws in unrotated page space,
 * so positions are converted with `viewToPage` and drawings get an extra rotation of
 * `rot` degrees (counter-clockwise) to appear upright.
 */

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type QuarterTurn = 0 | 90 | 180 | 270;

export function normRotation(angle: number): QuarterTurn {
  const a = ((Math.round(angle / 90) * 90) % 360 + 360) % 360;
  return a as QuarterTurn;
}

/** Size of the box as displayed (width/height swap for 90° and 270°). */
export function viewedSize(box: Box, rot: QuarterTurn): { width: number; height: number } {
  return rot === 90 || rot === 270 ? { width: box.height, height: box.width } : { width: box.width, height: box.height };
}

/** Map a point in viewed space (origin bottom-left of the displayed page) to unrotated page space. */
export function viewToPage(vx: number, vy: number, box: Box, rot: QuarterTurn): { x: number; y: number } {
  const w = box.width;
  const h = box.height;
  let px: number;
  let py: number;
  switch (rot) {
    case 90:
      px = w - vy;
      py = vx;
      break;
    case 180:
      px = w - vx;
      py = h - vy;
      break;
    case 270:
      px = vy;
      py = h - vx;
      break;
    default:
      px = vx;
      py = vy;
  }
  return { x: box.x + px, y: box.y + py };
}

/** Rotate a vector counter-clockwise by `deg` degrees. */
export function rotateVec(x: number, y: number, deg: number): { x: number; y: number } {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: x * c - y * s, y: x * s + y * c };
}

/** Axis-aligned size of a w×h rectangle rotated by `deg`. */
export function rotatedBounds(w: number, h: number, deg: number): { width: number; height: number } {
  const r = (deg * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  return { width: w * c + h * s, height: w * s + h * c };
}

/**
 * Centres for a tiled grid covering a page of size vw×vh (viewed space).
 * Odd rows are offset by half a step for a staggered look. Capped to keep files small.
 */
export function tileCentres(vw: number, vh: number, stepX: number, stepY: number, cap = 400): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const sx = Math.max(stepX, 4);
  const sy = Math.max(stepY, 4);
  let row = 0;
  for (let y = sy / 2; y < vh + sy / 2; y += sy, row++) {
    const offset = row % 2 ? sx / 2 : 0;
    for (let x = sx / 2 - offset; x < vw + sx / 2; x += sx) {
      out.push({ x, y });
      if (out.length >= cap) return out;
    }
  }
  return out;
}

export function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

/** Friendly message when a standard (WinAnsi) font can't encode the text. */
export function isEncodingError(e: unknown): boolean {
  return /WinAnsi|cannot encode|encode/i.test(String((e as Error)?.message ?? e));
}
