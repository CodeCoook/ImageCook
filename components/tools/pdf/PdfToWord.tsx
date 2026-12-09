"use client";

import { FileText } from "lucide-react";
import { downloadBlob } from "@/lib/files";
import { pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { extractTextBlocks, looksScanned } from "./_convert-helpers";

const SCANNED_MSG = "This PDF has little or no selectable text — it is probably a scanned document. Run it through the OCR PDF tool first to recognise the text.";

export default function PdfToWord() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; paragraphs: number; headings: number; lowText: boolean }>();
  const doc = pdf.doc;

  const convert = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const extracted = await extractTextBlocks(doc.pdf, (p, n) => report((p / n) * 80, `Reading text on page ${p} of ${n}`));
      if (extracted.chars === 0) throw new Error(SCANNED_MSG);

      report(85, "Building Word document");
      const { Document, Packer, Paragraph, HeadingLevel, TextRun } = await import("docx");
      const children: InstanceType<typeof Paragraph>[] = [];
      let headings = 0;
      extracted.pages.forEach((blocks, pi) => {
        blocks.forEach((b, bi) => {
          const pageBreakBefore = pi > 0 && bi === 0;
          if (b.kind === "heading") {
            headings++;
            children.push(new Paragraph({ text: b.text, heading: b.level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2, pageBreakBefore }));
          } else if (b.kind === "bullet") {
            children.push(new Paragraph({ children: [new TextRun(b.text)], bullet: { level: 0 }, pageBreakBefore }));
          } else if (b.kind === "numbered") {
            children.push(new Paragraph({ children: [new TextRun(`${b.marker} ${b.text}`)], indent: { left: 360, hanging: 360 }, pageBreakBefore }));
          } else {
            children.push(new Paragraph({ children: [new TextRun(b.text)], spacing: { after: 160 }, pageBreakBefore }));
          }
        });
        // Keep blank pages as blank pages.
        if (!blocks.length) children.push(new Paragraph({ children: [], pageBreakBefore: pi > 0 }));
      });

      const wordDoc = new Document({
        creator: "Image Cook",
        styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
        sections: [{ children }],
      });
      const blob = await Packer.toBlob(wordDoc);
      recordHistory({ tool: "PDF to Word", toolSlug: "pdf-to-word", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return {
        blob,
        name: pdfFileName(doc.file.name, "converted", "docx"),
        paragraphs: children.length,
        headings,
        lowText: looksScanned(extracted.chars, doc.numPages),
      };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Word document ready"
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            <p>
              {r.paragraphs} paragraph{r.paragraphs === 1 ? "" : "s"}
              {r.headings ? `, including ${r.headings} heading${r.headings === 1 ? "" : "s"}` : ""}, with a page break wherever a new PDF page starts.
            </p>
            {r.lowText && <p className="mt-1 text-amber-800">Very little text was found. If parts of the PDF are scanned images, run OCR PDF first for a complete result.</p>}
          </>
        }
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download .docx"
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to convert to Word" />
      <Alert tone="info">
        Text-focused conversion: paragraphs, headings (detected by font size) and simple lists are rebuilt as editable Word text. Images, columns,
        tables and the exact page layout are not preserved, and scanned PDFs need OCR first.
      </Alert>
      {doc && (
        <>
          {job.error && (
            <Alert tone={job.error === SCANNED_MSG ? "warning" : "error"}>{job.error}</Alert>
          )}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<FileText className="h-5 w-5" />}>
            Convert to Word (.docx)
          </ActionButton>
        </>
      )}
    </div>
  );
}
