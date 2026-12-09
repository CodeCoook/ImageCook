"use client";

import { Columns2, Download, FileDiff, Image as ImageIcon, Rows3 } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { downloadBlob, errorMessage } from "@/lib/files";
import { getPageTextItems, groupLines, pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { cancelTask, completeTask, failTask, startTask, updateTask } from "@/lib/task-manager";
import { RangeField, Segmented, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { usePdf } from "../shared/usePdf";
import { diffTokens, type DiffOp, type DiffType } from "./_diff";

const WORD_LIMIT = 6000;
const NL = "\n";

type Status = "same" | "changed" | "added" | "removed" | "empty";
interface PageDiff {
  page: number;
  status: Status;
  level: "word" | "line" | "whole";
  ops: DiffOp[];
  added: number;
  removed: number;
}

async function pageText(pdf: PDFDocumentProxy | null, pageNo: number): Promise<string[] | null> {
  if (!pdf || pageNo > pdf.numPages) return null;
  const { items } = await getPageTextItems(pdf, pageNo);
  return groupLines(items).map((l) => l.text);
}

const wordsOf = (line: string) => line.split(/\s+/).filter(Boolean);

function wordTokens(lines: string[]): string[] {
  const out: string[] = [];
  lines.forEach((l, i) => {
    if (i > 0) out.push(NL);
    out.push(...wordsOf(l));
  });
  return out;
}

function countWords(ops: DiffOp[], t: DiffType, level: PageDiff["level"]): number {
  return ops.filter((o) => o.t === t).reduce((n, o) => n + (level === "word" ? (o.v === NL ? 0 : 1) : wordsOf(o.v).length), 0);
}

function comparePage(page: number, a: string[] | null, b: string[] | null): PageDiff {
  const la = a ?? [];
  const lb = b ?? [];
  let level: PageDiff["level"] = "word";
  let ops: DiffOp[] | null = null;
  const ta = wordTokens(la);
  const tb = wordTokens(lb);
  if (ta.length <= WORD_LIMIT && tb.length <= WORD_LIMIT) ops = diffTokens(ta, tb);
  if (!ops) {
    level = "line";
    ops = diffTokens(la, lb);
  }
  if (!ops) {
    level = "whole";
    ops = [...la.map((v) => ({ t: -1 as DiffType, v })), ...lb.map((v) => ({ t: 1 as DiffType, v }))];
  }
  const added = countWords(ops, 1, level);
  const removed = countWords(ops, -1, level);
  let status: Status;
  if (a === null) status = "added";
  else if (b === null) status = "removed";
  else if (!la.length && !lb.length) status = "empty";
  else status = added || removed || ops.some((o) => o.t !== 0) ? "changed" : "same";
  return { page, status, level, ops, added, removed };
}

/* ───────── Rendering diff text ───────── */

interface Segment {
  t: DiffType;
  text: string;
  lead: boolean;
}

/** Merge consecutive ops of the same type into segments (keeps the DOM small). */
function toSegments(ops: DiffOp[], level: PageDiff["level"]): Segment[] {
  const segs: Segment[] = [];
  let atLineStart = true;
  for (const o of ops) {
    const piece = level === "word" ? o.v : `${o.v}${NL}`;
    const isBreak = level === "word" && o.v === NL;
    const last = segs[segs.length - 1];
    if (last && last.t === o.t) {
      last.text += isBreak || atLineStart || level !== "word" ? piece : ` ${piece}`;
    } else {
      segs.push({ t: o.t, text: piece, lead: level === "word" && !isBreak && !atLineStart });
    }
    atLineStart = isBreak || level !== "word";
  }
  return segs;
}

function DiffText({ ops, level, filter }: { ops: DiffOp[]; level: PageDiff["level"]; filter?: DiffType }) {
  const segs = useMemo(() => toSegments(filter === undefined ? ops : ops.filter((o) => o.t !== filter), level), [ops, level, filter]);
  if (!segs.length) return <p className="text-sm italic text-muted">No text.</p>;
  return (
    <p className="whitespace-pre-wrap break-words font-mono text-[0.8rem] leading-relaxed text-ink">
      {segs.map((s, i) => (
        <Fragment key={i}>
          {s.lead && " "}
          {s.t === 0 ? (
            <span>{s.text}</span>
          ) : s.t === 1 ? (
            <ins className="rounded-sm bg-emerald-100 text-emerald-900 no-underline" title="Added">
              {s.text}
            </ins>
          ) : (
            <del className="rounded-sm bg-red-100 text-red-800 line-through" title="Removed">
              {s.text}
            </del>
          )}
        </Fragment>
      ))}
    </p>
  );
}

function buildReport(nameA: string, nameB: string, diffs: PageDiff[]): string {
  const lines = [`Image Cook — PDF comparison`, `Original: ${nameA}`, `Revised:  ${nameB}`, `Legend: [-removed-] {+added+}`, ""];
  for (const d of diffs) {
    if (d.status === "same" || d.status === "empty") continue;
    lines.push(`=== Page ${d.page} (${d.status}): +${d.added} / -${d.removed} words ===`);
    const text = toSegments(d.ops, d.level)
      .map((s) => `${s.lead ? " " : ""}${s.t === 0 ? s.text : s.t === 1 ? `{+${s.text}+}` : `[-${s.text}-]`}`)
      .join("");
    lines.push(text, "");
  }
  if (lines.length === 5) lines.push("No text differences found.");
  return lines.join("\n");
}

/* ───────── Visual comparison ───────── */

interface Rendered {
  page: number;
  w: number;
  h: number;
  a: ImageData | null;
  b: ImageData | null;
}

async function renderPair(a: PDFDocumentProxy, b: PDFDocumentProxy, pageNo: number): Promise<Rendered> {
  const pa = pageNo <= a.numPages ? await a.getPage(pageNo) : null;
  const pb = pageNo <= b.numPages ? await b.getPage(pageNo) : null;
  const va = pa?.getViewport({ scale: 1 });
  const vb = pb?.getViewport({ scale: 1 });
  const maxW = Math.max(va?.width ?? 0, vb?.width ?? 0);
  const maxH = Math.max(va?.height ?? 0, vb?.height ?? 0);
  const scale = Math.min(2, 1400 / maxW, 2000 / maxH);
  const ra = pa ? await renderPage(a, pageNo, scale) : null;
  const rb = pb ? await renderPage(b, pageNo, scale) : null;
  const w = Math.max(ra?.width ?? 0, rb?.width ?? 0);
  const h = Math.max(ra?.height ?? 0, rb?.height ?? 0);
  const toData = (r: { canvas: HTMLCanvasElement } | null) => {
    if (!r) return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(r.canvas, 0, 0);
    return ctx.getImageData(0, 0, w, h);
  };
  return { page: pageNo, w, h, a: toData(ra), b: toData(rb) };
}

/** Faded revised page with differing pixels in magenta. Missing pages are treated as blank. */
function pixelDiff(r: Rendered, threshold: number): { image: ImageData; pct: number } {
  const n = r.w * r.h;
  const out = new ImageData(r.w, r.h);
  const o = out.data;
  const A = r.a?.data;
  const B = r.b?.data;
  const base = B ?? A!;
  let changed = 0;
  for (let i = 0; i < n * 4; i += 4) {
    const ar = A ? A[i] : 255;
    const ag = A ? A[i + 1] : 255;
    const ab = A ? A[i + 2] : 255;
    const br = B ? B[i] : 255;
    const bg = B ? B[i + 1] : 255;
    const bb = B ? B[i + 2] : 255;
    const diff = Math.max(Math.abs(ar - br), Math.abs(ag - bg), Math.abs(ab - bb));
    if (diff > threshold) {
      changed++;
      o[i] = 255;
      o[i + 1] = 0;
      o[i + 2] = 255;
    } else {
      o[i] = 255 - (255 - base[i]) * 0.3;
      o[i + 1] = 255 - (255 - base[i + 1]) * 0.3;
      o[i + 2] = 255 - (255 - base[i + 2]) * 0.3;
    }
    o[i + 3] = 255;
  }
  return { image: out, pct: n ? (changed / n) * 100 : 0 };
}

function VisualCompare({ a, b }: { a: PDFDocumentProxy; b: PDFDocumentProxy }) {
  const maxPages = Math.max(a.numPages, b.numPages);
  const [page, setPage] = useState(1);
  const [threshold, setThreshold] = useState(40);
  const [view, setView] = useState<"overlay" | "a" | "b">("overlay");
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let alive = true;
    setBusy(true);
    setError(null);
    renderPair(a, b, page)
      .then((r) => alive && setRendered(r))
      .catch((e) => alive && setError(errorMessage(e)))
      .finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [a, b, page]);

  const result = useMemo(() => (rendered && rendered.page === page ? pixelDiff(rendered, threshold) : null), [rendered, page, threshold]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !rendered || !result) return;
    const img = view === "overlay" ? result.image : view === "a" ? rendered.a : rendered.b;
    c.width = rendered.w;
    c.height = rendered.h;
    const ctx = c.getContext("2d")!;
    if (img) ctx.putImageData(img, 0, 0);
    else {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, [rendered, result, view]);

  const missing = page > a.numPages ? "added" : page > b.numPages ? "removed" : null;

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 rounded-2xl border border-line bg-canvas/60 p-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="cmp-page">
            Page pair
          </label>
          <select id="cmp-page" className="field" value={page} onChange={(e) => setPage(Number(e.target.value))}>
            {Array.from({ length: maxPages }, (_, i) => (
              <option key={i} value={i + 1}>
                Page {i + 1}
                {i + 1 > a.numPages ? " (only in revised)" : i + 1 > b.numPages ? " (only in original)" : ""}
              </option>
            ))}
          </select>
        </div>
        <RangeField
          id="cmp-threshold"
          label="Sensitivity threshold"
          value={threshold}
          onChange={setThreshold}
          min={1}
          max={160}
          hint="Higher ignores small colour/anti-aliasing differences."
        />
        <div className="sm:col-span-2">
          <Segmented
            label="Image to show"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "overlay", label: "Differences" },
              { value: "a", label: "Original" },
              { value: "b", label: "Revised" },
            ]}
          />
        </div>
      </div>

      {error && <Alert>{error}</Alert>}
      {busy && <Progress value={null} label={`Rendering page ${page}…`} />}
      {result && !busy && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-ink">
            {missing ? `Entire page ${missing}` : `${result.pct < 0.01 && result.pct > 0 ? "<0.01" : result.pct.toFixed(2)}% of pixels changed`}
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted">
            <span className="h-3 w-3 rounded-sm" style={{ background: "#ff00ff" }} aria-hidden="true" /> different pixels
          </span>
        </div>
      )}
      {missing && (
        <Alert tone="info">
          Page {page} exists only in the {missing === "added" ? "revised" : "original"} PDF, so it is shown as entirely {missing}.
        </Alert>
      )}
      <div className="overflow-hidden rounded-xl border border-line bg-slate-100">
        <canvas ref={canvasRef} className="block h-auto w-full" aria-label={`Visual comparison of page ${page}`} />
      </div>
      <p className="text-xs text-muted">
        Both pages are rendered at the same scale and aligned at the top-left corner. Content that moved (e.g. reflowed text)
        shows up as changed pixels even if the words are the same.
      </p>
    </div>
  );
}

