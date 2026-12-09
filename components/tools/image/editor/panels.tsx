"use client";

import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Link2,
  Link2Off,
  RectangleHorizontal,
  RectangleVertical,
  RotateCcw,
  RotateCcwSquare,
  RotateCwSquare,
  Square,
  Undo2,
  X,
} from "lucide-react";
import { Segmented } from "../../shared/Controls";
import { ColorField, NumberField, PanelSection, Slider, Switch, Tile } from "./controls";
import { fitRatio } from "./CropOverlay";
import {
  ADJUST_SPECS,
  CORNER_KEYS,
  DEFAULT_ADJUST,
  DEFAULT_STATE,
  FILTERS,
  flip,
  rotateQuarter,
  type BackgroundType,
  type BorderStyle,
  type CropRect,
  type EditState,
  type ExportFormat,
  type FilterId,
  type FitMode,
  type Geometry,
} from "./state";

export type ToolId = "crop" | "resize" | "rotate" | "flip" | "border" | "corners" | "filters" | "adjust" | "background";

export type Update = (fn: (s: EditState) => EditState, key?: string) => void;

export interface PanelProps {
  s: EditState;
  g: Geometry;
  update: Update;
  format: ExportFormat;
}

/** Undo a single tool's changes (used by "Reset tool"). Geometry-aware for turns and flips. */
export function resetTool(tool: ToolId, s: EditState, srcW: number, srcH: number): EditState {
  switch (tool) {
    case "crop":
      return { ...s, crop: null };
    case "resize":
      return { ...s, resize: DEFAULT_STATE.resize };
    case "rotate": {
      let n = { ...s, angle: 0 };
      for (let i = 0; i < 4 && n.quarter !== 0; i++) n = rotateQuarter(n, -90, srcW, srcH);
      return n;
    }
    case "flip": {
      let n = s;
      if (n.flipH) n = flip(n, "h", srcW, srcH);
      if (n.flipV) n = flip(n, "v", srcW, srcH);
      return n;
    }
    case "border":
      return { ...s, border: DEFAULT_STATE.border };
    case "corners":
      return { ...s, corners: DEFAULT_STATE.corners };
    case "filters":
      return { ...s, filter: "original", filterStrength: 100 };
    case "adjust":
      return { ...s, adjust: DEFAULT_ADJUST };
    case "background":
      return { ...s, background: DEFAULT_STATE.background };
  }
}

/* ───────────── Crop ───────────── */

export type RatioId = "free" | "original" | "1:1" | "4:5" | "16:9" | "4:3" | "3:2" | "9:16" | "custom";

export const RATIOS: { id: RatioId; label: string; sub?: string; r?: number }[] = [
  { id: "free", label: "Freeform" },
  { id: "original", label: "Original" },
  { id: "1:1", label: "Square", sub: "1:1", r: 1 },
  { id: "4:5", label: "Portrait", sub: "4:5", r: 4 / 5 },
  { id: "16:9", label: "Landscape", sub: "16:9", r: 16 / 9 },
  { id: "4:3", label: "Classic", sub: "4:3", r: 4 / 3 },
  { id: "3:2", label: "Photo", sub: "3:2", r: 3 / 2 },
  { id: "9:16", label: "Story", sub: "9:16", r: 9 / 16 },
  { id: "custom", label: "Custom" },
];

export const INSTAGRAM = [
  { label: "Post", w: 1080, h: 1080 },
  { label: "Portrait", w: 1080, h: 1350 },
  { label: "Story / Reel", w: 1080, h: 1920 },
  { label: "Landscape", w: 1080, h: 566 },
];

export interface CropDraft {
  rect: CropRect;
  ratioId: RatioId;
  custom: { w: number; h: number };
  /** Instagram size to apply with the crop, if chosen. */
  target: { w: number; h: number } | null;
}

export function ratioValue(d: Pick<CropDraft, "ratioId" | "custom">, g: Pick<Geometry, "oW" | "oH">): number | null {
  if (d.ratioId === "free") return null;
  if (d.ratioId === "original") return g.oW / g.oH;
  if (d.ratioId === "custom") return d.custom.w > 0 && d.custom.h > 0 ? d.custom.w / d.custom.h : null;
  return RATIOS.find((r) => r.id === d.ratioId)?.r ?? null;
}

