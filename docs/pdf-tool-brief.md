# Brief for building PDF tool components (Image Cook)

Stack: Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4 (tokens in app/globals.css:
colors `ink, brand, brand-50/100/200/600/700, accent, accent-50/700, canvas, card, text, muted, line, success, danger`;
utility classes `.field`, `.label`, `.range`, `.check`, `.card`, `.eyebrow`, `.checker`), lucide-react icons.

## Rules
- Each tool is a client component file `components/tools/pdf/<Name>.tsx` with `"use client"` and a **default export** taking no props.
  It is already wired in `components/tools/ToolWorkspace.tsx` — do not edit that file.
- **Do NOT edit any existing shared file** (`lib/*`, `components/tools/shared/*`, other tools). If you need a new helper,
  create a new file only you own (e.g. `components/tools/pdf/_<group>-helpers.ts`).
- Everything runs in the browser. Never upload files. Heavy libs must be loaded with dynamic `import()` inside handlers
  (or via the lazy loaders in `lib/pdf.ts`), never as top-level static imports, so pages stay light.
- Real, working functionality only. If something is impossible client-side, show an honest `<Alert tone="info">` note.
  Behaviour must match the spec in `docs/reference-analysis.md` ("How each Image Cook tool actually works").
- Mobile-friendly (works at 360px wide, no horizontal overflow), accessible labels on icon buttons, keyboard usable.
- Validate inputs, show friendly errors (`Alert`), show progress for long jobs (`Progress`), provide download + reset (`ResultPanel`).
- Record completed jobs with `recordHistory({ tool, toolSlug, fileName, inputSize, outputSize })` from `lib/preferences.ts`.
- Name outputs with `pdfFileName(original, suffix, ext)` from `lib/pdf.ts`.

## Read these first (patterns to copy)
- `components/tools/pdf/MergePdf.tsx` (multi-file input), `SplitPdf.tsx` and `RotatePdf.tsx` (single PDF + thumbnails).
- `components/tools/shared/`: `usePdf.ts` (`usePdf({thumbnails})` → {doc:{file,bytes,pdf,numPages}, thumbs, load, reset, ...}; `useJob()` → {run(fn(report)), result, busy, progress, status, error, reset}),
  `SinglePdfInput.tsx` (+ `PDF_RULE`), `Dropzone.tsx`, `Feedback.tsx` (Alert, Progress), `Controls.tsx` (Segmented, Field, RangeField, Toggle, OptionsCard),
  `PageGrid.tsx` (PageGrid, SelectionBar), `ResultPanel.tsx`, `ActionButton.tsx`, `FileBar.tsx`.
- `lib/pdf.ts`: `loadPdfJs, loadPdfLib, openPdfJs(bytes,password?), openPdfLib(bytes,{password,tolerant}), renderPage(pdf,pageNo,scale), renderThumbnails, canvasToJpegBytes, canvasToPngBytes, getPageTextItems(pdf,pageNo) → {items:{str,x,y(top-based),width,height,fontName}[],width,height}, groupLines(items) → TextLine[], pdfFileName, PdfPasswordError`.
- `lib/files.ts`: `bytesToBlob, downloadBlob, zipFiles, formatBytes, parsePageRanges, parseRangeGroups, MAX_PDF_BYTES, MAX_FILE_BYTES, uid, errorMessage, baseName`.
- `lib/image.ts`: `loadImage, drawScaled, canvasToBlob, createCanvas`.
- pdf-lib is the fork `@cantoo/pdf-lib` (same API as pdf-lib, plus `PDFDocument.load(bytes,{password})` decryption and `doc.encrypt({userPassword, ownerPassword, permissions})`; check its typings in node_modules/@cantoo/pdf-lib/cjs/*.d.ts). PDF.js is `pdfjs-dist` v5 (worker already configured by `loadPdfJs`).
- Installed libs available: jszip, jspdf, html2canvas, mammoth, docx, pptxgenjs, tesseract.js (v7), xlsx (SheetJS 0.20.3). Check their typings in node_modules before use.

## Coordinates
pdf-lib uses PDF points with origin bottom-left. PDF.js viewport / `getPageTextItems` use top-left. Page rotation matters:
for drawing on pages use `page.getSize()` and account for `page.getRotation()` where relevant (at minimum handle 0°; handle 90/180/270 if simple).

## Done means
`npx tsc --noEmit -p .` reports no errors in your files (errors about other groups' missing files are expected while others work —
filter with grep). Report back: files created, what each does, any honest limitations you surfaced in UI.
