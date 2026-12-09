"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { errorMessage } from "@/lib/files";
import { openPdfJs, renderThumbnails } from "@/lib/pdf";
import { cancelTask, completeTask, failTask, isNetworkError, startTask, TaskCancelledError, updateTask } from "@/lib/task-manager";
import { useToolSlug } from "./ToolContext";

export interface LoadedPdf {
  file: File;
  bytes: Uint8Array;
  pdf: PDFDocumentProxy;
  numPages: number;
}

/**
 * Loads one PDF with PDF.js and (optionally) renders page thumbnails progressively.
 * `bytes` is the untouched original for pdf-lib processing.
 */
export function usePdf({ thumbnails = false, thumbWidth = 180 }: { thumbnails?: boolean; thumbWidth?: number } = {}) {
  const [doc, setDoc] = useState<LoadedPdf | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const load = useCallback(
    async (file: File, password?: string) => {
      const gen = ++generation.current;
      setLoading(true);
      setError(null);
      setThumbs([]);
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const pdf = await openPdfJs(bytes, password);
        if (gen !== generation.current) return;
        setDoc({ file, bytes, pdf, numPages: pdf.numPages });
        setLoading(false);
        if (thumbnails) {
          const acc: string[] = [];
          await renderThumbnails(
            pdf,
            thumbWidth,
            (i, url) => {
              acc[i] = url;
              if (gen === generation.current) setThumbs([...acc]);
            },
            () => gen !== generation.current,
          );
        }
      } catch (e) {
        if (gen !== generation.current) return;
        setError(errorMessage(e));
        setDoc(null);
        setLoading(false);
      }
    },
    [thumbnails, thumbWidth],
  );

  const reset = useCallback(() => {
    generation.current++;
    setDoc((d) => {
      d?.pdf.destroy();
      return null;
    });
    setThumbs([]);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => () => {
    generation.current++;
  }, []);

  return { doc, thumbs, loading, error, setError, load, reset };
}

/**
 * Async job state for the "process → result" step, wired into the shared task manager:
 * - reports start / progress / completion / failure so notifications can react,
 * - supports cancel (work stops at the next progress tick and its result is discarded),
 * - remembers the job so a connection-related failure can be retried with the same file.
 */
export function useJob<T>() {
  const slug = useToolSlug();
  const [result, setResult] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const current = useRef<{ cancelled: boolean; taskId: string | null } | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Leaving the page abandons the job; mark it cancelled so nobody is notified.
      const tok = current.current;
      if (tok && !tok.cancelled && tok.taskId) {
        tok.cancelled = true;
        cancelTask(tok.taskId);
      }
    };
  }, []);

  const run = useCallback(
    async (fn: (report: (pct: number | null, label?: string) => void) => Promise<T>): Promise<T | null> => {
      const token = { cancelled: false, taskId: null as string | null };
      current.current = token;
      setBusy(true);
      setError(null);
      setResult(null);
      setProgress(null);
      setStatus("Working…");
      if (slug) {
        token.taskId = startTask(slug, {
          label: "Working…",
          cancel: () => {
            token.cancelled = true;
            if (mounted.current && current.current === token) {
              setBusy(false);
              setProgress(null);
              setStatus("");
            }
          },
          retry: () => void run(fn),
        });
      }
      const live = () => mounted.current && current.current === token && !token.cancelled;
      try {
        const r = await fn((pct, label) => {
          if (token.cancelled) throw new TaskCancelledError();
          if (!live()) return;
          setProgress(pct);
          if (label) setStatus(label);
          if (token.taskId) updateTask(token.taskId, { progress: pct, label });
        });
        if (token.cancelled) return null;
        if (live()) setResult(r);
        if (token.taskId) completeTask(token.taskId);
        return r;
      } catch (e) {
        if (token.cancelled || e instanceof TaskCancelledError) return null;
        const network = isNetworkError(e);
        const msg = network ? OFFLINE_MESSAGE : errorMessage(e);
        if (live()) setError(msg);
        if (token.taskId) failTask(token.taskId, msg, network);
        return null;
      } finally {
        // A cancelled job already cleared `busy` in cancel(); a superseded one must not touch it.
        if (live()) setBusy(false);
      }
    },
    [slug],
  );

  /** Stops the running job. Safe: nothing is written until a job finishes, so nothing is lost. */
  const cancel = useCallback(() => {
    const tok = current.current;
    if (!tok || tok.cancelled) return;
    if (tok.taskId) {
      cancelTask(tok.taskId); // runs the handler registered in run()
      return;
    }
    tok.cancelled = true;
    setBusy(false);
    setProgress(null);
    setStatus("");
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setBusy(false);
    setProgress(null);
  }, []);

  return { result, busy, progress, status, error, setError, run, cancel, reset, setResult };
}

export const OFFLINE_MESSAGE =
  "This step needs an internet connection (part of the tool still has to download), and your device appears to be offline. Your file is still loaded here — reconnect and try again.";
