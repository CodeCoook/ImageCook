"use client";

import { ArrowDown, ArrowUp, Combine, FileText, GripVertical, X } from "lucide-react";
import { useState } from "react";
import { bytesToBlob, downloadBlob, formatBytes, MAX_PDF_BYTES, uid } from "@/lib/files";
import { loadPdfLib, PdfPasswordError } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";

const RULE = { accept: ".pdf,application/pdf", extensions: ["pdf"], label: "PDF files" };

interface Item {
  id: string;
  file: File;
}

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const job = useJob<{ blob: Blob; name: string; pages: number }>();

  const add = (files: File[]) => {
    setRejectMsg(null);
    job.reset();
    setItems((p) => [...p, ...files.map((file) => ({ id: uid(), file }))]);
  };
  const move = (from: number, to: number) =>
    setItems((p) => {
      if (to < 0 || to >= p.length) return p;
      const next = [...p];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });

  const merge = () =>
    job.run(async (report) => {
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create();
      let pages = 0;
      for (let i = 0; i < items.length; i++) {
        const { file } = items[i];
        report((i / items.length) * 100, `Adding ${file.name}`);
        let src;
        try {
          src = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
        } catch (e) {
          const msg = String((e as Error).message);
          if (/encrypt/i.test(msg)) throw new PdfPasswordError(`“${file.name}” is password-protected. Unlock it first, then merge.`);
          throw new Error(`“${file.name}” could not be read as a PDF.`);
        }
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
        pages += copied.length;
      }
      report(95, "Saving merged PDF");
      const bytes = await out.save({ useObjectStreams: true });
      const blob = bytesToBlob(bytes, "application/pdf");
      recordHistory({ tool: "Merge PDF", toolSlug: "merge-pdf", fileName: `${items.length} files`, inputSize: items.reduce((s, i) => s + i.file.size, 0), outputSize: blob.size });
      return { blob, name: "merged-imagecook.pdf", pages };
    });

  const reset = () => {
    setItems([]);
    job.reset();
  };

  if (job.result) {
    return (
      <ResultPanel
        title="PDFs merged"
        fileName={job.result.name}
        size={job.result.blob.size}
        note={`${items.length} files combined into ${job.result.pages} pages.`}
        onDownload={() => downloadBlob(job.result!.blob, job.result!.name)}
        downloadLabel="Download merged PDF"
        onReset={reset}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <Dropzone
        rule={RULE}
        multiple
        maxBytes={MAX_PDF_BYTES}
        onFiles={add}
        onReject={setRejectMsg}
        title={items.length ? "Add more PDFs" : "Drop PDF files to merge"}
        hint="Select two or more PDFs. You can reorder them before merging."
        buttonLabel="Choose PDF files"
        compact={items.length > 0}
      />
      {rejectMsg && <Alert onClose={() => setRejectMsg(null)}>{rejectMsg}</Alert>}

      {items.length > 0 && (
        <>
          <p className="text-sm text-muted">Drag the handles or use the arrows to set the order. Pages are combined from top to bottom.</p>
          <ol className="grid gap-2" aria-label="Files to merge, in order">
            {items.map((it, i) => (
              <li
                key={it.id}
                draggable
                onDragStart={() => setDragId(it.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!dragId || dragId === it.id) return;
                  const from = items.findIndex((x) => x.id === dragId);
                  move(from, i);
                }}
                onDragEnd={() => setDragId(null)}
                className={`flex items-center gap-2 rounded-xl border bg-white p-2.5 sm:gap-3 sm:p-3 ${dragId === it.id ? "border-brand opacity-60" : "border-line"}`}
              >
                <GripVertical className="hidden h-5 w-5 shrink-0 cursor-grab text-slate-400 min-[400px]:block" aria-hidden="true" />
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700">{i + 1}</span>
                <FileText className="hidden h-5 w-5 shrink-0 text-muted sm:block" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere] sm:line-clamp-1" title={it.file.name}>{it.file.name}</p>
                  <p className="text-xs text-muted">{formatBytes(it.file.size)}</p>
                </div>
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-lg p-2 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} up`}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="rounded-lg p-2 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} down`}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-danger" aria-label={`Remove ${it.file.name}`}>
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ol>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          {items.length < 2 && <Alert tone="info">Add at least one more PDF to merge.</Alert>}
          <ActionButton onClick={merge} disabled={items.length < 2} busy={job.busy} icon={<Combine className="h-5 w-5" />}>
            Merge {items.length} PDFs
          </ActionButton>
        </>
      )}
    </div>
  );
}
