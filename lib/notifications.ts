"use client";

/**
 * Browser notification helpers: permission, service-worker delivery, sound and title cues.
 *
 * Rules this module enforces:
 * - Permission is only ever requested from a user gesture (see `requestNotificationPermission`).
 * - Nothing is shown unless the user enabled browser notifications in Image Cook AND the
 *   browser permission is "granted".
 * - Each task id is notified at most once (`notifiedTasks`).
 */

import { getTool } from "@/data/tools";
import { getSettings, updateSettings } from "./preferences";
import type { Task } from "./task-manager";

export type PermissionState = NotificationPermission | "unsupported";

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getPermission(): PermissionState {
  return notificationsSupported() ? Notification.permission : "unsupported";
}

/** Must be called from a click/tap handler. Updates the stored preference to match. */
export async function requestNotificationPermission(): Promise<PermissionState> {
  if (!notificationsSupported()) return "unsupported";
  let result: NotificationPermission = Notification.permission;
  if (result === "default") {
    try {
      result = await Notification.requestPermission();
    } catch {
      // Very old Safari only supports the callback form.
      result = await new Promise<NotificationPermission>((resolve) => Notification.requestPermission(resolve));
    }
  }
  updateSettings({
    notifyBrowser: result === "granted",
    notifyIntro: { at: Date.now(), answer: result === "granted" ? "enabled" : result === "denied" ? "denied" : "later" },
  });
  return result;
}

/* ───────────── service worker ───────────── */

let registration: Promise<ServiceWorkerRegistration | null> | null = null;

/** Registers /sw.js once per page load. In production it also caches static assets for offline use. */
export function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (registration) return registration;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator) || !window.isSecureContext) {
    registration = Promise.resolve(null);
    return registration;
  }
  const url = process.env.NODE_ENV === "production" ? "/sw.js?cache=1" : "/sw.js";
  registration = navigator.serviceWorker.register(url, { scope: "/" }).catch(() => null);
  return registration;
}

/* ───────────── message builder ───────────── */

const CONVERTER = /^(jpg|png|webp|svg)-to-(jpg|png|webp)$/;
const FORMAT_NAME: Record<string, string> = { jpg: "JPG", png: "PNG", webp: "WebP", svg: "SVG" };

/** “report.pdf” for a single file, or a plain count for batches. */
export function describeInput(task: Task): string {
  const n = task.fileCount ?? 1;
  if (n > 1) return `${n} ${getTool(task.toolSlug)?.category === "image" ? "images" : "files"}`;
  return task.fileName ? `“${task.fileName}”` : "your file";
}

export function completionMessage(task: Task): { title: string; body: string } {
  const tool = getTool(task.toolSlug);
  const file = describeInput(task);
  const plural = (task.fileCount ?? 1) > 1;
  const conv = task.toolSlug.match(CONVERTER);
  let title: string;
  if (tool?.category === "image" || task.toolSlug === "pdf-to-jpg") title = plural ? "Your Images Are Ready! 🎉" : "Your Image Is Ready! 🎉";
  else if (/^pdf-to-|^ocr-|^compare-/.test(task.toolSlug)) title = "Your File Is Ready! 🎉";
  else title = "Your PDF Is Ready! 🎉";

  const body = conv
    ? `Your ${FORMAT_NAME[conv[1]]} to ${FORMAT_NAME[conv[2]]} conversion of ${file} has completed successfully. Click to return and download your file.`
    : `${tool?.name ?? "Your task"} finished processing ${file}. Click to return and download your result.`;
  return { title, body };
}

/* ───────────── delivery ───────────── */

const notifiedTasks = new Set<string>();

/** True when the user is looking at another tab or window. */
export function pageIsInBackground(): boolean {
  return typeof document !== "undefined" && (document.visibilityState === "hidden" || !document.hasFocus());
}

export function canSendBrowserNotification(): boolean {
  const s = getSettings();
  return s.notifyBrowser && s.notifyTasks && getPermission() === "granted";
}

/**
 * Shows one system notification for a completed task. Returns true if it was sent.
 * Clicking it focuses the tab (service worker `notificationclick`, or the fallback below).
 */
export async function sendTaskNotification(task: Task, onClickFallback: () => void): Promise<boolean> {
  if (task.state !== "completed" || notifiedTasks.has(task.id) || !canSendBrowserNotification()) return false;
  notifiedTasks.add(task.id);
  const { title, body } = completionMessage(task);
  const options: NotificationOptions = {
    body,
    icon: "/android-chrome-192x192.png",
    badge: "/android-chrome-192x192.png",
    tag: `task-${task.id}`,
    data: { url: `${location.pathname}${location.search}#task-result`, taskId: task.id },
  };
  try {
    const reg = await registerServiceWorker();
    const active = reg && (reg.active || (await navigator.serviceWorker.ready.catch(() => null))?.active);
    if (reg && active) {
      await reg.showNotification(title, options);
      return true;
    }
  } catch {
    /* fall through to the page-level API */
  }
  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      onClickFallback();
      n.close();
    };
    return true;
  } catch {
    // Some mobile browsers only allow service-worker notifications.
    notifiedTasks.delete(task.id);
    return false;
  }
}

/* ───────────── sound ───────────── */

let audioCtx: AudioContext | null = null;

/** A soft two-note chime generated with Web Audio (no audio file to download). */
export function playChime(): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audioCtx ??= new Ctx();
    const ctx = audioCtx;
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = now + i * 0.12;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  } catch {
    /* audio is optional */
  }
}

/* ───────────── tab title cue ───────────── */

let titleRestore: (() => void) | null = null;

/**
 * Prefixes the tab title while the user is away (tab hidden or window unfocused) and restores
 * it as soon as they come back.
 */
export function flagTitle(prefix: string): void {
  if (typeof document === "undefined" || !pageIsInBackground()) return;
  titleRestore?.();
  const original = document.title;
  document.title = `${prefix} ${original}`;
  const back = () => {
    if (pageIsInBackground()) return;
    cleanup();
  };
  const cleanup = () => {
    document.removeEventListener("visibilitychange", back);
    window.removeEventListener("focus", back);
    if (document.title.startsWith(prefix)) document.title = original;
    titleRestore = null;
  };
  titleRestore = cleanup;
  document.addEventListener("visibilitychange", back);
  window.addEventListener("focus", back);
}

/** Scrolls to the most recent result on the page and focuses its main action. */
export function focusTaskResult(): void {
  const el = document.querySelector<HTMLElement>("[data-task-result]") ?? document.getElementById("tool-workspace");
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  const action = el.querySelector<HTMLElement>("[data-primary-action]") ?? el;
  if (!action.hasAttribute("tabindex") && action === el) el.setAttribute("tabindex", "-1");
  window.setTimeout(() => action.focus({ preventScroll: true }), 350);
}
