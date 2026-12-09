"use client";

import { useState } from "react";
import { MAX_PDF_BYTES } from "@/lib/files";
import { Dropzone } from "./Dropzone";
import { Alert, Progress } from "./Feedback";
import { FileBar } from "./FileBar";
import type { LoadedPdf } from "./usePdf";

export const PDF_RULE = { accept: ".pdf,application/pdf", extensions: ["pdf"], label: "PDF files" };

/**
 * Standard "pick one PDF" step. Shows the dropzone until a document is loaded,
 * then a FileBar with a reset action.
 */
export function SinglePdfInput({
  pdf,
  title = "Drop a PDF here",
  hint = "or choose one from your device",
}: {
  pdf: {
    doc: LoadedPdf | null;
    loading: boolean;
    error: string | null;
    setError: (e: string | null) => void;
    load: (f: File) => void;
    reset: () => void;
  };
  title?: string;
  hint?: string;
}) {
  const [reject, setReject] = useState<string | null>(null);
  if (pdf.doc) {
    return (
      <FileBar
        name={pdf.doc.file.name}
        size={pdf.doc.file.size}
        detail={`${pdf.doc.numPages} page${pdf.doc.numPages === 1 ? "" : "s"}`}
        onReset={pdf.reset}
      />
    );
  }
  return (
    <div className="grid gap-4">
      <Dropzone
        rule={PDF_RULE}
        maxBytes={MAX_PDF_BYTES}
        onFiles={(f) => {
          setReject(null);
          pdf.load(f[0]);
        }}
        onReject={setReject}
        title={title}
        hint={hint}
        buttonLabel="Choose PDF"
        disabled={pdf.loading}
      />
      {pdf.loading && <Progress value={null} label="Opening PDF…" />}
      {(reject || pdf.error) && (
        <Alert
          onClose={() => {
            setReject(null);
            pdf.setError(null);
          }}
        >
          {reject || pdf.error}
        </Alert>
      )}
    </div>
  );
}
