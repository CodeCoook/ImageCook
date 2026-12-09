"use client";

import { Download, Image as ImageIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { downloadBlob, formatBytes, zipFiles } from "@/lib/files";
import { pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, RangeField, Segmented } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { PageGrid, SelectionBar } from "../shared/PageGrid";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { allIndexes, releaseCanvas, safeScale, toggleInSet } from "./_organize-helpers";

type Dpi = 72 | 150 | 300;
type Which = "all" | "pick";

interface OutImage {
  page: number;
  name: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

interface Result {
  images: OutImage[];
  capped: boolean;
}

/** Above this many pages at 300 DPI we warn about memory use. */
const HEAVY_PAGES_300 = 20;

function jpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Your browser could not encode this page as JPG. Try a lower DPI."))), "image/jpeg", quality);
  });
}

export default function PdfToJpg() {
  const pdf = usePdf({ thumbnails: true });
  const job = useJob<Result>();
  const [dpi, setDpi] = useState<Dpi>(150);
  const [quality, setQuality] = useState(90);
  const [which, setWhich] = useState<Which>("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [zipping, setZipping] = useState(false);
  const urlsRef = useRef<string[]>([]);
  const doc = pdf.doc;

  useEffect(() => {
    setSelected(new Set());
    setWhich("all");
  }, [doc]);

  const revokeAll = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  };
  useEffect(() => revokeAll, []);

  const pages = doc ? (which === "all" ? allIndexes(doc.numPages) : [...selected].sort((a, b) => a - b)) : [];
  const heavy = dpi === 300 && pages.length > HEAVY_PAGES_300;

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (pages.length === 0) throw new Error("Select at least one page to convert.");
      revokeAll();
      const images: OutImage[] = [];
      let capped = false;
      // One page at a time; each canvas is released right after encoding to keep memory flat.
      for (let k = 0; k < pages.length; k++) {
        const n = pages[k] + 1;
        report((k / pages.length) * 100, `Rendering page ${n} (${k + 1} of ${pages.length})`);
        const s = await safeScale(doc.pdf, n, dpi / 72);
        capped ||= s.capped;
        const { canvas, width, height } = await renderPage(doc.pdf, n, s.scale);
        try {
          const blob = await jpegBlob(canvas, quality / 100);
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);
          images.push({ page: n, name: pdfFileName(doc.file.name, `page-${n}`, "jpg"), blob, url, width, height });
        } finally {
          releaseCanvas(canvas);
        }
      }
      recordHistory({
        tool: "PDF to JPG",
        toolSlug: "pdf-to-jpg",
        fileName: doc.file.name,
        inputSize: doc.file.size,
        outputSize: images.reduce((t, i) => t + i.blob.size, 0),
      });
      return { images, capped };
    });

  const resetAll = () => {
    revokeAll();
    job.reset();
    pdf.reset();
  };

  if (job.result && doc) {
    const { images, capped } = job.result;
    const single = images.length === 1;
    const total = images.reduce((t, i) => t + i.blob.size, 0);
    const downloadAll = async () => {
      if (single) return downloadBlob(images[0].blob, images[0].name);
      setZipping(true);
      try {
        const zip = await zipFiles(images.map((i) => ({ name: i.name, blob: i.blob })));
        downloadBlob(zip, pdfFileName(doc.file.name, "jpg", "zip"));
      } catch {
        job.setError("Could not create the ZIP file. Download the images one by one instead.");
      } finally {
        setZipping(false);
      }
    };
    return (
      <ResultPanel
        title={single ? "Your JPG is ready" : `${images.length} JPG images ready`}
        fileName={single ? images[0].name : `${images.length} images`}
        size={total}
        note={
          <>
            Rendered at {dpi} DPI.
            {capped ? " Some very large pages were rendered at a lower resolution to stay within browser limits." : ""}
          </>
        }
        onDownload={downloadAll}
        downloadLabel={single ? "Download JPG" : zipping ? "Creating ZIP…" : "Download all as ZIP"}
        onReset={resetAll}
      >
        {job.error && <div className="mb-3"><Alert>{job.error}</Alert></div>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => (
            <li key={img.page} className="rounded-xl bg-white p-2 ring-1 ring-line">
              <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={`Page ${img.page} as JPG`} className="max-h-full max-w-full object-contain shadow-sm" loading="lazy" />
              </div>
              <p className="mt-1.5 text-center text-xs font-semibold text-ink">Page {img.page}</p>
              <p className="text-center font-mono text-[0.65rem] text-muted">
                {img.width}×{img.height} · {formatBytes(img.blob.size)}
              </p>
              <a
                href={img.url}
                download={img.name}
                className="mt-1.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-white text-xs font-semibold text-ink hover:bg-slate-50"
                aria-label={`Download page ${img.page} as JPG`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
              </a>
            </li>
          ))}
        </ul>
      </ResultPanel>
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to convert to JPG" />
      {doc && (
        <>
          <OptionsCard title="Image options">
            <div>
              <p className="label">Resolution</p>
              <Segmented
                label="Resolution"
                value={dpi}
                onChange={setDpi}
                options={[
                  { value: 72, label: "72 DPI" },
                  { value: 150, label: "150 DPI" },
                  { value: 300, label: "300 DPI" },
                ]}
              />
              <p className="mt-1 text-xs text-muted">72 for screens, 150 for general use, 300 for print.</p>
            </div>
            <RangeField id="p2j-q" label="JPG quality" value={quality} onChange={setQuality} min={50} max={100} step={5} />
            <div>
              <p className="label">Pages</p>
              <Segmented
                label="Pages to convert"
                value={which}
                onChange={setWhich}
                options={[
                  { value: "all", label: `All pages (${doc.numPages})` },
                  { value: "pick", label: "Choose pages" },
                ]}
              />
            </div>
            {which === "pick" && (
              <SelectionBar count={selected.size} total={doc.numPages} onAll={() => setSelected(new Set(allIndexes(doc.numPages)))} onNone={() => setSelected(new Set())} />
            )}
          </OptionsCard>
          {heavy && (
            <Alert tone="warning">
              300 DPI on {pages.length} pages uses a lot of memory and may be slow, especially on phones. Pages are processed one at a time; if your
              browser struggles, choose 150 DPI or fewer pages.
            </Alert>
          )}
          <PageGrid
            count={doc.numPages}
            thumbs={pdf.thumbs}
            selected={which === "pick" ? selected : undefined}
            onToggle={which === "pick" ? (i) => setSelected((s) => toggleInSet(s, i)) : undefined}
          />
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={pages.length === 0} icon={<ImageIcon className="h-5 w-5" />}>
            {pages.length === 0 ? "Select pages to convert" : `Convert ${pages.length} page${pages.length === 1 ? "" : "s"} to JPG`}
          </ActionButton>
        </>
      )}
    </div>
  );
}
