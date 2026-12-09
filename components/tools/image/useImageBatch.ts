"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { downloadBlob, errorMessage, uid, zipFiles } from "@/lib/files";
import { getSettings, recordHistory } from "@/lib/preferences";
import { cancelTask, completeTask, failTask, startTask, updateTask } from "@/lib/task-manager";
import type { BatchItem } from "./ImageBatchList";

export interface ProcessResult {
  blob: Blob;
  name: string;
  width?: number;
  height?: number;
  note?: string;
}

/** Shared queue logic for multi-file image tools. */
export function useImageBatch(toolName: string, toolSlug: string) {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const runRef = useRef<{ cancelled: boolean; taskId: string } | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Leaving the page abandons a running batch — never notify about abandoned work.
  useEffect(
    () => () => {
      const tok = runRef.current;
      if (tok && !tok.cancelled) {
        tok.cancelled = true;
        cancelTask(tok.taskId);
      }
    },
    [],
  );

  const add = useCallback((files: File[]) => {
    setError(null);
    setItems((prev) => [...prev, ...files.map((file) => ({ id: uid(), file, status: "queued" as const }))]);
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const reset = useCallback(() => {
    setItems([]);
    setError(null);
  }, []);

  const patch = (id: string, p: Partial<BatchItem>) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const run = useCallback(
    async (process: (file: File) => Promise<ProcessResult>) => {
      const list = itemsRef.current;
      if (!list.length) return;
      const token = {
        cancelled: false,
        taskId: startTask(toolSlug, {
          fileName: list.length === 1 ? list[0].file.name : `${list.length} images`,
          fileSize: list.reduce((s, i) => s + i.file.size, 0),
          fileCount: list.length,
          label: `Processing ${list.length === 1 ? "your image" : `${list.length} images`}…`,
          cancel: () => {
            token.cancelled = true;
            setItems((prev) => prev.map((i) => (i.status === "working" ? { ...i, status: "queued" } : i)));
            setBusy(false);
            setProgress(null);
          },
        }),
      };
      runRef.current = token;
      setBusy(true);
      setError(null);
      setProgress({ done: 0, total: list.length });
      const done: { name: string; blob: Blob }[] = [];
      let index = 0;
      for (const it of list) {
        // Cancelling stops before the next file; files already converted stay available.
        if (token.cancelled) break;
        patch(it.id, { status: "working", error: undefined, note: undefined });
        try {
          const r = await process(it.file);
          if (token.cancelled) {
            patch(it.id, { status: "queued" });
            break;
          }
          patch(it.id, { status: "done", result: r.blob, outName: r.name, width: r.width, height: r.height, note: r.note });
          done.push({ name: r.name, blob: r.blob });
          recordHistory({ tool: toolName, toolSlug, fileName: it.file.name, inputSize: it.file.size, outputSize: r.blob.size });
        } catch (e) {
          patch(it.id, { status: "error", error: errorMessage(e) || "Could not process this file." });
        }
        index++;
        setProgress({ done: index, total: list.length });
        updateTask(token.taskId, {
          progress: Math.round((index / list.length) * 100),
          label: list.length > 1 ? `Processed ${index} of ${list.length} images` : undefined,
        });
        // Yield so the UI can update between files.
        await new Promise((r) => setTimeout(r, 0));
      }
      setBusy(false);
      setProgress(null);
      if (token.cancelled) return;
      if (done.length) {
        // Messages describe the input ("photo.png" or "6 images"), set when the task started.
        completeTask(token.taskId, { outputSize: done.reduce((s, d) => s + d.blob.size, 0) });
      }
      if (done.length && getSettings().autoDownload) {
        if (done.length === 1) downloadBlob(done[0].blob, done[0].name);
        else downloadBlob(await zipFiles(done), `${toolSlug}-imagecook.zip`);
      }
      if (!done.length && list.length) {
        const msg = "None of the files could be processed. See the messages next to each file.";
        setError(msg);
        failTask(token.taskId, msg);
      }
    },
    [toolName, toolSlug],
  );

  /** Stop after the current image. Images already converted remain downloadable. */
  const cancel = useCallback(() => {
    const tok = runRef.current;
    if (tok && !tok.cancelled) cancelTask(tok.taskId); // runs the handler registered in run()
  }, []);

  const downloadAll = useCallback(async () => {
    const done = itemsRef.current.filter((i) => i.result && i.outName).map((i) => ({ name: i.outName!, blob: i.result! }));
    if (done.length === 1) downloadBlob(done[0].blob, done[0].name);
    else if (done.length > 1) downloadBlob(await zipFiles(done), `${toolSlug}-imagecook.zip`);
  }, [toolSlug]);

  /** Mark results stale when options change so users re-run. */
  const invalidate = useCallback(() => {
    setItems((prev) => prev.map((i) => (i.status === "done" || i.status === "error" ? { ...i, status: "queued", result: undefined, outName: undefined, error: undefined, note: undefined } : i)));
  }, []);

  const doneCount = items.filter((i) => i.status === "done").length;
  return { items, add, remove, reset, run, cancel, busy, progress, error, setError, downloadAll, doneCount, invalidate };
}