export function CropPanel({
  g,
  draft,
  setDraft,
  dirty,
  onApply,
  onCancel,
}: {
  g: Geometry;
  draft: CropDraft;
  setDraft: (d: CropDraft) => void;
  dirty: boolean;
  onApply: () => void;
  onCancel: () => void;
}) {
  const ratio = ratioValue(draft, g);
  const pickRatio = (ratioId: RatioId, custom = draft.custom, target: CropDraft["target"] = null) => {
    const r = ratioValue({ ratioId, custom }, g);
    setDraft({ ...draft, ratioId, custom, target, rect: fitRatio(r, g.oW, g.oH, draft.rect) });
  };
  const setSize = (w: number | null, h: number | null) => {
    let nw = w ?? draft.rect.w;
    let nh = h ?? draft.rect.h;
    if (ratio) {
      if (w !== null) nh = nw / ratio;
      else nw = nh * ratio;
    }
    const k = Math.min(1, g.oW / nw, g.oH / nh);
    nw *= k;
    nh *= k;
    const cx = draft.rect.x + draft.rect.w / 2;
    const cy = draft.rect.y + draft.rect.h / 2;
    setDraft({
      ...draft,
      rect: { w: nw, h: nh, x: Math.max(0, Math.min(g.oW - nw, cx - nw / 2)), y: Math.max(0, Math.min(g.oH - nh, cy - nh / 2)) },
    });
  };
  const setPos = (x: number | null, y: number | null) =>
    setDraft({
      ...draft,
      rect: {
        ...draft.rect,
        x: x === null ? draft.rect.x : Math.max(0, Math.min(g.oW - draft.rect.w, x)),
        y: y === null ? draft.rect.y : Math.max(0, Math.min(g.oH - draft.rect.h, y)),
      },
    });
  /** Portrait ↔ landscape version of the current ratio. */
  const swap = () => {
    if (draft.ratioId === "free" || draft.ratioId === "original" || !ratio) return;
    let w: number;
    let h: number;
    if (draft.ratioId === "custom") {
      w = draft.custom.h;
      h = draft.custom.w;
    } else {
      const [a, b] = (RATIOS.find((r) => r.id === draft.ratioId)?.sub ?? "1:1").split(":").map(Number);
      w = b;
      h = a;
    }
    pickRatio("custom", { w, h }, draft.target ? { w: draft.target.h, h: draft.target.w } : null);
  };

  return (
    <div className="grid gap-5">
      <p className="text-xs leading-relaxed text-muted">Drag the handles to choose exactly what to keep, or drag inside the box to move it. Arrow keys nudge the selection.</p>
      <PanelSection
        title="Aspect ratio"
        action={
          ratio && draft.ratioId !== "original" ? (
            <button type="button" onClick={swap} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-brand-700 hover:bg-brand-50" title="Swap portrait / landscape">
              {ratio >= 1 ? <RectangleVertical className="h-3.5 w-3.5" /> : <RectangleHorizontal className="h-3.5 w-3.5" />} Swap
            </button>
          ) : undefined
        }
      >
        <div className="grid grid-cols-3 gap-1.5">
          {RATIOS.map((r) => (
            <Tile key={r.id} active={draft.ratioId === r.id && !draft.target} onClick={() => pickRatio(r.id)} className="flex-col !gap-0">
              <span>{r.label}</span>
              {r.sub && <span className="text-xs font-medium text-muted">{r.sub}</span>}
            </Tile>
          ))}
        </div>
        {draft.ratioId === "custom" && !draft.target && (
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
            <NumberField label="Ratio width" value={draft.custom.w} min={1} max={9999} onChange={(w) => pickRatio("custom", { ...draft.custom, w })} />
            <span className="pb-2.5 font-bold text-muted">:</span>
            <NumberField label="Ratio height" value={draft.custom.h} min={1} max={9999} onChange={(h) => pickRatio("custom", { ...draft.custom, h })} />
          </div>
        )}
      </PanelSection>

      <PanelSection title="Instagram sizes">
        <div className="grid grid-cols-2 gap-1.5">
          {INSTAGRAM.map((p) => (
            <Tile key={p.label} active={draft.target?.w === p.w && draft.target?.h === p.h} onClick={() => pickRatio("custom", { w: p.w, h: p.h }, { w: p.w, h: p.h })} className="flex-col !gap-0">
              <span>{p.label}</span>
              <span className="text-xs font-medium text-muted">
                {p.w}×{p.h}
              </span>
            </Tile>
          ))}
        </div>
        {draft.target && (
          <p className="text-xs leading-snug text-muted">
            Crops to this shape and resizes the result to exactly {draft.target.w}×{draft.target.h}px when you apply.
          </p>
        )}
      </PanelSection>

      <PanelSection title="Crop size (pixels)">
        <div className="grid grid-cols-2 gap-2">
          <NumberField label="Width" value={Math.round(draft.rect.w)} min={1} max={g.oW} suffix="px" onChange={(w) => setSize(w, null)} />
          <NumberField label="Height" value={Math.round(draft.rect.h)} min={1} max={g.oH} suffix="px" onChange={(h) => setSize(null, h)} />
          <NumberField label="Left (X)" value={Math.round(draft.rect.x)} min={0} max={g.oW} suffix="px" onChange={(x) => setPos(x, null)} />
          <NumberField label="Top (Y)" value={Math.round(draft.rect.y)} min={0} max={g.oH} suffix="px" onChange={(y) => setPos(null, y)} />
        </div>
        <p className="text-xs text-muted">
          Image is {g.oW}×{g.oH}px. Values are in original image pixels.
        </p>
      </PanelSection>

      <div className="grid gap-2">
        <button
          type="button"
          onClick={onApply}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-600"
        >
          <Check className="h-4 w-4" /> Apply crop
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={!dirty}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50"
          >
            <X className="h-4 w-4" /> Cancel
          </button>
          <button
            type="button"
            onClick={() => setDraft({ ...draft, ratioId: "free", target: null, rect: { x: 0, y: 0, w: g.oW, h: g.oH } })}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" /> Reset crop
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Resize ───────────── */

const SIZE_PRESETS = [
  { w: 100, h: 100 },
  { w: 300, h: 300 },
  { w: 500, h: 500 },
  { w: 800, h: 600 },
  { w: 1080, h: 1080 },
  { w: 1920, h: 1080 },
  { w: 1080, h: 1350 },
  { w: 1280, h: 720 },
];

const FITS: { id: FitMode; label: string; text: string }[] = [
  { id: "contain", label: "Contain", text: "Whole image fits inside the size; empty bars use the background (transparent for PNG/WebP)." },
  { id: "cover", label: "Cover", text: "Fills the whole size without stretching; edges that don't fit are trimmed from the centre." },
  { id: "fill", label: "Fill", text: "Stretches the image to exactly this size. Proportions change if the shapes differ." },
  { id: "original", label: "Original size", text: "Keeps the image at its current pixel size, centred on the new canvas (trimmed or padded)." },
  { id: "fit", label: "Fit to canvas", text: "Scales to fit inside the size, then shrinks the canvas to the image — no bars, no stretching." },
];

export function ResizePanel({ s, g, update }: PanelProps) {
  const rz = s.resize;
  const contentW = Math.round(g.rotW);
  const contentH = Math.round(g.rotH);
  const setPixels = (p: Partial<EditState["resize"]>, key = "resize") =>
    update((st) => {
      const cur = st.resize.mode === "pixels" ? st.resize : { ...st.resize, mode: "pixels" as const, width: g.boxW, height: g.boxH };
      return { ...st, resize: { ...cur, ...p, mode: "pixels" } };
    }, key);
  const ratio = g.rotW / g.rotH;
  const shapeDiffers = rz.mode === "pixels" && !rz.lock && Math.abs(rz.width / Math.max(1, rz.height) - ratio) > 0.005;

  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas p-3 text-center">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">Current</p>
          <p className="text-sm font-bold tabular-nums text-ink">
            {contentW}×{contentH}
          </p>
        </div>
        <div className="min-w-0 border-l border-line">
          <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted">Output</p>
          <p className="text-sm font-bold tabular-nums text-brand-700">
            {g.outW}×{g.outH}
          </p>
        </div>
      </div>

      <Segmented
        label="Resize mode"
        size="sm"
        value={rz.mode}
        onChange={(mode) =>
          update((st) => ({
            ...st,
            resize:
              mode === "pixels"
                ? { ...st.resize, mode, width: st.resize.width || contentW, height: st.resize.height || contentH }
                : { ...st.resize, mode },
          }))
        }
        options={[
          { value: "none", label: "Original" },
          { value: "pixels", label: "Pixels" },
          { value: "percent", label: "Percent" },
        ]}
      />

      {rz.mode === "none" && <p className="text-xs leading-relaxed text-muted">The image keeps its current size ({contentW}×{contentH}px, after cropping and rotation). Choose Pixels or Percent to change it.</p>}

      {rz.mode === "pixels" && (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
            <NumberField
              label="Width"
              suffix="px"
              value={rz.width || g.boxW}
              max={8192}
              onChange={(w) => setPixels({ width: w, height: rz.lock ? Math.max(1, Math.round(w / ratio)) : rz.height }, "resize-w")}
            />
            <button
              type="button"
              onClick={() => setPixels({ lock: !rz.lock, height: !rz.lock ? Math.max(1, Math.round((rz.width || g.boxW) / ratio)) : rz.height })}
              aria-pressed={rz.lock}
              className={`mb-0.5 grid h-10 w-10 place-items-center rounded-lg border ${rz.lock ? "border-brand-200 bg-brand-50 text-brand-700" : "border-line bg-white text-muted"}`}
              aria-label={rz.lock ? "Aspect ratio locked" : "Aspect ratio unlocked"}
              title={rz.lock ? "Maintain aspect ratio: on" : "Maintain aspect ratio: off"}
            >
              {rz.lock ? <Link2 className="h-4 w-4" /> : <Link2Off className="h-4 w-4" />}
            </button>
            <NumberField
              label="Height"
              suffix="px"
              value={rz.lock ? g.boxH : rz.height || g.boxH}
              max={8192}
              onChange={(h) => setPixels(rz.lock ? { width: Math.max(1, Math.round(h * ratio)), height: h } : { height: h }, "resize-h")}
            />
          </div>
          <Switch
            label="Maintain aspect ratio"
            checked={rz.lock}
            onChange={(lock) => setPixels({ lock, height: lock ? Math.max(1, Math.round((rz.width || g.boxW) / ratio)) : rz.height })}
            hint={rz.lock ? "Change either side and the other follows." : "Set any width and height; choose how the image fits below."}
          />
          <PanelSection title="Presets">
            <div className="grid grid-cols-2 gap-1.5 min-[400px]:grid-cols-4 lg:grid-cols-2">
              {SIZE_PRESETS.map((p) => (
                <Tile
                  key={`${p.w}x${p.h}`}
                  active={rz.mode === "pixels" && !rz.lock && rz.width === p.w && rz.height === p.h}
                  onClick={() => setPixels({ width: p.w, height: p.h, lock: false })}
                  className="font-mono"
                >
                  {p.w}×{p.h}
                </Tile>
              ))}
            </div>
          </PanelSection>
        </>
      )}

      {rz.mode === "percent" && (
        <div className="grid gap-3">
          <Slider label="Scale" value={rz.percent} min={1} max={400} def={100} unit="%" onChange={(percent) => update((st) => ({ ...st, resize: { ...st.resize, percent } }), "resize-pct")} />
          <div className="flex flex-wrap gap-1.5">
            {[25, 50, 75, 150, 200].map((p) => (
              <Tile key={p} active={rz.percent === p} onClick={() => update((st) => ({ ...st, resize: { ...st.resize, percent: p } }))} className="flex-1">
                {p}%
              </Tile>
            ))}
          </div>
        </div>
      )}

      <PanelSection title="Fit">
        <div role="radiogroup" aria-label="Image fit" className="grid gap-1.5">
          {FITS.map((f) => {
            const active = rz.fit === f.id;
            const usable = rz.mode === "pixels" && !rz.lock;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!usable}
                onClick={() => setPixels({ fit: f.id })}
                className={`rounded-lg border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${active ? "border-brand bg-brand-50" : "border-line bg-white hover:border-brand-200"}`}
              >
                <span className={`block text-sm font-semibold ${active ? "text-brand-700" : "text-ink"}`}>{f.label}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">{f.text}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs leading-snug text-muted">
          {rz.mode === "pixels" && !rz.lock
            ? shapeDiffers
              ? "Your size has a different shape from the image, so the fit decides what happens."
              : "Your size has the same shape as the image, so every fit looks the same."
            : "Fit applies when you set Pixels with “Maintain aspect ratio” off and the new shape differs from the image."}
        </p>
      </PanelSection>
    </div>
  );
}

/* ───────────── Rotate & Flip ───────────── */

export function RotatePanel({ s, g, update }: PanelProps) {
  const turn = (deg: 90 | -90 | 180) => update((st) => rotateQuarter(st, deg, g.srcW, g.srcH));
  return (
    <div className="grid gap-5">
      <PanelSection title="Quick rotate">
        <div className="grid grid-cols-3 gap-1.5">
          <Tile onClick={() => turn(-90)} className="flex-col">
            <RotateCcwSquare className="h-5 w-5" /> Left 90°
          </Tile>
          <Tile onClick={() => turn(90)} className="flex-col">
            <RotateCwSquare className="h-5 w-5" /> Right 90°
          </Tile>
          <Tile onClick={() => turn(180)} className="flex-col">
            <Undo2 className="h-5 w-5" /> 180°
          </Tile>
        </div>
      </PanelSection>
      <PanelSection title="Custom angle">
        <Slider label="Angle" value={s.angle} min={-180} max={180} step={0.5} def={0} unit="°" onChange={(angle) => update((st) => ({ ...st, angle }), "angle")} />
        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor="ed-angle" className="text-xs font-semibold text-ink">
            Exact angle
          </label>
          <input
            id="ed-angle"
            type="number"
            step={0.5}
            min={-180}
            max={180}
            value={s.angle}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) update((st) => ({ ...st, angle: Math.max(-180, Math.min(180, v)) }), "angle");
            }}
            className="field !w-24 tabular-nums"
          />
          <span className="text-xs text-muted">degrees</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[-45, -15, -5, 5, 15, 45].map((a) => (
            <Tile key={a} onClick={() => update((st) => ({ ...st, angle: Math.max(-180, Math.min(180, st.angle + a)) }))} className="flex-1 font-mono">
              {a > 0 ? `+${a}` : a}°
            </Tile>
          ))}
        </div>
        <Segmented
          label="Rotation corners"
          size="sm"
          value={s.angleMode}
          onChange={(angleMode) => update((st) => ({ ...st, angleMode }))}
          options={[
            { value: "expand", label: "Expand canvas" },
            { value: "fit", label: "Crop to fit" },
          ]}
        />
        <p className="text-xs leading-snug text-muted">
          {s.angleMode === "expand"
            ? "The canvas grows so nothing is cut off; the new corners show the background (transparent for PNG/WebP)."
            : "Zooms in to the largest straight rectangle, so there are no empty corners."}
        </p>
      </PanelSection>
    </div>
  );
}

