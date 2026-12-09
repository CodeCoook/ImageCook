"use client";

import { ArrowDown, ArrowUp, FileImage, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PDFDocument, PDFImage } from "@cantoo/pdf-lib";
import { bytesToBlob, downloadBlob, formatBytes, MAX_FILE_BYTES, uid } from "@/lib/files";
import { createCanvas, detectFormat, drawScaled, loadImage, MAX_CANVAS_SIDE } from "@/lib/image";
import { canvasToJpegBytes, canvasToPngBytes, loadPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { PAPER } from "./_convert-helpers";

const RULE = {
  accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
  extensions: ["jpg", "jpeg", "png", "webp"],
  label: "JPG, PNG or WebP images",
};

type PageSize = "a4" | "letter" | "fit";
type Orientation = "auto" | "portrait" | "landscape";
type Margin = "none" | "small" | "large";

const MARGIN_PT: Record<Margin, number> = { none: 0, small: 18, large: 36 };
/** PDF viewers reject pages larger than 200 inches. */
const MAX_PAGE_PT = 14400;

interface Item {
  id: string;
  file: File;
  url: string;
}

/** Read the EXIF orientation tag of a JPEG (1 = upright). */
function jpegOrientation(bytes: Uint8Array): number {
  try {
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let off = 2;
    while (off + 4 < view.byteLength) {
      const marker = view.getUint16(off);
      if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return 1;
      const len = view.getUint16(off + 2);
      if (marker === 0xffe1 && view.getUint32(off + 4) === 0x45786966) {
        const tiff = off + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const ifd = tiff + view.getUint32(tiff + 4, little);
        const count = view.getUint16(ifd, little);
        for (let i = 0; i < count; i++) {
          const e = ifd + 2 + i * 12;
          if (e + 12 > view.byteLength) return 1;
          if (view.getUint16(e, little) === 0x0112) return view.getUint16(e + 8, little);
        }
        return 1;
      }
      off += 2 + len;
    }
  } catch {
    // malformed EXIF — treat as upright
  }
  return 1;
}

/** Embed JPG/PNG bytes directly; anything else (WebP, rotated JPEGs, odd PNGs) goes through a canvas. */
async function embedImage(out: PDFDocument, file: File): Promise<PDFImage> {
  const fmt = detectFormat(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    if (fmt === "jpg" && jpegOrientation(bytes) <= 1) return await out.embedJpg(bytes);
    if (fmt === "png") return await out.embedPng(bytes);
  } catch {
    // fall back to re-encoding through a canvas below
  }
  const img = await loadImage(file);
  try {
    const s = Math.min(1, MAX_CANVAS_SIDE / Math.max(img.width, img.height));
    const canvas = s < 1 ? drawScaled(img, img.width * s, img.height * s) : createCanvas(img.width, img.height);
    if (s >= 1) canvas.getContext("2d")!.drawImage(img.source, 0, 0);
    const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hasAlpha = false;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) {
        hasAlpha = true;
        break;
      }
    }
    return hasAlpha ? await out.embedPng(await canvasToPngBytes(canvas)) : await out.embedJpg(await canvasToJpegBytes(canvas, 0.92));
  } finally {
    img.close();
  }
}

