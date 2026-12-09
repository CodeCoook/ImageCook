"use client";

import { Presentation } from "lucide-react";
import { useState } from "react";
import type JSZip from "jszip";
import type { PDFDocument, PDFFont, PDFImage, PDFPage, RGB } from "@cantoo/pdf-lib";
import { bytesToBlob, downloadBlob, extension, MAX_FILE_BYTES } from "@/lib/files";
import { createCanvas, drawScaled, loadImage, MAX_CANVAS_SIDE } from "@/lib/image";
import { canvasToPngBytes, loadPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { makeTextCleaner } from "./_convert-helpers";

const RULE = {
  accept: ".pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint",
  extensions: ["pptx", "ppt"],
  label: "PowerPoint .pptx files",
};

const EMU_PER_PT = 12700;
const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/* ---------------------------- XML helpers ---------------------------- */

const kids = (el: Element | null | undefined, name: string): Element[] => (el ? Array.from(el.children).filter((c) => c.localName === name) : []);
const kid = (el: Element | null | undefined, name: string): Element | null => kids(el, name)[0] ?? null;
const at = (el: Element | null, ...names: string[]): Element | null => names.reduce<Element | null>((e, n) => kid(e, n), el);
const num = (v: string | null | undefined, d: number): number => {
  const n = v == null || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? n : d;
};
const relId = (el: Element | null, name: string): string | null => (el ? el.getAttributeNS(R_NS, name) || el.getAttribute(`r:${name}`) : null);
const truthy = (v: string | null) => v === "1" || v === "true";

function resolvePath(fromPart: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const parts = fromPart.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg && seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

async function readXml(zip: JSZip, path: string): Promise<Document | null> {
  const f = zip.file(path);
  if (!f) return null;
  const doc = new DOMParser().parseFromString(await f.async("string"), "application/xml");
  return doc.getElementsByTagName("parsererror").length ? null : doc;
}

/** Relationship id → resolved part path for a given part. */
async function readRels(zip: JSZip, partPath: string): Promise<Map<string, { path: string; type: string }>> {
  const slash = partPath.lastIndexOf("/");
  const relsPath = `${partPath.slice(0, slash)}/_rels/${partPath.slice(slash + 1)}.rels`;
  const doc = await readXml(zip, relsPath);
  const map = new Map<string, { path: string; type: string }>();
  if (!doc) return map;
  for (const r of Array.from(doc.getElementsByTagNameNS("*", "Relationship"))) {
    const id = r.getAttribute("Id");
    const target = r.getAttribute("Target");
    if (!id || !target || r.getAttribute("TargetMode") === "External") continue;
    map.set(id, { path: resolvePath(partPath, target), type: r.getAttribute("Type") ?? "" });
  }
  return map;
}

/* ------------------------- Styles & placeholders ------------------------- */

interface LevelStyle {
  size?: number;
  bold?: boolean;
  align?: string;
  bullet?: boolean;
}
type Levels = LevelStyle[];

function readLevels(lst: Element | null): Levels {
  const out: Levels = [];
  if (!lst) return out;
  for (let i = 0; i < 9; i++) {
    const p = kid(lst, `lvl${i + 1}pPr`);
    if (!p) continue;
    const d = kid(p, "defRPr");
    out[i] = {
      size: d?.getAttribute("sz") ? num(d.getAttribute("sz"), 1800) / 100 : undefined,
      bold: d?.hasAttribute("b") ? truthy(d.getAttribute("b")) : undefined,
      align: p.getAttribute("algn") ?? undefined,
      bullet: kid(p, "buChar") || kid(p, "buAutoNum") ? true : kid(p, "buNone") ? false : undefined,
    };
  }
  return out;
}

/** Combine level styles; earlier layers take priority. */
function mergeLevels(...layers: Levels[]): Levels {
  const out: Levels = [];
  for (let i = 0; i < 9; i++) {
    const m: LevelStyle = {};
    for (const layer of [...layers].reverse()) Object.assign(m, Object.fromEntries(Object.entries(layer[i] ?? {}).filter(([, v]) => v !== undefined)));
    out[i] = m;
  }
  return out;
}

interface Placeholder {
  type: string;
  idx: string | null;
}

const normPh = (t: string) => (t === "ctrTitle" || t === "title" ? "title" : t === "body" || t === "subTitle" || t === "obj" ? "body" : t);

function placeholderOf(shape: Element): Placeholder | null {
  const nv = kids(shape, "nvSpPr")[0] ?? kids(shape, "nvPicPr")[0] ?? null;
  const ph = at(nv, "nvPr", "ph");
  if (!ph) return null;
  return { type: ph.getAttribute("type") ?? "obj", idx: ph.getAttribute("idx") };
}

function findPlaceholder(doc: Document | null, ph: Placeholder, byIdx: boolean): Element | null {
  if (!doc) return null;
  const shapes = Array.from(doc.getElementsByTagNameNS("*", "sp"));
  if (byIdx && ph.idx) {
    const hit = shapes.find((s) => placeholderOf(s)?.idx === ph.idx);
    if (hit) return hit;
  }
  return shapes.find((s) => {
    const p = placeholderOf(s);
    return p && normPh(p.type) === normPh(ph.type);
  }) ?? null;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Xf {
  ox: number;
  oy: number;
  sx: number;
  sy: number;
}
const IDENTITY: Xf = { ox: 0, oy: 0, sx: 1, sy: 1 };

function readXfrm(xfrm: Element | null): Box | null {
  const off = kid(xfrm, "off");
  const ext = kid(xfrm, "ext");
  if (!off || !ext) return null;
  return { x: num(off.getAttribute("x"), 0), y: num(off.getAttribute("y"), 0), w: num(ext.getAttribute("cx"), 0), h: num(ext.getAttribute("cy"), 0) };
}
const applyXf = (b: Box, t: Xf): Box => ({ x: t.ox + b.x * t.sx, y: t.oy + b.y * t.sy, w: b.w * t.sx, h: b.h * t.sy });

/* ------------------------------ Text model ------------------------------ */

interface Run {
  text: string;
  size: number;
  bold: boolean;
  color: RGB | null;
}
interface Para {
  runs: Run[];
  align: string;
  bullet: boolean;
  level: number;
  size: number;
}
interface BodyProps {
  anchor: string;
  wrap: boolean;
  ins: [number, number, number, number]; // left, top, right, bottom (pt)
}

interface Ctx {
  zip: JSZip;
  out: PDFDocument;
  font: PDFFont;
  bold: PDFFont;
  rgb: (r: number, g: number, b: number) => RGB;
  clean: (s: string) => string;
  images: Map<string, PDFImage | null>;
  skippedImages: number;
  skippedObjects: number;
  masterTitle: Levels;
  masterBody: Levels;
  masterOther: Levels;
  defaultText: Levels;
}

function parseColor(rPr: Element | null, ctx: Ctx): RGB | null {
  const val = at(rPr, "solidFill", "srgbClr")?.getAttribute("val");
  if (!val || !/^[0-9a-f]{6}$/i.test(val)) return null;
  const r = parseInt(val.slice(0, 2), 16) / 255;
  const g = parseInt(val.slice(2, 4), 16) / 255;
  const b = parseInt(val.slice(4, 6), 16) / 255;
  // Pages are always white (backgrounds aren't reproduced), so keep very light text readable.
  if (0.2126 * r + 0.7152 * g + 0.0722 * b > 0.8) return null;
  return ctx.rgb(r, g, b);
}

function readBodyProps(bodyPr: Element | null, inherited: (Element | null)[]): BodyProps {
  const chain = [bodyPr, ...inherited];
  const attr = (n: string) => chain.map((e) => e?.getAttribute(n)).find((v) => v != null) ?? null;
  return {
    anchor: attr("anchor") ?? "t",
    wrap: attr("wrap") !== "none",
    ins: [num(attr("lIns"), 91440) / EMU_PER_PT, num(attr("tIns"), 45720) / EMU_PER_PT, num(attr("rIns"), 91440) / EMU_PER_PT, num(attr("bIns"), 45720) / EMU_PER_PT],
  };
}

function parseParagraphs(txBody: Element, levels: Levels, fallbackSize: number, ctx: Ctx): Para[] {
  const bodyPr = kid(txBody, "bodyPr");
  const fsAttr = kid(bodyPr, "normAutofit")?.getAttribute("fontScale");
  const scale = fsAttr ? (fsAttr.endsWith("%") ? parseFloat(fsAttr) / 100 : num(fsAttr, 100000) / 100000) : 1;
  const own = mergeLevels(readLevels(kid(txBody, "lstStyle")), levels);
  return kids(txBody, "p").map((p) => {
    const pPr = kid(p, "pPr");
    const level = Math.min(8, num(pPr?.getAttribute("lvl"), 0));
    const lv = own[level] ?? {};
    const baseSize = lv.size ?? fallbackSize;
    const runs: Run[] = [];
    for (const child of Array.from(p.children)) {
      if (child.localName === "br") {
        runs.push({ text: "\n", size: baseSize * scale, bold: false, color: null });
        continue;
      }
      if (child.localName !== "r" && child.localName !== "fld") continue;
      const rPr = kid(child, "rPr");
      const text = kid(child, "t")?.textContent ?? "";
      if (!text) continue;
      runs.push({
        text: ctx.clean(text),
        size: num(rPr?.getAttribute("sz"), baseSize * 100) / 100 * scale,
        bold: rPr?.hasAttribute("b") ? truthy(rPr.getAttribute("b")) : lv.bold ?? false,
        color: parseColor(rPr, ctx),
      });
    }
    const endSz = kid(p, "endParaRPr")?.getAttribute("sz");
    const bullet = kid(pPr, "buNone") ? false : kid(pPr, "buChar") || kid(pPr, "buAutoNum") ? true : lv.bullet ?? false;
    return {
      runs,
      align: pPr?.getAttribute("algn") ?? lv.align ?? "l",
      bullet: bullet && runs.some((r) => r.text.trim()),
      level,
      size: (runs[0]?.size ?? (endSz ? num(endSz, 1800) / 100 : baseSize)) * (runs.length ? 1 : scale),
    };
  });
}

interface Piece {
  text: string;
  font: PDFFont;
  size: number;
  color: RGB | null;
  width: number;
}
interface Line {
  pieces: Piece[];
  width: number;
  size: number;
  indent: number;
  align: string;
  gapBefore: number;
}

function layoutParagraphs(paras: Para[], maxW: number, wrap: boolean, ctx: Ctx): Line[] {
  const lines: Line[] = [];
  paras.forEach((p, pi) => {
    const indent = p.bullet ? 18 + p.level * 18 : p.level * 18;
    const firstSize = p.size;
    let line: Line = { pieces: [], width: 0, size: firstSize, indent, align: p.align, gapBefore: pi > 0 ? firstSize * 0.2 : 0 };
    const avail = Math.max(10, maxW - indent);
    const push = () => {
      const sized = line.pieces.filter((pc) => pc.width >= 0);
      if (sized.length) line.size = Math.max(...sized.map((pc) => pc.size));
      lines.push(line);
      line = { pieces: [], width: 0, size: firstSize, indent, align: p.align, gapBefore: 0 };
    };
    const add = (text: string, run: Run) => {
      const font = run.bold ? ctx.bold : ctx.font;
      const width = font.widthOfTextAtSize(text, run.size);
      line.pieces.push({ text, font, size: run.size, color: run.color, width });
      line.width += width;
    };
    if (p.bullet && p.runs[0]) {
      const r = p.runs[0];
      const font = r.bold ? ctx.bold : ctx.font;
      line.pieces.push({ text: "•", font, size: r.size, color: r.color, width: -font.widthOfTextAtSize("•", r.size) });
    }
    for (const run of p.runs) {
      if (run.text === "\n") {
        push();
        continue;
      }
      for (const token of run.text.split(/(\s+)/)) {
        if (!token) continue;
        const isSpace = /^\s+$/.test(token);
        const font = run.bold ? ctx.bold : ctx.font;
        const w = font.widthOfTextAtSize(isSpace ? " " : token, run.size);
        if (isSpace) {
          if (line.width > 0) add(" ", run);
          continue;
        }
        if (wrap && line.width > 0 && line.width + w > avail) {
          // drop trailing space before wrapping
          const last = line.pieces[line.pieces.length - 1];
          if (last && last.text === " ") {
            line.pieces.pop();
            line.width -= last.width;
          }
          push();
        }
        if (wrap && w > avail) {
          let rest = token;
          while (rest) {
            let n = rest.length;
            while (n > 1 && font.widthOfTextAtSize(rest.slice(0, n), run.size) > avail - line.width) n--;
            add(rest.slice(0, n), run);
            rest = rest.slice(n);
            if (rest) push();
          }
          continue;
        }
        add(token, run);
      }
    }
    push();
  });
  return lines;
}

function drawText(page: PDFPage, box: Box, paras: Para[], props: BodyProps, ctx: Ctx, pageH: number) {
  if (!paras.some((p) => p.runs.some((r) => r.text.trim()))) return;
  const [li, ti, ri, bi] = props.ins;
  const left = box.x / EMU_PER_PT + li;
  const width = Math.max(10, box.w / EMU_PER_PT - li - ri);
  const top = box.y / EMU_PER_PT + ti;
  const height = box.h / EMU_PER_PT - ti - bi;
  const lines = layoutParagraphs(paras, width, props.wrap, ctx);
  const total = lines.reduce((s, l) => s + l.gapBefore + l.size * 1.2, 0);
  let y = props.anchor === "ctr" ? top + (height - total) / 2 : props.anchor === "b" ? top + height - total : top;
  const dark = ctx.rgb(0.1, 0.1, 0.12);
  for (const line of lines) {
    y += line.gapBefore;
    const baseline = y + line.size * 0.95;
    y += line.size * 1.2;
    if (baseline > pageH + line.size || baseline < 0) continue;
    const avail = width - line.indent;
    let x = left + line.indent + (line.align === "ctr" ? (avail - line.width) / 2 : line.align === "r" ? avail - line.width : 0);
    for (const piece of line.pieces) {
      if (piece.width < 0) {
        // bullet hangs in the indent
        page.drawText(piece.text, { x: x - 12, y: pageH - baseline, size: piece.size, font: piece.font, color: piece.color ?? dark });
        continue;
      }
      if (piece.text.trim()) page.drawText(piece.text, { x, y: pageH - baseline, size: piece.size, font: piece.font, color: piece.color ?? dark });
      x += piece.width;
    }
  }
}

/* ------------------------------ Images ------------------------------ */

async function embedMedia(path: string, ctx: Ctx): Promise<PDFImage | null> {
  if (ctx.images.has(path)) return ctx.images.get(path)!;
  let img: PDFImage | null = null;
  const f = ctx.zip.file(path);
  const ext = extension(path);
  if (f && !["emf", "wmf", "tif", "tiff"].includes(ext)) {
    const bytes = await f.async("uint8array");
    try {
      if (ext === "png") img = await ctx.out.embedPng(bytes);
      else if (ext === "jpg" || ext === "jpeg" || ext === "jpe") img = await ctx.out.embedJpg(bytes);
    } catch {
      img = null;
    }
    if (!img) {
      // GIF, BMP, WebP, SVG or an unusual PNG/JPEG: let the browser decode it and re-encode as PNG.
      try {
        const type = ext === "svg" ? "image/svg+xml" : ext === "jpg" || ext === "jpe" ? "image/jpeg" : `image/${ext}`;
        const decoded = await loadImage(new Blob([bytes.slice().buffer as ArrayBuffer], { type }));
        try {
          const s = Math.min(1, MAX_CANVAS_SIDE / Math.max(decoded.width, decoded.height));
          const canvas = s < 1 ? drawScaled(decoded, decoded.width * s, decoded.height * s) : createCanvas(decoded.width, decoded.height);
          if (s >= 1) canvas.getContext("2d")!.drawImage(decoded.source, 0, 0);
          img = await ctx.out.embedPng(await canvasToPngBytes(canvas));
        } finally {
          decoded.close();
        }
      } catch {
        img = null;
      }
    }
  }
  if (!img) ctx.skippedImages++;
  ctx.images.set(path, img);
  return img;
}

/* ------------------------------ Tables ------------------------------ */

function drawTable(page: PDFPage, frame: Box, tbl: Element, ctx: Ctx, pageH: number) {
  const cols = kids(kid(tbl, "tblGrid"), "gridCol").map((c) => num(c.getAttribute("w"), 0));
  const totalW = cols.reduce((s, w) => s + w, 0) || frame.w;
  const k = frame.w && totalW ? frame.w / totalW : 1;
  const border = ctx.rgb(0.6, 0.64, 0.7);
  let y = frame.y;
  for (const tr of kids(tbl, "tr")) {
    const rowH = num(tr.getAttribute("h"), 370840);
    let x = frame.x;
    let ci = 0;
    let tallest = rowH;
    const cells: { box: Box; paras: Para[] }[] = [];
    for (const tc of kids(tr, "tc")) {
      const span = Math.max(1, num(tc.getAttribute("gridSpan"), 1));
      const w = cols.slice(ci, ci + span).reduce((s, v) => s + v, 0) * k;
      ci += span;
      if (truthy(tc.getAttribute("hMerge")) || truthy(tc.getAttribute("vMerge"))) {
        x += w;
        continue;
      }
      const txBody = kid(tc, "txBody");
      const paras = txBody ? parseParagraphs(txBody, [], 18, ctx) : [];
      const lines = layoutParagraphs(paras, Math.max(10, w / EMU_PER_PT - 14.4), true, ctx);
      const textH = (lines.reduce((s, l) => s + l.gapBefore + l.size * 1.2, 0) + 7.2) * EMU_PER_PT;
      tallest = Math.max(tallest, textH);
      cells.push({ box: { x, y, w, h: rowH }, paras });
      x += w;
    }
    for (const c of cells) {
      const b = { ...c.box, h: tallest };
      page.drawRectangle({
        x: b.x / EMU_PER_PT,
        y: pageH - (b.y + b.h) / EMU_PER_PT,
        width: b.w / EMU_PER_PT,
        height: b.h / EMU_PER_PT,
        borderColor: border,
        borderWidth: 0.5,
      });
      drawText(page, b, c.paras, { anchor: "t", wrap: true, ins: [7.2, 3.6, 7.2, 3.6] }, ctx, pageH);
    }
    y += tallest;
  }
}

/* ------------------------------ Slides ------------------------------ */

interface SlideParts {
  slide: Document;
  rels: Map<string, { path: string; type: string }>;
  layout: Document | null;
  master: Document | null;
}

async function drawShapeTree(tree: Element, xf: Xf, page: PDFPage, parts: SlideParts, ctx: Ctx, pageH: number) {
  for (const el of Array.from(tree.children)) {
    const name = el.localName;
    if (name === "AlternateContent") {
      const branch = kid(el, "Fallback") ?? kid(el, "Choice");
      if (branch) await drawShapeTree(branch, xf, page, parts, ctx, pageH);
      continue;
    }
    if (name === "grpSp") {
      const gx = at(el, "grpSpPr", "xfrm");
      const g = readXfrm(gx);
      const chOff = kid(gx, "chOff");
      const chExt = kid(gx, "chExt");
      let next = xf;
      if (g && chOff && chExt) {
        const cx = num(chOff.getAttribute("x"), 0);
        const cy = num(chOff.getAttribute("y"), 0);
        const kx = num(chExt.getAttribute("cx"), 0) ? g.w / num(chExt.getAttribute("cx"), 1) : 1;
        const ky = num(chExt.getAttribute("cy"), 0) ? g.h / num(chExt.getAttribute("cy"), 1) : 1;
        next = { ox: xf.ox + xf.sx * (g.x - cx * kx), oy: xf.oy + xf.sy * (g.y - cy * ky), sx: xf.sx * kx, sy: xf.sy * ky };
      }
      await drawShapeTree(el, next, page, parts, ctx, pageH);
      continue;
    }
    if (name === "pic") {
      const ph = placeholderOf(el);
      const box = readXfrm(at(el, "spPr", "xfrm")) ?? (ph ? readXfrm(at(findPlaceholder(parts.layout, ph, true), "spPr", "xfrm")) : null);
      const rid = relId(at(el, "blipFill", "blip"), "embed");
      const target = rid ? parts.rels.get(rid) : undefined;
      if (!box || !target) continue;
      const img = await embedMedia(target.path, ctx);
      if (!img) continue;
      const b = applyXf(box, xf);
      page.drawImage(img, { x: b.x / EMU_PER_PT, y: pageH - (b.y + b.h) / EMU_PER_PT, width: b.w / EMU_PER_PT, height: b.h / EMU_PER_PT });
      continue;
    }
    if (name === "graphicFrame") {
      const box = readXfrm(kid(el, "xfrm"));
      const tbl = at(el, "graphic", "graphicData", "tbl");
      if (box && tbl) drawTable(page, applyXf(box, xf), tbl, ctx, pageH);
      else ctx.skippedObjects++;
      continue;
    }
    if (name !== "sp") continue;
    const txBody = kid(el, "txBody");
    if (!txBody) continue;

    const ph = placeholderOf(el);
    const layoutPh = ph ? findPlaceholder(parts.layout, ph, true) : null;
    const masterPh = ph ? findPlaceholder(parts.master, ph, false) : null;
    let box = readXfrm(at(el, "spPr", "xfrm"));
    if (!box && ph) box = readXfrm(at(layoutPh, "spPr", "xfrm")) ?? readXfrm(at(masterPh, "spPr", "xfrm"));
    if (!box) continue;

    let levels: Levels = ctx.defaultText;
    let fallback = 18;
    if (ph) {
      const kind = normPh(ph.type);
      const base = kind === "title" ? ctx.masterTitle : kind === "body" ? ctx.masterBody : ctx.masterOther;
      levels = mergeLevels(readLevels(at(layoutPh, "txBody", "lstStyle")), readLevels(at(masterPh, "txBody", "lstStyle")), base);
      fallback = kind === "title" ? 32 : 18;
    }
    const paras = parseParagraphs(txBody, levels, fallback, ctx);
    const props = readBodyProps(kid(txBody, "bodyPr"), [at(layoutPh, "txBody", "bodyPr"), at(masterPh, "txBody", "bodyPr")]);
    drawText(page, applyXf(box, xf), paras, props, ctx, pageH);
  }
}

async function slideOrder(zip: JSZip, pres: Document): Promise<string[]> {
  const rels = await readRels(zip, "ppt/presentation.xml");
  const ordered = Array.from(pres.getElementsByTagNameNS("*", "sldId"))
    .map((s) => relId(s, "id"))
    .map((id) => (id ? rels.get(id)?.path : undefined))
    .filter((p): p is string => Boolean(p && zip.file(p)));
  if (ordered.length) return ordered;
  return Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => num(a.match(/(\d+)\.xml$/)?.[1], 0) - num(b.match(/(\d+)\.xml$/)?.[1], 0));
}

/* ------------------------------ Component ------------------------------ */

export default function PowerPointToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const job = useJob<{ blob: Blob; name: string; slides: number; hidden: number; skippedImages: number; skippedObjects: number; replaced: number }>();

  const pick = (files: File[]) => {
    setRejectMsg(null);
    job.reset();
    const f = files[0];
    if (extension(f.name) === "ppt") {
      setRejectMsg(
        `“${f.name}” is an older PowerPoint 97–2003 (.ppt) file, which can’t be read in the browser. Open it in PowerPoint, Keynote, LibreOffice or Google Slides, save it as .pptx, then convert that file.`,
      );
      return;
    }
    setFile(f);
  };

  const convert = () =>
    job.run(async (report) => {
      if (!file) throw new Error("Choose a .pptx file first.");
      report(null, "Reading presentation…");
      const { default: JSZipCtor } = await import("jszip");
      let zip: JSZip;
      try {
        zip = await JSZipCtor.loadAsync(await file.arrayBuffer());
      } catch {
        throw new Error("This file isn’t a valid .pptx presentation. It may be damaged or password-protected.");
      }
      const pres = await readXml(zip, "ppt/presentation.xml");
      if (!pres) throw new Error("This file doesn’t look like a PowerPoint presentation (ppt/presentation.xml is missing).");
      const sz = pres.getElementsByTagNameNS("*", "sldSz")[0] ?? null;
      const pageW = num(sz?.getAttribute("cx"), 9144000) / EMU_PER_PT;
      const pageH = num(sz?.getAttribute("cy"), 6858000) / EMU_PER_PT;
      const slides = await slideOrder(zip, pres);
      if (!slides.length) throw new Error("No slides were found in this presentation.");

      const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
      const out = await PDFDocument.create();
      const font = await out.embedFont(StandardFonts.Helvetica);
      const bold = await out.embedFont(StandardFonts.HelveticaBold);
      const cleaner = makeTextCleaner(font);
      const ctx: Ctx = {
        zip,
        out,
        font,
        bold,
        rgb,
        clean: cleaner.clean,
        images: new Map(),
        skippedImages: 0,
        skippedObjects: 0,
        masterTitle: [],
        masterBody: [],
        masterOther: [],
        defaultText: readLevels(pres.getElementsByTagNameNS("*", "defaultTextStyle")[0] ?? null),
      };

      const masterCache = new Map<string, { doc: Document | null; title: Levels; body: Levels; other: Levels }>();
      let hidden = 0;
      for (let i = 0; i < slides.length; i++) {
        report((i / slides.length) * 95, `Drawing slide ${i + 1} of ${slides.length}`);
        const slidePath = slides[i];
        const slide = await readXml(zip, slidePath);
        if (!slide) continue;
        if (slide.documentElement.getAttribute("show") === "0") {
          hidden++;
          continue;
        }
        const rels = await readRels(zip, slidePath);
        const layoutPath = [...rels.values()].find((r) => r.type.endsWith("/slideLayout"))?.path;
        const layout = layoutPath ? await readXml(zip, layoutPath) : null;
        let masterPath: string | undefined;
        if (layoutPath) masterPath = [...(await readRels(zip, layoutPath)).values()].find((r) => r.type.endsWith("/slideMaster"))?.path;
        let master = masterPath ? masterCache.get(masterPath) : undefined;
        if (masterPath && !master) {
          const doc = await readXml(zip, masterPath);
          const tx = doc?.getElementsByTagNameNS("*", "txStyles")[0] ?? null;
          master = { doc, title: readLevels(kid(tx, "titleStyle")), body: readLevels(kid(tx, "bodyStyle")), other: readLevels(kid(tx, "otherStyle")) };
          masterCache.set(masterPath, master);
        }
        ctx.masterTitle = master?.title ?? [];
        ctx.masterBody = master?.body ?? [];
        ctx.masterOther = master?.other ?? [];

        const page = out.addPage([pageW, pageH]);
        const tree = slide.getElementsByTagNameNS("*", "spTree")[0];
        if (tree) await drawShapeTree(tree, IDENTITY, page, { slide, rels, layout, master: master?.doc ?? null }, ctx, pageH);
      }
      if (!out.getPageCount()) throw new Error("Every slide in this presentation is hidden, so there is nothing to convert.");

      report(97, "Saving PDF");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      recordHistory({ tool: "PowerPoint to PDF", toolSlug: "powerpoint-to-pdf", fileName: file.name, inputSize: file.size, outputSize: blob.size });
      return {
        blob,
        name: pdfFileName(file.name, "converted"),
        slides: out.getPageCount(),
        hidden,
        skippedImages: ctx.skippedImages,
        skippedObjects: ctx.skippedObjects,
        replaced: cleaner.state.replaced,
      };
    });

  const reset = () => {
    setFile(null);
    job.reset();
  };

  if (job.result) {
    const r = job.result;
    const notes: string[] = [];
    if (r.hidden) notes.push(`${r.hidden} hidden slide${r.hidden === 1 ? " was" : "s were"} left out.`);
    if (r.skippedImages) notes.push(`${r.skippedImages} picture${r.skippedImages === 1 ? "" : "s"} in a format the browser can’t decode (such as EMF/WMF/TIFF) ${r.skippedImages === 1 ? "was" : "were"} skipped.`);
    if (r.skippedObjects) notes.push(`${r.skippedObjects} chart${r.skippedObjects === 1 ? "" : "s"}, diagram${r.skippedObjects === 1 ? "" : "s"} or embedded object${r.skippedObjects === 1 ? "" : "s"} could not be reproduced.`);
    if (r.replaced) notes.push(`${r.replaced} character${r.replaced === 1 ? "" : "s"} outside the standard PDF font were replaced with “?”.`);
    return (
      <ResultPanel
        title="Presentation converted"
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            <p>
              {r.slides} slide{r.slides === 1 ? "" : "s"}, one per page.
            </p>
            {notes.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </>
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download PDF"
        onReset={reset}
      />
    );
  }

  return (
    <div className="grid gap-5">
      {file ? (
        <FileBar name={file.name} size={file.size} detail="PowerPoint presentation" onReset={reset} />
      ) : (
        <Dropzone
          rule={RULE}
          maxBytes={MAX_FILE_BYTES}
          onFiles={pick}
          onReject={setRejectMsg}
          title="Drop a PowerPoint .pptx file"
          hint="or choose one from your device"
          buttonLabel="Choose .pptx file"
        />
      )}
      {rejectMsg && <Alert onClose={() => setRejectMsg(null)}>{rejectMsg}</Alert>}

      <Alert tone="info">
        This creates a simplified, handout-style PDF: each slide’s text boxes, simple tables and pictures are placed at their original positions on a
        white page. Themes, backgrounds, shapes, charts, SmartArt, animations and custom fonts are not reproduced.
      </Alert>

      {file && (
        <>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<Presentation className="h-5 w-5" />}>
            Convert to PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
