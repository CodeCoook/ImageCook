"use client";

import { useState } from "react";
import { formatBytes, matchesAccept, MAX_FILE_BYTES } from "@/lib/files";
import { setToolInput } from "@/lib/task-manager";
import { Dropzone } from "../shared/Dropzone";
import { Alert } from "../shared/Feedback";
import { BatchResizer, RESIZE_RULE } from "./BatchResizer";
import { ImageEditor } from "./editor/ImageEditor";

type Mode = { kind: "pick" } | { kind: "edit"; file: File } | { kind: "batch"; files: File[] };

/**
 * Image Resizer & Editor. One image opens the full editor (crop, resize, rotate, flip, border,
 * corners, filters, adjustments, background). Several images open the batch resizer, which
 * applies one size to all of them.
 */
export function ImageResizer() {
  const [mode, setMode] = useState<Mode>({ kind: "pick" });
  const [error, setError] = useState<string | null>(null);

  const openFiles = (files: File[]) => {
    setError(null);
    if (files.length === 1) setMode({ kind: "edit", file: files[0] });
    else if (files.length > 1) setMode({ kind: "batch", files });
  };

  /** Files chosen inside the editor ("Change image") skip the dropzone, so check them here. */
  const replace = (file: File) => {
    if (!matchesAccept(file, RESIZE_RULE)) {
      setError(`“${file.name}” isn't a supported image. Use JPG, PNG or WebP (GIF, BMP and AVIF also open).`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(`“${file.name}” is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES, 0)} per image.`);
      return;
    }
    setError(null);
    setToolInput("image-resizer", [file]);
    setMode({ kind: "edit", file });
  };

  return (
    <div className="grid gap-4">
      {error && <Alert onClose={() => setError(null)}>{error}</Alert>}
      {mode.kind === "pick" && (
        <Dropzone
          rule={RESIZE_RULE}
          multiple
          allowPaste
          maxBytes={MAX_FILE_BYTES}
          onFiles={openFiles}
          onReject={setError}
          title="Drop an image to resize & edit"
          hint="One image opens the editor — crop, resize, rotate, borders, filters and more. Several images open batch resize."
          buttonLabel="Choose image"
        />
      )}
      {mode.kind === "edit" && <ImageEditor key={`${mode.file.name}-${mode.file.size}-${mode.file.lastModified}`} file={mode.file} onReplace={replace} onBatch={() => setMode({ kind: "batch", files: [mode.file] })} />}
      {mode.kind === "batch" && (
        <BatchResizer
          initialFiles={mode.files}
          onEdit={(file) => setMode({ kind: "edit", file })}
          onExit={() => setMode({ kind: "pick" })}
        />
      )}
    </div>
  );
}
