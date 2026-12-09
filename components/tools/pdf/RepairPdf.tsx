"use client";

import { Wrench } from "lucide-react";
import { useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, MAX_PDF_BYTES } from "@/lib/files";
import { loadPdfLib, openPdfJs, openPdfLib, PdfPasswordError, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { PDF_RULE } from "../shared/SinglePdfInput";
import { useJob } from "../shared/usePdf";
import { appendRasterPage } from "./_organize-helpers";

interface Result {
  blob: Blob;
  name: string;
  method: "rewrite" | "render";
  pages: number;
  skipped: number;
}

/** Render scale for the image-based fallback (2 ≈ 144 DPI). */
const RENDER_SCALE = 2;

export default function RepairPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [reject, setReject] = useState<string | null>(null);
  const job = useJob<Result>();

  const run = () =>
    job.run(async (report) => {
      if (!file) throw new Error("Choose a PDF first.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { PDFDocument } = await loadPdfLib();
      let firstError: unknown = null;

      // Step 1: tolerant parse with pdf-lib, then rebuild a clean file (fresh xref table and trailer).
      report(null, "Step 1 of 2: rebuilding the file structure…");
      try {
        const src = await openPdfLib(bytes, { tolerant: true });
        const count = src.getPageCount();
        if (count === 0) throw new Error("No pages could be found in the page tree.");
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
        const saved = await out.save({ useObjectStreams: false });
        // Make sure the rebuilt file actually opens before calling it repaired.
        const check = await openPdfJs(saved);
        const ok = check.numPages === count;
        await check.destroy();
        if (!ok) throw new Error("The rebuilt file did not open cleanly.");
        const blob = bytesToBlob(saved, "application/pdf");
        recordHistory({ tool: "Repair PDF", toolSlug: "repair-pdf", fileName: file.name, inputSize: file.size, outputSize: blob.size });
        return { blob, name: pdfFileName(file.name, "repaired"), method: "rewrite", pages: count, skipped: 0 };
      } catch (e) {
        if (e instanceof PdfPasswordError) throw e;
        firstError = e;
      }

      // Step 2: let PDF.js (which has its own recovery) read what it can, and rebuild from page images.
      report(null, "Step 2 of 2: recovering readable pages…");
      let pdf;
      try {
        pdf = await openPdfJs(bytes);
      } catch (e) {
        if (e instanceof PdfPasswordError) throw e;
        throw new Error(
          `This file could not be repaired. Neither recovery method could read it (${errorMessage(firstError)}). ` +
            "If the file was cut off during download or the data is truly missing, it can’t be rebuilt — try getting a fresh copy from the source.",
        );
      }
      try {
        const out = await PDFDocument.create();
        let recovered = 0;
        let skipped = 0;
        for (let i = 1; i <= pdf.numPages; i++) {
          report(((i - 1) / pdf.numPages) * 95, `Step 2 of 2: recovering page ${i} of ${pdf.numPages}`);
          try {
            await appendRasterPage(out, pdf, i, RENDER_SCALE, 0.85);
            recovered++;
          } catch {
            skipped++;
          }
        }
        if (recovered === 0) {
          throw new Error("This file could not be repaired: none of its pages could be read. The page data appears to be missing or corrupted beyond recovery.");
        }
        report(97, "Saving repaired PDF…");
        const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
        recordHistory({ tool: "Repair PDF", toolSlug: "repair-pdf", fileName: file.name, inputSize: file.size, outputSize: blob.size });
        return { blob, name: pdfFileName(file.name, "repaired"), method: "render", pages: recovered, skipped };
      } finally {
        await pdf.destroy();
      }
    });

  const resetAll = () => {
    job.reset();
    setFile(null);
    setReject(null);
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="PDF repaired"
        fileName={r.name}
        size={r.blob.size}
        note={
          r.method === "rewrite" ? (
            <>Repaired by rebuilding the file structure. All {r.pages} page{r.pages === 1 ? "" : "s"} were recovered with text and images intact.</>
          ) : (
            <>
              Recovered {r.pages} page{r.pages === 1 ? "" : "s"} by re-drawing what could be read
              {r.skipped > 0 ? `; ${r.skipped} page${r.skipped === 1 ? "" : "s"} could not be read and ${r.skipped === 1 ? "was" : "were"} skipped` : ""}. The
              repaired file is image-based, so its text is not selectable — use OCR PDF if you need the text.
            </>
          )
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download repaired PDF"
        onReset={resetAll}
      />
    );
  }

  return (
    <div className="grid gap-5">
      {file ? (
        <FileBar name={file.name} size={file.size} onReset={resetAll} />
      ) : (
        <Dropzone
          rule={PDF_RULE}
          maxBytes={MAX_PDF_BYTES}
          onFiles={(f) => {
            setReject(null);
            job.reset();
            setFile(f[0]);
          }}
          onReject={setReject}
          title="Drop a damaged PDF"
          hint="or choose one from your device"
          buttonLabel="Choose PDF"
        />
      )}
      {reject && <Alert onClose={() => setReject(null)}>{reject}</Alert>}
      {file && (
        <>
          <Alert tone="info">
            Repair first rebuilds the file’s internal structure (fixes broken cross-reference tables and truncated endings). If that fails, it re-draws
            every page that can still be read into a new image-based PDF. Data that is genuinely missing from the file can’t be recovered.
          </Alert>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} icon={<Wrench className="h-5 w-5" />}>
            Repair PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
