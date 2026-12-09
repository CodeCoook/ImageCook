"use client";

import { Sheet } from "lucide-react";
import { useState } from "react";
import type { PDFFont, PDFPage } from "@cantoo/pdf-lib";
import { bytesToBlob, downloadBlob, extension, MAX_FILE_BYTES } from "@/lib/files";
import { loadPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented, Toggle } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { fitText, makeTextCleaner, nextFrame, PAPER } from "./_convert-helpers";

const RULE = {
  accept: ".xlsx,.xls,.csv,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/vnd.oasis.opendocument.spreadsheet",
  extensions: ["xlsx", "xls", "csv", "ods"],
  label: "Excel, CSV or ODS files",
};

type Orientation = "portrait" | "landscape";

interface SheetData {
  name: string;
  rows: string[][];
}

const MARGIN = 36;
const FONT_SIZE = 8.5;
const PAD = 3;
const ROW_H = FONT_SIZE + PAD * 2 + 2;
const TITLE_H = 24;
const MIN_COL = 24;
const MAX_COL = 180;
const NUMERIC = /^[-+(]?[$€£¥]?\s?[\d,.]+%?\)?$/;

/** Formatted cell text, trimmed to the used area with fully empty columns removed. */
function tidyRows(raw: unknown[][]): string[][] {
  const rows = raw.map((r) => r.map((v) => (v == null ? "" : String(v).replace(/\s*\r?\n\s*/g, " "))));
  while (rows.length && rows[rows.length - 1].every((c) => !c.trim())) rows.pop();
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0);
  const used: number[] = [];
  for (let c = 0; c < width; c++) if (rows.some((r) => (r[c] ?? "").trim())) used.push(c);
  return rows.map((r) => used.map((c) => r[c] ?? ""));
}

