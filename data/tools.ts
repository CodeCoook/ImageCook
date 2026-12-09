import type { ToolGroup, ToolMeta } from "./types";

export const TOOL_GROUPS: Record<ToolGroup, { label: string; short: string; description: string }> = {
  "image-convert": { label: "Convert Images", short: "Convert", description: "Switch between JPG, PNG, WebP and SVG." },
  "image-optimize": { label: "Optimize Images", short: "Optimize", description: "Shrink and resize photos for the web." },
  "pdf-organize": { label: "Organize PDF", short: "Organize", description: "Merge, split, reorder and scan." },
  "pdf-optimize": { label: "Optimize PDF", short: "Optimize", description: "Compress, repair and OCR." },
  "pdf-convert-to": { label: "Convert to PDF", short: "To PDF", description: "Images and Office files into PDF." },
  "pdf-convert-from": { label: "Convert from PDF", short: "From PDF", description: "PDF into images, Word, Excel and more." },
  "pdf-edit": { label: "Edit PDF", short: "Edit", description: "Rotate, number, watermark, crop and annotate." },
  "pdf-security": { label: "PDF Security", short: "Security", description: "Protect, unlock, sign, redact and compare." },
};

export const PDF_GROUP_ORDER: ToolGroup[] = [
  "pdf-organize",
  "pdf-optimize",
  "pdf-convert-to",
  "pdf-convert-from",
  "pdf-edit",
  "pdf-security",
];

