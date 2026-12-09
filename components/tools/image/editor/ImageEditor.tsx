"use client";

import {
  Crop,
  Download,
  Eye,
  FlipHorizontal2,
  Frame,
  ImagePlus,
  Images,
  Loader2,
  Maximize,
  PaintBucket,
  Redo2,
  RotateCcw,
  RotateCw,
  Scaling,
  SlidersHorizontal,
  Sparkles,
  SquareRoundCorner,
  Undo2,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { errorMessage, formatBytes } from "@/lib/files";
import { canvasToBlob, detectFormat, loadImage } from "@/lib/image";
import { getSettings } from "@/lib/preferences";
import { Alert } from "../../shared/Feedback";
import { CropOverlay } from "./CropOverlay";
import { ExportDialog, matteFor } from "./ExportDialog";
import { useEditHistory } from "./history";
import {
  AdjustPanel,
  BackgroundPanel,
  BorderPanel,
  CornersPanel,
  CropPanel,
  FiltersPanel,
  FlipPanel,
  ratioValue,
  resetTool,
  ResizePanel,
  RotatePanel,
  type CropDraft,
  type ToolId,
} from "./panels";
import { hasTransparency, renderFilterThumbs, renderOriented, renderSteps, runAsync, runSync, SourceLevels, type LayerCache } from "./render";
import { computeGeometry, DEFAULT_STATE, outputProblem, type EditState, type ExportFormat, type FilterId } from "./state";

const TOOLS: { id: ToolId; label: string; Icon: LucideIcon; title: string }[] = [
  { id: "crop", label: "Crop", Icon: Crop, title: "Crop" },
  { id: "resize", label: "Resize", Icon: Scaling, title: "Resize" },
  { id: "rotate", label: "Rotate", Icon: RotateCw, title: "Rotate" },
  { id: "flip", label: "Flip", Icon: FlipHorizontal2, title: "Flip" },
  { id: "border", label: "Border", Icon: Frame, title: "Border" },
  { id: "corners", label: "Corners", Icon: SquareRoundCorner, title: "Rounded corners" },
  { id: "filters", label: "Filters", Icon: Sparkles, title: "Filters" },
  { id: "adjust", label: "Adjust", Icon: SlidersHorizontal, title: "Adjustments" },
  { id: "background", label: "Background", Icon: PaintBucket, title: "Background" },
];

/** Preview canvases never exceed this many pixels, whatever the output size or zoom. */
const PREVIEW_BUDGET = 5_000_000;
const ZOOMS = [0.1, 0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.5, 2, 3, 4, 6, 8];
const ESTIMATE_MAX_PIXELS = 3_000_000;

function initialFormat(file: File): ExportFormat {
  const f = detectFormat(file);
  return f === "jpg" || f === "webp" ? f : "png";
}

function sameRect(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) {
  return Math.round(a.x) === Math.round(b.x) && Math.round(a.y) === Math.round(b.y) && Math.round(a.w) === Math.round(b.w) && Math.round(a.h) === Math.round(b.h);
}

export function ImageEditor({ file, onReplace, onBatch }: { file: File; onReplace: (f: File) => void; onBatch: () => void }) {
  const [levels, setLevels] = useState<SourceLevels | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [transparent, setTransparent] = useState(false);
  const history = useEditHistory<EditState>(DEFAULT_STATE);
  const { state: s, update, undo, redo, replace, canUndo, canRedo } = history;

  const [tool, setTool] = useState<ToolId>("resize");
  const prevTool = useRef<ToolId>("resize");
  const [draft, setDraft] = useState<CropDraft | null>(null);
  const [format, setFormat] = useState<ExportFormat>(() => initialFormat(file));
  const [quality, setQuality] = useState(() => {
    const st = getSettings();
    return initialFormat(file) === "webp" ? st.webpQuality : st.jpgQuality;
  });
  const [zoom, setZoom] = useState<number | null>(null);
  const [compare, setCompare] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [thumbs, setThumbs] = useState<Partial<Record<FilterId, string>>>({});
  const [estimate, setEstimate] = useState<{ key: string; size: number } | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  /* ───── load the image (kept in memory as the untouched source for every render) ───── */
  useEffect(() => {
    let alive = true;
    let lv: SourceLevels | null = null;
    setLevels(null);
    setLoadError(null);
    replace(DEFAULT_STATE);
    setTool("resize");
    setDraft(null);
    setZoom(null);
    setFormat(initialFormat(file));
    loadImage(file)
      .then((img) => {
        if (!alive) return img.close();
        if (!img.width || !img.height) throw new Error("This image has no pixels to edit.");
        lv = new SourceLevels(img.source, img.width, img.height);
        setTransparent(hasTransparency(lv));
        setLevels(lv);
      })
      .catch((e) => {
        if (!alive) return;
        setLoadError(`“${file.name}” couldn't be opened. ${errorMessage(e)} Try a JPG, PNG or WebP image.`);
      });
    return () => {
      alive = false;
      lv?.dispose();
    };
  }, [file, replace]);

  const srcW = levels?.width ?? 1;
  const srcH = levels?.height ?? 1;
  const g = useMemo(() => computeGeometry(s, srcW, srcH), [s, srcW, srcH]);
  const problem = outputProblem(g);
  const matte = matteFor(s, format);
  const cropping = tool === "crop" && draft !== null;

  /* ───── tool switching (crop keeps a draft until applied) ───── */
  const commitDraft = useCallback(
    (d: CropDraft) => {
      const full = d.rect.x <= 0.5 && d.rect.y <= 0.5 && Math.abs(d.rect.w - g.oW) < 1 && Math.abs(d.rect.h - g.oH) < 1;
      const rect = { x: Math.round(d.rect.x), y: Math.round(d.rect.y), w: Math.round(d.rect.w), h: Math.round(d.rect.h) };
      update((st) => ({
        ...st,
        crop: full ? null : rect,
        resize: d.target ? { ...st.resize, mode: "pixels", width: d.target.w, height: d.target.h, lock: false, fit: "cover" } : st.resize,
      }));
    },
    [g.oW, g.oH, update],
  );

  const draftDirty = draft !== null && (!sameRect(draft.rect, g.crop) || draft.target !== null);

  const selectTool = (id: ToolId) => {
    if (id === tool) {
      setPanelOpen(true);
      return;
    }
    if (tool === "crop" && draft && draftDirty) commitDraft(draft);
    if (id === "crop") {
      prevTool.current = tool;
      setDraft({ rect: g.crop, ratioId: "free", custom: { w: 1, h: 1 }, target: null });
      setZoom(null);
    } else {
      setDraft(null);
    }
    setTool(id);
    setPanelOpen(true);
  };
  const leaveCrop = () => {
    setDraft(null);
    setTool(prevTool.current === "crop" ? "resize" : prevTool.current);
  };

  /* ───── keyboard shortcuts ───── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || exportOpen) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !["range", "checkbox", "color", "button"].includes((t as HTMLInputElement).type)))) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        setDraft(null);
        if (tool === "crop") setTool("resize");
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        setDraft(null);
        if (tool === "crop") setTool("resize");
        redo();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [undo, redo, exportOpen, tool]);

  /* ───── preview sizing ───── */
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 600, h: 420 });
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setView({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setView({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, [levels]);

  const pad = view.w < 480 ? 16 : 32;
  const dispW = cropping ? g.oW : g.outW;
  const dispH = cropping ? g.oH : g.outH;
  const fitScale = Math.max(0.01, Math.min((view.w - pad) / dispW, (view.h - pad) / dispH, cropping ? 4 : 1));
  const scale = cropping || zoom === null ? fitScale : zoom;
  const dpr = typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const budgetK = Math.sqrt(PREVIEW_BUDGET / (dispW * dispH));
  const k = Math.min(1, scale * dpr, budgetK);
  // Quantise so tiny layout changes don't force a full re-render.
  const kq = Math.max(0.005, Math.round(k * 200) / 200);

  /* ───── live preview render (coalesced to one per animation frame) ───── */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerCache = useRef<LayerCache>({ key: "", canvas: null });
  useEffect(() => {
    if (!levels || problem) return;
    // Next animation frame, with a timer fallback for windows where frames are throttled
    // (covered or split-screen browsers), so the preview never falls behind the controls.
    let done = false;
    const paint = () => {
      if (done) return;
      done = true;
      try {
        const out = cropping ? renderOriented(levels, s, g, kq) : runSync(renderSteps(levels, s, g, { k: kq, matte, cache: layerCache.current, original: compare }));
        const c = canvasRef.current;
        if (!c) return;
        if (c.width !== out.width || c.height !== out.height) {
          c.width = out.width;
          c.height = out.height;
        }
        const ctx = c.getContext("2d")!;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(out, 0, 0);
        setRenderError(null);
      } catch (e) {
        setRenderError(errorMessage(e));
      }
    };
    const frame = requestAnimationFrame(paint);
    const timer = window.setTimeout(paint, 60);
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [levels, s, g, kq, matte, compare, cropping, problem]);

  /* ───── filter thumbnails (only while the Filters tool is open) ───── */
  const thumbKey = JSON.stringify([s.quarter, s.flipH, s.flipV, g.crop, srcW, srcH]);
  useEffect(() => {
    if (!levels || tool !== "filters") return;
    const t = window.setTimeout(() => setThumbs(renderFilterThumbs(levels, s, g)), 60);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levels, tool, thumbKey]);

  /* ───── output size estimate (exact encode of the real output, for moderate sizes) ───── */
  const estimateKey = JSON.stringify([s, format, quality, srcW, srcH]);
  const estimateCache = useRef<LayerCache>({ key: "", canvas: null });
  useEffect(() => {
    if (!levels || problem || exportOpen || g.outW * g.outH > ESTIMATE_MAX_PIXELS) return;
    const token = { cancelled: false };
    const t = window.setTimeout(async () => {
      try {
        const out = await runAsync(renderSteps(levels, s, g, { k: 1, matte, cache: estimateCache.current }), token);
        const blob = await canvasToBlob(out, format, quality / 100);
        out.width = 0;
        if (!token.cancelled) setEstimate({ key: estimateKey, size: blob.size });
      } catch {
        /* estimates are best-effort */
      }
    }, 700);
    return () => {
      token.cancelled = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levels, estimateKey, exportOpen]);

  /* ───── keep the active tool visible in the phone's horizontal tool strip ───── */
  const toolStrip = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = toolStrip.current;
    const btn = ul?.querySelector<HTMLElement>(`[data-tool="${tool}"]`);
    if (!ul || !btn || ul.scrollWidth <= ul.clientWidth) return;
    const offset = btn.getBoundingClientRect().left - ul.getBoundingClientRect().left + ul.scrollLeft;
    ul.scrollTo({ left: offset - (ul.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [tool]);

  /* ───── zoom ───── */
  const zoomBy = (dir: 1 | -1) => {
    const cur = scale;
    const next = dir > 0 ? ZOOMS.find((z) => z > cur + 1e-3) : [...ZOOMS].reverse().find((z) => z < cur - 1e-3);
    setZoom(next ?? cur);
  };
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey) || cropping) return;
      e.preventDefault();
      setZoom((z) => {
        const cur = z ?? fitScale;
        return Math.max(0.05, Math.min(8, cur * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [cropping, fitScale, levels]);

  const resetPreview = () => {
    setZoom(null);
    setCompare(false);
    viewport.current?.scrollTo({ left: 0, top: 0 });
  };

  /* ───── replace image ───── */
  const replaceInput = useRef<HTMLInputElement>(null);

  if (loadError) {
    return (
      <div className="grid gap-3">
        <Alert>{loadError}</Alert>
        <button type="button" onClick={() => replaceInput.current?.click()} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-600">
          <ImagePlus className="h-4 w-4" /> Choose another image
        </button>
        <ReplaceInput inputRef={replaceInput} onFile={onReplace} />
      </div>
    );
  }
  if (!levels) {
    return (
      <div className="flex min-h-[320px] items-center justify-center gap-2 text-sm text-muted" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Opening {file.name}…
      </div>
    );
  }

  const panelProps = { s, g, update, format };
  const activeTool = TOOLS.find((t) => t.id === tool)!;
  const estimateText =
    g.outW * g.outH > ESTIMATE_MAX_PIXELS ? "Shown in Download" : estimate?.key === estimateKey ? `≈ ${formatBytes(estimate.size)}` : "Calculating…";
  const toolChanged = JSON.stringify(resetTool(tool, s, srcW, srcH)) !== JSON.stringify(s);

  return (
    <div className="grid gap-3" aria-label="Image editor">
      {/* File bar */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink" title={file.name}>
            {file.name}
          </p>
          <p className="truncate text-xs text-muted">
            {formatBytes(file.size)} · {srcW}×{srcH}px{transparent ? " · has transparency" : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={() => replaceInput.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-slate-50">
            <ImagePlus className="h-4 w-4" /> <span className="hidden min-[380px]:inline">Change image</span>
            <span className="sr-only min-[380px]:hidden">Change image</span>
          </button>
          <button type="button" onClick={onBatch} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-slate-50" title="Resize several images at once">
            <Images className="h-4 w-4" /> <span className="hidden min-[380px]:inline">Batch resize</span>
            <span className="sr-only min-[380px]:hidden">Batch resize</span>
          </button>
        </div>
        <ReplaceInput inputRef={replaceInput} onFile={onReplace} />
      </div>

      <div className="grid gap-3 lg:h-[min(76vh,680px)] lg:grid-cols-[5.25rem_minmax(0,1fr)_19rem] lg:grid-rows-[minmax(0,1fr)]">
        {/* ── Preview (first on mobile) ── */}
        <div className="sticky top-[4.25rem] z-20 -mx-1 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-slate-100 shadow-sm [@media(max-height:640px)]:static lg:static lg:col-start-2 lg:row-start-1 lg:mx-0">
          <div className="flex min-w-0 items-center gap-1 border-b border-line bg-white px-1.5 py-1">
            <IconButton label="Zoom out" onClick={() => zoomBy(-1)} disabled={cropping}>
              <ZoomOut className="h-4 w-4" />
            </IconButton>
            <button
              type="button"
              onClick={() => setZoom(1)}
              disabled={cropping}
              className="h-8 min-w-[3.25rem] rounded-md px-1 text-xs font-semibold tabular-nums text-ink hover:bg-slate-100 disabled:opacity-50"
              title="Actual size (100%)"
            >
              {Math.round(scale * 100)}%
            </button>
            <IconButton label="Zoom in" onClick={() => zoomBy(1)} disabled={cropping}>
              <ZoomIn className="h-4 w-4" />
            </IconButton>
            <IconButton label="Fit to screen" onClick={() => setZoom(null)} disabled={cropping} active={zoom === null && !cropping}>
              <Maximize className="h-4 w-4" />
            </IconButton>
            <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
            <button
              type="button"
              aria-pressed={compare}
              onClick={() => setCompare((c) => !c)}
              disabled={cropping}
              className={`inline-flex h-8 min-w-0 items-center gap-1.5 rounded-md px-2 text-xs font-semibold disabled:opacity-50 ${compare ? "bg-brand-50 text-brand-700" : "text-ink hover:bg-slate-100"}`}
              title="Compare with the original colours"
            >
              <Eye className="h-4 w-4" /> <span className="hidden min-[400px]:inline">{compare ? "Showing original" : "Compare"}</span>
            </button>
            <button type="button" onClick={resetPreview} className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted hover:bg-slate-100 hover:text-ink" title="Reset zoom and view">
              <RotateCcw className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Reset view</span>
            </button>
          </div>
          <div ref={viewport} className="relative h-[min(34vh,340px)] min-h-[170px] sm:h-[min(40vh,380px)] overflow-auto overscroll-contain lg:h-auto lg:min-h-0 lg:flex-1" aria-label="Image preview">
            <div className="flex min-h-full min-w-full" style={{ padding: pad / 2 }}>
              <div className="relative m-auto shrink-0" style={{ width: Math.max(1, dispW * scale), height: Math.max(1, dispH * scale) }}>
                <canvas ref={canvasRef} className={`block h-full w-full ${matte ? "" : "checker"} shadow-[0_1px_8px_rgb(15_23_42/0.18)]`} aria-label={cropping ? "Image to crop" : "Edited image preview"} role="img" />
                {cropping && draft && <CropOverlay W={g.oW} H={g.oH} rect={draft.rect} ratio={ratioValue(draft, g)} onChange={(rect) => setDraft({ ...draft, rect })} />}
              </div>
            </div>
            {(problem || renderError) && (
              <div className="absolute inset-x-3 top-3">
                <Alert tone="warning">{problem ?? renderError}</Alert>
              </div>
            )}
            {compare && !cropping && (
              <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-ink/80 px-2 py-1 text-[0.7rem] font-semibold text-white">Original colours</span>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 border-t border-line bg-white px-3 py-1.5 text-[0.7rem] sm:flex sm:flex-wrap sm:items-center sm:gap-x-4">
            <Info label="Original" value={`${srcW}×${srcH} · ${formatBytes(file.size)}`} />
            <Info label="Output" value={`${g.outW}×${g.outH}px`} strong />
            <Info label="Format" value={format.toUpperCase()} />
            <Info label="Est. size" value={problem ? "—" : estimateText} />
          </dl>
        </div>

        {/* ── Tool rail ── */}
        <nav aria-label="Editing tools" className="min-w-0 lg:col-start-1 lg:row-start-1 lg:overflow-y-auto">
          <ul ref={toolStrip} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] lg:mx-0 lg:grid lg:gap-1 lg:overflow-visible lg:p-0">
            {TOOLS.map(({ id, label, Icon }) => {
              const active = tool === id;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    data-tool={id}
                    onClick={() => selectTool(id)}
                    aria-pressed={active}
                    className={`flex h-[3.75rem] w-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl border text-[0.7rem] font-semibold transition-colors lg:h-[3.6rem] lg:w-full ${
                      active ? "border-brand bg-brand text-white shadow-sm" : "border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    <span className="max-w-full truncate px-0.5">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ── Settings panel ── */}
        <section aria-labelledby="ed-panel-title" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white lg:col-start-3 lg:row-start-1">
          <div className="flex min-w-0 items-center gap-2 border-b border-line px-4 py-2.5">
            <activeTool.Icon className="h-4 w-4 text-brand" aria-hidden="true" />
            <h3 id="ed-panel-title" className="min-w-0 flex-1 truncate font-bold text-ink">
              {activeTool.title}
            </h3>
            {tool !== "crop" && (
              <button
                type="button"
                onClick={() => update((st) => resetTool(tool, st, srcW, srcH))}
                disabled={!toolChanged}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset tool
              </button>
            )}
            <button
              type="button"
              onClick={() => setPanelOpen((o) => !o)}
              aria-expanded={panelOpen}
              className="inline-flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-semibold text-muted hover:bg-slate-100 lg:hidden"
            >
              {panelOpen ? "Hide" : "Show"}
            </button>
          </div>
          <div className={`min-h-0 flex-1 overflow-y-auto p-4 ${panelOpen ? "" : "hidden lg:block"}`}>
            {tool === "crop" && draft && (
              <CropPanel
                g={g}
                draft={draft}
                setDraft={setDraft}
                dirty={draftDirty}
                onApply={() => {
                  commitDraft(draft);
                  leaveCrop();
                }}
                onCancel={leaveCrop}
              />
            )}
            {tool === "resize" && <ResizePanel {...panelProps} />}
            {tool === "rotate" && <RotatePanel {...panelProps} />}
            {tool === "flip" && <FlipPanel {...panelProps} />}
            {tool === "border" && <BorderPanel {...panelProps} />}
            {tool === "corners" && <CornersPanel {...panelProps} />}
            {tool === "filters" && <FiltersPanel {...panelProps} thumbs={thumbs} />}
            {tool === "adjust" && <AdjustPanel {...panelProps} />}
            {tool === "background" && <BackgroundPanel {...panelProps} transparent={transparent} />}
          </div>
        </section>
      </div>

      {/* ── Action bar (sticks to the bottom of the screen on phones) ── */}
      <div className="sticky bottom-0 z-20 -mx-1 flex min-w-0 flex-wrap items-center gap-2 rounded-2xl border border-line bg-white/95 p-2 shadow-[0_-4px_16px_-8px_rgb(15_23_42/0.18)] backdrop-blur lg:static lg:mx-0 lg:shadow-none">
        <div className="flex gap-1">
          <IconButton label="Undo (Ctrl+Z)" onClick={() => { setDraft(null); if (tool === "crop") setTool("resize"); undo(); }} disabled={!canUndo} large>
            <Undo2 className="h-5 w-5" />
          </IconButton>
          <IconButton label="Redo (Ctrl+Shift+Z)" onClick={() => { setDraft(null); if (tool === "crop") setTool("resize"); redo(); }} disabled={!canRedo} large>
            <Redo2 className="h-5 w-5" />
          </IconButton>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(null);
            if (tool === "crop") setTool("resize");
            update(() => DEFAULT_STATE);
          }}
          disabled={JSON.stringify(s) === JSON.stringify(DEFAULT_STATE)}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" /> <span>Reset all</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (tool === "crop" && draft && draftDirty) {
              commitDraft(draft);
              leaveCrop();
            }
            setExportOpen(true);
          }}
          disabled={Boolean(problem)}
          className="ml-auto inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl bg-brand px-4 font-semibold text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 sm:px-6"
        >
          <Download className="h-5 w-5" aria-hidden="true" /> <span className="truncate">Download image</span>
        </button>
      </div>

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        levels={levels}
        state={s}
        geom={g}
        file={file}
        format={format}
        setFormat={(f) => {
          setFormat(f);
          if (f !== "png") setQuality(getSettings()[f === "webp" ? "webpQuality" : "jpgQuality"]);
        }}
        quality={quality}
        setQuality={setQuality}
      />
    </div>
  );
}

function Info({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex min-w-0 items-baseline gap-1.5">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className={`min-w-0 truncate tabular-nums ${strong ? "font-bold text-brand-700" : "font-semibold text-ink"}`}>{value}</dd>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  active,
  large,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  large?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid shrink-0 place-items-center rounded-md transition-colors disabled:opacity-40 ${large ? "h-11 w-11 rounded-xl border border-line bg-white hover:bg-slate-50" : "h-8 w-8"} ${
        active ? "bg-brand-50 text-brand-700" : "text-ink hover:bg-slate-100"
      }`}
    >
      {children}
    </button>
  );
}

function ReplaceInput({ inputRef, onFile }: { inputRef: React.RefObject<HTMLInputElement | null>; onFile: (f: File) => void }) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={EDITOR_ACCEPT}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) onFile(f);
      }}
    />
  );
}

export const EDITOR_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.bmp,.avif,image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif";
