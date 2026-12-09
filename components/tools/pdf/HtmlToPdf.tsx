"use client";

import { Code2 } from "lucide-react";
import { useState } from "react";
import { downloadBlob, MAX_FILE_BYTES } from "@/lib/files";
import { pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented } from "../shared/Controls";
import { Dropzone } from "../shared/Dropzone";
import { Alert, Progress } from "../shared/Feedback";
import { FileBar } from "../shared/FileBar";
import { ResultPanel } from "../shared/ResultPanel";
import { useJob } from "../shared/usePdf";
import { RENDER_ROOT_CLASS, renderHtmlToPdf, sanitizeHtml, scopeCss, type PaperSize } from "./_convert-helpers";

const RULE = { accept: ".html,.htm,text/html", extensions: ["html", "htm"], label: "HTML files" };
const MAX_PASTE_CHARS = 5_000_000;

type Source = "paste" | "file";
type Margin = "none" | "small" | "normal" | "large";
const MARGIN_PT: Record<Margin, number> = { none: 0, small: 18, normal: 36, large: 72 };

const SAMPLE = `<h1>Quarterly update</h1>
<p>This paragraph has <strong>bold</strong> and <em>italic</em> text.</p>
<ul><li>First point</li><li>Second point</li></ul>`;

export default function HtmlToPdf() {
  const [source, setSource] = useState<Source>("paste");
  const [pasted, setPasted] = useState("");
  const [file, setFile] = useState<{ name: string; size: number; text: string } | null>(null);
  const [rejectMsg, setRejectMsg] = useState<string | null>(null);
  const [paper, setPaper] = useState<PaperSize>("a4");
  const [margin, setMargin] = useState<Margin>("normal");
  const job = useJob<{ blob: Blob; name: string; pages: number; notes: string[] }>();

  const html = source === "paste" ? pasted : file?.text ?? "";
  const ready = html.trim().length > 0;

  const pick = async (files: File[]) => {
    setRejectMsg(null);
    job.reset();
    try {
      const f = files[0];
      setFile({ name: f.name, size: f.size, text: await f.text() });
    } catch {
      setRejectMsg("This file could not be read as text.");
    }
  };

  const convert = () =>
    job.run(async (report) => {
      if (!ready) throw new Error(source === "paste" ? "Paste some HTML first." : "Choose an .html file first.");
      report(null, "Cleaning HTML…");
      const clean = sanitizeHtml(html);
      if (!clean.body.replace(/<[^>]+>/g, "").trim() && !/<(img|svg|table|hr)\b/i.test(clean.body)) {
        throw new Error("There is no visible content in this HTML to convert.");
      }
      const extraCss = scopeCss(clean.css, `.${RENDER_ROOT_CLASS}`);
      report(null, "Laying out pages…");
      const { blob, pages, failedImages, replacedChars } = await renderHtmlToPdf(clean.body, { paper, margin: MARGIN_PT[margin], extraCss, rootStyle: clean.bodyStyle });

      const notes: string[] = [];
      if (clean.removedScripts || clean.removedHandlers) notes.push("Scripts and event handlers were removed for safety; the PDF shows the page as written, before any JavaScript runs.");
      if (clean.externalStylesheets) notes.push(`${clean.externalStylesheets} external stylesheet link${clean.externalStylesheets === 1 ? " was" : "s were"} not loaded — put CSS in a <style> block to include it.`);
      if (clean.unresolvedImages) notes.push(`${clean.unresolvedImages} image${clean.unresolvedImages === 1 ? "" : "s"} with relative paths could not be found and ${clean.unresolvedImages === 1 ? "was" : "were"} left out.`);
      if (replacedChars) notes.push(`${replacedChars} character${replacedChars === 1 ? "" : "s"} outside the standard PDF fonts (for example non-Latin scripts or emoji) ${replacedChars === 1 ? "was" : "were"} replaced with “?”.`);
      if (failedImages) notes.push(`${failedImages} image${failedImages === 1 ? "" : "s"} could not be loaded (often a remote host blocking cross-origin access) and ${failedImages === 1 ? "was" : "were"} replaced by ${failedImages === 1 ? "its" : "their"} alt text.`);

      const baseName = source === "file" && file ? file.name : "html-page.html";
      recordHistory({ tool: "HTML to PDF", toolSlug: "html-to-pdf", fileName: baseName, inputSize: new Blob([html]).size, outputSize: blob.size });
      return { blob, name: pdfFileName(baseName, "converted"), pages, notes };
    });

  const reset = () => {
    setFile(null);
    setPasted("");
    job.reset();
  };

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="HTML converted to PDF"
        fileName={r.name}
        size={r.blob.size}
        note={
          <>
            <p>
              {r.pages} page{r.pages === 1 ? "" : "s"} created.
            </p>
            {r.notes.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {r.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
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
      <Segmented<Source>
        label="HTML source"
        value={source}
        onChange={(v) => {
          setSource(v);
          job.reset();
        }}
        options={[
          { value: "paste", label: "Paste HTML" },
          { value: "file", label: "Upload .html file" },
        ]}
      />

      {source === "paste" ? (
        <Field label="HTML code" htmlFor="html-source" hint={`${pasted.length.toLocaleString()} characters`}>
          <textarea
            id="html-source"
            className="field min-h-56 font-mono text-xs leading-relaxed"
            value={pasted}
            maxLength={MAX_PASTE_CHARS}
            onChange={(e) => {
              setPasted(e.target.value);
              if (job.error) job.reset();
            }}
            placeholder={SAMPLE}
            spellCheck={false}
          />
        </Field>
      ) : file ? (
        <FileBar name={file.name} size={file.size} detail="HTML file" onReset={() => setFile(null)} />
      ) : (
        <Dropzone
          rule={RULE}
          maxBytes={MAX_FILE_BYTES}
          onFiles={pick}
          onReject={setRejectMsg}
          title="Drop an .html or .htm file"
          hint="or choose one from your device"
          buttonLabel="Choose HTML file"
        />
      )}
      {rejectMsg && <Alert onClose={() => setRejectMsg(null)}>{rejectMsg}</Alert>}

      <Alert tone="info">
        The HTML is rendered in your browser. Remote images and CSS may not load because of browser cross-origin rules, and converting a live web
        address isn’t possible without a server — save the page as .html or paste its code instead. Scripts are removed before rendering.
      </Alert>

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
        <Field label="Margin">
          <Segmented<Margin>
            label="Margin"
            value={margin}
            onChange={setMargin}
            options={[
              { value: "none", label: "None" },
              { value: "small", label: "Small" },
              { value: "normal", label: "Normal" },
              { value: "large", label: "Large" },
            ]}
          />
        </Field>
      </OptionsCard>

      {job.error && <Alert>{job.error}</Alert>}
      {job.busy && <Progress value={null} label={job.status} />}
      <ActionButton onClick={convert} busy={job.busy} disabled={!ready} icon={<Code2 className="h-5 w-5" />}>
        {ready ? "Convert HTML to PDF" : source === "paste" ? "Paste HTML to continue" : "Choose a file to continue"}
      </ActionButton>
    </div>
  );
}
