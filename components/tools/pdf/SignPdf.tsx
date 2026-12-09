"use client";

import { Eraser, PenLine, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { bytesToBlob, downloadBlob, errorMessage, MAX_FILE_BYTES, uid } from "@/lib/files";
import { canvasToPngBytes, loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { loadImage } from "@/lib/image";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Segmented, Toggle } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { PageStage, StageItem, type StageInfo } from "./_PageStage";
import { clamp, isTypingTarget, pageGeometry, trimCanvas, uprightAnchor, type NBox } from "./_interactive";

interface Signature {
  id: string;
  url: string; // PNG data URL for display
  bytes: Uint8Array; // PNG for embedding
  w: number;
  h: number;
}
interface Placement extends NBox {
  id: string;
  sigId: string;
  page: number;
}

const IMAGE_RULE = { accept: ".png,.jpg,.jpeg,image/png,image/jpeg", extensions: ["png", "jpg", "jpeg"], label: "PNG or JPG images" };
const PEN_COLORS = [
  { value: "#111827", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
];
const TYPE_STYLES = [
  { id: "script", label: "Script", font: "'Segoe Script','Brush Script MT','Snell Roundhand',cursive", style: "normal", weight: "400" },
  { id: "serif", label: "Elegant", font: "'Palatino Linotype','Book Antiqua',Palatino,'Times New Roman',Georgia,serif", style: "italic", weight: "400" },
  { id: "hand", label: "Handwritten", font: "'Bradley Hand','Segoe Print','Comic Sans MS','Chalkboard SE',cursive", style: "normal", weight: "400" },
] as const;

async function finishCanvas(canvas: HTMLCanvasElement): Promise<Omit<Signature, "id">> {
  const bytes = await canvasToPngBytes(canvas);
  return { url: canvas.toDataURL("image/png"), bytes, w: canvas.width, h: canvas.height };
}

/* ───────────────────────── Draw ───────────────────────── */

function DrawPad({ onDone }: { onDone: (sig: Omit<Signature, "id">) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pen, setPen] = useState(PEN_COLORS[0].value);
  const [empty, setEmpty] = useState(true);
  const pts = useRef<{ x: number; y: number }[]>([]);
  const active = useRef<number | null>(null);

  const setup = useCallback(() => {
    const c = ref.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    c.width = Math.max(1, Math.round(rect.width * dpr));
    c.height = Math.max(1, Math.round(rect.height * dpr));
    setEmpty(true);
  }, []);

  useEffect(() => {
    setup();
    const c = ref.current;
    if (!c) return;
    let lastW = c.getBoundingClientRect().width;
    const ro = new ResizeObserver(() => {
      const w = c.getBoundingClientRect().width;
      // Resizing clears the bitmap, so only react to real width changes (e.g. rotation).
      if (Math.abs(w - lastW) > 1) {
        lastW = w;
        setup();
      }
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [setup]);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const ctxFor = (c: HTMLCanvasElement) => {
    const ctx = c.getContext("2d")!;
    ctx.strokeStyle = pen;
    ctx.fillStyle = pen;
    ctx.lineWidth = Math.max(2, c.width / 220);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    return ctx;
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current = e.pointerId;
    const p = pos(e);
    pts.current = [p];
    const ctx = ctxFor(e.currentTarget);
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    setEmpty(false);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (active.current !== e.pointerId) return;
    const c = e.currentTarget;
    const ctx = ctxFor(c);
    const events = typeof e.nativeEvent.getCoalescedEvents === "function" ? e.nativeEvent.getCoalescedEvents() : [];
    const list = events.length ? events : [e.nativeEvent];
    const r = c.getBoundingClientRect();
    for (const ev of list) {
      const p = { x: ((ev.clientX - r.left) / r.width) * c.width, y: ((ev.clientY - r.top) / r.height) * c.height };
      const arr = pts.current;
      arr.push(p);
      if (arr.length < 3) continue;
      // Quadratic curve through midpoints for smooth strokes.
      const [a, b, cc] = arr.slice(-3);
      const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const m2 = { x: (b.x + cc.x) / 2, y: (b.y + cc.y) / 2 };
      ctx.beginPath();
      ctx.moveTo(m1.x, m1.y);
      ctx.quadraticCurveTo(b.x, b.y, m2.x, m2.y);
      ctx.stroke();
    }
  };
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    if (active.current !== e.pointerId) return;
    active.current = null;
    const arr = pts.current;
    if (arr.length >= 2) {
      const ctx = ctxFor(e.currentTarget);
      const [a, b] = arr.slice(-2);
      ctx.beginPath();
      ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    pts.current = [];
  };

  const clear = () => {
    const c = ref.current;
    if (!c) return;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setEmpty(true);
  };

  const use = async () => {
    const c = ref.current;
    if (!c) return;
    const t = trimCanvas(c, Math.round(c.width / 80));
    if (!t) return;
    onDone(await finishCanvas(t));
    clear();
  };

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink">Pen</span>
        {PEN_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={pen === c.value}
            onClick={() => setPen(c.value)}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${pen === c.value ? "border-brand bg-brand-50 text-ink" : "border-line bg-white text-muted"}`}
          >
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: c.value }} aria-hidden="true" />
            {c.label}
          </button>
        ))}
        <button type="button" onClick={clear} className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-slate-100 hover:text-ink">
          <Eraser className="h-4 w-4" aria-hidden="true" /> Clear
        </button>
      </div>
      <canvas
        ref={ref}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="h-44 w-full cursor-crosshair rounded-xl border-2 border-dashed border-brand-200 bg-white sm:h-52"
        style={{ touchAction: "none" }}
        aria-label="Signature drawing area. Draw with a mouse, finger or stylus."
      />
      <button
        type="button"
        onClick={use}
        disabled={empty}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Use this signature
      </button>
    </div>
  );
}

/* ───────────────────────── Type ───────────────────────── */

function TypePad({ onDone }: { onDone: (sig: Omit<Signature, "id">) => void }) {
  const [name, setName] = useState("");
  const [styleId, setStyleId] = useState<(typeof TYPE_STYLES)[number]["id"]>("script");
  const [pen, setPen] = useState(PEN_COLORS[0].value);

  const use = async () => {
    const text = name.trim();
    if (!text) return;
    const s = TYPE_STYLES.find((t) => t.id === styleId)!;
    const size = 120;
    const font = `${s.style} ${s.weight} ${size}px ${s.font}`;
    const probe = document.createElement("canvas").getContext("2d")!;
    probe.font = font;
    const w = Math.ceil(probe.measureText(text).width + size);
    const c = document.createElement("canvas");
    c.width = Math.min(4000, w);
    c.height = Math.round(size * 2);
    const ctx = c.getContext("2d")!;
    ctx.font = font;
    ctx.fillStyle = pen;
    ctx.textBaseline = "middle";
    ctx.fillText(text, size / 2, c.height / 2, c.width - size);
    const t = trimCanvas(c, 10);
    if (t) onDone(await finishCanvas(t));
  };

  return (
    <div className="grid gap-3">
      <div>
        <label className="label" htmlFor="sign-name">
          Your name
        </label>
        <input id="sign-name" className="field" value={name} maxLength={60} placeholder="e.g. Alex Morgan" onChange={(e) => setName(e.target.value)} />
      </div>
      <div role="radiogroup" aria-label="Signature style" className="grid gap-2 sm:grid-cols-3">
        {TYPE_STYLES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={styleId === s.id}
            onClick={() => setStyleId(s.id)}
            className={`min-w-0 rounded-xl border px-3 py-2 text-left ${styleId === s.id ? "border-brand bg-brand-50" : "border-line bg-white hover:border-brand-200"}`}
          >
            <span className="block text-xs font-semibold text-muted">{s.label}</span>
            <span className="block truncate text-2xl" style={{ fontFamily: s.font, fontStyle: s.style, color: pen }}>
              {name.trim() || "Your name"}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink">Ink</span>
        {PEN_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-pressed={pen === c.value}
            onClick={() => setPen(c.value)}
            className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${pen === c.value ? "border-brand bg-brand-50 text-ink" : "border-line bg-white text-muted"}`}
          >
            <span className="h-3.5 w-3.5 rounded-full" style={{ background: c.value }} aria-hidden="true" />
            {c.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">Uses fonts already installed on your device, so the look varies between devices.</p>
      <button
        type="button"
        onClick={use}
        disabled={!name.trim()}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Use this signature
      </button>
    </div>
  );
}

/* ───────────────────────── Upload ───────────────────────── */

function UploadPad({ onDone }: { onDone: (sig: Omit<Signature, "id">) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [removeBg, setRemoveBg] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!file) return;
    let alive = true;
    (async () => {
      try {
        const img = await loadImage(file);
        const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext("2d", { willReadFrequently: true })!;
        ctx.drawImage(img.source, 0, 0, c.width, c.height);
        img.close();
        let out: HTMLCanvasElement = c;
        if (removeBg) {
          const data = ctx.getImageData(0, 0, c.width, c.height);
          const px = data.data;
          for (let i = 0; i < px.length; i += 4) {
            const m = Math.min(px[i], px[i + 1], px[i + 2]);
            // Fully transparent above 235, soft edge between 200 and 235.
            if (m >= 235) px[i + 3] = 0;
            else if (m > 200) px[i + 3] = Math.round(px[i + 3] * ((235 - m) / 35));
          }
          ctx.putImageData(data, 0, 0);
          out = trimCanvas(c, 6) ?? c;
        }
        if (alive) {
          setPreview(out);
          setError(null);
        }
      } catch (e) {
        if (alive) setError(errorMessage(e));
      }
    })();
    return () => {
      alive = false;
    };
  }, [file, removeBg]);

  const previewUrl = useMemo(() => preview?.toDataURL("image/png") ?? null, [preview]);

  return (
    <div className="grid gap-3">
      <Dropzone
        rule={IMAGE_RULE}
        maxBytes={MAX_FILE_BYTES}
        compact
        onFiles={(f) => {
          setError(null);
          setPreview(null);
          setFile(f[0]);
        }}
        onReject={setError}
        title="Drop a signature image"
        hint="A photo or scan of your signature on white paper works best"
        buttonLabel="Choose image"
      />
      <Toggle
        id="sign-remove-bg"
        label="Remove white background"
        hint="Makes near-white pixels transparent so only the ink shows."
        checked={removeBg}
        onChange={setRemoveBg}
      />
      {error && <Alert onClose={() => setError(null)}>{error}</Alert>}
      {previewUrl && (
        <div className="checker grid place-items-center rounded-xl border border-line p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Signature preview" className="max-h-32 max-w-full object-contain" />
        </div>
      )}
      <button
        type="button"
        disabled={!preview}
        onClick={async () => {
          if (!preview) return;
          onDone(await finishCanvas(preview));
          setFile(null);
          setPreview(null);
        }}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Use this signature
      </button>
    </div>
  );
}

/* ───────────────────────── Tool ───────────────────────── */

export default function SignPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; count: number }>();
  const doc = pdf.doc;
  const [tab, setTab] = useState<"draw" | "type" | "upload">("draw");
  const [sigs, setSigs] = useState<Signature[]>([]);
  const [activeSig, setActiveSig] = useState<string | null>(null);
  const [creating, setCreating] = useState(true);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPlacements([]);
    setSelected(null);
    setPage(1);
  }, [doc]);

  const remove = useCallback((id: string) => {
    setPlacements((l) => l.filter((p) => p.id !== id));
    setSelected((s) => (s === id ? null : s));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || isTypingTarget(e.target)) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove(selected);
      } else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

  const addSig = (s: Omit<Signature, "id">) => {
    const id = uid();
    setSigs((l) => [...l, { ...s, id }]);
    setActiveSig(id);
    setCreating(false);
  };

  const sig = sigs.find((s) => s.id === activeSig) ?? null;

  const place = (pt: { x: number; y: number }, info: StageInfo) => {
    if (!sig) return;
    const aspect = sig.w / sig.h;
    // Default width ≈ 160 pt, never more than 45% of the page width.
    let w = Math.min(0.45, 160 / info.widthPt);
    let h = (w * info.displayWidth) / aspect / info.displayHeight;
    if (h > 0.3) {
      h = 0.3;
      w = (h * info.displayHeight * aspect) / info.displayWidth;
    }
    const id = uid();
    setPlacements((l) => [...l, { id, sigId: sig.id, page, x: clamp(pt.x - w / 2, 0, 1 - w), y: clamp(pt.y - h / 2, 0, 1 - h), w, h }]);
    setSelected(id);
  };

  const save = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (!placements.length) throw new Error("Place your signature on the page first.");
      report(null, "Adding signatures…");
      const { degrees } = await loadPdfLib();
      const d = await openPdfLib(doc.bytes);
      const pages = d.getPages();
      const embedded = new Map<string, Awaited<ReturnType<typeof d.embedPng>>>();
      for (const pl of placements) {
        const s = sigs.find((x) => x.id === pl.sigId);
        const p = pages[pl.page - 1];
        if (!s || !p) continue;
        let img = embedded.get(s.id);
        if (!img) {
          img = await d.embedPng(s.bytes);
          embedded.set(s.id, img);
        }
        const g = pageGeometry(p);
        const a = uprightAnchor(g, pl.x, pl.y + pl.h);
        p.drawImage(img, { x: a.x, y: a.y, width: pl.w * g.visW, height: pl.h * g.visH, rotate: degrees(a.rotate) });
      }
      const blob = bytesToBlob(await d.save(), "application/pdf");
      recordHistory({ tool: "Sign PDF", toolSlug: "sign-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "signed"), count: placements.length };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        fileName={r.name}
        size={r.blob.size}
        note={`${r.count} signature placement${r.count === 1 ? "" : "s"} added.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const pagePlacements = placements.filter((p) => p.page === page);
  const pagesWith = [...new Set(placements.map((p) => p.page))].sort((a, b) => a - b);

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to sign" />
      {doc && (
        <>
          <Alert tone="info">
            This adds a visual (electronic) signature image to the page. It is not a certificate-based digital signature, so it
            doesn&apos;t cryptographically prove who signed or detect later changes.
          </Alert>

          <div className="grid gap-4 rounded-2xl border border-line bg-canvas/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink">{creating || !sigs.length ? "Create your signature" : "Your signatures"}</p>
              {sigs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCreating((v) => !v)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50"
                >
                  {creating ? "Done" : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" /> New signature
                    </>
                  )}
                </button>
              )}
            </div>
            {(creating || !sigs.length) && (
              <>
                <Segmented
                  label="Signature method"
                  value={tab}
                  onChange={setTab}
                  options={[
                    { value: "draw", label: "Draw" },
                    { value: "type", label: "Type" },
                    { value: "upload", label: "Upload" },
                  ]}
                />
                {tab === "draw" && <DrawPad onDone={addSig} />}
                {tab === "type" && <TypePad onDone={addSig} />}
                {tab === "upload" && <UploadPad onDone={addSig} />}
              </>
            )}
            {sigs.length > 0 && (
              <div>
                <p className="mb-2 text-xs text-muted">Choose the signature to place, then tap the page where it should go.</p>
                <div role="radiogroup" aria-label="Signature to place" className="flex flex-wrap gap-2">
                  {sigs.map((s, i) => (
                    <div key={s.id} className="relative">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={activeSig === s.id}
                        aria-label={`Signature ${i + 1}`}
                        onClick={() => setActiveSig(s.id)}
                        className={`checker grid h-16 w-32 place-items-center rounded-xl border-2 p-1.5 ${activeSig === s.id ? "border-brand" : "border-line"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.url} alt="" className="max-h-full max-w-full object-contain" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSigs((l) => l.filter((x) => x.id !== s.id));
                          setPlacements((l) => l.filter((p) => p.sigId !== s.id));
                          if (activeSig === s.id) setActiveSig(null);
                        }}
                        className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-white text-muted shadow hover:text-danger"
                        aria-label={`Remove signature ${i + 1} and its placements`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {sig ? (
            <p className="text-sm text-muted">
              <PenLine className="mr-1 inline h-4 w-4 text-brand" aria-hidden="true" />
              Tap the page to place the selected signature. Drag to move it; use the round corner handle to resize. You can place it on several pages.
            </p>
          ) : (
            sigs.length > 0 && <Alert tone="warning">Select a signature above to place it.</Alert>
          )}

          <PageStage
            pdf={doc.pdf}
            page={page}
            onPageChange={(p) => {
              setPage(p);
              setSelected(null);
            }}
            mode={sig ? "place" : "none"}
            onPlace={place}
            onBackgroundTap={() => setSelected(null)}
            pageLabel={() => `${pagePlacements.length} signature${pagePlacements.length === 1 ? "" : "s"} on this page`}
          >
            {() =>
              pagePlacements.map((pl, i) => {
                const s = sigs.find((x) => x.id === pl.sigId);
                if (!s) return null;
                return (
                  <StageItem
                    key={pl.id}
                    pos={pl}
                    onChange={(p) => setPlacements((l) => l.map((x) => (x.id === pl.id ? { ...x, x: p.x, y: p.y, w: p.w ?? x.w, h: p.h ?? x.h } : x)))}
                    selected={selected === pl.id}
                    onSelect={() => setSelected(pl.id)}
                    resizable
                    keepAspect
                    label={`Signature placement ${i + 1} — drag to move`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.url} alt="" draggable={false} className="pointer-events-none block h-full w-full" />
                  </StageItem>
                );
              })
            }
          </PageStage>

          <div className="rounded-2xl border border-line bg-white p-4">
            <p className="mb-2 text-sm font-semibold text-ink">Placements</p>
            {placements.length === 0 ? (
              <p className="text-sm text-muted">No signatures placed yet.</p>
            ) : (
              <ul className="grid gap-1.5">
                {pagesWith.flatMap((pg) =>
                  placements
                    .filter((p) => p.page === pg)
                    .map((pl, i) => (
                      <li key={pl.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${selected === pl.id ? "border-brand bg-brand-50" : "border-line"}`}>
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate text-left text-ink"
                          onClick={() => {
                            setPage(pg);
                            setSelected(pl.id);
                          }}
                        >
                          Page {pg} · signature {i + 1}
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(pl.id)}
                          className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-danger"
                          aria-label={`Delete signature ${i + 1} on page ${pg}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    )),
                )}
              </ul>
            )}
          </div>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={save} busy={job.busy} disabled={!placements.length} icon={<Save className="h-5 w-5" />}>
            {placements.length ? "Save signed PDF" : "Place a signature to continue"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
