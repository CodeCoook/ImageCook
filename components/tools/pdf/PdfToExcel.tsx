"use client";

import { Sheet } from "lucide-react";
import { useEffect, useState } from "react";
import { downloadBlob } from "@/lib/files";
import { getPageTextItems, groupLines, pdfFileName, type TextItemLite } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";

type Format = "xlsx" | "csv";

const PREVIEW_ROWS = 20;
const NO_TEXT_MSG = "No selectable text was found in this PDF — it is probably a scanned document. Run it through the OCR PDF tool first; tables in scanned images can’t be read directly.";

interface Segment {
  text: string;
  x: number;
  right: number;
}

/**
 * Turn one page's positioned text into a grid: rows by y (shared line grouping), columns by
 * sweeping the x-positions of every cell from left to right and starting a new column wherever
 * there is a horizontal gap. Spans (not just x-starts) are used so right-aligned numbers stay in
 * the same column as their left-aligned header.
 */
function pageTable(items: TextItemLite[]): string[][] {
  const lines = groupLines(items);
  if (!lines.length) return [];
  const heights = items.map((i) => i.height).sort((a, b) => a - b);
  const medianH = heights[Math.floor(heights.length / 2)] || 10;

  // Within a row, merge items separated by normal word spacing into one cell segment.
  const rows: Segment[][] = lines.map((line) => {
    const segs: Segment[] = [];
    for (const it of line.items) {
      if (!it.str.trim()) continue;
      const last = segs[segs.length - 1];
      const gap = last ? it.x - last.right : Infinity;
      if (last && gap < Math.max(2, it.height * 0.45)) {
        last.text += (gap > it.height * 0.12 && !last.text.endsWith(" ") && !it.str.startsWith(" ") ? " " : "") + it.str;
        last.right = Math.max(last.right, it.x + it.width);
      } else {
        segs.push({ text: it.str, x: it.x, right: it.x + it.width });
      }
    }
    return segs.map((s) => ({ ...s, text: s.text.replace(/\s+/g, " ").trim() })).filter((s) => s.text);
  });

  // Column boundaries come from rows with 2+ cells, so titles and paragraphs can't merge columns.
  const multi = rows.filter((r) => r.length >= 2).flat();
  const basis = (multi.length ? multi : rows.flat()).sort((a, b) => a.x - b.x);
  const minGap = Math.max(2, medianH * 0.25);
  const cols: { start: number; end: number }[] = [];
  for (const s of basis) {
    const last = cols[cols.length - 1];
    if (last && s.x <= last.end + minGap) last.end = Math.max(last.end, s.right);
    else cols.push({ start: s.x, end: s.right });
  }

  const columnOf = (s: Segment) => {
    const mid = (s.x + s.right) / 2;
    let best = 0;
    let bestDist = Infinity;
    cols.forEach((c, i) => {
      const d = mid < c.start ? c.start - mid : mid > c.end ? mid - c.end : 0;
      if (d < bestDist) {
        best = i;
        bestDist = d;
      }
    });
    return best;
  };

  return rows.map((segs) => {
    const cells = new Array<string>(cols.length).fill("");
    for (const s of segs) {
      const c = columnOf(s);
      cells[c] = cells[c] ? `${cells[c]} ${s.text}` : s.text;
    }
    return cells;
  });
}

/** Store plain numbers as numbers so they can be summed in Excel. */
function toCell(s: string): string | number {
  const t = s.trim();
  if (/^-?\d{1,15}(\.\d+)?$/.test(t) && !/^-?0\d/.test(t)) return Number(t);
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) return Number(t.replace(/,/g, ""));
  return s;
}

