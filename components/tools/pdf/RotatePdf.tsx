"use client";

import { RotateCcw, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { bytesToBlob, downloadBlob } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Alert, Progress } from "../shared/Feedback";
import { PageGrid } from "../shared/PageGrid";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";

export default function RotatePdf() {
  const pdf = usePdf({ thumbnails: true });
  const job = useJob<{ blob: Blob; name: string }>();
  const [rot, setRot] = useState<number[]>([]);
  const doc = pdf.doc;

  useEffect(() => {
    setRot(doc ? new Array(doc.numPages).fill(0) : []);
  }, [doc]);

  const turn = (i: number, by: number) => setRot((r) => r.map((v, j) => (j === i ? (v + by + 360) % 360 : v)));
  const turnAll = (by: number) => setRot((r) => r.map((v) => (v + by + 360) % 360));
  const changed = rot.some((v) => v !== 0);

  const run = () =>
    job.run(async () => {
      if (!doc) throw new Error("Choose a PDF first.");
      const { degrees } = await loadPdfLib();
      const d = await openPdfLib(doc.bytes);
      d.getPages().forEach((p, i) => {
        if (rot[i]) p.setRotation(degrees((p.getRotation().angle + rot[i]) % 360));
      });
      const blob = bytesToBlob(await d.save(), "application/pdf");
      recordHistory({ tool: "Rotate PDF", toolSlug: "rotate-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "rotated") };
    });

  if (job.result) {
    return <ResultPanel fileName={job.result.name} size={job.result.blob.size} onDownload={() => downloadBlob(job.result!.blob, job.result!.name)} onReset={() => { job.reset(); pdf.reset(); }} />;
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to rotate" />
      {doc && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-canvas/60 p-3">
            <p className="min-w-0 flex-1 text-sm text-muted">Rotate single pages with their buttons, or every page at once:</p>
            <div className="flex w-full gap-2 sm:w-auto">
              <button type="button" onClick={() => turnAll(-90)} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-line-strong bg-white px-3 text-sm font-semibold hover:bg-slate-50 sm:flex-none">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> All left
              </button>
              <button type="button" onClick={() => turnAll(90)} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-line-strong bg-white px-3 text-sm font-semibold hover:bg-slate-50 sm:flex-none">
                <RotateCw className="h-4 w-4" aria-hidden="true" /> All right
              </button>
              <button type="button" onClick={() => setRot((r) => r.map(() => 0))} className="h-10 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-slate-100">
                Reset
              </button>
            </div>
          </div>
          <PageGrid
            count={doc.numPages}
            thumbs={pdf.thumbs}
            rotations={rot}
            labelFor={(i) => `Page ${i + 1}${rot[i] ? ` · ${rot[i]}°` : ""}`}
            renderActions={(i) => (
              <>
                <button type="button" onClick={() => turn(i, -90)} className="rounded-md p-1.5 text-muted hover:bg-slate-100 hover:text-ink" aria-label={`Rotate page ${i + 1} left`}>
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => turn(i, 90)} className="rounded-md p-1.5 text-muted hover:bg-slate-100 hover:text-ink" aria-label={`Rotate page ${i + 1} right`}>
                  <RotateCw className="h-4 w-4" />
                </button>
              </>
            )}
          />
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={null} label="Saving rotated PDF…" />}
          <ActionButton onClick={run} busy={job.busy} disabled={!changed} icon={<RotateCw className="h-5 w-5" />}>
            {changed ? "Apply rotation & save" : "Rotate at least one page"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
