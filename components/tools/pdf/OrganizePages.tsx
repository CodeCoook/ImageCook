"use client";

import { ChevronLeft, ChevronRight, Copy, GripVertical, LayoutGrid, RotateCw, Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { bytesToBlob, downloadBlob, uid } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { ICON_BTN, SECONDARY_BTN } from "./_organize-helpers";

interface Card {
  id: string;
  /** Zero-based page index in the original document. */
  src: number;
  /** Extra clockwise rotation in degrees (0/90/180/270). */
  rot: number;
}

const initialCards = (n: number): Card[] => Array.from({ length: n }, (_, i) => ({ id: uid(), src: i, rot: 0 }));

export default function OrganizePages() {
  const pdf = usePdf({ thumbnails: true });
  const job = useJob<{ blob: Blob; name: string; pages: number }>();
  const [cards, setCards] = useState<Card[]>([]);
  const [dragId, setDragId] = useState<string | null>(null);
  const doc = pdf.doc;

  useEffect(() => {
    setCards(doc ? initialCards(doc.numPages) : []);
  }, [doc]);

  const move = useCallback(
    (from: number, to: number) =>
      setCards((c) => {
        if (from === to || to < 0 || to >= c.length || from < 0) return c;
        const next = [...c];
        const [it] = next.splice(from, 1);
        next.splice(to, 0, it);
        return next;
      }),
    [],
  );
  const rotate = (id: string) => setCards((c) => c.map((x) => (x.id === id ? { ...x, rot: (x.rot + 90) % 360 } : x)));
  const duplicate = (i: number) =>
    setCards((c) => {
      const next = [...c];
      next.splice(i + 1, 0, { ...c[i], id: uid() });
      return next;
    });
  const remove = (id: string) => setCards((c) => (c.length <= 1 ? c : c.filter((x) => x.id !== id)));

  const changed =
    !!doc && (cards.length !== doc.numPages || cards.some((c, i) => c.src !== i || c.rot !== 0));

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (cards.length === 0) throw new Error("Keep at least one page.");
      report(null, "Building your PDF…");
      const { PDFDocument, degrees } = await loadPdfLib();
      const src = await openPdfLib(doc.bytes);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(
        src,
        cards.map((c) => c.src),
      );
      pages.forEach((p, i) => {
        const extra = cards[i].rot;
        if (extra) p.setRotation(degrees((p.getRotation().angle + extra) % 360));
        out.addPage(p);
      });
      const title = src.getTitle();
      if (title) out.setTitle(title);
      report(90, "Saving PDF…");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      recordHistory({ tool: "Organize Pages", toolSlug: "organize-pages", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "organized"), pages: cards.length };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Pages organised"
        fileName={r.name}
        size={r.blob.size}
        note={`Your new PDF has ${r.pages} page${r.pages === 1 ? "" : "s"}. Bookmarks and form fields from the original are not carried over.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download PDF"
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to organise" />
      {doc && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-canvas/60 p-3">
            <p className="min-w-0 flex-1 text-sm text-muted">
              Drag pages to reorder (desktop) or use the arrows. Each card shows its original page number.
            </p>
            <button type="button" onClick={() => setCards(initialCards(doc.numPages))} disabled={!changed} className={SECONDARY_BTN}>
              <Undo2 className="h-4 w-4" aria-hidden="true" /> Reset order
            </button>
          </div>

          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" aria-label="Pages in their new order">
            {cards.map((c, i) => {
              const thumb = pdf.thumbs[c.src];
              const label = `page ${i + 1} (original page ${c.src + 1})`;
              return (
                <li
                  key={c.id}
                  draggable
                  onDragStart={(e) => {
                    setDragId(c.id);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", c.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!dragId || dragId === c.id) return;
                    move(
                      cards.findIndex((x) => x.id === dragId),
                      i,
                    );
                  }}
                  onDrop={(e) => e.preventDefault()}
                  onDragEnd={() => setDragId(null)}
                  className={`rounded-xl bg-white p-2 ${dragId === c.id ? "opacity-50 ring-2 ring-brand" : "ring-1 ring-line"}`}
                >
                  <div className="relative flex aspect-[3/4] w-full cursor-grab items-center justify-center overflow-hidden rounded-lg bg-slate-50 active:cursor-grabbing">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={`Original page ${c.src + 1} preview`}
                        draggable={false}
                        className="max-h-full max-w-full object-contain shadow-sm transition-transform duration-200"
                        style={{ transform: `rotate(${c.rot}deg)` }}
                      />
                    ) : (
                      <span className="h-3/4 w-2/3 animate-pulse rounded bg-slate-200" />
                    )}
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-ink/80 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-white">
                      {i + 1}
                    </span>
                    <GripVertical className="absolute right-1 top-1.5 hidden h-4 w-4 text-slate-400 sm:block" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-center text-xs font-semibold text-muted">
                    Original p. {c.src + 1}
                    {c.rot ? ` · ${c.rot}°` : ""}
                  </p>
                  <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                    <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className={ICON_BTN} aria-label={`Move ${label} left`}>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => move(i, i + 1)} disabled={i === cards.length - 1} className={ICON_BTN} aria-label={`Move ${label} right`}>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => rotate(c.id)} className={ICON_BTN} aria-label={`Rotate ${label} 90 degrees clockwise`}>
                      <RotateCw className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => duplicate(i)} className={ICON_BTN} aria-label={`Duplicate ${label}`}>
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      disabled={cards.length <= 1}
                      className={`${ICON_BTN} hover:text-danger!`}
                      aria-label={`Delete ${label}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="text-sm text-muted">
            {cards.length} page{cards.length === 1 ? "" : "s"} in the new document
            {doc.numPages !== cards.length ? ` (original had ${doc.numPages})` : ""}.
          </p>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={!changed || cards.length === 0} icon={<LayoutGrid className="h-5 w-5" />}>
            {changed ? "Save organised PDF" : "Rearrange pages to save"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
