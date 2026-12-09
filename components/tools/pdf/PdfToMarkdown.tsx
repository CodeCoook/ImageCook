"use client";

import { Check, Copy, FileCode2 } from "lucide-react";
import { useMemo, useState } from "react";
import { downloadBlob } from "@/lib/files";
import { pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { extractTextBlocks, looksScanned, type TextBlock } from "./_convert-helpers";

const SCANNED_MSG = "This PDF has no selectable text — it is probably a scanned document. Run it through the OCR PDF tool first to recognise the text.";

/** Escape characters that would otherwise turn plain text into Markdown syntax at the start of a line. */
const escapeLead = (s: string) => s.replace(/^(#{1,6}\s|>|[-+*]\s|\d+[.)]\s)/, "\\$1");

function toMarkdown(pages: TextBlock[][], separators: boolean): string {
  const parts: string[] = [];
  pages.forEach((blocks, pi) => {
    if (pi > 0 && separators && parts.length) parts.push("---");
    let prev: TextBlock | null = null;
    for (const b of blocks) {
      const line =
        b.kind === "heading"
          ? `${"#".repeat(b.level)} ${b.text}`
          : b.kind === "bullet"
            ? `- ${b.text}`
            : b.kind === "numbered"
              ? `${b.marker} ${b.text}`
              : escapeLead(b.text);
      // Consecutive list items of the same kind stay together as one list.
      const sameList = prev && prev.kind === b.kind && (b.kind === "bullet" || b.kind === "numbered");
      if (sameList) parts[parts.length - 1] += `\n${line}`;
      else parts.push(line);
      prev = b;
    }
  });
  return parts.join("\n\n").trim() + "\n";
}

export default function PdfToMarkdown() {
  const pdf = usePdf();
  const job = useJob<{ pages: TextBlock[][]; lowText: boolean }>();
  const [separators, setSeparators] = useState(true);
  const [copied, setCopied] = useState(false);
  const doc = pdf.doc;

  const markdown = useMemo(() => (job.result ? toMarkdown(job.result.pages, separators) : ""), [job.result, separators]);
  const name = doc ? pdfFileName(doc.file.name, "converted", "md") : "document.md";

  const convert = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const extracted = await extractTextBlocks(doc.pdf, (p, n) => report((p / n) * 95, `Reading text on page ${p} of ${n}`));
      if (extracted.chars === 0) throw new Error(SCANNED_MSG);
      const md = toMarkdown(extracted.pages, separators);
      recordHistory({ tool: "PDF to Markdown", toolSlug: "pdf-to-markdown", fileName: doc.file.name, inputSize: doc.file.size, outputSize: new Blob([md]).size });
      return { pages: extracted.pages, lowText: looksScanned(extracted.chars, doc.numPages) };
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      job.setError("Your browser blocked clipboard access. Select the text in the preview and copy it manually.");
    }
  };

  const separatorToggle = (
    <Toggle
      id="md-page-separators"
      label="Add “---” between pages"
      hint="Inserts a horizontal rule wherever a new PDF page starts."
      checked={separators}
      onChange={setSeparators}
    />
  );

  if (job.result) {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    return (
      <ResultPanel
        title="Markdown ready"
        fileName={name}
        size={blob.size}
        note={job.result.lowText ? "Very little text was found. If parts of the PDF are scanned images, run OCR PDF first for a complete result." : undefined}
        onDownload={() => downloadBlob(blob, name)}
        downloadLabel="Download .md"
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      >
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="md-preview" className="label !mb-0">
              Preview
            </label>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50"
            >
              {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy Markdown"}
            </button>
          </div>
          <textarea id="md-preview" readOnly value={markdown} className="field min-h-72 font-mono text-xs leading-relaxed" spellCheck={false} />
          {job.error && <Alert onClose={() => job.setError(null)}>{job.error}</Alert>}
          {separatorToggle}
        </div>
      </ResultPanel>
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to convert to Markdown" />
      <Alert tone="info">
        Headings are detected from relative font size, plus bullet and numbered lists and paragraphs. Images, tables and multi-column layouts are not
        preserved, and scanned PDFs need OCR first.
      </Alert>
      {doc && (
        <>
          <OptionsCard>{separatorToggle}</OptionsCard>
          {job.error && <Alert tone={job.error === SCANNED_MSG ? "warning" : "error"}>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<FileCode2 className="h-5 w-5" />}>
            Convert to Markdown
          </ActionButton>
        </>
      )}
    </div>
  );
}