/* ───────── Tool ───────── */

export default function ComparePdf() {
  const left = usePdf();
  const right = usePdf();
  const A = left.doc;
  const B = right.doc;
  const [tab, setTab] = useState<"text" | "visual">("text");
  const [layout, setLayout] = useState<"side" | "unified">("side");
  const [onlyChanged, setOnlyChanged] = useState(true);
  const [diffs, setDiffs] = useState<PageDiff[] | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const gen = useRef(0);

  useEffect(() => {
    const g = ++gen.current;
    setDiffs(null);
    setError(null);
    if (!A || !B) {
      setProgress(null);
      return;
    }
    const taskId = startTask("compare-pdf", { fileName: `${A.file.name} vs ${B.file.name}`, fileSize: A.file.size + B.file.size, fileCount: 2, label: "Extracting and comparing text…" });
    (async () => {
      try {
        const n = Math.max(A.numPages, B.numPages);
        const out: PageDiff[] = [];
        for (let p = 1; p <= n; p++) {
          if (g !== gen.current) return cancelTask(taskId);
          setProgress(((p - 1) / n) * 100);
          updateTask(taskId, { progress: Math.round(((p - 1) / n) * 100) });
          const [ta, tb] = await Promise.all([pageText(A.pdf, p), pageText(B.pdf, p)]);
          out.push(comparePage(p, ta, tb));
          // Yield so the progress bar can paint on long documents.
          await new Promise((r) => setTimeout(r, 0));
        }
        if (g !== gen.current) return cancelTask(taskId);
        setDiffs(out);
        completeTask(taskId);
      } catch (e) {
        if (g === gen.current) setError(errorMessage(e));
        failTask(taskId, errorMessage(e));
      } finally {
        if (g === gen.current) setProgress(null);
      }
    })();
  }, [A, B]);

  const summary = useMemo(() => {
    if (!diffs) return null;
    const changed = diffs.filter((d) => d.status === "changed" || d.status === "added" || d.status === "removed");
    return {
      changed: changed.length,
      added: diffs.reduce((n, d) => n + d.added, 0),
      removed: diffs.reduce((n, d) => n + d.removed, 0),
      empty: diffs.filter((d) => d.status === "empty").length,
    };
  }, [diffs]);

  const downloadReport = () => {
    if (!A || !B || !diffs) return;
    const blob = new Blob([buildReport(A.file.name, B.file.name, diffs)], { type: "text/plain;charset=utf-8" });
    const name = pdfFileName(A.file.name, "comparison", "txt");
    downloadBlob(blob, name);
    recordHistory({ tool: "Compare PDF", toolSlug: "compare-pdf", fileName: `${A.file.name} vs ${B.file.name}`, inputSize: A.file.size + B.file.size, outputSize: blob.size });
  };

  const shown = diffs?.filter((d) => !onlyChanged || d.status === "changed" || d.status === "added" || d.status === "removed") ?? [];

  const statusLabel: Record<Status, string> = {
    same: "No text changes",
    changed: "Changed",
    added: "Only in revised (added)",
    removed: "Only in original (removed)",
    empty: "No text found",
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid min-w-0 gap-2">
          <p className="eyebrow">Original</p>
          <SinglePdfInput pdf={left} title="Drop the original PDF" />
        </div>
        <div className="grid min-w-0 gap-2">
          <p className="eyebrow">Revised</p>
          <SinglePdfInput pdf={right} title="Drop the revised PDF" />
        </div>
      </div>

      {A && B && (
        <>
          <Segmented
            label="Comparison type"
            value={tab}
            onChange={setTab}
            options={[
              {
                value: "text",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <FileDiff className="h-4 w-4" aria-hidden="true" /> Text
                  </span>
                ),
              },
              {
                value: "visual",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <ImageIcon className="h-4 w-4" aria-hidden="true" /> Visual
                  </span>
                ),
              },
            ]}
          />

          {A.numPages !== B.numPages && (
            <Alert tone="warning">
              The files have different page counts ({A.numPages} vs {B.numPages}). Pages are compared by position; extra pages are
              shown as entirely added or removed.
            </Alert>
          )}

          {tab === "text" ? (
            <div className="grid gap-4">
              {error && <Alert>{error}</Alert>}
              {progress !== null && <Progress value={progress} label="Extracting and comparing text…" />}
              {summary && diffs && (
                <>
                  <div id="task-result" data-task-result tabIndex={-1} className="grid grid-cols-3 gap-2 outline-none">
                    <div className="rounded-xl border border-line bg-white p-3 text-center">
                      <p className="text-xl font-bold text-ink">{summary.changed}</p>
                      <p className="text-xs text-muted">page{summary.changed === 1 ? "" : "s"} changed</p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
                      <p className="text-xl font-bold text-emerald-800">+{summary.added}</p>
                      <p className="text-xs text-emerald-800">words added</p>
                    </div>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center">
                      <p className="text-xl font-bold text-red-800">−{summary.removed}</p>
                      <p className="text-xs text-red-800">words removed</p>
                    </div>
                  </div>
                  {summary.empty > 0 && (
                    <Alert tone="info">
                      {summary.empty} page{summary.empty === 1 ? " has" : "s have"} no extractable text in either file (probably scanned).
                      Use the Visual comparison for those pages.
                    </Alert>
                  )}
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                    <Segmented
                      label="Layout"
                      size="sm"
                      value={layout}
                      onChange={setLayout}
                      options={[
                        {
                          value: "side",
                          label: (
                            <span className="inline-flex items-center gap-1.5">
                              <Columns2 className="h-4 w-4" aria-hidden="true" /> Side by side
                            </span>
                          ),
                        },
                        {
                          value: "unified",
                          label: (
                            <span className="inline-flex items-center gap-1.5">
                              <Rows3 className="h-4 w-4" aria-hidden="true" /> Unified
                            </span>
                          ),
                        },
                      ]}
                    />
                    <button
                      type="button"
                      onClick={downloadReport}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" /> Download report (.txt)
                    </button>
                  </div>
                  <Toggle id="cmp-only-changed" label="Show only pages with changes" checked={onlyChanged} onChange={setOnlyChanged} />

                  {shown.length === 0 && (
                    <Alert tone="success">{summary.changed === 0 ? "No text differences found between the two PDFs." : "Nothing to show."}</Alert>
                  )}
                  {shown.map((d) => (
                    <section key={d.page} className="rounded-2xl border border-line bg-white p-4" aria-label={`Page ${d.page}`}>
                      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-semibold text-ink">Page {d.page}</h3>
                        <span className="text-xs font-semibold text-muted">{statusLabel[d.status]}</span>
                        {(d.added > 0 || d.removed > 0) && (
                          <span className="text-xs">
                            <span className="font-semibold text-emerald-700">+{d.added}</span>{" "}
                            <span className="font-semibold text-red-700">−{d.removed}</span>
                          </span>
                        )}
                        {d.level !== "word" && (
                          <span className="text-xs text-muted">
                            {d.level === "line" ? "(compared line by line — page has a lot of text or changes)" : "(too different to align — shown in full)"}
                          </span>
                        )}
                      </div>
                      {layout === "side" ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="min-w-0 rounded-lg bg-canvas/70 p-3">
                            <p className="mb-1.5 text-[0.7rem] font-semibold uppercase tracking-wide text-muted">Original</p>
                            <div className="max-h-96 overflow-y-auto">
                              <DiffText ops={d.ops} level={d.level} filter={1} />
                            </div>
                          </div>
                          <div className="min-w-0 rounded-lg bg-canvas/70 p-3">
                            <p className="mb-1.5 text-[0.7rem] font-semibold uppercase tracking-wide text-muted">Revised</p>
                            <div className="max-h-96 overflow-y-auto">
                              <DiffText ops={d.ops} level={d.level} filter={-1} />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="max-h-[32rem] overflow-y-auto rounded-lg bg-canvas/70 p-3">
                          <DiffText ops={d.ops} level={d.level} />
                        </div>
                      )}
                    </section>
                  ))}
                  <p className="text-xs text-muted">
                    Text is compared using the PDFs&apos; text layers, page by page in reading order. Formatting, images and layout
                    changes are not part of the text comparison — use the Visual tab for those.
                  </p>
                </>
              )}
            </div>
          ) : (
            <VisualCompare a={A.pdf} b={B.pdf} />
          )}
        </>
      )}
    </div>
  );
}
