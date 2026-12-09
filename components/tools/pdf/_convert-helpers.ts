/**
 * Shared helpers for the "Convert to / from PDF" tools.
 * Heavy libraries (jsPDF, html2canvas) are only imported inside the functions that need them.
 */
import type { PDFFont } from "@cantoo/pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { getPageTextItems, groupLines, type TextLine } from "@/lib/pdf";

/* ------------------------------------------------------------------ */
/* Paper sizes                                                         */
/* ------------------------------------------------------------------ */

export type PaperSize = "a4" | "letter";

/** Portrait page sizes in PDF points. */
export const PAPER: Record<PaperSize, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

/* ------------------------------------------------------------------ */
/* HTML → PDF (jsPDF + html2canvas)                                    */
/* ------------------------------------------------------------------ */

/**
 * Browser-like defaults for headings, lists, tables etc. Tailwind's preflight resets these on the
 * site, so they are restored inside the render root. `:where()` keeps specificity at zero so any
 * user styles (scoped to the same root) win.
 *
 * Text blocks get `position:relative` so html2canvas paints each block's inline runs (bold, links…)
 * together with the block, in document order — otherwise jsPDF's page-break offsets push those
 * words onto the wrong line.
 */
function documentCss(scope: string): string {
  const s = `:where(${scope})`;
  return `
${scope}{box-sizing:border-box;background:#ffffff;color:#1f2937;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;overflow-wrap:break-word;word-wrap:break-word;text-align:left}
${s} *,${s} *::before,${s} *::after{box-sizing:border-box}
${s} h1{font-size:28px;font-weight:700;line-height:1.25;margin:0 0 14px;color:#111827}
${s} h2{font-size:22px;font-weight:700;line-height:1.3;margin:22px 0 10px;color:#111827}
${s} h3{font-size:18px;font-weight:700;line-height:1.35;margin:18px 0 8px;color:#111827}
${s} h4,${s} h5,${s} h6{font-size:15px;font-weight:700;margin:14px 0 6px;color:#111827}
${s} p{margin:0 0 10px}
${s} ul,${s} ol{margin:0 0 10px;padding-left:28px}
${s} ul{list-style:disc outside}
${s} ol{list-style:decimal outside}
${s} li{margin:0 0 4px;display:list-item}
${s} b,${s} strong{font-weight:700}
${s} i,${s} em{font-style:italic}
${s} u{text-decoration:underline}
${s} a{color:#1d4ed8;text-decoration:underline}
${s} blockquote{margin:0 0 10px;padding-left:12px;border-left:3px solid #cbd5e1;color:#475569}
${s} pre,${s} code{font-family:Courier,monospace;font-size:13px}
${s} pre{white-space:pre-wrap;margin:0 0 10px;padding:8px;background:#f1f5f9}
${s} table{border-collapse:collapse;margin:0 0 12px;max-width:100%}
${s} td,${s} th{border:1px solid #94a3b8;padding:4px 6px;vertical-align:top;text-align:left}
${s} th{font-weight:700;background:#f1f5f9}
${s} img{max-width:100%;height:auto}
${s} hr{border:0;border-top:1px solid #cbd5e1;margin:12px 0}
${s} sup{vertical-align:super;font-size:0.75em}
${s} sub{vertical-align:sub;font-size:0.75em}
${s} p,${s} li,${s} h1,${s} h2,${s} h3,${s} h4,${s} h5,${s} h6,${s} td,${s} th,${s} blockquote,${s} pre,${s} dt,${s} dd,${s} figcaption,${s} caption{position:relative}
`;
}

export interface HtmlRenderOptions {
  paper: PaperSize;
  /** Margin on every side, in points. */
  margin: number;
  /** Extra CSS already scoped to `.ic-render-root`. */
  extraCss?: string;
  /** Inline style copied from the source <body>, applied to the root. */
  rootStyle?: string | null;
}

export const RENDER_ROOT_CLASS = "ic-render-root";

/** Load an image the way html2canvas will (CORS for remote URLs); false if it can't be drawn. */
function probeImage(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    if (/^https?:/i.test(src)) img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(false), 10_000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img.naturalWidth > 0);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = src;
  });
}

