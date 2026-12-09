/**
 * Lazy loaders and helpers for PDF tools. Heavy libraries are only fetched when a PDF tool runs.
 */
import type { PDFDocumentProxy } from "pdfjs-dist";

type PdfJs = typeof import("pdfjs-dist");
type PdfLib = typeof import("@cantoo/pdf-lib");

let pdfjsPromise: Promise<PdfJs> | null = null;
let pdfLibPromise: Promise<PdfLib> | null = null;

export function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((m) => {
      m.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
      return m;
    });
  }
  return pdfjsPromise;
}

export function loadPdfLib(): Promise<PdfLib> {
  if (!pdfLibPromise) pdfLibPromise = import("@cantoo/pdf-lib");
  return pdfLibPromise;
}

export class PdfPasswordError extends Error {
  constructor(message = "This PDF is password-protected. Remove the password with the Unlock PDF tool first, then try again.") {
    super(message);
    this.name = "PdfPasswordError";
  }
}

/** Open a PDF with PDF.js (for rendering & text). Bytes are copied because PDF.js detaches buffers. */
export async function openPdfJs(bytes: ArrayBuffer | Uint8Array, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).slice();
  try {
    const task = pdfjs.getDocument({ data, password, isEvalSupported: false });
    return await task.promise;
  } catch (e) {
    const name = (e as { name?: string })?.name;
    if (name === "PasswordException") throw new PdfPasswordError();
    if (name === "InvalidPDFException") throw new Error("This file is not a valid PDF or is too damaged to open. Try the Repair PDF tool.");
    throw e;
  }
}

/** Open a PDF with pdf-lib for editing. */
export async function openPdfLib(bytes: ArrayBuffer | Uint8Array, opts: { password?: string; tolerant?: boolean } = {}) {
  const { PDFDocument } = await loadPdfLib();
  try {
    const doc = await PDFDocument.load(bytes, {
      ...(opts.password !== undefined ? { password: opts.password } : {}),
      updateMetadata: false,
      throwOnInvalidObject: !opts.tolerant,
    });
    return doc;
  } catch (e) {
    const msg = String((e as Error)?.message || e);
    if (/encrypt/i.test(msg) || /password/i.test(msg)) throw new PdfPasswordError();
    if (/No PDF header|Failed to parse|Expected/i.test(msg)) {
      throw new Error("This file could not be read as a PDF. It may be damaged — try the Repair PDF tool.");
    }
    throw e;
  }
}

export interface RenderedPage {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

/** Render a 1-based page to a canvas at a given scale (1 = 72 DPI). */
export async function renderPage(
  pdf: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  opts: { background?: string; rotation?: number } = {},
): Promise<RenderedPage> {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale, rotation: ((page.rotate + (opts.rotation ?? 0)) % 360 + 360) % 360 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = opts.background ?? "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport }).promise;
  page.cleanup();
  return { canvas, width: canvas.width, height: canvas.height };
}

/** Render small thumbnails for all pages (sequentially to keep memory low). */
export async function renderThumbnails(
  pdf: PDFDocumentProxy,
  maxWidth = 180,
  onEach?: (index: number, url: string) => void,
  shouldStop?: () => boolean,
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    if (shouldStop?.()) break;
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, maxWidth / base.width);
    const { canvas } = await renderPage(pdf, i, scale);
    const url = canvas.toDataURL("image/jpeg", 0.7);
    urls.push(url);
    onEach?.(i - 1, url);
  }
  return urls;
}

export function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.85): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (b) => {
        if (!b) return reject(new Error("Could not encode page image."));
        resolve(new Uint8Array(await b.arrayBuffer()));
      },
      "image/jpeg",
      quality,
    );
  });
}

export function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (b) => {
      if (!b) return reject(new Error("Could not encode image."));
      resolve(new Uint8Array(await b.arrayBuffer()));
    }, "image/png");
  });
}

export interface TextItemLite {
  str: string;
  x: number;
  y: number; // distance from top of page in PDF points
  width: number;
  height: number; // font size approximation
  fontName: string;
  hasEOL: boolean;
}

/** Extract positioned text items from a page (coordinates in PDF points, y from top). */
export async function getPageTextItems(pdf: PDFDocumentProxy, pageNumber: number) {
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items: TextItemLite[] = [];
  for (const it of content.items) {
    if (!("str" in it)) continue;
    const [a, b, , d, e, f] = it.transform as number[];
    const fontSize = Math.hypot(a, b) || Math.abs(d) || it.height || 10;
    const [vx, vy] = viewport.convertToViewportPoint(e, f);
    items.push({
      str: it.str,
      x: vx,
      y: vy,
      width: it.width,
      height: fontSize,
      fontName: it.fontName,
      hasEOL: Boolean(it.hasEOL),
    });
  }
  return { items, width: viewport.width, height: viewport.height };
}

export interface TextLine {
  y: number;
  x: number;
  size: number;
  text: string;
  items: TextItemLite[];
}

/** Group text items into visual lines (top-to-bottom, left-to-right). */
export function groupLines(items: TextItemLite[]): TextLine[] {
  const sorted = items.filter((i) => i.str.trim() !== "" || i.str === " ").sort((p, q) => p.y - q.y || p.x - q.x);
  const lines: TextLine[] = [];
  for (const it of sorted) {
    const tol = Math.max(2, it.height * 0.45);
    const line = lines.find((l) => Math.abs(l.y - it.y) <= tol);
    if (line) line.items.push(it);
    else lines.push({ y: it.y, x: it.x, size: it.height, text: "", items: [it] });
  }
  for (const l of lines) {
    l.items.sort((p, q) => p.x - q.x);
    let text = "";
    let lastEnd = -Infinity;
    for (const it of l.items) {
      const gap = it.x - lastEnd;
      if (text && gap > it.height * 0.2 && !text.endsWith(" ") && !it.str.startsWith(" ")) text += " ";
      text += it.str;
      lastEnd = it.x + it.width;
    }
    l.text = text.replace(/\s+/g, " ").trim();
    l.x = l.items[0].x;
    l.size = Math.max(...l.items.map((i) => i.height));
  }
  return lines.filter((l) => l.text).sort((p, q) => p.y - q.y);
}

export function pdfFileName(original: string, suffix: string, ext = "pdf"): string {
  const base = original.replace(/\.[^.]+$/, "") || "document";
  return `${base}-${suffix}.${ext}`;
}