export function FlipPanel({ s, g, update }: PanelProps) {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-1.5">
        <Tile active={s.flipH} onClick={() => update((st) => flip(st, "h", g.srcW, g.srcH))} className="min-h-20 flex-col">
          <FlipHorizontal2 className="h-6 w-6" /> Flip horizontal
        </Tile>
        <Tile active={s.flipV} onClick={() => update((st) => flip(st, "v", g.srcW, g.srcH))} className="min-h-20 flex-col">
          <FlipVertical2 className="h-6 w-6" /> Flip vertical
        </Tile>
      </div>
      <p className="text-xs leading-relaxed text-muted">Horizontal mirrors left and right (like a selfie camera). Vertical turns the image upside down as a mirror image. Each click toggles the flip.</p>
    </div>
  );
}

/* ───────────── Border & Corners ───────────── */

const BORDER_STYLES: { id: BorderStyle; label: string; css: string }[] = [
  { id: "solid", label: "Solid", css: "solid" },
  { id: "dashed", label: "Dashed", css: "dashed" },
  { id: "dotted", label: "Dotted", css: "dotted" },
  { id: "double", label: "Double", css: "double" },
];

const SWATCHES = ["#ffffff", "#202124", "#e53935", "#b71c1c", "#f59e0b", "#198754", "#2563eb", "#ec4899"];

