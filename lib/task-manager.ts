"use client";

/**
 * Central, in-memory task tracker shared by every tool.
 *
 * Tools never talk to this module directly: the shared hooks (`useJob`, `useImageBatch`)
 * and the shared `Dropzone` report into it. The notification layer subscribes to the
 * transitions it emits. Nothing here is persisted and no file contents are stored —
 * only names, sizes and timing.
 *
 * Note: Image Cook never uploads files, so there is no "uploading" state. "preparing"
 * covers reading the chosen file from disk into memory.
 */

import { getTool } from "@/data/tools";

export type TaskState = "idle" | "preparing" | "processing" | "completed" | "failed" | "cancelled";

export interface Task {
  id: string;
  toolSlug: string;
  toolName: string;
  state: TaskState;
  startedAt: number;
  endedAt?: number;
  /** Input description, e.g. "photo.png" or "3 files". */
  fileName?: string;
  fileSize?: number;
  fileCount?: number;
  /** 0–100 when the tool can measure it, otherwise null (indeterminate). */
  progress: number | null;
  label?: string;
  outputSize?: number;
  error?: string;
  /** The failure looks like a lost connection (e.g. an engine download failed). */
  network?: boolean;
}

export type TaskEvent = { type: "completed" | "failed" | "cancelled" | "started"; task: Task };

interface Handlers {
  cancel?: () => void;
  retry?: () => void;
}

const tasks = new Map<string, Task>();
const handlers = new Map<string, Handlers>();
/** Most recent task id per tool page. */
const latestBySlug = new Map<string, string>();
/** Files most recently chosen in each tool (name/size only). */
const inputs = new Map<string, { name: string; size: number; count: number }>();
/** Ids that already produced a "completed" event — guarantees one notification per task. */
const finished = new Set<string>();

const listeners = new Set<() => void>();
const eventListeners = new Set<(e: TaskEvent) => void>();
let version = 0;

function emitChange() {
  version++;
  listeners.forEach((l) => l());
}
function emitEvent(e: TaskEvent) {
  eventListeners.forEach((l) => {
    try {
      l(e);
    } catch {
      /* a broken listener must never break a tool */
    }
  });
}