const csvEscape = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export default function PdfToExcel() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; pages: number; empty: number; format: Format }>();
  const [format, setFormat] = useState<Format>("xlsx");
  const [preview, setPreview] = useState<string[][] | null>(null);
  const [previewBusy, setPreviewBusy] = useState(false);
  const doc = pdf.doc;

  useEffect(() => {
    if (!doc) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    setPreviewBusy(true);
    getPageTextItems(doc.pdf, 1)
      .then(({ items }) => {
        if (!cancelled) setPreview(pageTable(items));
      })
      .catch(() => {
        if (!cancelled) setPreview([]);
      })
      .finally(() => {
        if (!cancelled) setPreviewBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [doc]);

  const convert = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const tables: { page: number; rows: string[][] }[] = [];
      for (let p = 1; p <= doc.numPages; p++) {
        report(((p - 1) / doc.numPages) * 85, `Reading table data on page ${p} of ${doc.numPages}`);
        const { items } = await getPageTextItems(doc.pdf, p);
        tables.push({ page: p, rows: pageTable(items) });
      }
      const withText = tables.filter((t) => t.rows.length);
      if (!withText.length) throw new Error(NO_TEXT_MSG);

      let blob: Blob;
      if (format === "csv") {
        const csv = withText.map((t) => t.rows.map((r) => r.map(csvEscape).join(",")).join("\r\n")).join("\r\n\r\n");
        blob = new Blob([`﻿${csv}\r\n`], { type: "text/csv;charset=utf-8" });
      } else {
        report(90, "Building Excel workbook");
        const XLSX = await import("xlsx");
        const wb = XLSX.utils.book_new();
        for (const t of withText) {
          const ws = XLSX.utils.aoa_to_sheet(t.rows.map((r) => r.map(toCell)));
          const cols = t.rows.reduce((n, r) => Math.max(n, r.length), 0);
          ws["!cols"] = Array.from({ length: cols }, (_, c) => ({
            wch: Math.min(60, Math.max(8, ...t.rows.map((r) => (r[c] ?? "").length + 2))),
          }));
          XLSX.utils.book_append_sheet(wb, ws, `Page ${t.page}`);
        }
        const out = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
        blob = new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      }
      recordHistory({ tool: "PDF to Excel", toolSlug: "pdf-to-excel", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "converted", format), pages: withText.length, empty: tables.length - withText.length, format };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title={r.format === "csv" ? "CSV file ready" : "Excel workbook ready"}
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            {r.format === "csv"
              ? `${r.pages} page${r.pages === 1 ? "" : "s"} of rows, separated by a blank line.`
              : `${r.pages} sheet${r.pages === 1 ? "" : "s"}, one per PDF page (“Page 1”, “Page 2”, …).`}
            {r.empty > 0 && ` ${r.empty} page${r.empty === 1 ? "" : "s"} without text ${r.empty === 1 ? "was" : "were"} skipped.`}
          </>
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel={r.format === "csv" ? "Download .csv" : "Download .xlsx"}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const previewRows = preview?.slice(0, PREVIEW_ROWS) ?? [];
  const previewCols = previewRows.reduce((n, r) => Math.max(n, r.length), 0);

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF with tables" />
      <Alert tone="info">
        Text is grouped into rows and columns from its position on the page. This works best for digitally created tables; merged cells, multi-line cells and
        scanned tables are not reliable — check the result before using it.
      </Alert>
      {doc && (
        <>
          <section aria-labelledby="pdf-excel-preview" className="rounded-2xl border border-line bg-white p-4">
            <p id="pdf-excel-preview" className="mb-3 label-caps">
              Preview · page 1{preview && preview.length > PREVIEW_ROWS ? ` · first ${PREVIEW_ROWS} of ${preview.length} rows` : ""}
            </p>
            {previewBusy ? (
              <Progress value={null} label="Reading page 1…" />
            ) : previewRows.length ? (
              <div className="max-h-96 overflow-auto rounded-lg border border-line">
                <table className="w-full border-collapse text-left text-xs">
                  <tbody>
                    {previewRows.map((r, i) => (
                      <tr key={i} className={i === 0 ? "bg-canvas font-semibold" : ""}>
                        {Array.from({ length: previewCols }, (_, c) => (
                          <td key={c} className="max-w-[14rem] truncate border border-line px-2 py-1.5 text-ink" title={r[c] ?? ""}>
                            {r[c] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Alert tone="warning">
                {doc.numPages > 1
                  ? "Page 1 has no selectable text. Other pages may still contain tables; if the whole PDF is scanned, run OCR PDF first."
                  : NO_TEXT_MSG}
              </Alert>
            )}
          </section>

          <OptionsCard>
            <Field label="Output format" hint={format === "xlsx" ? "One worksheet per PDF page." : "All pages in one file, with a blank line between pages."}>
              <Segmented<Format>
                label="Output format"
                value={format}
                onChange={setFormat}
                options={[
                  { value: "xlsx", label: "Excel (.xlsx)" },
                  { value: "csv", label: "CSV (.csv)" },
                ]}
              />
            </Field>
          </OptionsCard>

          {job.error && <Alert tone={job.error === NO_TEXT_MSG ? "warning" : "error"}>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<Sheet className="h-5 w-5" />}>
            Convert to {format === "csv" ? "CSV" : "Excel"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
