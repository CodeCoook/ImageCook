"use client";

import { CalendarDays, Highlighter, MousePointer2, Save, Square, Trash2, Type, Eraser } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { bytesToBlob, downloadBlob, uid } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { PageStage, StageItem, type StageInfo, type StageMode } from "./_PageStage";
import {
  clamp,
  hexToRgb01,
  isTypingTarget,
  pageGeometry,
  sanitizeForFont,
  todayString,
  toPdfRect,
  uprightAnchor,
  type NBox,
} from "./_interactive";

type Tool = "select" | "text" | "rect" | "highlight" | "whiteout" | "date";
type ShapeKind = "rect" | "highlight" | "whiteout";

interface TextItem {
  id: string;
  kind: "text";
  page: number;
  x: number;
  y: number;
  text: string;
  size: number; // PDF points
  color: string;
}
interface ShapeItem extends NBox {
  id: string;
  kind: ShapeKind;
  page: number;
  color: string;
}
type Item = TextItem | ShapeItem;

/** Baseline position of Helvetica/Arial with line-height 1, as a fraction of the font size. */
const BASELINE = 0.85;
const FONT_STACK = "Helvetica, Arial, 'Liberation Sans', sans-serif";
const HIGHLIGHT = "#facc15";

const TOOLS: { value: Tool; label: string; icon: ReactNode; hint: string }[] = [
  { value: "select", label: "Select", icon: <MousePointer2 className="h-4 w-4" />, hint: "Tap an item to select it, drag to move it, use the round handle to resize shapes." },
  { value: "text", label: "Text", icon: <Type className="h-4 w-4" />, hint: "Tap the page where the text should start, then type." },
  { value: "rect", label: "Rectangle", icon: <Square className="h-4 w-4" />, hint: "Drag on the page to draw a rectangle outline." },
  { value: "highlight", label: "Highlight", icon: <Highlighter className="h-4 w-4" />, hint: "Drag over the area to highlight in translucent yellow." },
  { value: "whiteout", label: "White-out", icon: <Eraser className="h-4 w-4" />, hint: "Drag over the area to cover it with a white box." },
  { value: "date", label: "Date", icon: <CalendarDays className="h-4 w-4" />, hint: "Tap the page to insert today's date." },
];

function kindLabel(it: Item): string {
  if (it.kind === "text") return `Text “${it.text.length > 24 ? `${it.text.slice(0, 24)}…` : it.text || "(empty)"}”`;
  return { rect: "Rectangle", highlight: "Highlight", whiteout: "White-out box" }[it.kind];
}