function Swatches({ value, onPick }: { value: string; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Quick colours">
      {SWATCHES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value.toLowerCase() === c}
          aria-label={c}
          onClick={() => onPick(c)}
          className={`h-8 w-8 rounded-full border border-slate-300 transition-transform hover:scale-110 ${value.toLowerCase() === c ? "ring-2 ring-brand ring-offset-2" : ""}`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

export function BorderPanel({ s, g, update }: PanelProps) {
  const b = s.border;
  const set = (p: Partial<EditState["border"]>, key?: string) => update((st) => ({ ...st, border: { ...st.border, ...p, enabled: p.enabled ?? true } }), key);
  const maxW = Math.max(20, Math.min(400, Math.floor(Math.min(g.boxW, g.boxH) / 3)));
  return (
    <div className="grid gap-5">
      <Switch label="Add border" checked={b.enabled} onChange={(enabled) => set({ enabled })} hint="Shown in the preview and saved in the download." />
      <div className={`grid gap-5 ${b.enabled ? "" : "opacity-60"}`}>
        <PanelSection title="Style">
          <div className="grid grid-cols-2 gap-1.5">
            {BORDER_STYLES.map((st) => (
              <Tile key={st.id} active={b.enabled && b.style === st.id} onClick={() => set({ style: st.id })} className="flex-col">
                <span className="block h-0 w-10" style={{ borderTop: `${st.id === "double" ? 4 : 3}px ${st.css} currentColor` }} aria-hidden="true" />
                {st.label}
              </Tile>
            ))}
          </div>
        </PanelSection>
        <PanelSection title="Size & colour">
          <Slider label="Thickness" value={Math.min(b.width, maxW)} min={1} max={maxW} def={12} unit=" px" onChange={(width) => set({ width }, "border-w")} />
          <ColorField label="Colour" value={b.color} onChange={(color) => set({ color }, "border-c")} />
          <Swatches value={b.color} onPick={(color) => set({ color })} />
          <Slider label="Opacity" value={b.opacity} min={5} max={100} def={100} unit="%" onChange={(opacity) => set({ opacity }, "border-o")} />
        </PanelSection>
        <PanelSection title="Placement">
          <Segmented
            label="Border placement"
            size="sm"
            value={b.placement}
            onChange={(placement) => set({ placement })}
            options={[
              { value: "inside", label: "Inside image" },
              { value: "outside", label: "Outside image" },
            ]}
          />
          <p className="text-xs leading-snug text-muted">
            {b.placement === "inside" ? "Drawn over the edge of the image; output size stays the same." : `Adds ${b.width}px on every side, so the output grows by ${b.width * 2}px each way.`}
          </p>
        </PanelSection>
      </div>
    </div>
  );
}

export function CornersPanel({ s, g, update, format }: PanelProps) {
  const c = s.corners;
  const maxR = Math.max(1, Math.floor(Math.min(g.outW, g.outH) / 2));
  const setAll = (v: number, key?: string) => update((st) => ({ ...st, corners: { ...st.corners, tl: v, tr: v, br: v, bl: v } }), key);
  const labels = { tl: "Top-left", tr: "Top-right", br: "Bottom-right", bl: "Bottom-left" } as const;
  return (
    <div className="grid gap-5">
      <PanelSection title="Presets">
        <div className="grid grid-cols-2 gap-1.5 min-[400px]:grid-cols-4 lg:grid-cols-2">
          <Tile active={!c.tl && (c.linked || (!c.tr && !c.br && !c.bl))} onClick={() => setAll(0)}>
            <Square className="h-4 w-4" /> Square
          </Tile>
          <Tile onClick={() => setAll(Math.round(maxR * 0.08))}>Subtle</Tile>
          <Tile onClick={() => setAll(Math.round(maxR * 0.25))}>Rounded</Tile>
          <Tile active={c.linked && c.tl >= maxR} onClick={() => setAll(maxR)}>
            Fully rounded
          </Tile>
        </div>
      </PanelSection>
      <PanelSection title="Radius">
        <Switch
          label="Link all corners"
          checked={c.linked}
          // Either way, all four start from the current shared radius.
          onChange={(linked) => update((st) => ({ ...st, corners: { ...st.corners, linked, tr: st.corners.tl, br: st.corners.tl, bl: st.corners.tl } }))}
          hint={c.linked ? "One radius for every corner." : "Set each corner separately."}
        />
        {c.linked ? (
          <Slider label="All corners" value={Math.min(c.tl, maxR)} min={0} max={maxR} def={0} unit=" px" onChange={(v) => setAll(v, "radius")} />
        ) : (
          CORNER_KEYS.map((k) => (
            <Slider key={k} label={labels[k]} value={Math.min(c[k], maxR)} min={0} max={maxR} def={0} unit=" px" onChange={(v) => update((st) => ({ ...st, corners: { ...st.corners, [k]: v } }), `radius-${k}`)} />
          ))
        )}
        <p className="text-xs leading-snug text-muted">
          Radius is in output pixels (up to {maxR}px for this {g.outW}×{g.outH} image). Output size is unchanged.
          {format === "jpg" && " JPG can't be transparent, so the cut corners are filled with the background colour (white if none) — choose PNG or WebP for see-through corners."}
        </p>
      </PanelSection>
    </div>
  );
}

/* ───────────── Filters & Adjustments ───────────── */

export function FiltersPanel({ s, update, thumbs }: PanelProps & { thumbs: Partial<Record<FilterId, string>> }) {
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-3 gap-2 min-[480px]:grid-cols-4 lg:grid-cols-3" role="radiogroup" aria-label="Filters">
        {FILTERS.map((f) => {
          const active = s.filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => update((st) => ({ ...st, filter: f.id, filterStrength: st.filter === f.id ? st.filterStrength : 100 }))}
              className={`group min-w-0 rounded-xl border p-1 text-center transition-colors ${active ? "border-brand bg-brand-50 ring-1 ring-brand/30" : "border-line bg-white hover:border-brand-200"}`}
            >
              <span className="checker block aspect-square w-full overflow-hidden rounded-lg">
                {thumbs[f.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbs[f.id]} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="block h-full w-full animate-pulse bg-slate-100" />
                )}
              </span>
              <span className={`mt-1 block truncate text-[0.7rem] font-semibold ${active ? "text-brand-700" : "text-ink"}`}>{f.label}</span>
            </button>
          );
        })}
      </div>
      {s.filter !== "original" && (
        <Slider label="Filter strength" value={s.filterStrength} min={0} max={100} def={100} unit="%" onChange={(filterStrength) => update((st) => ({ ...st, filterStrength }), "filter-strength")} />
      )}
    </div>
  );
}

