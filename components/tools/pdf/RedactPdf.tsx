"use client";

import { EyeOff, Search, Trash2 } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, uid } from "@/lib/files";
import { canvasToJpegBytes, loadPdfLib, openPdfLib, pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { RangeField } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { PageStage, StageItem } from "./_PageStage";
import { clamp, isTypingTarget, type NBox } from "./_interactive";

interface RBox extends NBox {
  id: string;
  page: number;
  source: "manual" | "search";
}

/** Render scale for flattened pages (2 ≈ 144 DPI), reduced for very large pages. */
const FLATTEN_SCALE = 2;
const MAX_FLATTEN_PX = 5000;

/**
 * Find a case-insensitive substring inside each text run of a page and return normalised boxes
 * in displayed-page coordinates. The match's horizontal extent is estimated with proportional
 * character widths (x + width × start/length). Works for rotated pages and rotated text runs.
 */
async function findOnPage(pdf: PDFDocumentProxy, pageNo: number, query: string, padPt: number): Promise<NBox[]> {
  const page = await pdf.getPage(pageNo);
  const vp = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const q = query.toLowerCase();
  const out: NBox[] = [];
  for (const it of content.items) {
    if (!("str" in it) || !it.str) continue;
    const s = it.str.toLowerCase();
    let idx = s.indexOf(q);
    if (idx < 0) continue;
    const [a, b, c, d, e, f] = it.transform as number[];
    const fs = Math.hypot(a, b) || it.height || 10;
    const fh = Math.hypot(c, d) || fs;
    const ux = a / fs;
    const uy = b / fs;
    const vx = c / fh;
    const vy = d / fh;
    const len = s.length;
    while (idx >= 0) {
      const t0 = (it.width * idx) / len;
      const t1 = (it.width * (idx + q.length)) / len;
      // Descent ≈ 25% below the baseline, ascent ≈ the font size above it.
      const corners = [
        [t0, -0.25],
        [t1, -0.25],
        [t0, 1],
        [t1, 1],
      ].map(([t, k]) => vp.convertToViewportPoint(e + ux * t + vx * k * fh, f + uy * t + vy * k * fh));
      const xs = corners.map((p) => p[0]);
      const ys = corners.map((p) => p[1]);
      const x0 = clamp(Math.min(...xs) - padPt, 0, vp.width);
      const x1 = clamp(Math.max(...xs) + padPt, 0, vp.width);
      const y0 = clamp(Math.min(...ys) - padPt, 0, vp.height);
      const y1 = clamp(Math.max(...ys) + padPt, 0, vp.height);
      if (x1 > x0 && y1 > y0) out.push({ x: x0 / vp.width, y: y0 / vp.height, w: (x1 - x0) / vp.width, h: (y1 - y0) / vp.height });
      idx = s.indexOf(q, idx + Math.max(1, q.length));
    }
  }
  page.cleanup();
  return out;
}

const near = (p: NBox, q: NBox) => Math.abs(p.x - q.x) < 0.002 && Math.abs(p.y - q.y) < 0.002 && Math.abs(p.w - q.w) < 0.002 && Math.abs(p.h - q.h) < 0.002;

export default function RedactPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; flattened: number }>();
  const doc = pdf.doc;
  const [page, setPage] = useState(1);
  const [boxes, setBoxes] = useState<RBox[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pad, setPad] = useState(2);
  const [searching, setSearching] = useState<number | null>(null);
  const [searchMsg, setSearchMsg] = useState<{ tone: "success" | "warning" | "error"; text: string } | null>(null);

  useEffect(() => {
    setBoxes([]);
    setSelected(null);
    setPage(1);
    setSearchMsg(null);
  }, [doc]);

  const remove = useCallback((id: string) => {
    setBoxes((l) => l.filter((b) => b.id !== id));
    setSelected((s) => (s === id ? null : s));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || isTypingTarget(e.target)) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove(selected);
      } else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

  const find = async () => {
    if (!doc) return;
    const q = query.trim();
    if (!q) {
      setSearchMsg({ tone: "warning", text: "Type a word or phrase to search for." });
      return;
    }
    setSearchMsg(null);
    setSearching(0);
    try {
      const found: RBox[] = [];
      for (let p = 1; p <= doc.numPages; p++) {
        setSearching((p - 1) / doc.numPages);
        const hits = await findOnPage(doc.pdf, p, q, pad);
        hits.forEach((h) => found.push({ ...h, id: uid(), page: p, source: "search" }));
      }
      const added = found.filter((f) => !boxes.some((b) => b.page === f.page && near(b, f))).length;
      setBoxes((list) => [...list, ...found.filter((f) => !list.some((b) => b.page === f.page && near(b, f)))]);
      const pagesHit = new Set(found.map((f) => f.page));
      if (!found.length) {
        setSearchMsg({
          tone: "warning",
          text: `No matches for “${q}”. Scanned pages have no text layer — draw boxes by hand there. Phrases split across lines or text runs may also need manual boxes.`,
        });
      } else {
        setSearchMsg({
          tone: "success",
          text: `Found ${found.length} match${found.length === 1 ? "" : "es"} on ${pagesHit.size} page${pagesHit.size === 1 ? "" : "s"}${
            added < found.length ? ` (${found.length - added} already marked)` : ""
          }. Check each page — positions are estimated, so adjust boxes if needed.`,
        });
        const first = Math.min(...pagesHit);
        setPage(first);
      }
    } catch (e) {
      setSearchMsg({ tone: "error", text: errorMessage(e) });
    } finally {
      setSearching(null);
    }
  };

  const save = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (!boxes.length) throw new Error("Mark at least one area to redact.");
      const { PDFDocument } = await loadPdfLib();
      const src = await openPdfLib(doc.bytes);
      const out = await PDFDocument.create();
      const n = doc.numPages;
      const byPage = new Map<number, RBox[]>();
      boxes.forEach((b) => byPage.set(b.page, [...(byPage.get(b.page) ?? []), b]));
      const untouched = Array.from({ length: n }, (_, i) => i).filter((i) => !byPage.has(i + 1));
      const copied = untouched.length ? await out.copyPages(src, untouched) : [];
      const copiedMap = new Map(untouched.map((idx, k) => [idx, copied[k]]));
      let done = 0;
      const total = byPage.size;
      for (let i = 0; i < n; i++) {
        const marks = byPage.get(i + 1);
        if (!marks) {
          out.addPage(copiedMap.get(i)!);
          continue;
        }
        report((done / total) * 100, `Flattening page ${i + 1} (${done + 1} of ${total})…`);
        const pg = await doc.pdf.getPage(i + 1);
        const vp = pg.getViewport({ scale: 1 });
        const scale = Math.min(FLATTEN_SCALE, MAX_FLATTEN_PX / Math.max(vp.width, vp.height));
        const { canvas } = await renderPage(doc.pdf, i + 1, scale);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#000000";
        for (const m of marks) {
          const x = Math.floor(m.x * canvas.width);
          const y = Math.floor(m.y * canvas.height);
          ctx.fillRect(x, y, Math.ceil((m.x + m.w) * canvas.width) - x, Math.ceil((m.y + m.h) * canvas.height) - y);
        }
        const jpg = await out.embedJpg(await canvasToJpegBytes(canvas, 0.92));
        canvas.width = canvas.height = 1;
        const np = out.addPage([vp.width, vp.height]);
        np.drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
        done++;
      }
      out.setTitle("");
      out.setAuthor("");
      out.setSubject("");
      out.setKeywords([]);
      out.setProducer("Image Cook");
      out.setCreator("Image Cook");
      report(100, "Saving…");
      const blob = bytesToBlob(await out.save(), "application/pdf");
      recordHistory({ tool: "Redact PDF", toolSlug: "redact-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "redacted"), flattened: total };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        fileName={r.name}
        size={r.blob.size}
        note={`${r.flattened} page${r.flattened === 1 ? " was" : "s were"} flattened to an image with the black boxes burned in. Document metadata (title, author, subject, keywords) was cleared. Open the file and check every redaction before sharing it.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const pageBoxes = boxes.filter((b) => b.page === page);
  const pagesWith = [...new Set(boxes.map((b) => b.page))].sort((a, b) => a - b);

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to redact" />
      {doc && (
        <>
          <Alert tone="info">
            Every page that has at least one redaction box is turned into an image with the black boxes burned in, so the text
            underneath is truly removed — not just covered. Text on those pages will no longer be selectable or searchable, and
            links or form fields on them are dropped. Pages without redactions stay exactly as they are.
          </Alert>

          <div className="grid gap-3 rounded-2xl border border-line bg-canvas/60 p-4">
            <label className="label !mb-0" htmlFor="redact-find">
              Find text to redact
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="redact-find"
                className="field flex-1"
                value={query}
                placeholder="e.g. a name, email or account number"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    find();
                  }
                }}
              />
              <button
                type="button"
                onClick={find}
                disabled={searching !== null}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 font-semibold text-white hover:bg-ink/90 disabled:opacity-50"
              >
                <Search className="h-4 w-4" aria-hidden="true" /> Find &amp; mark all
              </button>
            </div>
            <RangeField id="redact-pad" label="Padding around matches" value={pad} onChange={setPad} min={0} max={8} suffix=" pt" />
            <p className="text-xs text-muted">Case-insensitive. Searches the PDF&apos;s text layer — scanned pages without text can only be redacted by drawing boxes.</p>
            {searching !== null && <Progress value={searching * 100} label="Searching pages…" />}
            {searchMsg && (
              <Alert tone={searchMsg.tone} onClose={() => setSearchMsg(null)}>
                {searchMsg.text}
              </Alert>
            )}
          </div>

          <p className="text-sm text-muted">
            <EyeOff className="mr-1 inline h-4 w-4 text-ink" aria-hidden="true" />
            Drag on the page to draw a redaction box. Tap a box to select it, drag to move, use the round handle to resize. Boxes
            are shown semi-transparent here so you can check what they cover; they are solid black in the saved file.
          </p>

          <PageStage
            pdf={doc.pdf}
            page={page}
            onPageChange={(p) => {
              setPage(p);
              setSelected(null);
            }}
            mode="draw"
            drawClassName="border-2 border-red-500 bg-black/60"
            onDraw={(box) => {
              const id = uid();
              setBoxes((l) => [...l, { ...box, id, page, source: "manual" }]);
              setSelected(id);
            }}
            onPlace={() => setSelected(null)}
            pageLabel={() => `${pageBoxes.length} box${pageBoxes.length === 1 ? "" : "es"} on this page`}
          >
            {() =>
              pageBoxes.map((b, i) => (
                <StageItem
                  key={b.id}
                  pos={b}
                  onChange={(p) => setBoxes((l) => l.map((x) => (x.id === b.id ? { ...x, x: p.x, y: p.y, w: p.w ?? x.w, h: p.h ?? x.h } : x)))}
                  selected={selected === b.id}
                  onSelect={() => setSelected(b.id)}
                  resizable
                  label={`Redaction box ${i + 1} — drag to move`}
                  className="bg-black/70 outline outline-1 outline-red-500/70"
                />
              ))
            }
          </PageStage>

          <div className="rounded-2xl border border-line bg-white p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">
                Redaction boxes ({boxes.length}
                {pagesWith.length ? ` on ${pagesWith.length} page${pagesWith.length === 1 ? "" : "s"}` : ""})
              </p>
              {boxes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBoxes([]);
                    setSelected(null);
                  }}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-slate-100 hover:text-danger"
                >
                  Remove all
                </button>
              )}
            </div>
            {boxes.length === 0 ? (
              <p className="text-sm text-muted">No areas marked yet.</p>
            ) : (
              <ul className="grid max-h-72 gap-1.5 overflow-y-auto">
                {pagesWith.flatMap((pg) =>
                  boxes
                    .filter((b) => b.page === pg)
                    .map((b, i) => (
                      <li key={b.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${selected === b.id ? "border-brand bg-brand-50" : "border-line"}`}>
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate text-left text-ink"
                          onClick={() => {
                            setPage(pg);
                            setSelected(b.id);
                          }}
                        >
                          Page {pg} · box {i + 1}
                          <span className="ml-1 text-xs text-muted">{b.source === "search" ? "(text match)" : "(drawn)"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(b.id)}
                          className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-danger"
                          aria-label={`Remove box ${i + 1} on page ${pg}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    )),
                )}
              </ul>
            )}
          </div>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={save} busy={job.busy} disabled={!boxes.length} icon={<EyeOff className="h-5 w-5" />}>
            {boxes.length ? `Redact ${pagesWith.length} page${pagesWith.length === 1 ? "" : "s"} & save` : "Mark an area to redact"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