export default function EditPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; replaced: boolean }>();
  const doc = pdf.doc;
  const [page, setPage] = useState(1);
  const [tool, setTool] = useState<Tool>("select");
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState(14);
  const [color, setColor] = useState("#111827");

  useEffect(() => {
    setItems([]);
    setSelected(null);
    setEditing(null);
    setPage(1);
    setTool("select");
  }, [doc]);

  const sel = items.find((i) => i.id === selected) ?? null;
  const pageItems = useMemo(() => items.filter((i) => i.page === page), [items, page]);

  const update = useCallback((id: string, patch: Partial<TextItem> | Partial<ShapeItem>) => {
    setItems((list) => list.map((i) => (i.id === id ? ({ ...i, ...patch } as Item) : i)));
  }, []);
  const remove = useCallback((id: string) => {
    setItems((list) => list.filter((i) => i.id !== id));
    setSelected((s) => (s === id ? null : s));
    setEditing((s) => (s === id ? null : s));
  }, []);

  // Delete key removes the selected item (unless typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected || isTypingTarget(e.target)) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove(selected);
      } else if (e.key === "Escape") {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove]);

  const finishEditing = (id: string) => {
    setEditing(null);
    setItems((list) => list.filter((i) => !(i.id === id && i.kind === "text" && !i.text.trim())));
  };

  const place = (pt: { x: number; y: number }, info: StageInfo) => {
    if (tool !== "text" && tool !== "date") return;
    const id = uid();
    // Put the text's baseline-ish middle at the tap point.
    const hFrac = (fontSize * info.pxPerPt) / info.displayHeight;
    const item: TextItem = {
      id,
      kind: "text",
      page,
      x: clamp(pt.x, 0, 0.98),
      y: clamp(pt.y - hFrac / 2, 0, 1 - hFrac),
      text: tool === "date" ? todayString() : "",
      size: fontSize,
      color,
    };
    setItems((list) => [...list, item]);
    setSelected(id);
    setEditing(tool === "text" ? id : null);
    setTool("select");
  };

  const draw = (box: NBox) => {
    if (tool !== "rect" && tool !== "highlight" && tool !== "whiteout") return;
    const id = uid();
    setItems((list) => [...list, { id, kind: tool, page, ...box, color: tool === "highlight" ? HIGHLIGHT : tool === "whiteout" ? "#ffffff" : color }]);
    setSelected(id);
  };

  const mode: StageMode = tool === "text" || tool === "date" ? "place" : tool === "select" ? "none" : "draw";

  const changeSize = (v: number) => {
    const n = clamp(Math.round(v) || 8, 8, 48);
    setFontSize(n);
    if (sel?.kind === "text") update(sel.id, { size: n });
  };
  const changeColor = (v: string) => {
    setColor(v);
    if (sel && (sel.kind === "text" || sel.kind === "rect")) update(sel.id, { color: v });
  };

  const save = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const usable = items.filter((i) => i.kind !== "text" || i.text.trim());
      if (!usable.length) throw new Error("Add at least one item before saving.");
      report(null, "Applying your edits…");
      const { StandardFonts, rgb, degrees } = await loadPdfLib();
      const d = await openPdfLib(doc.bytes);
      const pages = d.getPages();
      const font = await d.embedFont(StandardFonts.Helvetica);
      const charset = new Set(font.getCharacterSet());
      let replaced = false;
      for (const it of usable) {
        const p = pages[it.page - 1];
        if (!p) continue;
        const g = pageGeometry(p);
        if (it.kind === "text") {
          const clean = sanitizeForFont(it.text, charset);
          replaced ||= clean.replaced;
          const c = hexToRgb01(it.color);
          const anchor = uprightAnchor(g, it.x, it.y + (it.size * BASELINE) / g.visH);
          p.drawText(clean.text, { x: anchor.x, y: anchor.y, rotate: degrees(anchor.rotate), size: it.size, font, color: rgb(c.r, c.g, c.b) });
        } else {
          const r = toPdfRect(g, it);
          const c = hexToRgb01(it.color);
          if (it.kind === "rect") {
            p.drawRectangle({ ...r, borderColor: rgb(c.r, c.g, c.b), borderWidth: 2 });
          } else if (it.kind === "highlight") {
            p.drawRectangle({ ...r, color: rgb(c.r, c.g, c.b), opacity: 0.35 });
          } else {
            p.drawRectangle({ ...r, color: rgb(1, 1, 1), opacity: 1 });
          }
        }
      }
      const blob = bytesToBlob(await d.save(), "application/pdf");
      recordHistory({ tool: "Edit PDF", toolSlug: "edit-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "edited"), replaced };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        fileName={r.name}
        size={r.blob.size}
        note={r.replaced ? "Some characters are not available in the standard PDF font and were replaced with “?” or a plain letter." : undefined}
        onDownload={() => downloadBlob(r.blob, r.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const countOn = (p: number) => items.filter((i) => i.page === p).length;
  const activeHint = TOOLS.find((t) => t.value === tool)?.hint;

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to edit" />
      {doc && (
        <>
          <Alert tone="info">
            You can add new text, shapes, highlights, white-out boxes and dates. Text that is already in the PDF can't be edited.
            White-out only covers content visually — the original text is still inside the file. To remove sensitive text for real, use{" "}
            <Link href="/redact-pdf" className="font-semibold underline">
              Redact PDF
            </Link>
            .
          </Alert>

          <div className="grid gap-3 rounded-2xl border border-line bg-canvas/60 p-3">
            <div role="toolbar" aria-label="Editing tools" className="grid grid-cols-2 gap-1.5 min-[380px]:grid-cols-3 sm:grid-cols-6">
              {TOOLS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={tool === t.value}
                  onClick={() => setTool(t.value)}
                  className={`inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold sm:text-sm ${
                    tool === t.value ? "bg-brand text-white" : "border border-line bg-white text-ink hover:bg-slate-50"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="label" htmlFor="edit-size">
                  Font size (pt)
                </label>
                <input
                  id="edit-size"
                  type="number"
                  min={8}
                  max={48}
                  className="field !w-24"
                  value={sel?.kind === "text" ? sel.size : fontSize}
                  onChange={(e) => changeSize(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="label" htmlFor="edit-color">
                  Colour
                </label>
                <input
                  id="edit-color"
                  type="color"
                  className="h-11 w-16 cursor-pointer rounded-lg border border-line bg-white p-1"
                  value={sel && (sel.kind === "text" || sel.kind === "rect") ? sel.color : color}
                  onChange={(e) => changeColor(e.target.value)}
                />
              </div>
              {sel && (
                <button
                  type="button"
                  onClick={() => remove(sel.id)}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-danger hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete selected
                </button>
              )}
            </div>
            {activeHint && <p className="text-xs text-muted">{activeHint}</p>}
          </div>

          <PageStage
            pdf={doc.pdf}
            page={page}
            onPageChange={(p) => {
              setPage(p);
              setSelected(null);
              setEditing(null);
            }}
            mode={mode}
            onPlace={place}
            onDraw={draw}
            onBackgroundTap={() => {
              setSelected(null);
              setEditing(null);
            }}
            pageLabel={(p) => `${countOn(p)} item${countOn(p) === 1 ? "" : "s"} on this page`}
          >
            {(info) =>
              pageItems.map((it) => {
                const isSel = it.id === selected;
                if (it.kind === "text") {
                  const px = it.size * info.pxPerPt;
                  const isEditing = editing === it.id;
                  return (
                    <StageItem
                      key={it.id}
                      pos={{ x: it.x, y: it.y }}
                      onChange={(p) => update(it.id, { x: p.x, y: p.y })}
                      selected={isSel}
                      onSelect={() => setSelected(it.id)}
                      onTap={() => setEditing(it.id)}
                      grip={isEditing}
                      label={`${kindLabel(it)} — drag to move, Enter to edit`}
                    >
                      {isEditing ? (
                        <input
                          autoFocus
                          aria-label="Text"
                          value={it.text}
                          placeholder="Type…"
                          onPointerDown={(e) => e.stopPropagation()}
                          onChange={(e) => update(it.id, { text: e.target.value })}
                          onBlur={() => finishEditing(it.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === "Escape") (e.target as HTMLInputElement).blur();
                          }}
                          className="block select-text border-0 bg-white/70 p-0 outline-none"
                          style={{
                            fontFamily: FONT_STACK,
                            fontSize: `${px}px`,
                            lineHeight: 1,
                            height: `${px}px`,
                            color: it.color,
                            width: `${Math.max(4, it.text.length + 1) * 0.6}em`,
                            minWidth: "2em",
                          }}
                        />
                      ) : (
                        <span className="block whitespace-pre" style={{ fontFamily: FONT_STACK, fontSize: `${px}px`, lineHeight: 1, color: it.color }}>
                          {it.text || " "}
                        </span>
                      )}
                    </StageItem>
                  );
                }
                return (
                  <StageItem
                    key={it.id}
                    pos={it}
                    onChange={(p) => update(it.id, { x: p.x, y: p.y, w: p.w, h: p.h })}
                    selected={isSel}
                    onSelect={() => setSelected(it.id)}
                    resizable
                    label={`${kindLabel(it)} — drag to move`}
                  >
                    <span
                      className="block h-full w-full"
                      style={
                        it.kind === "rect"
                          ? { border: `2px solid ${it.color}` }
                          : it.kind === "highlight"
                            ? { background: it.color, opacity: 0.35 }
                            : { background: "#ffffff", outline: isSel ? undefined : "1px dashed #cbd5e1" }
                      }
                    />
                  </StageItem>
                );
              })
            }
          </PageStage>

          <div className="rounded-2xl border border-line bg-white p-4">
            <p className="mb-2 text-sm font-semibold text-ink">Items on page {page}</p>
            {pageItems.length === 0 ? (
              <p className="text-sm text-muted">Nothing added on this page yet. Pick a tool above and tap or drag on the page.</p>
            ) : (
              <ul className="grid gap-1.5">
                {pageItems.map((it) => (
                  <li
                    key={it.id}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${it.id === selected ? "border-brand bg-brand-50" : "border-line"}`}
                  >
                    <button type="button" className="min-w-0 flex-1 truncate text-left text-ink" onClick={() => setSelected(it.id)}>
                      {kindLabel(it)}
                    </button>
                    {it.kind === "text" && it.id === selected && (
                      <input
                        aria-label="Edit text"
                        className="field !h-9 !w-36 sm:!w-56"
                        value={it.text}
                        onChange={(e) => update(it.id, { text: e.target.value })}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => remove(it.id)}
                      className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-danger"
                      aria-label={`Delete ${kindLabel(it)}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {items.length > pageItems.length && (
              <p className="mt-2 text-xs text-muted">
                {items.length - pageItems.length} more item{items.length - pageItems.length === 1 ? "" : "s"} on other pages.
              </p>
            )}
          </div>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={save} busy={job.busy} disabled={!items.some((i) => i.kind !== "text" || i.text.trim())} icon={<Save className="h-5 w-5" />}>
            Save edited PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