export function AdjustPanel({ s, update }: PanelProps) {
  const changed = ADJUST_SPECS.some((sp) => s.adjust[sp.key] !== DEFAULT_ADJUST[sp.key]);
  return (
    <div className="grid gap-4">
      {ADJUST_SPECS.map((sp) => (
        <Slider
          key={sp.key}
          label={sp.label}
          value={s.adjust[sp.key]}
          min={sp.min}
          max={sp.max}
          step={sp.step}
          def={DEFAULT_ADJUST[sp.key]}
          unit={sp.unit}
          hint={sp.hint}
          format={sp.key === "exposure" ? (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)} EV` : sp.min < 0 ? (v) => `${v > 0 ? "+" : ""}${Math.round(v)}` : undefined}
          onChange={(v) => update((st) => ({ ...st, adjust: { ...st.adjust, [sp.key]: v } }), `adj-${sp.key}`)}
        />
      ))}
      <button
        type="button"
        onClick={() => update((st) => ({ ...st, adjust: DEFAULT_ADJUST }))}
        disabled={!changed}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50 disabled:opacity-50"
      >
        <RotateCcw className="h-4 w-4" /> Reset all adjustments
      </button>
    </div>
  );
}

/* ───────────── Background ───────────── */

const GRADIENTS = [
  { from: "#e53935", to: "#b71c1c" },
  { from: "#f97316", to: "#ec4899" },
  { from: "#10b981", to: "#3b82f6" },
  { from: "#fde68a", to: "#f472b6" },
  { from: "#0f172a", to: "#475569" },
];

export function BackgroundPanel({ s, g, update, format, transparent }: PanelProps & { transparent: boolean }) {
  const bg = s.background;
  const set = (p: Partial<EditState["background"]>, key?: string) => update((st) => ({ ...st, background: { ...st.background, ...p } }), key);
  const types: { id: BackgroundType; label: string; swatch: string }[] = [
    { id: "none", label: "Transparent", swatch: "checker" },
    { id: "white", label: "White", swatch: "bg-white" },
    { id: "black", label: "Black", swatch: "bg-black" },
    { id: "color", label: "Colour", swatch: "" },
    { id: "gradient", label: "Gradient", swatch: "" },
  ];
  const maxPad = Math.max(50, Math.min(1000, Math.round(Math.max(g.boxW, g.boxH) / 2)));
  return (
    <div className="grid gap-5">
      <p className="text-xs leading-relaxed text-muted">
        The background fills transparent areas{transparent ? " (this image has some)" : ""}, rotation corners, letterbox bars and any padding you add. It does not remove an existing photo background.
      </p>
      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-3">
        {types.map((t) => (
          <Tile key={t.id} active={bg.type === t.id} onClick={() => set({ type: t.id })} className="flex-col">
            <span
              className={`block h-6 w-6 rounded-md border border-slate-300 ${t.swatch}`}
              style={t.id === "color" ? { background: bg.color } : t.id === "gradient" ? { background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` } : undefined}
              aria-hidden="true"
            />
            {t.label}
          </Tile>
        ))}
      </div>
      {bg.type === "none" && format === "jpg" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-snug text-amber-900">JPG doesn&apos;t support transparency, so transparent areas will be white. Choose PNG or WebP in Download to keep them see-through.</p>
      )}
      {bg.type === "color" && (
        <>
          <ColorField label="Background colour" value={bg.color} onChange={(color) => set({ color }, "bg-c")} />
          <Swatches value={bg.color} onPick={(color) => set({ color })} />
        </>
      )}
      {bg.type === "gradient" && (
        <>
          <div className="flex flex-wrap gap-1.5" aria-label="Gradient presets">
            {GRADIENTS.map((gr) => (
              <button
                key={gr.from + gr.to}
                type="button"
                onClick={() => set({ from: gr.from, to: gr.to })}
                aria-label={`Gradient ${gr.from} to ${gr.to}`}
                className={`h-9 w-9 rounded-lg border border-slate-300 ${bg.from === gr.from && bg.to === gr.to ? "ring-2 ring-brand ring-offset-2" : ""}`}
                style={{ background: `linear-gradient(135deg, ${gr.from}, ${gr.to})` }}
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-1">
            <ColorField label="Start colour" value={bg.from} onChange={(from) => set({ from }, "bg-from")} />
            <ColorField label="End colour" value={bg.to} onChange={(to) => set({ to }, "bg-to")} />
          </div>
          <Slider label="Direction" value={bg.angle} min={0} max={360} step={5} def={135} unit="°" onChange={(angle) => set({ angle }, "bg-angle")} />
        </>
      )}
      <PanelSection title="Padding">
        <Slider
          label="Space around image"
          value={Math.min(bg.padding, maxPad)}
          min={0}
          max={maxPad}
          def={0}
          unit=" px"
          onChange={(padding) => set({ padding }, "bg-pad")}
          hint={bg.padding ? `Adds ${bg.padding}px of background on every side.` : "Add padding to frame your image on the background."}
        />
      </PanelSection>
    </div>
  );
}
