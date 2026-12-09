"use client";

import { ImagePlus, Stamp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, formatBytes, MAX_FILE_BYTES } from "@/lib/files";
import { loadImage, type LoadedImage } from "@/lib/image";
import { loadPdfLib, openPdfLib, pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, RangeField, Segmented } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { hexToRgb01, isEncodingError, normRotation, rotatedBounds, rotateVec, tileCentres, viewToPage, viewedSize } from "./_edit-helpers";

type Mode = "text" | "image";
type Layout = "center" | "tile";

const IMAGE_RULE = { accept: ".png,.jpg,.jpeg,image/png,image/jpeg", extensions: ["png", "jpg", "jpeg"], label: "PNG or JPG" };

interface Preview {
  url: string;
  /** Viewed page size in points. */
  wPt: number;
  hPt: number;
  /** Rendered pixel size. */
  pxW: number;
  pxH: number;
}

interface TextOpts {
  text: string;
  size: number;
  rotation: number;
  layout: Layout;
}

/** Text centres in viewed space plus the gap used for tiling. */
function textCentres(vw: number, vh: number, tw: number, th: number, o: TextOpts) {
  if (o.layout === "center") return [{ x: vw / 2, y: vh / 2 }];
  const b = rotatedBounds(tw, th, o.rotation);
  const gap = Math.max(o.size * 1.5, 24);
  return tileCentres(vw, vh, b.width + gap, b.height + gap);
}

/** Image size (viewed space) for a given scale % of page width, capped to fit the page. */
function imageSize(vw: number, vh: number, natW: number, natH: number, scalePct: number) {
  let w = (vw * scalePct) / 100;
  let h = (w * natH) / natW;
  if (h > vh) {
    h = vh;
    w = (h * natW) / natH;
  }
  return { w, h };
}

function imageCentres(vw: number, vh: number, w: number, h: number, layout: Layout) {
  if (layout === "center") return [{ x: vw / 2, y: vh / 2 }];
  return tileCentres(vw, vh, w * 1.5, h * 1.5);
}

function isPng(bytes: Uint8Array) {
  return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
}

