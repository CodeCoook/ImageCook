"use client";

import { Presentation } from "lucide-react";
import { downloadBlob } from "@/lib/files";
import { pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";

/** Render scale (2 = 144 DPI), reduced for very large pages to keep memory in check. */
const SCALE = 2;
const MAX_SIDE_PX = 4000;

export default function PdfToPowerPoint() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; slides: number }>();
  const doc = pdf.doc;

  const convert = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const { default: PptxGenJS } = await import("pptxgenjs");
      const pptx = new PptxGenJS();

      // Slide size follows the first page's aspect ratio (10 in on the long side).
      const first = (await doc.pdf.getPage(1)).getViewport({ scale: 1 });
      const ratio = first.width / first.height;
      const slideW = ratio >= 1 ? 10 : 10 * ratio;
      const slideH = ratio >= 1 ? 10 / ratio : 10;
      pptx.defineLayout({ name: "IMAGECOOK_PDF", width: slideW, height: slideH });
      pptx.layout = "IMAGECOOK_PDF";
      pptx.title = doc.file.name.replace(/\.pdf$/i, "");

      for (let i = 1; i <= doc.numPages; i++) {
        report(((i - 1) / doc.numPages) * 90, `Rendering page ${i} of ${doc.numPages}`);
        const vp = (await doc.pdf.getPage(i)).getViewport({ scale: 1 });
        const scale = Math.min(SCALE, MAX_SIDE_PX / Math.max(vp.width, vp.height));
        const { canvas } = await renderPage(doc.pdf, i, scale);
        const data = canvas.toDataURL("image/jpeg", 0.9);
        canvas.width = canvas.height = 0;

        // Fit pages with a different shape inside the slide, centred.
        const pageRatio = vp.width / vp.height;
        let w = slideW;
        let h = slideW / pageRatio;
        if (h > slideH) {
          h = slideH;
          w = slideH * pageRatio;
        }
        const slide = pptx.addSlide();
        slide.background = { color: "FFFFFF" };
        slide.addImage({ data, x: (slideW - w) / 2, y: (slideH - h) / 2, w, h });
      }

      report(93, "Packaging PowerPoint file");
      const out = await pptx.write({ outputType: "blob" });
      const blob = out instanceof Blob ? out : new Blob([out as BlobPart], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
      recordHistory({ tool: "PDF to PowerPoint", toolSlug: "pdf-to-powerpoint", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "converted", "pptx"), slides: doc.numPages };
    });

  if (job.result) {
    const r = job.result;
    return (
      <ResultPanel
        title="PowerPoint ready"
        fileName={r.name}
        size={r.blob.size}
        note={`${r.slides} slide${r.slides === 1 ? "" : "s"}, each showing one PDF page as a high-resolution image.`}
        onDownload={() => downloadBlob(r.blob, r.name)}
        downloadLabel="Download .pptx"
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to convert to PowerPoint" />
      <Alert tone="info">
        Each PDF page becomes a full-slide, high-resolution image, so the slides look exactly like the PDF — but their text is not editable. You can add
        new text boxes or notes on top in PowerPoint.
      </Alert>
      {doc && (
        <>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={convert} busy={job.busy} icon={<Presentation className="h-5 w-5" />}>
            Convert {doc.numPages} page{doc.numPages === 1 ? "" : "s"} to PowerPoint
          </ActionButton>
        </>
      )}
    </div>
  );
}
