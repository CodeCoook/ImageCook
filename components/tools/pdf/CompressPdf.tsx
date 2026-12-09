"use client";

import { Minimize2 } from "lucide-react";
import { useState } from "react";
import { bytesToBlob, downloadBlob, formatBytes, percentSaved } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, RangeField, Segmented } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { appendRasterPage, SECONDARY_BTN } from "./_organize-helpers";

type Mode = "lossless" | "strong";
type Dpi = 72 | 100 | 150;

interface Result {
  blob: Blob;
  name: string;
  before: number;
  after: number;
  mode: Mode;
  note?: string;
}

export default function CompressPdf() {
  const pdf = usePdf();
  const job = useJob<Result>();
  const [mode, setMode] = useState<Mode>("lossless");
  const [dpi, setDpi] = useState<Dpi>(100);
  const [quality, setQuality] = useState(70);
  const doc = pdf.doc;

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const { PDFDocument, PDFName } = await loadPdfLib();
      const before = doc.file.size;
      let bytes: Uint8Array;
      let note: string | undefined;

      if (mode === "lossless") {
        report(null, "Re-saving with compact object streams…");
        const src = await openPdfLib(doc.bytes);
        const resaved = await src.save({ useObjectStreams: true });
        bytes = resaved;
        // A fresh copy of the pages drops orphaned objects, but also bookmarks and form fields,
        // so it is only considered for documents that have neither.
        const hasStructure = Boolean(src.catalog.get(PDFName.of("Outlines")) || src.catalog.get(PDFName.of("AcroForm")));
        if (!hasStructure) {
          report(null, "Removing unused objects…");
          const fresh = await PDFDocument.create();
          const pages = await fresh.copyPages(src, src.getPageIndices());
          pages.forEach((p) => fresh.addPage(p));
          const title = src.getTitle();
          if (title) fresh.setTitle(title);
          const author = src.getAuthor();
          if (author) fresh.setAuthor(author);
          const rebuilt = await fresh.save({ useObjectStreams: true });
          if (rebuilt.byteLength < bytes.byteLength) bytes = rebuilt;
        }
      } else {
        const out = await PDFDocument.create();
        let capped = false;
        for (let i = 1; i <= doc.numPages; i++) {
          report(((i - 1) / doc.numPages) * 95, `Compressing page ${i} of ${doc.numPages}`);
          const r = await appendRasterPage(out, doc.pdf, i, dpi / 72, quality / 100);
          capped ||= r.capped;
        }
        report(97, "Saving PDF…");
        bytes = await out.save({ useObjectStreams: true });
        if (capped) note = "Some very large pages were rendered at a lower resolution to stay within browser memory limits.";
      }

      const blob = bytesToBlob(bytes, "application/pdf");
      recordHistory({ tool: "Compress PDF", toolSlug: "compress-pdf", fileName: doc.file.name, inputSize: before, outputSize: Math.min(blob.size, before) });
      return { blob, name: pdfFileName(doc.file.name, "compressed"), before, after: blob.size, mode, note };
    });

  const resetAll = () => {
    job.reset();
    pdf.reset();
  };

  if (job.result && doc) {
    const r = job.result;
    const smaller = r.after < r.before;
    const saved = percentSaved(r.before, r.after);
    const sizes = (
      <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-3">
          <p className="text-xs text-muted">Before</p>
          <p className="font-mono font-semibold text-ink">{formatBytes(r.before)}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-3">
          <p className="text-xs text-muted">After</p>
          <p className="font-mono font-semibold text-ink">{formatBytes(r.after)}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-line bg-white p-3 sm:col-span-1">
          <p className="text-xs text-muted">Saved</p>
          <p className={`font-mono font-semibold ${smaller ? "text-success" : "text-danger"}`}>{smaller ? `${saved}%` : "0%"}</p>
        </div>
      </div>
    );

    if (!smaller) {
      return (
        <ResultPanel
          title="This PDF is already compact"
          fileName={doc.file.name}
          size={r.before}
          note={
            <>
              The compressed version came out at {formatBytes(r.after)}, which is not smaller than your original, so we recommend keeping the original.
              {r.mode === "lossless" ? " Try “Strong (rasterise)” mode for scanned or image-heavy documents." : " Try a lower DPI or JPEG quality."}
            </>
          }
          onDownload={() => downloadBlob(doc.file, doc.file.name)}
          downloadLabel="Download original"
          onReset={resetAll}
        >
          <div className="grid gap-3">
            {sizes}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => job.reset()} className={SECONDARY_BTN}>
                Change settings
              </button>
              <button type="button" onClick={() => downloadBlob(r.blob, r.name)} className={SECONDARY_BTN}>
                Download anyway
              </button>
            </div>
          </div>
        </ResultPanel>
      );
    }

    return (
      <ResultPanel
        title={`PDF compressed — ${saved}% smaller`}
        fileName={r.name}
        size={r.after}
        note={
          <>
            {r.mode === "strong"
              ? "Pages were turned into images, so text in this file is no longer selectable or searchable."
              : "Text, links and layout are unchanged."}
            {r.note ? ` ${r.note}` : ""}
          </>
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download compressed PDF"
        onReset={resetAll}
      >
        {sizes}
      </ResultPanel>
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to compress" />
      {doc && (
        <>
          <OptionsCard title="Compression">
            <Segmented
              label="Compression mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "lossless", label: "Lossless clean-up" },
                { value: "strong", label: "Strong (rasterise)" },
              ]}
            />
            {mode === "lossless" ? (
              <p className="text-sm text-muted">
                Re-saves the file with compact object streams and drops unused objects. Savings are usually small, but text stays selectable and nothing
                changes visually.
              </p>
            ) : (
              <>
                <Alert tone="info">
                  Strong mode turns every page into a JPEG image. It shrinks scanned and image-heavy PDFs a lot, but text will no longer be selectable or
                  searchable, and links and form fields are removed.
                </Alert>
                <div>
                  <p className="label">Resolution</p>
                  <Segmented
                    label="Resolution"
                    value={dpi}
                    onChange={setDpi}
                    options={[
                      { value: 72, label: "72 DPI · smallest" },
                      { value: 100, label: "100 DPI" },
                      { value: 150, label: "150 DPI · sharper" },
                    ]}
                  />
                </div>
                <RangeField id="cmp-q" label="JPEG quality" value={quality} onChange={setQuality} min={30} max={95} step={5} hint="Lower quality gives a smaller file." />
              </>
            )}
          </OptionsCard>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} icon={<Minimize2 className="h-5 w-5" />}>
            Compress PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
