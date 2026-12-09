"use client";

import { Download, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/layout/Modal";
import { baseName, downloadBlob, errorMessage, formatBytes } from "@/lib/files";
import { canvasToBlob } from "@/lib/image";
import { recordHistory } from "@/lib/preferences";
import { cancelTask, completeTask, failTask, startTask } from "@/lib/task-manager";
import { Segmented } from "../../shared/Controls";
import { Slider } from "./controls";
import { renderSteps, runAsync, type LayerCache, type SourceLevels } from "./render";
import { outputProblem, type EditState, type ExportFormat, type Geometry } from "./state";

const SLUG = "image-resizer";
/** Renders bigger than this run as a tracked task (progress + "ready" notification if you switch tabs). */
const TRACK_ABOVE_PIXELS = 4_000_000;

export function matteFor(s: EditState, format: ExportFormat): string | null {
  if (format !== "jpg") return null;
  const bg = s.background;
  return bg.type === "black" ? "#000000" : bg.type === "color" ? bg.color : "#ffffff";
}

export function exportName(fileName: string, format: ExportFormat) {
  return `${baseName(fileName)}-edited.${format}`;
}

/**
 * Final step: renders the real full-resolution image (not a screenshot of the editor), shows it,
 * and reports the exact file size before downloading. Format and quality changes only re-encode.
 */
export function ExportDialog({
  open,
  onClose,
  levels,
  state,
  geom,
  file,
  format,
  setFormat,
  quality,
  setQuality,
}: {
  open: boolean;
  onClose: () => void;
  levels: SourceLevels;
  state: EditState;
  geom: Geometry;
  file: File;
  format: ExportFormat;
  setFormat: (f: ExportFormat) => void;
  quality: number;
  setQuality: (q: number) => void;
}) {
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(() => exportName(file.name, format));
  const full = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);
  const layerCache = useRef<LayerCache>({ key: "", canvas: null });
  const resultRef = useRef(result);
  resultRef.current = result;

  // Keep the extension in step with the chosen format.
  useEffect(() => {
    setName((n) => `${baseName(n) || baseName(file.name)}.${format}`);
  }, [format, file.name]);

  useEffect(() => {
    if (!open) return;
    const problem = outputProblem(geom);
    if (problem) {
      setError(problem);
      return;
    }
    const token = { cancelled: false };
    let taskId: string | null = null;
    const timer = window.setTimeout(
      async () => {
        setBusy(true);
        setError(null);
        try {
          const matte = matteFor(state, format);
          const key = JSON.stringify([state, matte, levels.width, levels.height]);
          let canvas = full.current?.key === key ? full.current.canvas : null;
          if (!canvas) {
            if (geom.outW * geom.outH > TRACK_ABOVE_PIXELS) {
              taskId = startTask(SLUG, {
                fileName: file.name,
                fileSize: file.size,
                label: `Rendering ${geom.outW}×${geom.outH} image…`,
                cancel: () => {
                  token.cancelled = true;
                },
              });
            }
            canvas = await runAsync(renderSteps(levels, state, geom, { k: 1, matte, cache: layerCache.current }), token);
            if (full.current) full.current.canvas.width = 0;
            full.current = { key, canvas };
          }
          const blob = await canvasToBlob(canvas, format, quality / 100);
          if (token.cancelled) return;
          const url = URL.createObjectURL(blob);
          setResult((prev) => {
            if (prev) URL.revokeObjectURL(prev.url);
            return { blob, url, w: canvas!.width, h: canvas!.height };
          });
          if (taskId) completeTask(taskId, { outputSize: blob.size });
        } catch (e) {
          if (token.cancelled || (e instanceof DOMException && e.name === "AbortError")) {
            if (taskId) cancelTask(taskId);
            return;
          }
          const msg = /allocat|memory|too large|invalid|NS_ERROR/i.test(String(e))
            ? "Your browser ran out of memory rendering this size. Try a smaller output size."
            : errorMessage(e);
          setError(msg);
          if (taskId) failTask(taskId, msg);
        } finally {
          if (!token.cancelled) setBusy(false);
        }
      },
      resultRef.current ? 220 : 30,
    );
    return () => {
      token.cancelled = true;
      window.clearTimeout(timer);
      setBusy(false);
    };
  }, [open, state, geom, format, quality, levels, file]);

  // Free the full-size canvas and the preview URL when the dialog closes.
  useEffect(() => {
    if (open) return;
    if (full.current) full.current.canvas.width = 0;
    full.current = null;
    layerCache.current = { key: "", canvas: null };
    setResult((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    setError(null);
  }, [open]);

  const download = () => {
    if (!result) return;
    const fileName = name.trim() ? (name.toLowerCase().endsWith(`.${format}`) ? name.trim() : `${name.trim()}.${format}`) : exportName(file.name, format);
    downloadBlob(result.blob, fileName);
    recordHistory({ tool: "Image Resizer", toolSlug: SLUG, fileName: file.name, inputSize: file.size, outputSize: result.blob.size });
  };

  const transparentBg = state.background.type === "none";
  const stale = busy && result;

  return (
    <Modal open={open} onClose={onClose} title="Download your image" description="This is the actual full-size file that will be saved." wide>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          <div className="checker relative grid min-h-[200px] place-items-center overflow-hidden rounded-xl border border-line p-3 md:min-h-[320px]">
            {result && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.url}
                alt="Final edited image"
                className={`max-h-[min(55vh,480px)] w-auto max-w-full object-contain shadow-sm transition-opacity ${stale ? "opacity-60" : ""}`}
              />
            )}
            {busy && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-sm font-semibold text-ink shadow" role="status">
                <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
                {result ? "Updating…" : `Rendering ${geom.outW}×${geom.outH}px…`}
              </div>
            )}
            {error && <p className="max-w-sm px-4 text-center text-sm font-semibold text-danger">{error}</p>}
          </div>
        </div>

        <div className="grid content-start gap-4" id="task-result" data-task-result="">
          <div>
            <p className="label">Format</p>
            <Segmented
              label="Output format"
              size="sm"
              value={format}
              onChange={setFormat}
              options={[
                { value: "png", label: "PNG" },
                { value: "jpg", label: "JPG" },
                { value: "webp", label: "WebP" },
              ]}
            />
            <p className="mt-1.5 text-xs leading-snug text-muted">
              {format === "png" && "Lossless, keeps transparency. Largest files for photos."}
              {format === "jpg" && `Best for photos. No transparency${transparentBg ? " — transparent areas become white" : ""}.`}
              {format === "webp" && "Small files with transparency. Supported by all current browsers."}
            </p>
          </div>
          {format !== "png" && <Slider label="Quality" value={quality} min={10} max={100} def={90} unit="%" onChange={setQuality} />}
          <div>
            <label htmlFor="ed-name" className="label">
              File name
            </label>
            <input id="ed-name" className="field" value={name} onChange={(e) => setName(e.target.value)} spellCheck={false} />
          </div>
          <dl className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas p-3 text-sm">
            <div className="min-w-0">
              <dt className="text-xs text-muted">Dimensions</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {geom.outW}×{geom.outH}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted">File size</dt>
              <dd className="font-semibold tabular-nums text-ink">{result && !busy ? formatBytes(result.blob.size) : "…"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted">Original</dt>
              <dd className="tabular-nums text-muted">{formatBytes(file.size)}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted">Format</dt>
              <dd className="font-semibold text-ink">{format.toUpperCase()}</dd>
            </div>
          </dl>
          <button
            type="button"
            data-primary-action=""
            onClick={download}
            disabled={!result || busy || Boolean(error)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            <Download className="h-5 w-5" aria-hidden="true" /> Download {format.toUpperCase()}
          </button>
          <p className="text-xs leading-snug text-muted">Made on your device — the image is never uploaded.</p>
        </div>
      </div>
    </Modal>
  );
}
