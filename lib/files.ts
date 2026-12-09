export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB per file
export const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB per PDF

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / Math.pow(1024, i);
  return `${v.toFixed(i === 0 ? 0 : decimals)} ${units[i]}`;
}

export function percentSaved(before: number, after: number): number {
  if (before <= 0) return 0;
  return Math.round(((before - after) / before) * 100);
}

export function baseName(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(0, i) : name;
}

export function extension(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
}

/** Trigger a browser download for a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function bytesToBlob(bytes: Uint8Array | ArrayBuffer, type: string): Blob {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  // Copy into a fresh ArrayBuffer so the Blob never aliases a detached/shared buffer.
  return new Blob([data.slice().buffer as ArrayBuffer], { type });
}

export async function zipFiles(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Map<string, number>();
  for (const f of files) {
    let name = f.name;
    const n = used.get(name) ?? 0;
    if (n > 0) name = `${baseName(f.name)} (${n}).${extension(f.name)}`;
    used.set(f.name, n + 1);
    zip.file(name, f.blob);
  }
  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

export interface AcceptRule {
  /** Accept attribute for <input type=file> */
  accept: string;
  /** Lowercase extensions without dot */
  extensions: string[];
  /** Human label, e.g. "JPG or PNG" */
  label: string;
}

export function matchesAccept(file: File, rule: AcceptRule): boolean {
  const ext = extension(file.name);
  if (rule.extensions.includes(ext)) return true;
  // Some files (e.g. pasted images) have no useful name; fall back to MIME type.
  const mime = file.type.toLowerCase();
  return rule.extensions.some((e) => mime.endsWith(`/${e === "jpg" ? "jpeg" : e}`) || (e === "svg" && mime === "image/svg+xml"));
}

export function readAsArrayBuffer(file: Blob): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Parse "1-3, 5, 8-10" into zero-based unique sorted indexes, validated against pageCount. */
export function parsePageRanges(input: string, pageCount: number): number[] {
  const out = new Set<number>();
  const parts = input.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) throw new Error("Enter at least one page number or range.");
  for (const part of parts) {
    const m = part.match(/^(\d+)\s*(?:-\s*(\d+|end))?$/i);
    if (!m) throw new Error(`“${part}” is not a valid page or range.`);
    const start = parseInt(m[1], 10);
    const end = m[2] ? (m[2].toLowerCase() === "end" ? pageCount : parseInt(m[2], 10)) : start;
    if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
      throw new Error(`Page ${start > pageCount ? start : end} is outside this document (1–${pageCount}).`);
    }
    if (end < start) throw new Error(`Range “${part}” runs backwards.`);
    for (let i = start; i <= end; i++) out.add(i - 1);
  }
  return [...out].sort((a, b) => a - b);
}

/** Parse ranges into groups (each comma-separated item is one group). */
export function parseRangeGroups(input: string, pageCount: number): number[][] {
  return input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((part) => parsePageRanges(part, pageCount));
}

const NETWORK_ERROR = /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|Failed to fetch|NetworkError|Load failed|ERR_INTERNET_DISCONNECTED/i;

export function errorMessage(err: unknown): string {
  const raw = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? "");
  if (NETWORK_ERROR.test(raw)) {
    return "Part of this tool could not be downloaded — your connection may be offline. Your file is still loaded here; reconnect and try again.";
  }
  if (err instanceof Error) return err.message;
  return typeof err === "string" ? err : "Something went wrong.";
}
