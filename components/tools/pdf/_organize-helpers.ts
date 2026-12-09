/**
 * Small helpers shared by the page-organising and image-based PDF tools
 * (Remove/Organize Pages, Scan to PDF, Compress, Repair, OCR, PDF to JPG).
 */
import type { PDFDocument } from "@cantoo/pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { canvasToJpegBytes, renderPage } from "@/lib/pdf";

/** Classes for the small icon buttons used on page cards. */
export const ICON_BTN =
  "grid h-8 w-8 place-items-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30";

/** Classes for secondary (outline) buttons. */
export const SECONDARY_BTN =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

export function allIndexes(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

export function toggleInSet(set: Set<number>, i: number): Set<number> {
  const next = new Set(set);
  if (next.has(i)) next.delete(i);
  else next.add(i);
  return next;
}

/** Free the pixel memory held by a canvas we no longer need. */
export function releaseCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

/** Scale (1 = 72 DPI) for a page so the rendered canvas stays within safe browser limits. */
export async function safeScale(pdf: PDFDocumentProxy, pageNumber: number, wanted: number, maxSide = 8192, maxPixels = 36_000_000) {
  const page = await pdf.getPage(pageNumber);
  const vp = page.getViewport({ scale: 1 });
  let scale = wanted;
  scale = Math.min(scale, maxSide / Math.max(vp.width, vp.height));
  scale = Math.min(scale, Math.sqrt(maxPixels / (vp.width * vp.height)));
  return { scale, widthPt: vp.width, heightPt: vp.height, capped: scale < wanted - 1e-6 };
}

/**
 * Render a PDF.js page to JPEG and append it to a pdf-lib document as a full-bleed image page
 * the same size (in points) as the original page as displayed (rotation baked in).
 */
export async function appendRasterPage(
  out: PDFDocument,
  pdf: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  quality: number,
): Promise<{ capped: boolean }> {
  const { scale: s, widthPt, heightPt, capped } = await safeScale(pdf, pageNumber, scale);
  const { canvas } = await renderPage(pdf, pageNumber, s);
  try {
    const jpg = await canvasToJpegBytes(canvas, quality);
    const img = await out.embedJpg(jpg);
    const page = out.addPage([widthPt, heightPt]);
    page.drawImage(img, { x: 0, y: 0, width: widthPt, height: heightPt });
  } finally {
    releaseCanvas(canvas);
  }
  return { capped };
}

/** Today's date as YYYY-MM-DD for output names. */
export function todayStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