export const TOOLS: ToolMeta[] = [
  // ───────────── Image: convert ─────────────
  {
    slug: "jpg-to-png",
    name: "JPG to PNG",
    category: "image",
    group: "image-convert",
    icon: "FileImage",
    badge: "Popular",
    chip: "Lossless",
    popular: true,
    cardDescription: "Turn JPG photos into lossless PNG files that won't lose quality on later edits.",
    metaTitle: "JPG to PNG Converter — Free, Private, In-Browser",
    metaDescription:
      "Convert JPG and JPEG photos to lossless PNG right in your browser. Batch convert, paste from clipboard, and download instantly — no uploads, no sign-up.",
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG",
    category: "image",
    group: "image-convert",
    icon: "Image",
    badge: "Smaller files",
    chip: "Smaller",
    cardDescription: "Shrink heavy PNG screenshots and photos into compact, universally supported JPGs.",
    metaTitle: "PNG to JPG Converter — Shrink PNG Files Online",
    metaDescription:
      "Convert PNG images to JPG with adjustable quality and a custom background for transparent areas. Runs locally in your browser with no file uploads.",
  },
  {
    slug: "png-to-webp",
    name: "PNG to WebP",
    category: "image",
    group: "image-convert",
    icon: "Zap",
    badge: "Web ready",
    chip: "WebP",
    popular: true,
    cardDescription: "Convert PNG graphics to WebP for lighter web pages while keeping transparency.",
    metaTitle: "Convert PNG to WebP Online — Keeps Transparency",
    metaDescription:
      "Convert PNG files to modern WebP images that keep transparency and load faster. Adjustable quality, batch support, and processing that stays on your device.",
  },
  {
    slug: "jpg-to-webp",
    name: "JPG to WebP",
    category: "image",
    group: "image-convert",
    icon: "Gauge",
    badge: "Web ready",
    chip: "WebP",
    popular: true,
    cardDescription: "Re-encode JPG photos as WebP to cut page weight without visible quality loss.",
    metaTitle: "JPG to WebP Converter — Faster Loading Photos",
    metaDescription:
      "Convert JPG photos to WebP to cut image weight for websites and blogs. Choose the quality, convert in batches and download — processed privately in your browser.",
  },
  {
    slug: "webp-to-jpg",
    name: "WebP to JPG",
    category: "image",
    group: "image-convert",
    icon: "ImageDown",
    badge: "Compatibility",
    cardDescription: "Open WebP downloads anywhere by converting them to standard JPG photos.",
    metaTitle: "WebP to JPG Converter — Open WebP Images Anywhere",
    metaDescription:
      "Convert WebP images to JPG so they open in any app, printer or upload form. Batch conversion with quality control, done entirely inside your browser.",
  },
  {
    slug: "webp-to-png",
    name: "WebP to PNG",
    category: "image",
    group: "image-convert",
    icon: "ImagePlus",
    badge: "Lossless",
    cardDescription: "Convert WebP images to PNG, keeping transparency for editing and design work.",
    metaTitle: "WebP to PNG Converter — Keep Transparency",
    metaDescription:
      "Turn WebP images into lossless PNG files with transparency intact, ready for editors and design apps. Free, fast and processed locally — nothing is uploaded.",
  },
  {
    slug: "svg-to-png",
    name: "SVG to PNG",
    category: "image",
    group: "image-convert",
    icon: "PenTool",
    badge: "Vector",
    chip: "Rasterize",
    cardDescription: "Rasterize SVG icons and logos into crisp PNGs at 1x to 4x resolution.",
    metaTitle: "SVG to PNG Converter — Crisp Rasterized Graphics",
    metaDescription:
      "Convert SVG vector files to high-resolution transparent PNGs at up to 4x scale, ready for email, documents and social posts. Processed privately in your browser.",
  },
  {
    slug: "svg-to-jpg",
    name: "SVG to JPG",
    category: "image",
    group: "image-convert",
    icon: "Shapes",
    badge: "Vector",
    cardDescription: "Export SVG artwork as JPG with a solid background colour of your choice.",
    metaTitle: "SVG to JPG Converter — Export Vectors as Photos",
    metaDescription:
      "Convert SVG graphics to JPG images with a custom background colour and scale. Useful for platforms that reject SVG uploads. No sign-up and no file uploads.",
  },
  {
    slug: "svg-to-webp",
    name: "SVG to WebP",
    category: "image",
    group: "image-convert",
    icon: "Layers",
    badge: "Vector",
    cardDescription: "Turn SVG illustrations into compact WebP images with transparency.",
    metaTitle: "SVG to WebP Converter — Small, Transparent Images",
    metaDescription:
      "Rasterize SVG files into lightweight WebP images with transparency at the scale you need. A quick, private converter that works offline once loaded.",
  },
  // ───────────── Image: optimize ─────────────
  {
    slug: "image-compressor",
    name: "Image Compressor",
    category: "image",
    group: "image-optimize",
    icon: "Minimize2",
    badge: "Essential",
    chip: "Shrink size",
    popular: true,
    cardDescription: "Reduce JPG, PNG and WebP file sizes with a quality slider and live savings.",
    metaTitle: "Compress Images Online — Reduce JPG, PNG & WebP",
    metaDescription:
      "Compress JPG, PNG and WebP images with a quality slider, optional downscaling and before/after sizes. Batch compression that runs fully in your browser.",
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    category: "image",
    group: "image-optimize",
    icon: "Scaling",
    badge: "Essential",
    chip: "Crop & edit",
    popular: true,
    wide: true,
    cardDescription: "Resize, crop, rotate and edit images with borders, rounded corners, filters and live preview.",
    metaTitle: "Resize Images Online — Crop, Rotate & Edit Photos",
    metaDescription:
      "Resize and crop images to exact pixels, rotate, flip, add borders, rounded corners and filters with a live preview. Download PNG, JPG or WebP — fully private.",
  },

  // ───────────── PDF: organize ─────────────
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    category: "pdf",
    group: "pdf-organize",
    icon: "Combine",
    badge: "Popular",
    chip: "Combine",
    popular: true,
    cardDescription: "Combine several PDF files into one document in exactly the order you want.",
    metaTitle: "Merge PDF — Combine PDF Files in Your Browser",
    metaDescription:
      "Merge multiple PDF files into one document online. Drag to reorder the files before combining, then download instantly. Your documents never leave your device.",
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    category: "pdf",
    group: "pdf-organize",
    icon: "Scissors",
    badge: "Organize",
    cardDescription: "Break a PDF into single pages or custom page ranges, downloaded as a ZIP.",
    metaTitle: "Split PDF — Extract Pages or Ranges Online",
    metaDescription:
      "Split a PDF into individual pages, custom ranges such as 1-3, 5, 8-10, or extract selected pages into a new file. Private, browser-based and free.",
  },
  {
    slug: "remove-pages",
    name: "Remove Pages",
    category: "pdf",
    group: "pdf-organize",
    icon: "FileMinus",
    badge: "Organize",
    cardDescription: "Delete blank, duplicate or sensitive pages from a PDF using page thumbnails.",
    metaTitle: "Remove PDF Pages — Delete Pages from a PDF",
    metaDescription:
      "Delete unwanted pages from a PDF by clicking thumbnails or typing page ranges. Save a clean copy in seconds without uploading your document anywhere.",
  },
  {
    slug: "organize-pages",
    name: "Organize Pages",
    category: "pdf",
    group: "pdf-organize",
    icon: "LayoutGrid",
    badge: "Interactive",
    cardDescription: "Reorder, rotate, duplicate and delete PDF pages on a visual thumbnail board.",
    metaTitle: "Organize PDF Pages — Reorder, Rotate & Duplicate",
    metaDescription:
      "Rearrange PDF pages visually: move, rotate, duplicate or delete pages from a thumbnail grid, then save the new order. Works privately in your browser.",
  },
  {
    slug: "scan-to-pdf",
    name: "Scan to PDF",
    category: "pdf",
    group: "pdf-organize",
    icon: "ScanLine",
    badge: "Camera",
    cardDescription: "Capture paper documents with your camera and save them as a multi-page PDF.",
    metaTitle: "Scan to PDF — Scan Documents with Your Camera",
    metaDescription:
      "Photograph receipts, forms and notes with your phone or webcam and combine them into a multi-page PDF with optional document enhancement. No app install.",
  },

  // ───────────── PDF: optimize ─────────────
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    category: "pdf",
    group: "pdf-optimize",
    icon: "FileArchive",
    badge: "Essential",
    chip: "Smaller PDF",
    popular: true,
    cardDescription: "Shrink PDF files for email and upload portals with lossless or strong modes.",
    metaTitle: "Compress PDF — Reduce PDF File Size Privately",
    metaDescription:
      "Reduce PDF size with a lossless clean-up or a strong mode for scanned documents. See before and after sizes. Processing happens on your own device.",
  },
  {
    slug: "repair-pdf",
    name: "Repair PDF",
    category: "pdf",
    group: "pdf-optimize",
    icon: "Wrench",
    badge: "Recovery",
    cardDescription: "Attempt to rebuild damaged or unreadable PDFs and recover their pages.",
    metaTitle: "Repair PDF — Fix Damaged or Corrupted PDF Files",
    metaDescription:
      "Try to recover a damaged PDF by rebuilding its structure or re-rendering readable pages into a fresh document. Free, private and runs in your browser.",
  },
  {
    slug: "ocr-pdf",
    name: "OCR PDF",
    network: "required",
    category: "pdf",
    group: "pdf-optimize",
    icon: "ScanText",
    badge: "Text recognition",
    cardDescription: "Recognise text in scanned PDFs and export it as copyable plain text.",
    metaTitle: "OCR PDF — Extract Text from Scanned PDFs",
    metaDescription:
      "Extract text from scanned PDF pages with in-browser OCR in seven languages. Copy the result or download a .txt file. Your document is never uploaded.",
  },

  // ───────────── PDF: convert to ─────────────
  {
    slug: "jpg-to-pdf",
    name: "JPG to PDF",
    category: "pdf",
    group: "pdf-convert-to",
    icon: "FileImage",
    badge: "Top tool",
    cardDescription: "Combine JPG, PNG and WebP images into one PDF with page size and margins.",
    metaTitle: "JPG to PDF — Convert Images to a PDF Document",
    metaDescription:
      "Convert JPG, PNG and WebP images into a single PDF. Choose page size, orientation and margins, and reorder images first. Fast, free and fully private.",
  },
  {
    slug: "word-to-pdf",
    name: "Word to PDF",
    category: "pdf",
    group: "pdf-convert-to",
    icon: "FileText",
    badge: "Office",
    cardDescription: "Convert DOCX documents into shareable PDFs with headings, lists and tables.",
    metaTitle: "Word to PDF — Convert DOCX to PDF in Your Browser",
    metaDescription:
      "Convert Word .docx files into PDF documents without installing Office. Keeps headings, lists, tables and images. Processed locally — no uploads.",
  },
  {
    slug: "powerpoint-to-pdf",
    name: "PowerPoint to PDF",
    category: "pdf",
    group: "pdf-convert-to",
    icon: "Presentation",
    badge: "Office",
    cardDescription: "Turn PPTX slides into a readable PDF handout with text and pictures.",
    metaTitle: "PowerPoint to PDF — Convert PPTX Slides to PDF",
    metaDescription:
      "Convert PowerPoint .pptx presentations into a simple PDF handout that keeps each slide's text and pictures in place. Free and private browser conversion.",
  },
  {
    slug: "excel-to-pdf",
    name: "Excel to PDF",
    category: "pdf",
    group: "pdf-convert-to",
    icon: "Sheet",
    badge: "Sheets",
    cardDescription: "Print XLSX, XLS, ODS and CSV spreadsheets into clean, paginated PDF tables.",
    metaTitle: "Excel to PDF — Convert Spreadsheets to PDF Tables",
    metaDescription:
      "Convert Excel, ODS and CSV spreadsheets into tidy PDF tables. Pick sheets, choose orientation and download — the file is processed on your device only.",
  },
  {
    slug: "html-to-pdf",
    name: "HTML to PDF",
    category: "pdf",
    group: "pdf-convert-to",
    icon: "Code",
    badge: "Web",
    cardDescription: "Render pasted HTML or an .html file into a downloadable PDF document.",
    metaTitle: "HTML to PDF — Convert HTML Code or Files to PDF",
    metaDescription:
      "Paste HTML or upload an .html file and save it as a paginated PDF. Handy for invoices, receipts and email templates. Runs locally in your browser.",
  },

  // ───────────── PDF: convert from ─────────────
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    category: "pdf",
    group: "pdf-convert-from",
    icon: "Images",
    badge: "Popular",
    chip: "300 DPI",
    popular: true,
    cardDescription: "Export PDF pages as high-resolution JPG images, one by one or as a ZIP.",
    metaTitle: "PDF to JPG — Convert PDF Pages to Images",
    metaDescription:
      "Convert every page of a PDF into JPG images at 72, 150 or 300 DPI. Choose pages and quality, then download individually or as a ZIP. Fully private.",
  },
  {
    slug: "pdf-to-word",
    name: "PDF to Word",
    category: "pdf",
    group: "pdf-convert-from",
    icon: "FileType",
    badge: "Office",
    cardDescription: "Pull the text of a PDF into an editable DOCX with headings and paragraphs.",
    metaTitle: "PDF to Word — Convert PDF Text to Editable DOCX",
    metaDescription:
      "Convert a PDF into an editable Word .docx with rebuilt paragraphs and headings. Text-focused, fast and private — the file never leaves your browser.",
  },
  {
    slug: "pdf-to-powerpoint",
    name: "PDF to PowerPoint",
    category: "pdf",
    group: "pdf-convert-from",
    icon: "MonitorPlay",
    badge: "Office",
    cardDescription: "Place each PDF page on its own slide in a ready-to-present PPTX file.",
    metaTitle: "PDF to PowerPoint — Turn PDF Pages into Slides",
    metaDescription:
      "Convert a PDF into a PowerPoint .pptx where every page becomes a sharp full-slide image. Present PDFs in any slideshow app. Processed on your device.",
  },
  {
    slug: "pdf-to-excel",
    name: "PDF to Excel",
    category: "pdf",
    group: "pdf-convert-from",
    icon: "Table",
    badge: "Sheets",
    cardDescription: "Extract table-like data from digital PDFs into XLSX or CSV spreadsheets.",
    metaTitle: "PDF to Excel — Extract PDF Tables to XLSX or CSV",
    metaDescription:
      "Pull rows and columns from digitally created PDFs into an Excel workbook or CSV file, one sheet per page. Free, private and no account needed.",
  },
  {
    slug: "pdf-to-markdown",
    name: "PDF to Markdown",
    category: "pdf",
    group: "pdf-convert-from",
    icon: "FileCode",
    badge: "AI & Dev",
    cardDescription: "Convert PDF text into structured Markdown with headings and lists.",
    metaTitle: "PDF to Markdown — Convert PDF to .md Text",
    metaDescription:
      "Extract PDF text into clean Markdown with detected headings, lists and paragraphs. Preview, copy or download a .md file. Everything runs in your browser.",
  },

  // ───────────── PDF: edit ─────────────
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    category: "pdf",
    group: "pdf-edit",
    icon: "RotateCw",
    badge: "Quick edit",
    cardDescription: "Fix sideways scans by rotating all pages or selected pages by 90° steps.",
    metaTitle: "Rotate PDF — Turn Pages 90°, 180° or 270°",
    metaDescription:
      "Rotate every page or just selected pages of a PDF by 90, 180 or 270 degrees using page thumbnails. Save the corrected file instantly and privately.",
  },
  {
    slug: "page-numbers",
    name: "Add Page Numbers",
    category: "pdf",
    group: "pdf-edit",
    icon: "ListOrdered",
    badge: "Formatting",
    cardDescription: "Stamp page numbers in six positions with formats like “Page 1 of 10”.",
    metaTitle: "Add Page Numbers to PDF — Choose Position & Style",
    metaDescription:
      "Add page numbers to a PDF in any corner or centre, with formats such as Page X of Y, a custom start number and font size. Free and processed locally.",
  },
  {
    slug: "watermark-pdf",
    name: "Add Watermark",
    category: "pdf",
    group: "pdf-edit",
    icon: "Stamp",
    badge: "Branding",
    cardDescription: "Stamp text or logo watermarks on every page with opacity and rotation.",
    metaTitle: "Add Watermark to PDF — Text or Image Stamp",
    metaDescription:
      "Watermark a PDF with custom text or a logo image. Control size, colour, opacity, angle and tiling across every page. Private, in-browser processing.",
  },
  {
    slug: "crop-pdf",
    name: "Crop PDF",
    category: "pdf",
    group: "pdf-edit",
    icon: "Crop",
    badge: "Layout",
    cardDescription: "Trim page margins with a live preview and apply to one or all pages.",
    metaTitle: "Crop PDF — Trim Margins with a Live Preview",
    metaDescription:
      "Crop PDF pages by trimming the top, bottom, left and right margins with a live preview. Apply to one page or the whole file. No uploads, no sign-up.",
  },
  {
    slug: "edit-pdf",
    name: "Edit PDF",
    category: "pdf",
    group: "pdf-edit",
    icon: "PencilLine",
    badge: "Studio",
    cardDescription: "Add text, shapes, highlights, white-out and dates on top of PDF pages.",
    metaTitle: "Edit PDF — Add Text, Shapes & Highlights",
    metaDescription:
      "Annotate a PDF by adding text, rectangles, highlights, white-out boxes and dates, then drag them into place. A free, private PDF editor in your browser.",
  },
  {
    slug: "pdf-forms",
    name: "PDF Forms",
    category: "pdf",
    group: "pdf-edit",
    icon: "ClipboardList",
    badge: "Interactive",
    cardDescription: "Fill text fields, checkboxes and dropdowns in PDF forms and save a copy.",
    metaTitle: "Fill PDF Forms Online — Text Fields & Checkboxes",
    metaDescription:
      "Fill in interactive PDF forms — text fields, checkboxes, radio buttons and dropdowns — then save or flatten the result. Private and browser-based.",
  },

  // ───────────── PDF: security ─────────────
  {
    slug: "unlock-pdf",
    name: "Unlock PDF",
    category: "pdf",
    group: "pdf-security",
    icon: "LockOpen",
    badge: "Decryption",
    cardDescription: "Remove a known password and restrictions from your own protected PDF.",
    metaTitle: "Unlock PDF — Remove a Known PDF Password",
    metaDescription:
      "Remove the password and permission restrictions from a PDF you own, using the password you already know. Decrypted locally; nothing is uploaded.",
  },
  {
    slug: "protect-pdf",
    name: "Protect PDF",
    category: "pdf",
    group: "pdf-security",
    icon: "Lock",
    badge: "AES-256",
    cardDescription: "Encrypt a PDF with AES-256 and control printing, copying and editing.",
    metaTitle: "Protect PDF — Add a Password with AES-256",
    metaDescription:
      "Password-protect a PDF with AES-256 encryption and choose whether printing, copying or editing is allowed. Encryption happens entirely in your browser.",
  },
  {
    slug: "sign-pdf",
    name: "Sign PDF",
    category: "pdf",
    group: "pdf-security",
    icon: "Signature",
    badge: "E-signature",
    cardDescription: "Draw, type or upload a signature and place it anywhere on your PDF.",
    metaTitle: "Sign PDF — Draw, Type or Upload a Signature",
    metaDescription:
      "Add your signature to a PDF by drawing, typing or uploading an image, then place and resize it on any page. Free, private and no account required.",
  },
  {
    slug: "redact-pdf",
    name: "Redact PDF",
    category: "pdf",
    group: "pdf-security",
    icon: "EyeOff",
    badge: "Privacy",
    cardDescription: "Black out sensitive text and areas so the hidden content is truly removed.",
    metaTitle: "Redact PDF — Permanently Black Out Sensitive Text",
    metaDescription:
      "Redact PDFs by drawing boxes or searching for words. Redacted pages are flattened so hidden text is genuinely removed. Processed on your own device.",
  },
  {
    slug: "compare-pdf",
    name: "Compare PDF",
    category: "pdf",
    group: "pdf-security",
    icon: "GitCompare",
    badge: "Audit",
    cardDescription: "Spot text and visual differences between two versions of a PDF.",
    metaTitle: "Compare PDF — Find Differences Between Two PDFs",
    metaDescription:
      "Compare two PDF versions side by side with a word-level text diff and a visual difference overlay for every page. Private, in-browser comparison.",
  },
];

export const TOOL_MAP: Record<string, ToolMeta> = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));

export const IMAGE_TOOLS = TOOLS.filter((t) => t.category === "image");
export const PDF_TOOLS = TOOLS.filter((t) => t.category === "pdf");
export const POPULAR_TOOLS = TOOLS.filter((t) => t.popular);

export function getTool(slug: string): ToolMeta | undefined {
  return TOOL_MAP[slug];
}

export function toolsInGroup(group: ToolGroup): ToolMeta[] {
  return TOOLS.filter((t) => t.group === group);
}
