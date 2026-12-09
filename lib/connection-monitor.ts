"use client";

import { useSyncExternalStore } from "react";

/**
 * Real-time connectivity state built on navigator.onLine + the online/offline events,
 * with an optional active check (a tiny no-store request to this site).
 *
 * Listeners are attached once, when the first subscriber appears, and removed when the
 * last one leaves — no duplicates, no leaks.
 */

export interface ConnectionState {
  online: boolean;
  /** An active check is in flight. */
  checking: boolean;
  /** When the state last changed (ms), or 0 if it never changed this session. */
  changedAt: number;
  /** The connection dropped at least once during this visit. */
  droppedThisSession: boolean;
}

const SERVER_STATE: ConnectionState = { online: true, checking: false, changedAt: 0, droppedThisSession: false };

let state: ConnectionState = SERVER_STATE;
const listeners = new Set<() => void>();
let detach: (() => void) | null = null;

function set(p: Partial<ConnectionState>) {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
}

function setOnline(online: boolean) {
  if (online === state.online) return;
  set({ online, changedAt: Date.now(), droppedThisSession: state.droppedThisSession || !online });
}

function attach() {
  state = { ...state, online: navigator.onLine };
  const on = () => setOnline(true);
  const off = () => setOnline(false);
  window.addEventListener("online", on);
  window.addEventListener("offline", off);
  detach = () => {
    window.removeEventListener("online", on);
    window.removeEventListener("offline", off);
    detach = null;
  };
}

export function subscribeConnection(l: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") attach();
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) detach?.();
  };
}

export const getConnection = () => state;

export function useConnection(): ConnectionState {
  return useSyncExternalStore(subscribeConnection, getConnection, () => SERVER_STATE);
}

/**
 * Actively verifies connectivity. navigator.onLine only knows whether a network interface
 * is up, so this makes a small uncached request to this site. Resolves to the new state.
 */
export async function checkConnection(timeoutMs = 6000): Promise<boolean> {
  if (typeof window === "undefined") return true;
  set({ checking: true });
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  let ok = false;
  try {
    const res = await fetch(`/manifest.webmanifest?ping=${Date.now()}`, { method: "HEAD", cache: "no-store", signal: ctrl.signal });
    ok = res.ok || res.status < 500;
  } catch {
    ok = false;
  } finally {
    window.clearTimeout(timer);
  }
  set({ checking: false });
  setOnline(ok);
  return ok;
}
