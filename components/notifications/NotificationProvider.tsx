"use client";

import { useEffect, useRef, useState } from "react";
import { getTool } from "@/data/tools";
import { useConnection } from "@/lib/connection-monitor";
import {
  completionMessage,
  describeInput,
  flagTitle,
  focusTaskResult,
  pageIsInBackground,
  playChime,
  registerServiceWorker,
  sendTaskNotification,
} from "@/lib/notifications";
import { getSettings, useSettings } from "@/lib/preferences";
import { getRetryableTask, onTaskEvent, retryTask } from "@/lib/task-manager";
import { dismissToastByKey, pushToast } from "@/lib/toasts";
import { ConnectionStatus } from "./ConnectionStatus";
import { NotificationPermissionModal } from "./NotificationPermissionModal";
import { Toaster } from "./Toaster";

/**
 * Mounted once in the root layout. Owns every global listener for notifications and
 * connectivity, so tools never attach their own (no duplicates, all cleaned up on unmount).
 */
export function NotificationProvider() {
  const connection = useConnection();
  const [settings] = useSettings();
  const [retryArmed, setRetryArmed] = useState(false);
  const wasOffline = useRef(false);

  // Service worker: register when the browser is idle so it never competes with page load.
  useEffect(() => {
    const go = () => void registerServiceWorker();
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (ric) ric(go);
    else window.setTimeout(go, 1500);

    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "ic:focus-task") focusTaskResult();
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => navigator.serviceWorker?.removeEventListener("message", onMessage);
  }, []);

  // Task lifecycle → in-app message, browser notification, sound, tab title.
  useEffect(
    () =>
      onTaskEvent(({ type, task }) => {
        const s = getSettings();
        if (type === "completed") {
          if (!s.notifyTasks) return;
          const { title } = completionMessage(task);
          const background = pageIsInBackground();
          pushToast({
            key: `task-${task.id}`,
            tone: "success",
            title,
            body: `${task.toolName} finished ${describeInput(task)}.`,
            actions: [{ label: "Download result", primary: true, onClick: focusTaskResult }],
            duration: background ? 0 : 7000,
          });
          if (s.notifySound) playChime();
          if (background) {
            flagTitle("✓ Ready —");
            void sendTaskNotification(task, focusTaskResult);
          }
        } else if (type === "failed" && task.network) {
          pushToast({
            key: `task-${task.id}`,
            tone: "warning",
            title: `${task.toolName} needs a connection`,
            body: "Your file is still loaded. Reconnect, then retry — nothing needs to be chosen again.",
            duration: 0,
            actions: navigator.onLine
              ? [{ label: "Retry now", primary: true, onClick: () => retryTask(task.id) }]
              : [{ label: "Retry when online", primary: true, onClick: () => setRetryArmed(true) }],
          });
        }
      }),
    [],
  );

  // Connectivity changes.
  useEffect(() => {
    if (!connection.online) {
      wasOffline.current = true;
      dismissToastByKey("conn");
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;

    const retryable = getRetryableTask();
    if (retryArmed && retryable) {
      setRetryArmed(false);
      dismissToastByKey(`task-${retryable.id}`);
      retryTask(retryable.id);
      pushToast({ key: "conn", tone: "success", title: "You're Back Online!", body: `Your internet connection has been restored. Retrying ${retryable.toolName} now…` });
      return;
    }
    setRetryArmed(false);
    if (!getSettings().notifyConnection) return;
    pushToast({
      key: "conn",
      tone: "success",
      title: "You're Back Online!",
      body: "Your internet connection has been restored. You can continue using the website.",
      actions: retryable ? [{ label: `Retry ${getTool(retryable.toolSlug)?.name ?? "task"}`, primary: true, onClick: () => retryTask(retryable.id) }] : undefined,
    });
  }, [connection.online, connection.changedAt, retryArmed]);

  const showOffline = !connection.online && settings.notifyConnection;

  return (
    <>
      {showOffline && <ConnectionStatus connection={connection} retryArmed={retryArmed} onArmRetry={() => setRetryArmed(true)} />}
      <NotificationPermissionModal />
      <Toaster />
    </>
  );
}
