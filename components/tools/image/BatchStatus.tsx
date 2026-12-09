"use client";

import { CheckCircle2 } from "lucide-react";
import { Progress } from "../shared/Feedback";
import type { BatchItem } from "./ImageBatchList";

/** Live progress (files done / total — a real, measurable count) and a success summary. */
export function BatchStatus({
  busy,
  progress,
  items,
  verb,
  onCancel,
}: {
  busy: boolean;
  progress: { done: number; total: number } | null;
  items: BatchItem[];
  verb: string;
  onCancel: () => void;
}) {
  if (busy && progress) {
    const label = progress.total > 1 ? `${verb} image ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : `${verb} your image…`;
    // A single image has no measurable progress, so the bar stays indeterminate.
    return <Progress value={progress.total > 1 ? (progress.done / progress.total) * 100 : null} label={label} onCancel={onCancel} />;
  }
  const done = items.filter((i) => i.status === "done").length;
  const failed = items.filter((i) => i.status === "error").length;
  if (!done) return null;
  return (
    <div className="animate-pop flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900" role="status">
      <CheckCircle2 className="mt-0.5 h-5 w-5 text-success" aria-hidden="true" />
      <p className="min-w-0">
        <span className="font-semibold">
          {done === 1 ? "Your image is ready." : `${done} images are ready.`}
        </span>{" "}
        {failed > 0 ? `${failed} could not be processed — see the notes above. ` : ""}Download {done === 1 ? "it" : "them"} one by one or all at once.
      </p>
    </div>
  );
}