/**
 * Lay out sanitised HTML into a paginated PDF with jsPDF's `html()` renderer. Text stays real,
 * selectable PDF text in the standard PDF fonts.
 */
export async function renderHtmlToPdf(
  bodyHtml: string,
  opts: HtmlRenderOptions,
): Promise<{ blob: Blob; pages: number; failedImages: number; replacedChars: number }> {
  const [{ jsPDF }, h2c] = await Promise.all([import("jspdf"), import("html2canvas")]);
  // jsPDF looks for html2canvas on the window first; make sure it finds the bundled copy.
  const w = window as unknown as { html2canvas?: unknown };
  if (!w.html2canvas) w.html2canvas = h2c.default;

  const [pw, ph] = PAPER[opts.paper];
  const doc = new jsPDF({ unit: "pt", format: [pw, ph], orientation: "portrait", compress: true });
  const contentWidth = pw - opts.margin * 2;
  // 1 CSS px = 0.75 pt, so the layout width in CSS px keeps 16px text ≈ 12pt in the PDF.
  const windowWidth = Math.round(contentWidth / 0.75);

  const root = document.createElement("div");
  root.className = RENDER_ROOT_CLASS;
  if (opts.rootStyle) root.setAttribute("style", opts.rootStyle);
  root.style.width = `${windowWidth}px`;
  root.style.padding = "0";
  root.style.margin = "0";
  const style = document.createElement("style");
  style.textContent = documentCss(`.${RENDER_ROOT_CLASS}`) + (opts.extraCss ?? "");
  root.appendChild(style);
  const content = document.createElement("div");
  content.innerHTML = bodyHtml;
  root.appendChild(content);

  // Standard PDF fonts can't draw characters outside WinAnsi (CJK, emoji, …); jsPDF would print
  // garbage and the browser's fallback fonts would shift the layout, so swap them for "?" up front.
  const cleaner = makeTextCleaner();
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const t = node as Text;
    const cleaned = t.data.replace(/\S+/g, (w) => cleaner.clean(w));
    if (cleaned !== t.data) t.data = cleaned;
  }

  // An image that fails to load leaves jsPDF's clipping state unbalanced and hides everything drawn
  // after it, so unloadable images are replaced by their alt text before rendering.
  let failedImages = 0;
  await Promise.all(
    Array.from(content.querySelectorAll("img")).map(async (img) => {
      const src = img.getAttribute("src") ?? "";
      if (src && (await probeImage(src))) return;
      failedImages++;
      const alt = img.getAttribute("alt");
      if (alt) img.replaceWith(document.createTextNode(`[${alt}]`));
      else img.remove();
    }),
  );

  // jsPDF's canvas emulation leaves clipping regions open across later drawing when paging
  // automatically (images and everything after them vanish). html2canvas only clips to trim
  // rounded corners / overflow, so clipping is switched off for a reliable result.
  const ctx2d = (doc as unknown as { context2d?: { clip: () => void } }).context2d;
  if (ctx2d) ctx2d.clip = () => {};

  await doc.html(root, {
    autoPaging: "text",
    margin: [opts.margin, opts.margin, opts.margin, opts.margin],
    x: 0,
    y: 0,
    width: contentWidth,
    windowWidth,
    html2canvas: { scale: contentWidth / windowWidth, logging: false, useCORS: true, allowTaint: false },
  });

  return { blob: doc.output("blob"), pages: doc.getNumberOfPages(), failedImages, replacedChars: cleaner.state.replaced };
}

/** Colour syntaxes html2canvas 1.x cannot parse (it throws on them). */
const MODERN_COLOR = /\b(?:oklch|oklab|lch|lab|hwb|color)\([^()]*\)|\bcolor-mix\((?:[^()]|\([^()]*\))*\)/gi;
let colorProbe: CanvasRenderingContext2D | null = null;

/** Rewrite modern CSS colour functions as rgb()/rgba() by letting the browser resolve them. */
export function normalizeColors(css: string): string {
  return css.replace(MODERN_COLOR, (m) => {
    if (!colorProbe) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      colorProbe = c.getContext("2d", { willReadFrequently: true });
    }
    if (!colorProbe) return "rgb(0, 0, 0)";
    colorProbe.clearRect(0, 0, 1, 1);
    colorProbe.fillStyle = "#000";
    colorProbe.fillStyle = m;
    colorProbe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = colorProbe.getImageData(0, 0, 1, 1).data;
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
  });
}

