"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { CropRect } from "./state";

type Handle = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const HANDLES: { h: Exclude<Handle, "move">; style: React.CSSProperties; cursor: string }[] = [
  { h: "nw", style: { left: 0, top: 0 }, cursor: "nwse-resize" },
  { h: "ne", style: { left: "100%", top: 0 }, cursor: "nesw-resize" },
  { h: "sw", style: { left: 0, top: "100%" }, cursor: "nesw-resize" },
  { h: "se", style: { left: "100%", top: "100%" }, cursor: "nwse-resize" },
  { h: "n", style: { left: "50%", top: 0 }, cursor: "ns-resize" },
  { h: "s", style: { left: "50%", top: "100%" }, cursor: "ns-resize" },
  { h: "w", style: { left: 0, top: "50%" }, cursor: "ew-resize" },
  { h: "e", style: { left: "100%", top: "50%" }, cursor: "ew-resize" },
];

/**
 * Pure crop maths in image pixels. `dx`/`dy` are the pointer movement converted to image
 * pixels, so the result is exact however small the preview is drawn.
 */
export function dragCrop(start: CropRect, handle: Handle, dx: number, dy: number, ratio: number | null, W: number, H: number, min: number): CropRect {
  if (handle === "move") {
    return { ...start, x: Math.max(0, Math.min(W - start.w, start.x + dx)), y: Math.max(0, Math.min(H - start.h, start.y + dy)) };
  }
  const l0 = start.x;
  const t0 = start.y;
  const r0 = start.x + start.w;
  const b0 = start.y + start.h;

  if (handle.length === 2) {
    // Corner: the opposite corner stays fixed.
    const west = handle.includes("w");
    const north = handle.includes("n");
    const ax = west ? r0 : l0;
    const ay = north ? b0 : t0;
    const px = (west ? l0 : r0) + dx;
    const py = (north ? t0 : b0) + dy;
    const maxW = west ? ax : W - ax;
    const maxH = north ? ay : H - ay;
    let w = Math.max(min, west ? ax - px : px - ax);
    let h = Math.max(min, north ? ay - py : py - ay);
    if (ratio) {
      w = Math.max(w, h * ratio);
      w = Math.min(w, maxW, maxH * ratio);
      h = w / ratio;
    } else {
      w = Math.min(w, maxW);
      h = Math.min(h, maxH);
    }
    return { x: west ? ax - w : ax, y: north ? ay - h : ay, w, h };
  }

  if (handle === "e" || handle === "w") {
    const west = handle === "w";
    const ax = west ? r0 : l0;
    const maxW = west ? ax : W - ax;
    let w = Math.max(min, west ? r0 - (l0 + dx) : r0 + dx - l0);
    if (!ratio) {
      w = Math.min(w, maxW);
      return { x: west ? ax - w : ax, y: t0, w, h: start.h };
    }
    const cy = t0 + start.h / 2;
    const maxH = 2 * Math.min(cy, H - cy);
    w = Math.min(w, maxW, maxH * ratio);
    const h = w / ratio;
    return { x: west ? ax - w : ax, y: cy - h / 2, w, h };
  }

  const north = handle === "n";
  const ay = north ? b0 : t0;
  const maxH = north ? ay : H - ay;
  let h = Math.max(min, north ? b0 - (t0 + dy) : b0 + dy - t0);
  if (!ratio) {
    h = Math.min(h, maxH);
    return { x: l0, y: north ? ay - h : ay, w: start.w, h };
  }
  const cx = l0 + start.w / 2;
  const maxW = 2 * Math.min(cx, W - cx);
  h = Math.min(h, maxH, maxW / ratio);
  const w = h * ratio;
  return { x: cx - w / 2, y: north ? ay - h : ay, w, h };
}

/** Largest rectangle with `ratio` that fits the image, centred on `around` where possible. */
export function fitRatio(ratio: number | null, W: number, H: number, around?: CropRect): CropRect {
  if (!ratio) return around ?? { x: 0, y: 0, w: W, h: H };
  const w = Math.min(W, H * ratio);
  const h = w / ratio;
  const cx = around ? around.x + around.w / 2 : W / 2;
  const cy = around ? around.y + around.h / 2 : H / 2;
  return { x: Math.max(0, Math.min(W - w, cx - w / 2)), y: Math.max(0, Math.min(H - h, cy - h / 2)), w, h };
}

export function CropOverlay({
  W,
  H,
  rect,
  ratio,
  onChange,
}: {
  W: number;
  H: number;
  rect: CropRect;
  ratio: number | null;
  onChange: (r: CropRect) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; start: CropRect; px: number; py: number; sx: number; sy: number; id: number } | null>(null);

  const down = (handle: Handle) => (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const box = ref.current?.getBoundingClientRect();
    if (!box || !box.width || !box.height) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety; dragging still works without it */
    }
    drag.current = { handle, start: rect, px: e.clientX, py: e.clientY, sx: W / box.width, sy: H / box.height, id: e.pointerId };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const min = Math.max(4, 28 * d.sx);
    onChange(dragCrop(d.start, d.handle, (e.clientX - d.px) * d.sx, (e.clientY - d.py) * d.sy, ratio, W, H, Math.min(min, W, H)));
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };
  const key = (e: KeyboardEvent) => {
    const step = (e.shiftKey ? 10 : 1) * Math.max(1, Math.round(W / 400));
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    onChange(dragCrop(rect, "move", d[0], d[1], ratio, W, H, 1));
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const l = pct(rect.x, W);
  const t = pct(rect.y, H);
  const w = pct(rect.w, W);
  const h = pct(rect.h, H);
  const r = pct(rect.x + rect.w, W);
  const b = pct(rect.y + rect.h, H);

  return (
    <div ref={ref} className="absolute inset-0 select-none" style={{ touchAction: "none" }}>
      {/* Dim everything outside the crop. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-slate-950/55" style={{ height: t }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-slate-950/55" style={{ top: b }} />
      <div className="pointer-events-none absolute left-0 bg-slate-950/55" style={{ top: t, height: h, width: l }} />
      <div className="pointer-events-none absolute right-0 bg-slate-950/55" style={{ top: t, height: h, left: r }} />

      <div
        role="group"
        tabIndex={0}
        aria-label={`Crop area ${Math.round(rect.w)} by ${Math.round(rect.h)} pixels. Drag to move, drag the handles to resize, or use the arrow keys.`}
        onKeyDown={key}
        onPointerDown={down("move")}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="absolute cursor-move outline-none ring-2 ring-white focus-visible:ring-brand"
        style={{ left: l, top: t, width: w, height: h, boxShadow: "0 0 0 1px rgb(15 23 42 / 0.6)" }}
      >
        {/* Rule-of-thirds guides */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 left-1/3 w-px bg-white/50" />
          <div className="absolute inset-y-0 left-2/3 w-px bg-white/50" />
          <div className="absolute inset-x-0 top-1/3 h-px bg-white/50" />
          <div className="absolute inset-x-0 top-2/3 h-px bg-white/50" />
        </div>
        {HANDLES.map(({ h: hd, style, cursor }) => (
          <span
            key={hd}
            onPointerDown={down(hd)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className="absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center"
            style={{ ...style, cursor }}
            aria-hidden="true"
          >
            <span className={`block rounded-[3px] border-2 border-brand bg-white shadow ${hd.length === 2 ? "h-3.5 w-3.5" : hd === "n" || hd === "s" ? "h-2 w-5" : "h-5 w-2"}`} />
          </span>
        ))}
      </div>
    </div>
  );
}
