"use client";

import { ChevronLeft, ChevronRight, GripVertical, Loader2 } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { renderPage } from "@/lib/pdf";
import { clamp, type NBox } from "./_interactive";

export interface StageInfo {
  /** Displayed (rotated) page size in PDF points. */
  widthPt: number;
  heightPt: number;
  /** Displayed size in CSS pixels. */
  displayWidth: number;
  displayHeight: number;
  /** CSS pixels per PDF point at the current display size. */
  pxPerPt: number;
}

export type StageMode = "none" | "place" | "draw";

const MAX_RENDER_PX = 3000;

/**
 * Page viewer with an overlay layer in normalised page coordinates.
 * - "place": a tap/click calls onPlace with the point.
 * - "draw": dragging draws a rectangle (onDraw); a plain tap calls onPlace if given.
 * - "none": tapping the empty page calls onBackgroundTap (e.g. to deselect).
 */
export function PageStage({
  pdf,
  page,
  onPageChange,
  mode = "none",
  onPlace,
  onDraw,
  onBackgroundTap,
  drawClassName = "border-2 border-dashed border-brand bg-brand/10",
  pageLabel,
  children,
}: {
  pdf: PDFDocumentProxy;
  page: number;
  onPageChange: (page: number) => void;
  mode?: StageMode;
  onPlace?: (pt: { x: number; y: number }, info: StageInfo) => void;
  onDraw?: (box: NBox, info: StageInfo) => void;
  onBackgroundTap?: () => void;
  drawClassName?: string;
  pageLabel?: (page: number) => ReactNode;
  children?: (info: StageInfo) => ReactNode;
}) {
  const numPages = pdf.numPages;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [size, setSize] = useState<{ w: number; h: number; page: number } | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [draft, setDraft] = useState<NBox | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; sx: number; sy: number; rect: DOMRect; moved: boolean } | null>(null);

  // Track the displayed width.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      setWidth((prev) => (Math.abs(prev - w) >= 2 ? w : prev));
    });
    ro.observe(el);
    setWidth(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);

  // Page size (in points, rotation applied).
  useEffect(() => {
    let alive = true;
    pdf
      .getPage(page)
      .then((p) => {
        if (!alive) return;
        const vp = p.getViewport({ scale: 1 });
        setSize({ w: vp.width, h: vp.height, page });
      })
      .catch(() => alive && setRenderError("This page could not be read."));
    return () => {
      alive = false;
    };
  }, [pdf, page]);

  // Render at a resolution matching the displayed width (debounced while resizing).
  useEffect(() => {
    if (!size || size.page !== page || width < 10) return;
    let alive = true;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      setRenderError(null);
      try {
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        const scale = Math.min((width * dpr) / size.w, MAX_RENDER_PX / Math.max(size.w, size.h));
        const { canvas } = await renderPage(pdf, page, Math.max(0.1, scale));
        if (!alive || !canvasRef.current) return;
        const target = canvasRef.current;
        target.width = canvas.width;
        target.height = canvas.height;
        target.getContext("2d")!.drawImage(canvas, 0, 0);
      } catch {
        if (alive) setRenderError("This page could not be rendered.");
      } finally {
        if (alive) setRendering(false);
      }
    }, 80);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [pdf, page, size, width]);

  const ready = size && size.page === page;
  const displayWidth = width;
  const displayHeight = ready ? (width * size.h) / size.w : 0;
  const info: StageInfo | null = ready
    ? { widthPt: size.w, heightPt: size.h, displayWidth, displayHeight, pxPerPt: width / size.w }
    : null;

  const point = (e: PointerEvent, rect: DOMRect) => ({
    x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
    y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
  });

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || !info) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const p = point(e, rect);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: p.x, sy: p.y, rect, moved: false };
    if (mode === "draw") e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 4) g.moved = true;
    if (mode === "draw" && g.moved) {
      const p = point(e, g.rect);
      setDraft({ x: Math.min(g.sx, p.x), y: Math.min(g.sy, p.y), w: Math.abs(p.x - g.sx), h: Math.abs(p.y - g.sy) });
    }
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || !info) return;
    gesture.current = null;
    const box = draft;
    setDraft(null);
    if (mode === "draw" && g.moved && box) {
      if (box.w * g.rect.width >= 4 && box.h * g.rect.height >= 4) onDraw?.(box, info);
      return;
    }
    if (g.moved) return;
    if ((mode === "place" || mode === "draw") && onPlace) onPlace({ x: g.sx, y: g.sy }, info);
    else onBackgroundTap?.();
  };
  const onCancel = () => {
    gesture.current = null;
    setDraft(null);
  };

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-ink hover:bg-slate-50 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="min-w-[6.5rem] text-center text-sm font-semibold text-ink" aria-live="polite">
            Page {page} of {numPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(numPages, page + 1))}
            disabled={page >= numPages}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-white text-ink hover:bg-slate-50 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        {pageLabel && <div className="text-xs text-muted">{pageLabel(page)}</div>}
      </div>

      <div ref={wrapRef} className="w-full rounded-xl border border-line bg-slate-100 p-0">
        <div
          className="relative w-full overflow-hidden bg-white shadow-sm"
          style={{ aspectRatio: ready ? `${size.w} / ${size.h}` : "1 / 1.414" }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-label={`Preview of page ${page}`} />
          {rendering && (
            <span className="pointer-events-none absolute right-2 top-2 z-20 rounded-full bg-white/90 p-1.5 shadow">
              <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
            </span>
          )}
          {renderError && <p className="absolute inset-x-0 top-1/3 text-center text-sm text-danger">{renderError}</p>}
          <div
            ref={overlayRef}
            data-stage-overlay=""
            className={`absolute inset-0 select-none ${mode === "none" ? "" : "cursor-crosshair"}`}
            style={{ touchAction: mode === "draw" ? "none" : "manipulation" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
          >
            {info && children?.(info)}
            {draft && (
              <div
                className={`pointer-events-none absolute ${drawClassName}`}
                style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, width: `${draft.w * 100}%`, height: `${draft.h * 100}%` }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ItemPos {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

/**
 * An overlay item positioned in normalised coordinates. Drag to move (mouse, touch or pen),
 * optional bottom-right handle to resize, arrow keys to nudge when focused.
 */
export function StageItem({
  pos,
  onChange,
  selected,
  onSelect,
  onTap,
  resizable = false,
  keepAspect = false,
  grip = false,
  label,
  className = "",
  children,
}: {
  pos: ItemPos;
  onChange: (pos: ItemPos) => void;
  selected: boolean;
  onSelect: () => void;
  /** Called on a tap (pointer down + up without dragging). */
  onTap?: () => void;
  resizable?: boolean;
  keepAspect?: boolean;
  /** Show an external grip handle for moving (useful when the body is an input). */
  grip?: boolean;
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const drag = useRef<{
    kind: "move" | "resize";
    id: number;
    cx: number;
    cy: number;
    start: ItemPos;
    rw: number;
    rh: number;
    moved: boolean;
  } | null>(null);
  const MIN = 0.01;

  const begin = (e: PointerEvent<HTMLElement>, kind: "move" | "resize") => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation();
    const overlay = (e.currentTarget as HTMLElement).closest("[data-stage-overlay]");
    if (!overlay) return;
    const rect = overlay.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, id: e.pointerId, cx: e.clientX, cy: e.clientY, start: { ...pos }, rw: rect.width, rh: rect.height, moved: false };
    if (!selected) onSelect();
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    e.stopPropagation();
    const dxPx = e.clientX - d.cx;
    const dyPx = e.clientY - d.cy;
    if (!d.moved && Math.hypot(dxPx, dyPx) < 3) return;
    d.moved = true;
    const dx = dxPx / d.rw;
    const dy = dyPx / d.rh;
    const s = d.start;
    if (d.kind === "move") {
      const w = s.w ?? 0.02;
      const h = s.h ?? 0.02;
      onChange({ ...s, x: clamp(s.x + dx, 0, 1 - w), y: clamp(s.y + dy, 0, 1 - h) });
    } else {
      const sw = s.w ?? 0.1;
      const sh = s.h ?? 0.1;
      let w = clamp(sw + dx, MIN, 1 - s.x);
      let h = clamp(sh + dy, MIN, 1 - s.y);
      if (keepAspect) {
        const ratio = (sw * d.rw) / (sh * d.rh); // displayed width / height
        h = (w * d.rw) / ratio / d.rh;
        if (s.y + h > 1) {
          h = 1 - s.y;
          w = (h * d.rh * ratio) / d.rw;
        }
      }
      onChange({ ...s, w, h });
    }
  };
  const end = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    e.stopPropagation();
    drag.current = null;
    if (!d.moved && d.kind === "move") onTap?.();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = e.shiftKey ? 0.05 : 0.005;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const delta = map[e.key];
    if (delta) {
      e.preventDefault();
      onChange({ ...pos, x: clamp(pos.x + delta[0], 0, 1 - (pos.w ?? 0.02)), y: clamp(pos.y + delta[1], 0, 1 - (pos.h ?? 0.02)) });
    } else if (e.key === "Enter" && onTap) {
      e.preventDefault();
      onTap();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      onPointerDown={(e) => begin(e, "move")}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onFocus={() => !selected && onSelect()}
      onKeyDown={onKeyDown}
      className={`absolute cursor-move outline-none ${selected ? "z-10 ring-2 ring-brand ring-offset-1" : "hover:ring-1 hover:ring-brand/60"} focus-visible:ring-2 focus-visible:ring-brand ${className}`}
      style={{
        left: `${pos.x * 100}%`,
        top: `${pos.y * 100}%`,
        width: pos.w !== undefined ? `${pos.w * 100}%` : undefined,
        height: pos.h !== undefined ? `${pos.h * 100}%` : undefined,
        touchAction: "none",
      }}
    >
      {children}
      {grip && selected && (
        <span
          onPointerDown={(e) => begin(e, "move")}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          className="absolute -left-6 top-1/2 grid h-6 w-5 -translate-y-1/2 place-items-center rounded bg-brand text-white shadow"
          style={{ touchAction: "none" }}
          aria-hidden="true"
        >
          <GripVertical className="h-4 w-4" />
        </span>
      )}
      {resizable && selected && (
        <span
          onPointerDown={(e) => begin(e, "resize")}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          className="absolute -bottom-2 -right-2 h-5 w-5 cursor-nwse-resize rounded-full border-2 border-white bg-brand shadow"
          style={{ touchAction: "none" }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
