"use client";

import { Check, Copy, ScanText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Worker as TesseractWorker } from "tesseract.js";
import { downloadBlob, errorMessage, parsePageRanges } from "@/lib/files";
import { pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { allIndexes, releaseCanvas, safeScale, SECONDARY_BTN } from "./_organize-helpers";

const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "por", label: "Portuguese" },
  { code: "ita", label: "Italian" },
  { code: "hin", label: "Hindi" },
] as const;

const MAX_OCR_PAGES = 50;
const OCR_SCALE = 2;

interface PageText {
  page: number;
  text: string;
  confidence: number;
}

interface Result {
  pages: PageText[];
  name: string;
  truncated: boolean;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          /* clipboard blocked — the textarea is still selectable */
        }
      }}
      className={SECONDARY_BTN + " h-8 px-2.5 text-xs"}
      aria-label={label}
    >
      {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {done ? "Copied" : "Copy"}
    </button>
  );
}

const joinText = (pages: PageText[]) => pages.map((p) => `--- Page ${p.page} ---\n${p.text.trim()}`).join("\n\n") + "\n";

export default function OcrPdf() {
  const pdf = usePdf();
  const job = useJob<Result>();
  const [lang, setLang] = useState<string>("eng");
  const [ranges, setRanges] = useState("");
  const workerRef = useRef<TesseractWorker | null>(null);
  const cancelled = useRef(false);
  const doc = pdf.doc;

  const terminate = () => {
    const w = workerRef.current;
    workerRef.current = null;
    if (w) w.terminate().catch(() => undefined);
  };

  // Free the OCR worker if the visitor leaves mid-run.
  useEffect(
    () => () => {
      cancelled.current = true;
      workerRef.current?.terminate().catch(() => undefined);
      workerRef.current = null;
    },
    [],
  );

  let selection: number[] = [];
  let rangeError: string | null = null;
  if (doc) {
    if (ranges.trim()) {
      try {
        selection = parsePageRanges(ranges, doc.numPages);
      } catch (e) {
        rangeError = errorMessage(e);
      }
    } else selection = allIndexes(doc.numPages);
  }
  const tooMany = selection.length > MAX_OCR_PAGES;

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (rangeError) throw new Error(rangeError);
      if (selection.length === 0) throw new Error("Choose at least one page.");
      cancelled.current = false;
      const pages = selection.slice(0, MAX_OCR_PAGES).map((i) => i + 1);
      const total = pages.length;
      let current = 0;

      report(null, "Loading OCR engine and language data…");
      const { createWorker } = await import("tesseract.js");
      let worker: TesseractWorker;
      try {
        worker = await createWorker(lang, 1, {
          logger: (m) => {
            if (m.status === "recognizing text") {
              report(((current + m.progress) / total) * 100, `Recognising page ${pages[current]} (${current + 1} of ${total})`);
            } else if (/loading|initializ/i.test(m.status) && current === 0) {
              report(null, `Preparing OCR: ${m.status}…`);
            }
          },
        });
      } catch (e) {
        throw new Error(`The OCR engine could not be loaded. Check your internet connection and try again. (${errorMessage(e)})`);
      }
      workerRef.current = worker;

      const out: PageText[] = [];
      try {
        for (current = 0; current < total; current++) {
          if (cancelled.current) throw new Error("OCR was cancelled.");
          const n = pages[current];
          report((current / total) * 100, `Rendering page ${n} (${current + 1} of ${total})`);
          const { scale } = await safeScale(doc.pdf, n, OCR_SCALE, 4000, 16_000_000);
          const { canvas } = await renderPage(doc.pdf, n, scale);
          try {
            const { data } = await worker.recognize(canvas);
            out.push({ page: n, text: data.text ?? "", confidence: Math.round(data.confidence ?? 0) });
          } finally {
            releaseCanvas(canvas);
          }
        }
      } catch (e) {
        if (cancelled.current) throw new Error("OCR was cancelled.");
        throw e;
      } finally {
        terminate();
      }

      recordHistory({ tool: "OCR PDF", toolSlug: "ocr-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: new Blob([joinText(out)]).size });
      return { pages: out, name: pdfFileName(doc.file.name, "ocr", "txt"), truncated: selection.length > MAX_OCR_PAGES };
    });

  const cancel = () => {
    cancelled.current = true;
    terminate();
  };

  const resetAll = () => {
    cancel();
    job.reset();
    pdf.reset();
    setRanges("");
  };

  if (job.result) {
    const r = job.result;
    const all = joinText(r.pages);
    const empty = r.pages.every((p) => !p.text.trim());
    return (
      <ResultPanel
        title={empty ? "No text was recognised" : `Text recognised on ${r.pages.length} page${r.pages.length === 1 ? "" : "s"}`}
        fileName={r.name}
        note={
          <>
            Accuracy depends on scan quality — please proofread. This is plain text; the PDF itself is not changed.
            {r.truncated ? ` Only the first ${MAX_OCR_PAGES} selected pages were processed.` : ""}
          </>
        }
        onDownload={() => downloadBlob(new Blob([all], { type: "text/plain;charset=utf-8" }), r.name)}
        downloadLabel="Download .txt"
        onReset={resetAll}
      >
        <div className="grid gap-4">
          <div className="flex justify-end">
            <CopyButton text={all} label="Copy text from all pages" />
          </div>
          {r.pages.map((p) => (
            <div key={p.page} className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`ocr-p${p.page}`} className="text-sm font-semibold text-ink">
                  Page {p.page} <span className="font-normal text-muted">· {p.confidence}% confidence</span>
                </label>
                <CopyButton text={p.text} label={`Copy text from page ${p.page}`} />
              </div>
              <textarea
                id={`ocr-p${p.page}`}
                readOnly
                rows={8}
                className="field resize-y font-mono text-xs leading-relaxed"
                value={p.text.trim() || "(No text found on this page)"}
              />
            </div>
          ))}
        </div>
      </ResultPanel>
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a scanned PDF" />
      {doc && (
        <>
          <Alert tone="info">
            The first run downloads the OCR engine and language data (several MB) from a public CDN; after that it’s cached. Your document is never
            uploaded — recognition runs in your browser. The output is plain text, not a searchable PDF.
          </Alert>
          <OptionsCard title="OCR settings">
            <Field label="Document language" htmlFor="ocr-lang">
              <select id="ocr-lang" className="field" value={lang} onChange={(e) => setLang(e.target.value)} disabled={job.busy}>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Pages"
              htmlFor="ocr-pages"
              hint={`Leave empty for all ${doc.numPages} pages, or enter ranges like 1-3, 5. Up to ${MAX_OCR_PAGES} pages per run.`}
            >
              <input
                id="ocr-pages"
                className="field font-mono"
                placeholder="All pages"
                value={ranges}
                onChange={(e) => setRanges(e.target.value)}
                disabled={job.busy}
              />
            </Field>
          </OptionsCard>
          {rangeError && <Alert tone="warning">{rangeError}</Alert>}
          {tooMany && !rangeError && (
            <Alert tone="warning">
              {selection.length} pages selected. OCR is slow in the browser, so only the first {MAX_OCR_PAGES} will be processed. Run the rest
              separately with a page range.
            </Alert>
          )}
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && (
            <div className="grid gap-2">
              <Progress value={job.progress} label={job.status} />
              <button type="button" onClick={cancel} className={SECONDARY_BTN + " justify-self-end"}>
                <X className="h-4 w-4" aria-hidden="true" /> Cancel
              </button>
            </div>
          )}
          <ActionButton onClick={run} busy={job.busy} disabled={Boolean(rangeError)} icon={<ScanText className="h-5 w-5" />}>
            Recognise text ({Math.min(selection.length, MAX_OCR_PAGES)} page{Math.min(selection.length, MAX_OCR_PAGES) === 1 ? "" : "s"})
          </ActionButton>
        </>
      )}
    </div>
  );
}
