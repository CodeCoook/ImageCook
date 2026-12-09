"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import { downloadBlob, extension, MAX_FILE_BYTES } from "@/lib/files";
import { pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { renderHtmlToPdf, type PaperSize } from "./_convert-helpers";

const RULE = {
  accept: ".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword",
  extensions: ["docx", "doc"],
  label: "Word .docx files",
};

type Margin = "narrow" | "normal" | "wide";
const MARGIN_PT: Record<Margin, number> = { narrow: 36, normal: 54, wide: 72 };

interface MammothMessage {
  type: string;
  message: string;
}
interface MammothModule {
  convertToHtml(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string; messages: MammothMessage[] }>;
}

async function loadMammoth(): Promise<MammothModule> {
  // mammoth ships without TypeScript declarations, so describe the one call we use.
  const mod = (await import("mammoth")) as unknown as MammothModule & { default?: MammothModule };
  return mod.default ?? mod;
}

export default function WordToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const [paper, setPaper] = useState<PaperSize>("a4");
  const [margin, setMargin] = useState<Margin>("normal");
  const job = useJob<{ blob: Blob; name: string; pages: number; warnings: number; replacedChars: number }>();

  const pick = (files: File[]) => {
    setRejectMsg(null);
    job.reset();
    const f = files[0];
    if (extension(f.name) === "doc") {
      setRejectMsg(
        `“${f.name}” is an older Word 97–2003 (.doc) file, which can’t be read in the browser. Open it in Word, LibreOffice or Google Docs, use Save As → Word Document (.docx), then convert that file.`,
      );
      return;
    }
    setFile(f);
  };

  const convert = () =>
    job.run(async (report) => {
      if (!file) throw new Error("Choose a .docx file first.");
      report(null, "Reading the Word document…");
      const buf = await file.arrayBuffer();
      const head = new Uint8Array(buf.slice(0, 2));
      if (head[0] !== 0x50 || head[1] !== 0x4b) {
        throw new Error("This file isn’t a valid .docx document. If it was renamed from .doc, re-save it as .docx in Word first.");
      }
      const mammoth = await loadMammoth();
      let html: string;
      let messages: MammothMessage[];
      try {
        const res = await mammoth.convertToHtml({ arrayBuffer: buf });
        html = res.value;
        messages = res.messages;
      } catch {
        throw new Error("This .docx file could not be read. It may be damaged or password-protected.");
      }
      if (!html.replace(/<[^>]+>/g, "").trim() && !/<img\b/i.test(html)) {
        throw new Error("No text or images were found in this document.");
      }
      report(null, "Laying out pages…");
      const { blob, pages, failedImages, replacedChars } = await renderHtmlToPdf(html, { paper, margin: MARGIN_PT[margin] });
      const warnings = messages.filter((m) => m.type === "warning").length + failedImages;
      recordHistory({ tool: "Word to PDF", toolSlug: "word-to-pdf", fileName: file.name, inputSize: file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(file.name, "converted"), pages, warnings, replacedChars };
    });

  const reset = () => {
    setFile(null);
    job.reset();
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="Word document converted"
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            {r.pages} page{r.pages === 1 ? "" : "s"} created.
            {r.warnings > 0 &&
              ` ${r.warnings} element${r.warnings === 1 ? " was" : "s were"} simplified or skipped during conversion (for example unsupported styles or objects).`}
            {r.replacedChars > 0 &&
              ` ${r.replacedChars} character${r.replacedChars === 1 ? "" : "s"} outside the standard PDF fonts (for example non-Latin scripts or emoji) ${r.replacedChars === 1 ? "was" : "were"} replaced with “?”.`}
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
        <FileBar name={file.name} size={file.size} detail="Word document" onReset={reset} />
      ) : (
        <Dropzone
          rule={RULE}
          maxBytes={MAX_FILE_BYTES}
          onFiles={pick}
          onReject={setRejectMsg}
          title="Drop a Word .docx file"
          hint="or choose one from your device"
          buttonLabel="Choose .docx file"
        />
      )}
      {rejectMsg && <Alert onClose={() => setRejectMsg(null)}>{rejectMsg}</Alert>}

      <Alert tone="info">
        Keeps headings, paragraphs, bold and italic text, lists, simple tables and embedded images. The exact Word page layout, headers and
        footers, text boxes and custom fonts are not reproduced, and non-Latin scripts may not display because the PDF uses standard fonts.
      </Alert>

      {file && (
        <>
          <OptionsCard>
            <Field label="Page size">
              <Segmented<PaperSize>
                label="Page size"
                value={paper}
                onChange={setPaper}
                options={[
                  { value: "a4", label: "A4" },
                  { value: "letter", label: "Letter" },
                ]}
              />
            </Field>
            <Field label="Margins">
              <Segmented<Margin>
                label="Margins"
                value={margin}
                onChange={setMargin}
                options={[
                  { value: "narrow", label: "Narrow" },
                  { value: "normal", label: "Normal" },
                  { value: "wide", label: "Wide" },
                ]}
              />
            </Field>
          </OptionsCard>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={null} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<FileText className="h-5 w-5" />}>
            Convert to PDF
          </ActionButton>
        </>
      )}
    </div>
  );
}