export default function ExcelToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [gridlines, setGridlines] = useState(true);
  const job = useJob<{ blob: Blob; name: string; pages: number; skipped: string[]; replaced: number; sheets: number }>();

  const pick = async (files: File[]) => {
    const f = files[0];
    setLoadError(null);
    job.reset();
    setLoading(true);
    try {
      const XLSX = await import("xlsx");
      const wb =
        extension(f.name) === "csv"
          ? XLSX.read(await f.text(), { type: "string" })
          : XLSX.read(new Uint8Array(await f.arrayBuffer()), { type: "array" });
      const list: SheetData[] = wb.SheetNames.map((name) => {
        const ws = wb.Sheets[name];
        const raw = ws ? (XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: false, defval: "", blankrows: true }) as unknown[][]) : [];
        return { name, rows: tidyRows(raw) };
      });
      if (!list.length) throw new Error("No worksheets were found in this file.");
      setFile(f);
      setSheets(list);
      setSelected(new Set(list.map((s) => s.name)));
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      setLoadError(
        /password|encrypt/i.test(msg)
          ? "This spreadsheet is password-protected. Remove the password in Excel, then try again."
          : /No worksheets/.test(msg)
            ? msg
            : "This file could not be read as a spreadsheet. It may be damaged or in an unsupported format.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggle = (name: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(name)) n.delete(name);
      else n.add(name);
      return n;
    });

  const convert = () =>
    job.run(async (report) => {
      if (!file) throw new Error("Choose a spreadsheet first.");
      const chosen = sheets.filter((s) => selected.has(s.name));
      if (!chosen.length) throw new Error("Select at least one sheet.");
      const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
      const out = await PDFDocument.create();
      const font = await out.embedFont(StandardFonts.Helvetica);
      const bold = await out.embedFont(StandardFonts.HelveticaBold);
      const cleaner = makeTextCleaner(font);
      const [a, b] = PAPER.a4;
      const pw = orientation === "landscape" ? b : a;
      const ph = orientation === "landscape" ? a : b;
      const availW = pw - MARGIN * 2;
      const rowsPerPage = Math.max(1, Math.floor((ph - MARGIN * 2 - TITLE_H - ROW_H) / ROW_H));
      const lineColor = rgb(0.72, 0.76, 0.82);
      const skipped: string[] = [];

      // Plan every sheet first so progress can be reported against the real page count.
      const plans = chosen
        .filter((s) => {
          if (s.rows.length) return true;
          skipped.push(s.name);
          return false;
        })
        .map((s) => {
          const rows = s.rows.map((r) => r.map((c) => cleaner.clean(c)));
          const cols = rows[0].length;
          const widths: number[] = [];
          const sample = rows.slice(0, 2000);
          for (let c = 0; c < cols; c++) {
            let w = 0;
            for (let r = 0; r < sample.length; r++) {
              const t = sample[r][c];
              if (t) w = Math.max(w, (r === 0 ? bold : font).widthOfTextAtSize(t.slice(0, 60), FONT_SIZE));
              if (w >= MAX_COL) break;
            }
            widths.push(Math.min(availW, Math.max(MIN_COL, Math.min(MAX_COL, w + PAD * 2))));
          }
          // Columns that don't fit side by side continue on further pages.
          const chunks: number[][] = [];
          let cur: number[] = [];
          let used = 0;
          widths.forEach((w, c) => {
            if (cur.length && used + w > availW) {
              chunks.push(cur);
              cur = [];
              used = 0;
            }
            cur.push(c);
            used += w;
          });
          if (cur.length) chunks.push(cur);
          const bodyPages = Math.max(1, Math.ceil((rows.length - 1) / rowsPerPage));
          return { name: cleaner.clean(s.name), rows, widths, chunks, bodyPages };
        });
      if (!plans.length) throw new Error("The selected sheets are empty — there is nothing to convert.");

      const total = plans.reduce((n, p) => n + p.chunks.length * p.bodyPages, 0);
      let done = 0;

      const drawCell = (page: PDFPage, text: string, f: PDFFont, x: number, top: number, w: number) => {
        const t = fitText(text, f, FONT_SIZE, w - PAD * 2);
        if (!t) return;
        const tw = f.widthOfTextAtSize(t, FONT_SIZE);
        const tx = NUMERIC.test(text.trim()) ? x + w - PAD - tw : x + PAD;
        page.drawText(t, { x: tx, y: top - PAD - FONT_SIZE * 0.85 - 1, size: FONT_SIZE, font: f, color: rgb(0.1, 0.12, 0.16) });
      };

      for (const plan of plans) {
        const header = plan.rows[0];
        const body = plan.rows.slice(1);
        for (let ci = 0; ci < plan.chunks.length; ci++) {
          const cols = plan.chunks[ci];
          const tableW = cols.reduce((s, c) => s + plan.widths[c], 0);
          for (let pi = 0; pi < plan.bodyPages; pi++) {
            report((done / total) * 95, `Drawing “${plan.name}” — page ${done + 1} of ${total}`);
            if (done % 5 === 0) await nextFrame();
            const page = out.addPage([pw, ph]);
            let top = ph - MARGIN;
            const title = plan.chunks.length > 1 ? `${plan.name}  (columns ${cols[0] + 1}–${cols[cols.length - 1] + 1} of ${plan.widths.length})` : plan.name;
            page.drawText(fitText(title, bold, 11, availW), { x: MARGIN, y: top - 12, size: 11, font: bold, color: rgb(0.07, 0.09, 0.15) });
            top -= TITLE_H;

            const slice = body.slice(pi * rowsPerPage, (pi + 1) * rowsPerPage);
            const tableTop = top;
            // Header row (repeated on every page)
            page.drawRectangle({ x: MARGIN, y: top - ROW_H, width: tableW, height: ROW_H, color: rgb(0.94, 0.95, 0.97) });
            let x = MARGIN;
            for (const c of cols) {
              drawCell(page, header[c] ?? "", bold, x, top, plan.widths[c]);
              x += plan.widths[c];
            }
            top -= ROW_H;
            for (const row of slice) {
              x = MARGIN;
              for (const c of cols) {
                if (row[c]) drawCell(page, row[c], font, x, top, plan.widths[c]);
                x += plan.widths[c];
              }
              top -= ROW_H;
            }
            const bottom = top;
            if (gridlines) {
              for (let y = tableTop; y >= bottom - 0.01; y -= ROW_H) {
                page.drawLine({ start: { x: MARGIN, y }, end: { x: MARGIN + tableW, y }, thickness: 0.5, color: lineColor });
              }
              x = MARGIN;
              page.drawLine({ start: { x, y: tableTop }, end: { x, y: bottom }, thickness: 0.5, color: lineColor });
              for (const c of cols) {
                x += plan.widths[c];
                page.drawLine({ start: { x, y: tableTop }, end: { x, y: bottom }, thickness: 0.5, color: lineColor });
              }
            } else {
              page.drawLine({ start: { x: MARGIN, y: tableTop - ROW_H }, end: { x: MARGIN + tableW, y: tableTop - ROW_H }, thickness: 0.75, color: lineColor });
            }
            done++;
          }
        }
      }

      report(97, "Saving PDF");
      const blob = bytesToBlob(await out.save({ useObjectStreams: true }), "application/pdf");
      recordHistory({ tool: "Excel to PDF", toolSlug: "excel-to-pdf", fileName: file.name, inputSize: file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(file.name, "converted"), pages: out.getPageCount(), skipped, replaced: cleaner.state.replaced, sheets: plans.length };
    });

  const reset = () => {
    setFile(null);
    setSheets([]);
    setSelected(new Set());
    setLoadError(null);
    job.reset();
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Spreadsheet converted"
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            <p>
              {r.sheets} sheet{r.sheets === 1 ? "" : "s"} on {r.pages} page{r.pages === 1 ? "" : "s"}.
            </p>
            {r.skipped.length > 0 && <p>Skipped empty sheet{r.skipped.length === 1 ? "" : "s"}: {r.skipped.join(", ")}.</p>}
            {r.replaced > 0 && <p>{r.replaced} character{r.replaced === 1 ? "" : "s"} outside the standard PDF font (e.g. non-Latin scripts or emoji) were replaced with “?”.</p>}
          </>
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download PDF"
        onReset={reset}
      />
    );
  }

  return (
    <div className="grid gap-5">
      {file ? (
        <FileBar name={file.name} size={file.size} detail={`${sheets.length} sheet${sheets.length === 1 ? "" : "s"}`} onReset={reset} />
      ) : (
        <Dropzone
          rule={RULE}
          maxBytes={MAX_FILE_BYTES}
          onFiles={pick}
          onReject={setLoadError}
          title="Drop an Excel, CSV or ODS file"
          hint=".xlsx, .xls, .csv or .ods"
          buttonLabel="Choose spreadsheet"
          disabled={loading}
        />
      )}
      {loading && <Progress value={null} label="Reading spreadsheet…" />}
      {loadError && <Alert onClose={() => setLoadError(null)}>{loadError}</Alert>}

      <Alert tone="info">
        Each sheet becomes a table of cell values (formulas show the result saved in the file). Charts, images, merged cells, colours and conditional
        formatting are not included. Wide sheets continue on extra pages, with the header row repeated on every page.
      </Alert>

      {file && (
        <>
          <div role="group" aria-labelledby="excel-sheets-label" className="rounded-2xl border border-line bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p id="excel-sheets-label" className="label-caps">Sheets to include</p>
              <div className="flex gap-1">
                <button type="button" onClick={() => setSelected(new Set(sheets.map((s) => s.name)))} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50">
                  Select all
                </button>
                <button type="button" onClick={() => setSelected(new Set())} className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-slate-100">
                  Clear
                </button>
              </div>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {sheets.map((s, i) => (
                <li key={s.name}>
                  <label htmlFor={`sheet-${i}`} className={`flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2.5 hover:border-brand-200 ${s.rows.length ? "" : "opacity-60"}`}>
                    <input id={`sheet-${i}`} type="checkbox" className="check" checked={selected.has(s.name)} onChange={() => toggle(s.name)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{s.name}</span>
                      <span className="block text-xs text-muted">
                        {s.rows.length ? `${s.rows.length.toLocaleString()} rows · ${s.rows[0].length} columns` : "Empty — will be skipped"}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <OptionsCard>
            <Field label="Orientation">
              <Segmented<Orientation>
                label="Orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: "portrait", label: "Portrait" },
                  { value: "landscape", label: "Landscape" },
                ]}
              />
            </Field>
            <Toggle id="excel-gridlines" label="Include gridlines" hint="Draw cell borders around every value." checked={gridlines} onChange={setGridlines} />
          </OptionsCard>

          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} disabled={selected.size === 0} icon={<Sheet className="h-5 w-5" />}>
            {selected.size ? `Convert ${selected.size} sheet${selected.size === 1 ? "" : "s"} to PDF` : "Select at least one sheet"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
