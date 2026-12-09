"use client";

import { useSyncExternalStore } from "react";
import { noteTaskOutput } from "./task-manager";

/* ───────────── tiny localStorage-backed stores (no files are ever stored) ───────────── */

function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  const read = (): T => {
    if (cache !== undefined) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback;
      if (Array.isArray(fallback) && raw) cache = JSON.parse(raw) as T;
    } catch {
      cache = fallback;
    }
    return cache as T;
  };

  const write = (value: T) => {
    cache = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or disabled — keep in memory */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined;
        l();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  return { read, write, subscribe, fallback };
}

export interface Settings {
  /** 1–100 */
  jpgQuality: number;
  webpQuality: number;
  autoDownload: boolean;
  keepHistory: boolean;
  /** Browser (system) notifications. Only ever true after the user granted permission. */
  notifyBrowser: boolean;
  /** In-app and browser notices when a task finishes. */
  notifyTasks: boolean;
  /** Short chime when a task finishes. Off by default. */
  notifySound: boolean;
  /** Banner when the connection drops or comes back. */
  notifyConnection: boolean;
  /** When the notification intro was answered/dismissed (ms) and how. */
  notifyIntro: { at: number; answer: "later" | "enabled" | "denied" } | null;
}

export const DEFAULT_SETTINGS: Settings = {
  jpgQuality: 92,
  webpQuality: 90,
  autoDownload: false,
  keepHistory: true,
  notifyBrowser: false,
  notifyTasks: true,
  notifySound: false,
  notifyConnection: true,
  notifyIntro: null,
};

const settingsStore = createStore<Settings>("ic:settings", DEFAULT_SETTINGS);

export function useSettings(): [Settings, (patch: Partial<Settings>) => void, () => void] {
  const value = useSyncExternalStore(settingsStore.subscribe, settingsStore.read, () => DEFAULT_SETTINGS);
  const update = (patch: Partial<Settings>) => settingsStore.write({ ...settingsStore.read(), ...patch });
  // Resetting image defaults must not silently revoke notification choices.
  const reset = () => {
    const cur = settingsStore.read();
    settingsStore.write({ ...DEFAULT_SETTINGS, notifyBrowser: cur.notifyBrowser, notifyTasks: cur.notifyTasks, notifySound: cur.notifySound, notifyConnection: cur.notifyConnection, notifyIntro: cur.notifyIntro });
  };
  return [value, update, reset];
}

export function updateSettings(patch: Partial<Settings>): void {
  settingsStore.write({ ...settingsStore.read(), ...patch });
}

export function getSettings(): Settings {
  return typeof window === "undefined" ? DEFAULT_SETTINGS : settingsStore.read();
}

export interface HistoryEntry {
  id: string;
  tool: string;
  toolSlug: string;
  fileName: string;
  inputSize?: number;
  outputSize?: number;
  at: number;
}

const EMPTY_HISTORY: HistoryEntry[] = [];
const historyStore = createStore<HistoryEntry[]>("ic:history", EMPTY_HISTORY);

export function useHistory(): [HistoryEntry[], () => void] {
  const value = useSyncExternalStore(historyStore.subscribe, historyStore.read, () => EMPTY_HISTORY);
  return [value, () => historyStore.write([])];
}

/** Record a completed job (metadata only — file names and sizes, never file contents). */
export function recordHistory(entry: Omit<HistoryEntry, "id" | "at">): void {
  if (typeof window === "undefined") return;
  // Attach the final names/sizes to the running task; skip cancelled work entirely.
  if (!noteTaskOutput(entry.toolSlug, { fileName: entry.fileName, inputSize: entry.inputSize, outputSize: entry.outputSize })) return;
  if (!settingsStore.read().keepHistory) return;
  const next: HistoryEntry[] = [
    { ...entry, id: Math.random().toString(36).slice(2), at: Date.now() },
    ...historyStore.read(),
  ].slice(0, 50);
  historyStore.write(next);
}