/** Prefix every selector of a stylesheet with `scope` so pasted CSS cannot restyle the site. */
export function scopeCss(css: string, scope: string): string {
  if (!css.trim()) return "";
  let sheet: CSSStyleSheet;
  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css); // @import rules are ignored by replaceSync — remote CSS is never fetched
  } catch {
    return "";
  }
  const scopeSelector = (sel: string) => {
    const m = sel.match(/^(?::root|html)?\s*(?:>\s*)?(?:body)?/i);
    const lead = m ? m[0] : "";
    if (lead.trim()) return `${scope}${sel.slice(lead.length)}`;
    return `${scope} ${sel}`;
  };
  const walk = (rules: CSSRuleList): string =>
    Array.from(rules)
      .map((rule) => {
        if (rule instanceof CSSStyleRule) {
          const sel = rule.selectorText
            .split(",")
            .map((x) => scopeSelector(x.trim()))
            .join(", ");
          return `${sel}{${rule.style.cssText}}`;
        }
        if (rule instanceof CSSMediaRule) return `@media ${rule.conditionText}{${walk(rule.cssRules)}}`;
        return "";
      })
      .join("\n");
  return normalizeColors(walk(sheet.cssRules));
}

export interface SanitizedHtml {
  body: string;
  css: string;
  bodyStyle: string | null;
  removedScripts: number;
  removedHandlers: number;
  externalStylesheets: number;
  unresolvedImages: number;
}

/**
 * Parse untrusted HTML in an inert document, strip scripts, event handlers, embeds and
 * javascript: URLs, and collect <style> blocks (to be scoped). Nothing here executes or loads.
 */
