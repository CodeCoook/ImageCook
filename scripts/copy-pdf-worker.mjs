// Copies the PDF.js worker into /public so it can be loaded on demand by PDF tools.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const destDir = join(root, "public", "vendor");
if (existsSync(src)) {
  mkdirSync(destDir, { recursive: true });
  copyFileSync(src, join(destDir, "pdf.worker.min.mjs"));
  console.log("[image-cook] Copied pdf.worker.min.mjs to public/vendor");
} else {
  console.warn("[image-cook] pdfjs-dist worker not found; PDF previews may fail.");
}