export default function JpgToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const [size, setSize] = useState<PageSize>("a4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState<Margin>("small");
  const job = useJob<{ blob: Blob; name: string; pages: number }>();

  const itemsRef = useRef<Item[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((it) => URL.revokeObjectURL(it.url)), []);

  const add = (files: File[]) => {
    setRejectMsg(null);
    job.reset();
    setItems((p) => [...p, ...files.map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }))]);
  };
  const remove = (id: string) =>
    setItems((p) => {
      const it = p.find((x) => x.id === id);
      if (it) URL.revokeObjectURL(it.url);
      return p.filter((x) => x.id !== id);
    });
  const move = (from: number, to: number) =>
    setItems((p) => {
      if (to < 0 || to >= p.length) return p;
      const next = [...p];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });

  const convert = () =>
    job.run(async (report) => {
      if (!items.length) throw new Error("Add at least one image.");
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create();
      const m = MARGIN_PT[margin];
      for (let i = 0; i < items.length; i++) {
        const { file } = items[i];
        report((i / items.length) * 95, `Adding ${file.name} (${i + 1} of ${items.length})`);
        let image: PDFImage;
        try {
          image = await embedImage(out, file);
        } catch {
          throw new Error(`“${file.name}” could not be read as an image. It may be damaged — remove it and try again.`);
        }
        const iw = image.width;
        const ih = image.height;
        let pw: number;
        let ph: number;
        if (size === "fit") {
          // 96 px per inch → 0.75 pt per pixel, capped to the maximum PDF page size.
          const k = Math.min(0.75, (MAX_PAGE_PT - 2 * m) / Math.max(iw, ih));
          pw = iw * k + 2 * m;
          ph = ih * k + 2 * m;
        } else {
          const [a, b] = PAPER[size];
          const landscape = orientation === "landscape" || (orientation === "auto" && iw > ih);
          pw = landscape ? b : a;
          ph = landscape ? a : b;
        }
        const availW = pw - 2 * m;
        const availH = ph - 2 * m;
        const scale = Math.min(availW / iw, availH / ih);
        const w = iw * scale;
        const h = ih * scale;
        const page = out.addPage([pw, ph]);
        page.drawImage(image, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
      }
      report(97, "Saving PDF");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      const name = items.length === 1 ? pdfFileName(items[0].file.name, "converted") : "images-imagecook.pdf";
      recordHistory({
        tool: "JPG to PDF",
        toolSlug: "jpg-to-pdf",
        fileName: items.length === 1 ? items[0].file.name : `${items.length} images`,
        inputSize: items.reduce((s, it) => s + it.file.size, 0),
        outputSize: blob.size,
      });
      return { blob, name, pages: items.length };
    });

  const reset = () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
    job.reset();
  };

  if (job.result) {
    return (
      <ResultPanel
        title="PDF created"
        fileName={job.result.name}
        size={job.result.blob.size}
        note={`${job.result.pages} image${job.result.pages === 1 ? "" : "s"} placed on ${job.result.pages} page${job.result.pages === 1 ? "" : "s"}.`}
        onDownload={() => downloadBlob(job.result!.blob, job.result!.name)}
        downloadLabel="Download PDF"
        onReset={reset}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <Dropzone
        rule={RULE}
        multiple
        allowPaste
        maxBytes={MAX_FILE_BYTES}
        onFiles={add}
        onReject={setRejectMsg}
        title={items.length ? "Add more images" : "Drop images to turn into a PDF"}
        hint="JPG, PNG or WebP — one image per page. You can also paste with Ctrl+V."
        buttonLabel="Choose images"
        compact={items.length > 0}
      />
      {rejectMsg && <Alert onClose={() => setRejectMsg(null)}>{rejectMsg}</Alert>}

      {items.length > 0 && (
        <>
          <p className="text-sm text-muted">Use the arrows to set the page order. Each image becomes one page, top to bottom.</p>
          <ol className="grid gap-2" aria-label="Images, in page order">
            {items.map((it, i) => (
              <li key={it.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 sm:p-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700">{i + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt="" className="checker h-12 w-12 shrink-0 rounded-lg border border-line object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink" title={it.file.name}>{it.file.name}</p>
                  <p className="text-xs text-muted">{formatBytes(it.file.size)}</p>
                </div>
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-lg p-2 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} up`}>
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="rounded-lg p-2 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label={`Move ${it.file.name} down`}>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(it.id)} className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-danger" aria-label={`Remove ${it.file.name}`}>
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ol>

          <OptionsCard>
            <Field label="Page size">
              <Segmented<PageSize>
                label="Page size"
                value={size}
                onChange={setSize}
                options={[
                  { value: "a4", label: "A4" },
                  { value: "letter", label: "Letter" },
                  { value: "fit", label: "Fit to image" },
                ]}
              />
            </Field>
            <Field label="Orientation" hint={size === "fit" ? "Not used with “Fit to image” — each page takes the image’s own shape." : "Auto picks landscape for wide images and portrait for tall ones."}>
              <Segmented<Orientation>
                label="Orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "auto", label: "Auto" },
                  { value: "portrait", label: "Portrait" },
                  { value: "landscape", label: "Landscape" },
                ]}
              />
            </Field>
            <Field label="Margin">
              <Segmented<Margin>
                label="Margin"
                value={margin}
                onChange={setMargin}
                options={[
                  { value: "none", label: "None" },
                  { value: "small", label: "Small" },
                  { value: "large", label: "Large" },
                ]}
              />
            </Field>
          </OptionsCard>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<FileImage className="h-5 w-5" />}>
            Convert {items.length} image{items.length === 1 ? "" : "s"} to PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