export default function WatermarkPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string }>();
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("CONFIDENTIAL");
  const [size, setSize] = useState(60);
  const [color, setColor] = useState("#e11d48");
  const [textOpacity, setTextOpacity] = useState(25);
  const [rotation, setRotation] = useState(45);
  const [textLayout, setTextLayout] = useState<Layout>("center");
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [imgError, setImgError] = useState<string | null>(null);
  const [scale, setScale] = useState(40);
  const [imgOpacity, setImgOpacity] = useState(30);
  const [imgLayout, setImgLayout] = useState<Layout>("center");
  const [preview, setPreview] = useState<Preview | null>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const doc = pdf.doc;

  // Render page 1 once per document for the live preview.
  useEffect(() => {
    setPreview(null);
    if (!doc) return;
    let cancelled = false;
    (async () => {
      try {
        const page = await doc.pdf.getPage(1);
        const vp = page.getViewport({ scale: 1 });
        const s = Math.min(2, 640 / vp.width, 820 / vp.height);
        const r = await renderPage(doc.pdf, 1, s);
        if (cancelled) return;
        setPreview({ url: r.canvas.toDataURL("image/jpeg", 0.8), wPt: vp.width, hPt: vp.height, pxW: r.width, pxH: r.height });
      } catch {
        // Preview is optional; applying still works.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc]);

  // Decode the watermark image for preview.
  useEffect(() => {
    setImg(null);
    if (!imgFile) return;
    let cancelled = false;
    let loaded: LoadedImage | null = null;
    loadImage(imgFile)
      .then((li) => {
        loaded = li;
        if (cancelled) li.close();
        else setImg(li);
      })
      .catch((e) => !cancelled && setImgError(`Could not read that image: ${errorMessage(e)}`));
    return () => {
      cancelled = true;
      loaded?.close();
    };
  }, [imgFile]);

  // Draw the approximate overlay preview.
  useEffect(() => {
    const cv = overlayRef.current;
    if (!cv || !preview) return;
    cv.width = preview.pxW;
    cv.height = preview.pxH;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = preview.pxW / preview.wPt;
    const vw = preview.wPt;
    const vh = preview.hPt;
    if (mode === "text") {
      if (!text.trim()) return;
      ctx.font = `${size * k}px Helvetica, Arial, sans-serif`;
      const tw = ctx.measureText(text).width / k;
      const th = size * 0.72;
      ctx.globalAlpha = textOpacity / 100;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of textCentres(vw, vh, tw, th, { text, size, rotation, layout: textLayout })) {
        ctx.save();
        ctx.translate(c.x * k, (vh - c.y) * k);
        ctx.rotate((-rotation * Math.PI) / 180);
        ctx.fillText(text, 0, 0);
        ctx.restore();
      }
    } else if (img) {
      const { w, h } = imageSize(vw, vh, img.width, img.height, scale);
      ctx.globalAlpha = imgOpacity / 100;
      for (const c of imageCentres(vw, vh, w, h, imgLayout)) {
        ctx.drawImage(img.source, (c.x - w / 2) * k, (vh - c.y - h / 2) * k, w * k, h * k);
      }
    }
    ctx.globalAlpha = 1;
  }, [preview, mode, text, size, color, textOpacity, rotation, textLayout, img, scale, imgOpacity, imgLayout]);

  const ready = mode === "text" ? text.trim().length > 0 : Boolean(imgFile && img);

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const { rgb, degrees, StandardFonts } = await loadPdfLib();
      const d = await openPdfLib(doc.bytes);
      const pages = d.getPages();

      if (mode === "text") {
        const label = text.trim();
        if (!label) throw new Error("Enter the watermark text.");
        const font = await d.embedFont(StandardFonts.Helvetica);
        try {
          font.encodeText(label);
        } catch {
          throw new Error("The text watermark uses the standard Helvetica font, which only supports basic Latin characters. Remove special characters or emoji, or use an image watermark.");
        }
        const tw = font.widthOfTextAtSize(label, size);
        const th = font.heightAtSize(size, { descender: false });
        const c = hexToRgb01(color);
        const half = rotateVec(tw / 2, th / 2, rotation);
        pages.forEach((p, i) => {
          const box = p.getCropBox();
          const rot = normRotation(p.getRotation().angle);
          const { width: vw, height: vh } = viewedSize(box, rot);
          for (const ctr of textCentres(vw, vh, tw, th, { text: label, size, rotation, layout: textLayout })) {
            const pt = viewToPage(ctr.x - half.x, ctr.y - half.y, box, rot);
            p.drawText(label, {
              x: pt.x,
              y: pt.y,
              size,
              font,
              color: rgb(c.r, c.g, c.b),
              opacity: textOpacity / 100,
              rotate: degrees(rot + rotation),
            });
          }
          report(((i + 1) / pages.length) * 90, `Watermarking page ${i + 1} of ${pages.length}…`);
        });
      } else {
        if (!imgFile) throw new Error("Choose a PNG or JPG image for the watermark.");
        const bytes = new Uint8Array(await imgFile.arrayBuffer());
        let image;
        try {
          image = isPng(bytes) ? await d.embedPng(bytes) : await d.embedJpg(bytes);
        } catch {
          throw new Error("That image could not be embedded. Please use a standard PNG or JPG file.");
        }
        pages.forEach((p, i) => {
          const box = p.getCropBox();
          const rot = normRotation(p.getRotation().angle);
          const { width: vw, height: vh } = viewedSize(box, rot);
          const { w, h } = imageSize(vw, vh, image.width, image.height, scale);
          for (const ctr of imageCentres(vw, vh, w, h, imgLayout)) {
            const pt = viewToPage(ctr.x - w / 2, ctr.y - h / 2, box, rot);
            p.drawImage(image, { x: pt.x, y: pt.y, width: w, height: h, opacity: imgOpacity / 100, rotate: degrees(rot) });
          }
          report(((i + 1) / pages.length) * 90, `Watermarking page ${i + 1} of ${pages.length}…`);
        });
      }

      report(95, "Saving PDF…");
      let out: Uint8Array;
      try {
        out = await d.save();
      } catch (e) {
        if (isEncodingError(e)) throw new Error("Some characters can't be written with the standard font. Use basic Latin characters.");
        throw e;
      }
      const blob = bytesToBlob(out, "application/pdf");
      recordHistory({ tool: "Add Watermark", toolSlug: "watermark-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "watermarked") };
    });

  const resetAll = () => {
    job.reset();
    pdf.reset();
  };

  if (job.result) {
    return <ResultPanel fileName={job.result.name} size={job.result.blob.size} onDownload={() => downloadBlob(job.result!.blob, job.result!.name)} onReset={resetAll} />;
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to watermark" />
      {doc && (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_minmax(0,22rem)]">
            <div className="order-2 lg:order-1">
              <p className="label">Preview (page 1, approximate)</p>
              <div className="rounded-2xl border border-line bg-canvas/60 p-3">
                {preview ? (
                  <div className="relative mx-auto w-full shadow-card ring-1 ring-line" style={{ maxWidth: preview.pxW, aspectRatio: `${preview.pxW} / ${preview.pxH}` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview.url} alt="Page 1 of your PDF" className="absolute inset-0 h-full w-full" />
                    <canvas ref={overlayRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
                  </div>
                ) : (
                  <Progress value={null} label="Rendering preview…" />
                )}
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <OptionsCard title="Watermark">
                <Segmented
                  label="Watermark type"
                  value={mode}
                  onChange={setMode}
                  options={[
                    { value: "text", label: "Text" },
                    { value: "image", label: "Image" },
                  ]}
                />
                {mode === "text" ? (
                  <>
                    <Field label="Text" htmlFor="wm-text" hint="Helvetica — basic Latin characters only.">
                      <input id="wm-text" className="field" value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="e.g. CONFIDENTIAL" />
                    </Field>
                    <RangeField id="wm-size" label="Font size" value={size} onChange={setSize} min={8} max={160} suffix=" pt" />
                    <Field label="Colour" htmlFor="wm-color">
                      <div className="flex items-center gap-2">
                        <input id="wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
                        <span className="font-mono text-xs text-muted">{color.toUpperCase()}</span>
                      </div>
                    </Field>
                    <RangeField id="wm-opacity" label="Opacity" value={textOpacity} onChange={setTextOpacity} min={5} max={100} suffix="%" />
                    <RangeField id="wm-rotation" label="Rotation" value={rotation} onChange={setRotation} min={-90} max={90} step={5} suffix="°" hint="Positive values tilt the text upwards (counter-clockwise)." />
                    <div>
                      <p className="label">Layout</p>
                      <Segmented label="Text layout" value={textLayout} onChange={setTextLayout} options={[{ value: "center", label: "Centre" }, { value: "tile", label: "Tiled grid" }]} size="sm" />
                    </div>
                  </>
                ) : (
                  <>
                    {imgFile ? (
                      <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2.5">
                        <ImagePlus className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink" title={imgFile.name}>{imgFile.name}</p>
                          <p className="text-xs text-muted">
                            {formatBytes(imgFile.size)}
                            {img ? ` · ${img.width}×${img.height}px` : ""}
                          </p>
                        </div>
                        <button type="button" onClick={() => setImgFile(null)} className="rounded-md p-1.5 text-muted hover:bg-slate-100 hover:text-ink" aria-label="Remove watermark image">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <Dropzone
                        rule={IMAGE_RULE}
                        maxBytes={MAX_FILE_BYTES}
                        compact
                        onFiles={(f) => {
                          setImgError(null);
                          setImgFile(f[0]);
                        }}
                        onReject={setImgError}
                        title="Add a watermark image"
                        hint="A PNG with transparency works best"
                        buttonLabel="Choose image"
                      />
                    )}
                    {imgError && <Alert onClose={() => setImgError(null)}>{imgError}</Alert>}
                    <RangeField id="wm-scale" label="Size" value={scale} onChange={setScale} min={5} max={100} suffix="%" hint="Percentage of the page width." />
                    <RangeField id="wm-img-opacity" label="Opacity" value={imgOpacity} onChange={setImgOpacity} min={5} max={100} suffix="%" />
                    <div>
                      <p className="label">Layout</p>
                      <Segmented label="Image layout" value={imgLayout} onChange={setImgLayout} options={[{ value: "center", label: "Centre" }, { value: "tile", label: "Tiled grid" }]} size="sm" />
                    </div>
                  </>
                )}
              </OptionsCard>
            </div>
          </div>
          <Alert tone="info">
            The watermark is added to all {doc.numPages} page{doc.numPages === 1 ? "" : "s"} as a new layer on top of the content. It can be removed by someone with a PDF editor, so it deters copying rather than preventing it.
          </Alert>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={!ready} icon={<Stamp className="h-5 w-5" />}>
            {ready ? "Add watermark to all pages" : mode === "text" ? "Enter watermark text" : "Choose a watermark image"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