export function sanitizeHtml(html: string): SanitizedHtml {
  const doc = new DOMParser().parseFromString(html, "text/html");
  let removedScripts = 0;
  let removedHandlers = 0;
  doc.querySelectorAll("script").forEach((n) => {
    removedScripts++;
    n.remove();
  });
  const externalStylesheets = doc.querySelectorAll('link[rel~="stylesheet" i]').length;
  doc.querySelectorAll("noscript, iframe, frame, frameset, object, embed, applet, link, meta, base, template, video, audio, source, track, portal").forEach((n) => n.remove());
  const css = Array.from(doc.querySelectorAll("style"))
    .map((s) => s.textContent ?? "")
    .join("\n");
  doc.querySelectorAll("style").forEach((s) => s.remove());

  doc.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        removedHandlers++;
      } else if (name === "style") {
        el.setAttribute("style", normalizeColors(attr.value));
      } else if (["href", "src", "xlink:href", "action", "formaction", "data", "srcset", "background"].includes(name)) {
        if (/^\s*(javascript|vbscript):/i.test(attr.value) || name === "srcset") el.removeAttribute(attr.name);
      }
    }
  });

  let unresolvedImages = 0;
  doc.querySelectorAll("img").forEach((img) => {
    const src = img.getAttribute("src")?.trim() ?? "";
    if (/^data:image\//i.test(src)) return;
    if (/^https?:\/\//i.test(src)) return;
    // Relative paths cannot be resolved without the original site — show the alt text instead.
    unresolvedImages++;
    const alt = img.getAttribute("alt");
    if (alt) img.replaceWith(doc.createTextNode(`[${alt}]`));
    else img.remove();
  });

  return {
    body: doc.body?.innerHTML ?? "",
    css,
    bodyStyle: doc.body?.getAttribute("style") ?? null, // already colour-normalised above
    removedScripts,
    removedHandlers,
    externalStylesheets,
    unresolvedImages,
  };
}

/* ------------------------------------------------------------------ */
/* pdf-lib text helpers (standard fonts = WinAnsi encoding)            */
/* ------------------------------------------------------------------ */

/** Characters the 14 standard PDF fonts can encode (WinAnsiEncoding). */
const WIN_ANSI: ReadonlySet<number> = new Set([
  ...Array.from({ length: 0x7f - 0x20 }, (_, i) => 0x20 + i),
  ...Array.from({ length: 0x100 - 0xa0 }, (_, i) => 0xa0 + i),
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, 0x017d,
  0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);

const FALLBACKS: Record<string, string> = {
  "‐": "-",
  "‑": "-",
  "‒": "-",
  "―": "-",
  "−": "-",
  "⁃": "-",
  "●": "•",
  "◦": "•",
  "▪": "•",
  "■": "•",
  "‣": "•",
  "∙": "•",
  "": "•",
  "": "•",
  "→": "->",
  "←": "<-",
  "≤": "<=",
  "≥": ">=",
  "≠": "!=",
  "′": "'",
  "″": '"',
  "‛": "'",
  "‟": '"',
  "✓": "v",
  "✔": "v",
};

/**
 * Returns a cleaner that makes text encodable by a standard PDF font: characters the font cannot
 * encode are mapped to a close ASCII equivalent or replaced with "?". `replaced` counts the latter.
 */
export function makeTextCleaner(font?: PDFFont) {
  const allowed = font ? new Set(font.getCharacterSet()) : WIN_ANSI;
  const state = { replaced: 0 };
  const clean = (s: string): string => {
    let out = "";
    for (const ch of s.normalize("NFC")) {
      const cp = ch.codePointAt(0)!;
      if (allowed.has(cp)) {
        out += ch;
        continue;
      }
      if (ch === "\t") {
        out += "    ";
        continue;
      }
      if (cp < 32 || (cp >= 0x200b && cp <= 0x200f) || cp === 0xfeff || cp === 0xad) continue;
      if (/\s/.test(ch)) {
        out += " ";
        continue;
      }
      const mapped = FALLBACKS[ch];
      if (mapped) {
        out += mapped;
        continue;
      }
      const base = ch.normalize("NFD").replace(/[̀-ͯ]/g, "");
      if (base && base !== ch && [...base].every((c) => allowed.has(c.codePointAt(0)!))) {
        out += base;
        continue;
      }
      state.replaced++;
      out += "?";
    }
    return out;
  };
  return { clean, state };
}

/** Word-wrap text to a width (long words are broken by character). */
export function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push("");
      continue;
    }
    let line = "";
    for (let word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      line = "";
      while (font.widthOfTextAtSize(word, size) > maxWidth && word.length > 1) {
        let n = word.length - 1;
        while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > maxWidth) n--;
        out.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = word;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Truncate text with an ellipsis so it fits a width. */
export function fitText(text: string, font: PDFFont, size: number, maxWidth: number): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  const ell = "…";
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (font.widthOfTextAtSize(text.slice(0, mid) + ell, size) <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return lo > 0 ? text.slice(0, lo).trimEnd() + ell : "";
}

/* ------------------------------------------------------------------ */
/* PDF text → structured blocks (PDF to Word / Markdown)                */
/* ------------------------------------------------------------------ */

export type BlockKind = "heading" | "paragraph" | "bullet" | "numbered";

export interface TextBlock {
  kind: BlockKind;
  /** Heading level 1–3 (0 for non-headings). */
  level: 0 | 1 | 2 | 3;
  text: string;
  /** Original marker for numbered items, e.g. "1." or "2)". */
  marker?: string;
}

export interface ExtractedDoc {
  pages: TextBlock[][];
  /** Non-whitespace characters found in the whole document. */
  chars: number;
  medianSize: number;
}

const BULLET_RE = /^(?:[•◦▪▫‣●○■□∙·]\s*|[-*–—]\s+)(.+)$/;
const NUMBERED_RE = /^(\(?\d{1,3}[.)]|\(?[a-z]\))\s+(.+)$/;

/** Character-weighted median font size (body text size). */
function medianSize(lines: TextLine[]): number {
  const entries = lines.map((l) => ({ size: l.size, weight: l.text.length })).sort((a, b) => a.size - b.size);
  const total = entries.reduce((s, e) => s + e.weight, 0);
  let acc = 0;
  for (const e of entries) {
    acc += e.weight;
    if (acc >= total / 2) return e.size;
  }
  return entries.length ? entries[entries.length - 1].size : 12;
}

function headingLevel(size: number, median: number): 0 | 1 | 2 | 3 {
  const r = size / median;
  if (r >= 1.8) return 1;
  if (r >= 1.45) return 2;
  if (r >= 1.25) return 3;
  return 0;
}

function joinWrapped(a: string, b: string): string {
  if (/[A-Za-zÀ-ɏ]-$/.test(a) && /^[a-zß-ɏ]/.test(b)) return a.slice(0, -1) + b;
  return `${a} ${b}`;
}

function lineRight(l: TextLine): number {
  const last = l.items[l.items.length - 1];
  return last ? last.x + last.width : l.x;
}

function buildBlocks(lines: TextLine[], median: number): TextBlock[] {
  const blocks: TextBlock[] = [];
  if (!lines.length) return blocks;
  const maxRight = Math.max(...lines.map(lineRight));
  const minX = Math.min(...lines.map((l) => l.x));
  const shortLine = Math.max(40, (maxRight - minX) * 0.2);

  let prev: { block: TextBlock; size: number; y: number; right: number; blockX: number } | null = null;
  for (const line of lines) {
    const text = line.text;
    const size = line.size;
    const right = lineRight(line);
    const similar = prev !== null && Math.abs(size - prev.size) <= Math.max(0.8, prev.size * 0.12);
    const gap = prev ? line.y - prev.y : Infinity;
    const close = prev !== null && gap > 0 && gap <= Math.max(size, prev.size) * 1.75;
    const level = text.length <= 200 ? headingLevel(size, median) : 0;

    if (level) {
      if (prev && prev.block.kind === "heading" && prev.block.level === level && similar && close) {
        prev.block.text = joinWrapped(prev.block.text, text);
        prev.y = line.y;
        prev.right = right;
      } else {
        const block: TextBlock = { kind: "heading", level, text };
        blocks.push(block);
        prev = { block, size, y: line.y, right, blockX: line.x };
      }
      continue;
    }

    const bullet = BULLET_RE.exec(text);
    if (bullet) {
      const block: TextBlock = { kind: "bullet", level: 0, text: bullet[1].trim() };
      blocks.push(block);
      prev = { block, size, y: line.y, right, blockX: line.x };
      continue;
    }
    const num = NUMBERED_RE.exec(text);
    if (num) {
      const block: TextBlock = { kind: "numbered", level: 0, marker: num[1], text: num[2].trim() };
      blocks.push(block);
      prev = { block, size, y: line.y, right, blockX: line.x };
      continue;
    }

    const prevEndedParagraph = prev !== null && prev.right < maxRight - shortLine && /[.!?:;"”)]$/.test(prev.block.text);
    const canContinue =
      prev !== null &&
      prev.block.kind !== "heading" &&
      similar &&
      close &&
      !prevEndedParagraph &&
      (prev.block.kind === "paragraph" || line.x > prev.blockX + 1);
    if (canContinue && prev) {
      prev.block.text = joinWrapped(prev.block.text, text);
      prev.size = size;
      prev.y = line.y;
      prev.right = right;
    } else {
      const block: TextBlock = { kind: "paragraph", level: 0, text };
      blocks.push(block);
      prev = { block, size, y: line.y, right, blockX: line.x };
    }
  }
  return blocks;
}

/** Extract text from every page and rebuild headings, list items and paragraphs. */
export async function extractTextBlocks(pdf: PDFDocumentProxy, onPage?: (page: number, total: number) => void): Promise<ExtractedDoc> {
  const pageLines: TextLine[][] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    onPage?.(p, pdf.numPages);
    const { items } = await getPageTextItems(pdf, p);
    pageLines.push(groupLines(items));
  }
  const all = pageLines.flat();
  const chars = all.reduce((s, l) => s + l.text.replace(/\s/g, "").length, 0);
  const median = all.length ? medianSize(all) : 12;
  return { pages: pageLines.map((lines) => buildBlocks(lines, median)), chars, medianSize: median };
}

/** Rough check for scanned/image-only PDFs. */
export function looksScanned(chars: number, pages: number): boolean {
  return chars < Math.max(30, pages * 15);
}

/** Yield to the browser so progress updates can paint during long synchronous loops. */
export function nextFrame(): Promise<void> {
  return new Promise((r) => setTimeout(r, 0));
}
