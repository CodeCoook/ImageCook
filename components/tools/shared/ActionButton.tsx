"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

/** The primary "run" button used by every tool. */
export function ActionButton({
  onClick,
  disabled,
  busy,
  children,
  icon,
}: {
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      // Full width, one line at every size: the icon is dropped on very narrow screens to make room
      // for the label, and a label that still doesn't fit wraps onto two balanced lines.
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-center font-semibold leading-tight text-white shadow-brand transition-colors duration-150 [text-wrap:balance] hover:bg-brand-600 active:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300 disabled:shadow-none sm:px-6"
    >
      {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : icon && <span className="hidden min-[360px]:contents">{icon}</span>}
      {children}
    </button>
  );
}

/**
 * Button styles for tool action bars (run / download / clear), so every tool lines up the same:
 * at least 48px tall, single-line labels from 640px up (on phones the buttons are full width and a long
 * label may take two balanced lines), primary in brand red and everything else neutral.
 */
export const TOOL_BTN = {
  primary:
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-center font-semibold leading-tight text-white shadow-brand transition-colors [text-wrap:balance] hover:bg-brand-600 active:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300 disabled:shadow-none sm:whitespace-nowrap sm:px-5",
  secondary:
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-white px-4 py-2.5 text-center font-semibold leading-tight text-ink transition-colors [text-wrap:balance] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:whitespace-nowrap sm:px-5",
} as const;
