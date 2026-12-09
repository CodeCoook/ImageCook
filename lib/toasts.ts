"use client";

/** Minimal in-app toast queue (no dependencies). Toasts never contain advertising. */

export type ToastTone = "success" | "info" | "warning" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
  primary?: boolean;
}

export interface Toast {
  id: string;
  tone: ToastTone;
  title: string;
  body?: string;
  actions?: ToastAction[];
  /** ms before auto-dismiss; 0 keeps it until dismissed. */
  duration: number;
  /** Replaces any existing toast with the same key (prevents duplicates). */
  key?: string;
}

let toasts: Toast[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, number>();

const emit = () => listeners.forEach((l) => l());

export function subscribeToasts(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const getToasts = () => toasts;
const EMPTY: Toast[] = [];
export const getServerToasts = () => EMPTY;

export function dismissToast(id: string) {
  const t = timers.get(id);
  if (t) window.clearTimeout(t);
  timers.delete(id);
  if (!toasts.some((x) => x.id === id)) return;
  toasts = toasts.filter((x) => x.id !== id);
  emit();
}

export function dismissToastByKey(key: string) {
  toasts.filter((t) => t.key === key).forEach((t) => dismissToast(t.id));
}

export function pushToast(t: Omit<Toast, "id" | "duration"> & { duration?: number }): string {
  if (t.key) dismissToastByKey(t.key);
  const id = Math.random().toString(36).slice(2);
  const toast: Toast = { duration: 6000, ...t, id };
  toasts = [...toasts, toast].slice(-4);
  emit();
  if (toast.duration > 0) timers.set(id, window.setTimeout(() => dismissToast(id), toast.duration));
  return id;
}
