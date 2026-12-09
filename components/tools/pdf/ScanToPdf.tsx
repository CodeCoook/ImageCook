"use client";

import { ArrowDown, ArrowUp, Camera, CameraOff, FileDown, ImagePlus, Smartphone, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { bytesToBlob, downloadBlob, errorMessage, MAX_FILE_BYTES, uid } from "@/lib/files";
import { createCanvas, loadImage } from "@/lib/image";
import { canvasToJpegBytes, loadPdfLib } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, RangeField, Segmented, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { ICON_BTN, releaseCanvas, SECONDARY_BTN, todayStamp } from "./_organize-helpers";

type PageSize = "a4" | "letter" | "fit";

interface Shot {
  id: string;
  blob: Blob;
  url: string;
  name: string;
}

const MAX_PAGES = 100;
/** Longest side (px) a page image is processed at — ~300 DPI on A4. */
const MAX_SIDE = 3508;
const SIZES: Record<Exclude<PageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

/** Grayscale + automatic levels + contrast boost, in place. */
function enhanceDocument(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const g = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    d[i] = g;
    hist[d[i]]++;
  }
  // Stretch levels between the 2nd and 98th percentile so paper turns white and ink turns dark.
  const n = d.length / 4;
  let lo = 0;
  let hi = 255;
  for (let acc = 0, v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= n * 0.02) {
      lo = v;
      break;
    }
  }
  for (let acc = 0, v = 255; v >= 0; v--) {
    acc += hist[v];
    if (acc >= n * 0.02) {
      hi = v;
      break;
    }
  }
  if (hi - lo < 16) {
    lo = 0;
    hi = 255;
  }
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    const stretched = ((v - lo) * 255) / (hi - lo);
    lut[v] = (stretched - 128) * 1.3 + 128;
  }
  for (let i = 0; i < d.length; i += 4) {
    const v = lut[d[i]];
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

function cameraErrorMessage(e: unknown): string {
  const name = (e as { name?: string })?.name;
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Camera access was blocked. Allow camera permission for this site in your browser settings, or use “Add photos” instead.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") {
    return "No camera was found on this device. Use “Add photos” to pick images instead.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The camera is being used by another app or tab. Close it and try again.";
  }
  return `Could not start the camera: ${errorMessage(e)}`;
}

