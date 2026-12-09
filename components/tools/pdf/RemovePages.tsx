"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, parsePageRanges } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { PageGrid } from "../shared/PageGrid";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { allIndexes, SECONDARY_BTN, toggleInSet } from "./_organize-helpers";

export default function RemovePages() {
  const pdf = usePdf({ thumbnails: true });
  const job = useJob<{ blob: Blob; name: string; removed: number; kept: number }>();
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [ranges, setRanges] = useState("");
  const [rangeError, setRangeError] = useState<string | null>(null);
  const doc = pdf.doc;

  useEffect(() => {
    setMarked(new Set());
    setRanges("");
    setRangeError(null);
  }, [doc]);

  const total = doc?.numPages ?? 0;
  const allMarked = total > 0 && marked.size >= total;

  const applyRanges = () => {
    if (!doc) return;
    try {
      const idx = parsePageRanges(ranges, doc.numPages);
      setMarked((m) => new Set([...m, ...idx]));
      setRangeError(null);
    } catch (e) {
      setRangeError(errorMessage(e));
    }
  };

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (marked.size === 0) throw new Error("Mark at least one page to remove.");
      if (marked.size >= doc.numPages) throw new Error("You can’t remove every page — a PDF needs at least one page.");
      report(null, "Removing pages…");
      const { PDFDocument } = await loadPdfLib();
      const src = await openPdfLib(doc.bytes);
      const keep = allIndexes(src.getPageCount()).filter((i) => !marked.has(i));
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, keep);
      pages.forEach((p) => out.addPage(p));
      const title = src.getTitle();
      if (title) out.setTitle(title);
      report(90, "Saving PDF…");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      recordHistory({ tool: "Remove Pages", toolSlug: "remove-pages", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "pages-removed"), removed: marked.size, kept: keep.length };
    });

  const resetAll = () => {
    job.reset();
    pdf.reset();
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Pages removed"
        fileName={r.name}
        size={r.blob.size}
        note={`Removed ${r.removed} page${r.removed === 1 ? "" : "s"}; ${r.kept} page${r.kept === 1 ? "" : "s"} kept. Bookmarks and form fields from the original are not carried over.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download PDF"
        onReset={resetAll}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to remove pages from" />
      {doc && (
        <>
          <OptionsCard title="Pages to remove">
            <p className="text-sm text-muted">Tap pages below to mark them for removal, or type page numbers and ranges.</p>
            <Field label="Mark pages by number" htmlFor="rm-ranges" hint={`Example: 2, 5-7, 10-end. Document has ${doc.numPages} pages.`}>
              <div className="flex gap-2">
                <input
                  id="rm-ranges"
                  className="field min-w-0 flex-1 font-mono"
                  placeholder="e.g. 2, 5-7"
                  value={ranges}
                  onChange={(e) => {
                    setRanges(e.target.value);
                    setRangeError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyRanges();
                    }
                  }}
                />
                <button type="button" onClick={applyRanges} disabled={!ranges.trim()} className={SECONDARY_BTN + " h-auto shrink-0"}>
                  Mark
                </button>
              </div>
            </Field>
            {rangeError && <Alert tone="warning">{rangeError}</Alert>}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted">
                <strong className="text-ink">{marked.size}</strong> of {doc.numPages} pages marked for removal
              </span>
              <button
                type="button"
                onClick={() => setMarked(new Set())}
                disabled={marked.size === 0}
                className="rounded-lg px-2.5 py-1.5 font-semibold text-muted hover:bg-slate-100 disabled:opacity-40"
              >
                Clear marks
              </button>
            </div>
          </OptionsCard>
          {allMarked && <Alert tone="warning">Every page is marked. Keep at least one page — a PDF can’t be empty.</Alert>}
          <PageGrid
            count={doc.numPages}
            thumbs={pdf.thumbs}
            selected={marked}
            dimmed={marked}
            selectTone="danger"
            onToggle={(i) => setMarked((m) => toggleInSet(m, i))}
            labelFor={(i) => `Page ${i + 1}${marked.has(i) ? " · remove" : ""}`}
          />
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={marked.size === 0 || allMarked} icon={<Trash2 className="h-5 w-5" />}>
            {marked.size === 0 ? "Mark pages to remove" : `Remove ${marked.size} page${marked.size === 1 ? "" : "s"} & save`}
          </ActionButton>
        </>
      )}
    </div>
  );
}