export function subscribeTasks(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function onTaskEvent(l: (e: TaskEvent) => void): () => void {
  eventListeners.add(l);
  return () => eventListeners.delete(l);
}
export const tasksVersion = () => version;

export function getTask(id: string | undefined | null): Task | undefined {
  return id ? tasks.get(id) : undefined;
}
export function getLatestTask(slug: string): Task | undefined {
  return getTask(latestBySlug.get(slug));
}
/** The task that is currently running anywhere on the page, if any. */
export function getRunningTask(): Task | undefined {
  for (const t of tasks.values()) if (t.state === "processing" || t.state === "preparing") return t;
  return undefined;
}
/** Most recent failed task that failed because of the connection and can be retried. */
export function getRetryableTask(): Task | undefined {
  let found: Task | undefined;
  for (const t of tasks.values()) if (t.state === "failed" && t.network && handlers.get(t.id)?.retry) found = t;
  return found;
}

/** Called by the shared Dropzone whenever the user picks files in a tool. */
export function setToolInput(slug: string, files: File[]) {
  if (!files.length) return;
  inputs.set(slug, {
    name: files.length === 1 ? files[0].name : `${files.length} files`,
    size: files.reduce((s, f) => s + f.size, 0),
    count: files.length,
  });
}

let counter = 0;
export function startTask(slug: string, opts: { fileName?: string; fileSize?: number; fileCount?: number; label?: string } & Handlers = {}): string {
  const id = `t${Date.now().toString(36)}${(counter++).toString(36)}`;
  const input = inputs.get(slug);
  const task: Task = {
    id,
    toolSlug: slug,
    toolName: getTool(slug)?.name ?? "Task",
    state: "processing",
    startedAt: Date.now(),
    fileName: opts.fileName ?? input?.name,
    fileSize: opts.fileSize ?? input?.size,
    fileCount: opts.fileCount ?? input?.count,
    progress: null,
    label: opts.label,
  };
  tasks.set(id, task);
  handlers.set(id, { cancel: opts.cancel, retry: opts.retry });
  latestBySlug.set(slug, id);
  // Keep memory bounded: drop old finished tasks.
  if (tasks.size > 30) {
    for (const [k, t] of tasks) {
      if (tasks.size <= 30) break;
      if (t.state !== "processing" && t.state !== "preparing") {
        tasks.delete(k);
        handlers.delete(k);
      }
    }
  }
  emitChange();
  emitEvent({ type: "started", task });
  return id;
}

function patch(id: string, p: Partial<Task>) {
  const t = tasks.get(id);
  if (!t) return undefined;
  const next = { ...t, ...p };
  tasks.set(id, next);
  return next;
}

export function updateTask(id: string, p: { progress?: number | null; label?: string }) {
  const t = tasks.get(id);
  if (!t || t.state !== "processing") return;
  if (p.progress === t.progress && (p.label === undefined || p.label === t.label)) return;
  patch(id, { progress: p.progress === undefined ? t.progress : p.progress, label: p.label ?? t.label });
  emitChange();
}

export function completeTask(id: string, p: { outputSize?: number; fileName?: string } = {}) {
  const t = tasks.get(id);
  // Only a task that is genuinely still running can complete, and only once.
  if (!t || t.state !== "processing" || finished.has(id)) return;
  finished.add(id);
  const next = patch(id, { state: "completed", endedAt: Date.now(), progress: 100, ...stripUndefined(p) })!;
  emitChange();
  emitEvent({ type: "completed", task: next });
}

export function failTask(id: string, error: string, network = false) {
  const t = tasks.get(id);
  if (!t || t.state !== "processing") return;
  const next = patch(id, { state: "failed", endedAt: Date.now(), error, network })!;
  emitChange();
  emitEvent({ type: "failed", task: next });
}

export function cancelTask(id: string) {
  const t = tasks.get(id);
  if (!t || t.state !== "processing") return;
  handlers.get(id)?.cancel?.();
  const next = patch(id, { state: "cancelled", endedAt: Date.now() })!;
  emitChange();
  emitEvent({ type: "cancelled", task: next });
}

export function canCancel(id: string | undefined): boolean {
  return Boolean(id && handlers.get(id)?.cancel && tasks.get(id)?.state === "processing");
}

/** Re-run a failed task with the same inputs (the file is still in memory). */
export function retryTask(id: string): boolean {
  const h = handlers.get(id);
  const t = tasks.get(id);
  if (!h?.retry || !t || t.state !== "failed") return false;
  handlers.set(id, { ...h, retry: undefined });
  h.retry();
  return true;
}

/**
 * Hook for `recordHistory`: attaches the final file name/size to the running task of that
 * tool. Returns false when the latest task of that tool was cancelled (so history skips it).
 */
export function noteTaskOutput(slug: string, info: { fileName?: string; inputSize?: number; outputSize?: number }): boolean {
  const t = getLatestTask(slug);
  if (!t) return true;
  if (t.state === "cancelled") return false;
  if (t.state === "processing") {
    patch(t.id, stripUndefined({ fileName: info.fileName ?? t.fileName, fileSize: info.inputSize ?? t.fileSize, outputSize: info.outputSize }));
  }
  return true;
}

export class TaskCancelledError extends Error {
  constructor() {
    super("Cancelled");
    this.name = "TaskCancelledError";
  }
}

/** Heuristic: did this error come from a missing connection rather than the file itself? */
export function isNetworkError(err: unknown): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  const msg = `${(err as { name?: string })?.name ?? ""} ${(err as { message?: string })?.message ?? String(err ?? "")}`;
  return /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|Failed to fetch|NetworkError|Load failed|network error|ERR_INTERNET_DISCONNECTED/i.test(msg);
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}