export default function ScanToPdf() {
  const [shots, setShots] = useState<Shot[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "warning"; text: string } | null>(null);
  const [docMode, setDocMode] = useState(true);
  const [size, setSize] = useState<PageSize>("a4");
  const [quality, setQuality] = useState(80);
  const [flash, setFlash] = useState(false);
  const job = useJob<{ blob: Blob; name: string; pages: number }>();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shotsRef = useRef<Shot[]>([]);
  shotsRef.current = shots;

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }, []);

  // Stop the camera and free preview URLs when leaving the page.
  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url));
    },
    [],
  );

  // Attach the stream once the <video> element is mounted.
  useEffect(() => {
    const v = videoRef.current;
    if (cameraOn && v && streamRef.current && v.srcObject !== streamRef.current) {
      v.srcObject = streamRef.current;
      v.play().catch(() => undefined);
    }
  }, [cameraOn]);

  const startCamera = async () => {
    setNotice(null);
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setNotice({ tone: "error", text: "The camera only works on a secure (https://) connection. Use “Add photos” instead, or open this page over HTTPS." });
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice({ tone: "error", text: "This browser doesn’t support camera access. Use “Add photos” to pick images instead." });
      return;
    }
    setStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
    } catch (e) {
      setNotice({ tone: "error", text: cameraErrorMessage(e) });
    } finally {
      setStarting(false);
    }
  };

  /** Adds pages; returns how many were skipped because of the page limit. */
  const addShots = (items: { blob: Blob; name: string }[]): number => {
    const room = Math.max(0, MAX_PAGES - shotsRef.current.length);
    const accepted = items.slice(0, room).map((it) => ({ id: uid(), blob: it.blob, name: it.name, url: URL.createObjectURL(it.blob) }));
    if (accepted.length) {
      shotsRef.current = [...shotsRef.current, ...accepted];
      setShots(shotsRef.current);
      job.reset();
    }
    return items.length - accepted.length;
  };
  const limitText = `You can add up to ${MAX_PAGES} pages per PDF.`;

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth || !v.videoHeight) {
      setNotice({ tone: "warning", text: "The camera isn’t ready yet — wait a moment and try again." });
      return;
    }
    const canvas = createCanvas(v.videoWidth, v.videoHeight);
    canvas.getContext("2d")!.drawImage(v, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (b) => {
        releaseCanvas(canvas);
        if (!b) {
          setNotice({ tone: "error", text: "Could not capture this frame. Please try again." });
          return;
        }
        if (addShots([{ blob: b, name: `capture-${shotsRef.current.length + 1}.jpg` }])) {
          setNotice({ tone: "warning", text: limitText });
          return;
        }
        setFlash(true);
        setTimeout(() => setFlash(false), 150);
      },
      "image/jpeg",
      0.92,
    );
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const problems: string[] = [];
    const ok: { blob: Blob; name: string }[] = [];
    for (const f of Array.from(list)) {
      if (!f.type.startsWith("image/") && !/\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name)) problems.push(`“${f.name}” is not an image.`);
      else if (f.size > MAX_FILE_BYTES) problems.push(`“${f.name}” is larger than 50 MB.`);
      else ok.push({ blob: f, name: f.name });
    }
    const skipped = addShots(ok);
    if (skipped) problems.push(`${skipped} photo${skipped === 1 ? " was" : "s were"} not added. ${limitText}`);
    setNotice(problems.length ? { tone: "error", text: problems.join(" ") } : null);
  };

  const move = (from: number, to: number) =>
    setShots((s) => {
      if (to < 0 || to >= s.length) return s;
      const next = [...s];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  const removeShot = (id: string) =>
    setShots((s) => {
      const hit = s.find((x) => x.id === id);
      if (hit) URL.revokeObjectURL(hit.url);
      return s.filter((x) => x.id !== id);
    });

  const resetAll = () => {
    stopCamera();
    shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url));
    shotsRef.current = [];
    setShots([]);
    setNotice(null);
    job.reset();
  };

  const build = () =>
    job.run(async (report) => {
      if (shots.length === 0) throw new Error("Capture or add at least one page.");
      const { PDFDocument } = await loadPdfLib();
      const out = await PDFDocument.create();
      out.setTitle("Scanned document");
      out.setCreator("Image Cook");
      for (let i = 0; i < shots.length; i++) {
        report((i / shots.length) * 95, `Processing page ${i + 1} of ${shots.length}`);
        let img;
        try {
          img = await loadImage(shots[i].blob);
        } catch {
          throw new Error(`Page ${i + 1} (“${shots[i].name}”) could not be read as an image. Remove it and try again.`);
        }
        const s = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
        const canvas = createCanvas(img.width * s, img.height * s);
        const ctx = canvas.getContext("2d", { willReadFrequently: docMode })!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
        img.close();
        if (docMode) enhanceDocument(canvas);
        const jpg = await canvasToJpegBytes(canvas, quality / 100);
        const iw = canvas.width;
        const ih = canvas.height;
        releaseCanvas(canvas);

        const embedded = await out.embedJpg(jpg);
        let pw: number;
        let ph: number;
        if (size === "fit") {
          // Page takes the photo's shape, with its long side as long as an A4 page.
          const k = 841.89 / Math.max(iw, ih);
          pw = iw * k;
          ph = ih * k;
        } else {
          const [w, h] = SIZES[size];
          [pw, ph] = iw > ih ? [h, w] : [w, h];
        }
        const fit = Math.min(pw / iw, ph / ih);
        const dw = iw * fit;
        const dh = ih * fit;
        const page = out.addPage([pw, ph]);
        page.drawImage(embedded, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
      }
      report(97, "Saving PDF…");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      const name = `scan-${todayStamp()}.pdf`;
      recordHistory({
        tool: "Scan to PDF",
        toolSlug: "scan-to-pdf",
        fileName: `${shots.length} scanned page${shots.length === 1 ? "" : "s"}`,
        inputSize: shots.reduce((t, s) => t + s.blob.size, 0),
        outputSize: blob.size,
      });
      return { blob, name, pages: shots.length };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Your scan is ready"
        fileName={r.name}
        size={r.blob.size}
        note={`${r.pages} page${r.pages === 1 ? "" : "s"} saved as an image-based PDF. To make the text copyable, run it through OCR PDF.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download PDF"
        onReset={resetAll}
      />
    );
  }

  return (
    <div className="grid gap-5">
      {/* Camera / add photos */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        {cameraOn ? (
          <div className="grid gap-3">
            <div className="relative overflow-hidden rounded-xl bg-black">
              <video ref={videoRef} playsInline muted autoPlay className="mx-auto block max-h-[60vh] w-full object-contain" aria-label="Live camera preview" />
              {flash && <div className="pointer-events-none absolute inset-0 bg-white/70" aria-hidden="true" />}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={capture}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-600"
              >
                <Camera className="h-5 w-5" aria-hidden="true" /> Capture page
              </button>
              <button type="button" onClick={stopCamera} className={SECONDARY_BTN + " h-12 px-5"}>
                <CameraOff className="h-4 w-4" aria-hidden="true" /> Stop camera
              </button>
            </div>
            <p className="text-xs text-muted">Hold the page flat, fill the frame and avoid shadows. Captured pages appear below.</p>
          </div>
        ) : (
          <div className="grid gap-4 text-center">
            <div>
              <p className="text-lg font-bold text-ink">Scan pages with your camera</p>
              <p className="mt-1 text-sm text-muted">Or add photos you already took. Everything stays on your device.</p>
            </div>
            <div className="flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={startCamera}
                disabled={starting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
              >
                <Camera className="h-5 w-5" aria-hidden="true" /> {starting ? "Starting camera…" : "Use camera"}
              </button>
              <label className={SECONDARY_BTN + " h-11 cursor-pointer px-5 focus-within:outline-2"}>
                <ImagePlus className="h-4 w-4" aria-hidden="true" /> Add photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              <label className={SECONDARY_BTN + " h-11 cursor-pointer px-5 focus-within:outline-2 sm:hidden"}>
                <Smartphone className="h-4 w-4" aria-hidden="true" /> Take photo
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <p className="text-xs text-muted">The live camera needs a secure (HTTPS) page and your permission.</p>
          </div>
        )}
      </div>

      {notice && (
        <Alert tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}

      {shots.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted">
              <strong className="text-ink">{shots.length}</strong> page{shots.length === 1 ? "" : "s"} · use the arrows to reorder
            </p>
            {cameraOn && (
              <label className="cursor-pointer text-sm font-semibold text-brand-600 hover:underline">
                Add photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" aria-label="Scanned pages, in order">
            {shots.map((s, i) => (
              <li key={s.id} className="rounded-xl bg-white p-2 ring-1 ring-line">
                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.url}
                    alt={`Scanned page ${i + 1}`}
                    className="max-h-full max-w-full object-contain"
                    style={docMode ? { filter: "grayscale(1) contrast(1.4) brightness(1.05)" } : undefined}
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-ink/80 px-1.5 py-0.5 font-mono text-[0.65rem] font-bold text-white">{i + 1}</span>
                </div>
                <div className="mt-1.5 flex justify-center gap-0.5">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className={ICON_BTN} aria-label={`Move page ${i + 1} up`}>
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === shots.length - 1} className={ICON_BTN} aria-label={`Move page ${i + 1} down`}>
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => removeShot(s.id)} className={`${ICON_BTN} hover:text-danger!`} aria-label={`Remove page ${i + 1}`}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <OptionsCard>
            <Toggle
              id="scan-doc"
              label="Document mode"
              checked={docMode}
              onChange={setDocMode}
              hint="Converts to grayscale and boosts contrast so paper looks white and text looks sharp. Turn off for colour photos."
            />
            <div>
              <p className="label">Page size</p>
              <Segmented
                label="Page size"
                value={size}
                onChange={setSize}
                options={[
                  { value: "a4", label: "A4" },
                  { value: "letter", label: "Letter" },
                  { value: "fit", label: "Fit to image" },
                ]}
              />
            </div>
            <RangeField id="scan-q" label="JPEG quality" value={quality} onChange={setQuality} min={40} max={95} step={5} hint="Lower quality gives a smaller file." />
          </OptionsCard>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={build} busy={job.busy} icon={<FileDown className="h-5 w-5" />}>
            Create PDF ({shots.length} page{shots.length === 1 ? "" : "s"})
          </ActionButton>
          <button type="button" onClick={resetAll} className="justify-self-center text-sm font-semibold text-muted hover:text-ink">
            Start over
          </button>
        </>
      )}
    </div>
  );
}
