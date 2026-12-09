"use client";

import { Scissors } from "lucide-react";
import { useState } from "react";
import { bytesToBlob, downloadBlob, parsePageRanges, parseRangeGroups, zipFiles } from "@/lib/files";
import { openPdfLib, pdfFileName, loadPdfLib } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, Segmented } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { PageGrid, SelectionBar } from "../shared/PageGrid";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";

type Mode = "each" | "ranges" | "extract";

export default function SplitPdf() {
  const pdf = usePdf({ thumbnails: true });
  const job = useJob<{ blob: Blob; name: string; count: number }>();
  const [mode, setMode] = useState<Mode>("ranges");
  const [ranges, setRanges] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const doc = pdf.doc;

  const toggle = (i: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      const { PDFDocument } = await loadPdfLib();
      const src = await openPdfLib(doc.bytes);
      const n = src.getPageCount();
      let groups: number[][];
      if (mode === "each") groups = Array.from({ length: n }, (_, i) => [i]);
      else if (mode === "ranges") {
        if (!ranges.trim()) throw new Error("Enter page ranges, for example 1-3, 5, 8-10.");
        groups = parseRangeGroups(ranges, n);
      } else {
        if (selected.size === 0) throw new Error("Select at least one page to extract.");
        groups = [[...selected].sort((a, b) => a - b)];
      }
      const outputs: { name: string; blob: Blob }[] = [];
      for (let g = 0; g < groups.length; g++) {
        report((g / groups.length) * 100, `Creating file ${g + 1} of ${groups.length}`);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, groups[g]);
        pages.forEach((p) => out.addPage(p));
        const label = groups[g].length === 1 ? `page-${groups[g][0] + 1}` : `pages-${groups[g][0] + 1}-${groups[g][groups[g].length - 1] + 1}`;
        outputs.push({ name: pdfFileName(doc.file.name, mode === "extract" ? "extracted" : label), blob: bytesToBlob(await out.save(), "application/pdf") });
      }
      recordHistory({ tool: "Split PDF", toolSlug: "split-pdf", fileName: doc.file.name, inputSize: doc.file.size });
      if (outputs.length === 1) return { ...outputs[0], count: 1 };
      report(98, "Packing ZIP");
      return { blob: await zipFiles(outputs), name: pdfFileName(doc.file.name, "split", "zip"), count: outputs.length };
    });

  if (job.result) {
    return (
      <ResultPanel
        title={job.result.count > 1 ? `${job.result.count} PDFs created` : "Your PDF is ready"}
        fileName={job.result.name}
        size={job.result.blob.size}
        note={job.result.count > 1 ? "All files are bundled in one ZIP archive." : undefined}
        onDownload={() => downloadBlob(job.result!.blob, job.result!.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
          setSelected(new Set());
          setRanges("");
        }}
      />
    );
  }

  let rangeError: string | null = null;
  if (doc && mode === "ranges" && ranges.trim()) {
    try {
      parsePageRanges(ranges, doc.numPages);
    } catch (e) {
      rangeError = (e as Error).message;
    }
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to split" />
      {doc && (
        <>
          <OptionsCard title="Split mode">
            <Segmented
              label="Split mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "ranges", label: "Custom ranges" },
                { value: "each", label: "Every page" },
                { value: "extract", label: "Pick pages" },
              ]}
            />
            {mode === "ranges" && (
              <Field label="Page ranges" htmlFor="split-r" hint={`Each comma-separated item becomes its own PDF. Document has ${doc.numPages} pages.`}>
                <input id="split-r" className="field font-mono" placeholder="e.g. 1-3, 5, 8-10" value={ranges} onChange={(e) => setRanges(e.target.value)} />
              </Field>
            )}
            {mode === "each" && <p className="text-sm text-muted">Creates {doc.numPages} single-page PDFs, downloaded together as a ZIP.</p>}
            {mode === "extract" && <SelectionBar count={selected.size} total={doc.numPages} onAll={() => setSelected(new Set(Array.from({ length: doc.numPages }, (_, i) => i)))} onNone={() => setSelected(new Set())} />}
          </OptionsCard>
          {rangeError && <Alert tone="warning">{rangeError}</Alert>}
          <PageGrid count={doc.numPages} thumbs={pdf.thumbs} selected={mode === "extract" ? selected : undefined} onToggle={mode === "extract" ? toggle : undefined} />
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={Boolean(rangeError)} icon={<Scissors className="h-5 w-5" />}>
            {mode === "extract" ? `Extract ${selected.size || ""} page${selected.size === 1 ? "" : "s"}` : "Split PDF"}
          </ActionButton>
        </>
      )}
    </div>
  );
}
