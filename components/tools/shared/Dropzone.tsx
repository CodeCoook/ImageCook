"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { formatBytes, matchesAccept, type AcceptRule } from "@/lib/files";
import { setToolInput } from "@/lib/task-manager";
import { useToolSlug } from "./ToolContext";

export interface DropzoneProps {
  rule: AcceptRule;
  multiple?: boolean;
  maxBytes: number;
  onFiles: (files: File[]) => void;
  onReject?: (message: string) => void;
  title?: string;
  hint?: string;
  buttonLabel?: string;
  /** Listen for Ctrl/⌘+V image pastes anywhere on the page. */
  allowPaste?: boolean;
  compact?: boolean;
  disabled?: boolean;
}

export function Dropzone({
  rule,
  multiple = false,
  maxBytes,
  onFiles,
  onReject,
  title,
  hint,
  buttonLabel,
  allowPaste = false,
  compact = false,
  disabled = false,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const id = useId();
  const toolSlug = useToolSlug();

  const handle = useCallback(
    (list: FileList | File[] | null) => {
      if (!list || disabled) return;
      const files = Array.from(list);
      const ok: File[] = [];
      const problems: string[] = [];
      for (const f of files) {
        if (!matchesAccept(f, rule)) problems.push(`“${f.name}” is not a supported file. Please choose ${rule.label}.`);
        else if (f.size > maxBytes) problems.push(`“${f.name}” is ${formatBytes(f.size)}, above the ${formatBytes(maxBytes)} limit.`);
        else if (f.size === 0) problems.push(`“${f.name}” is empty.`);
        else ok.push(f);
      }
      const chosen = multiple ? ok : ok.slice(0, 1);
      if (problems.length) onReject?.(problems.join(" "));
      if (chosen.length) {
        if (toolSlug) setToolInput(toolSlug, chosen);
        onFiles(chosen);
      }
    },
    [disabled, maxBytes, multiple, onFiles, onReject, rule, toolSlug],
  );

  useEffect(() => {
    if (!allowPaste) return;
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) {
        e.preventDefault();
        const named = files.map((f, i) =>
          f.name && f.name !== "image.png" ? f : new File([f], `pasted-${Date.now()}-${i}.${f.type.split("/")[1] || "png"}`, { type: f.type }),
        );
        handle(named);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [allowPaste, handle]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        handle(e.dataTransfer.files);
      }}
      className={`relative rounded-2xl border-2 border-dashed text-center transition-colors ${
        over ? "border-brand bg-brand-50" : "border-slate-300 bg-slate-50/70 hover:border-brand-300 hover:bg-brand-50/40"
      } ${compact ? "px-4 py-6" : "px-4 py-9 sm:py-12"} ${disabled ? "opacity-60" : ""}`}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={rule.accept}
        multiple={multiple}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
      <div className={`mx-auto grid place-items-center rounded-full bg-white text-brand shadow-card ring-1 ring-line ${compact ? "mb-3 h-11 w-11" : "mb-4 h-14 w-14"}`}>
        <UploadCloud className={compact ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
      </div>
      <p className={`font-bold text-ink ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
        {title ?? `Drop ${multiple ? "files" : "a file"} here`}
      </p>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
        {hint ?? `or browse your device${allowPaste ? ", or paste with Ctrl+V" : ""}`}
      </p>
      <label
        htmlFor={id}
        className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-6 text-[0.95rem] font-semibold text-white shadow-brand transition-colors duration-150 hover:bg-brand-600 focus-within:outline-2"
      >
        {buttonLabel ?? (multiple ? "Choose files" : "Choose file")}
      </label>
      <p className="mx-auto mt-4 max-w-sm text-balance text-xs text-slate-500">
        {rule.label} · up to {formatBytes(maxBytes, 0)} {multiple ? "per file" : ""} · stays on your device
      </p>
    </div>
  );
}
