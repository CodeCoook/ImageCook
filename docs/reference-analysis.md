# Reference analysis — zyvokio.vercel.app (inspected 2026-12-02)

This file records what was verified on the reference site and how Image Cook maps it.
Nothing below is copied text; it is a structural inventory.

## Verified site structure

| Area | Reference (verified) | Image Cook equivalent |
|---|---|---|
| Header | Logo + mode badge, centered pill nav (Image Studio / PDF Suite (29) / Guides), right side: engine status, Support, Settings, History | Logo, pill nav (Image Tools / PDF Tools / Guides) with dropdown menus, right side: Settings, History, Contact; mobile drawer |
| Ad rails | Left + right vertical "Sponsored" rails on wide screens | `AdRail` on ≥1536px, only when AdSense is configured |
| Hero | 3 trust chips, H1 with gradient keyword, subheading | Same hierarchy, original copy |
| Workspace | Tabbed card: "Image Converter" (presets JPG→PNG, PNG→WebP, WebP→JPG, SVG→PNG; source/target selects with swap; multi-file dropzone with paste) and "PDF & Document Suite" (search, 7 category filters, 29 tool cards) | Same, with original copy |
| Direct tools | Chip row of 8 popular tools | Same |
| Architecture | 4 feature cards (engine, in-memory, transparency, local history) | 4 feature cards describing *our* real stack (Canvas, pdf-lib, PDF.js, local history) |
| Guides | 3 latest guide cards + "All guides" | Same |
| Support | Contact form on every page | Support CTA band on every page + full Contact page |
| Footer | Brand blurb, Image tools, PDF suite, Resources | Same + Company/legal column |
| Tool page | Breadcrumb, badge, H1, intro, workspace (image tools inline; PDF tools in a modal), How to use (3 steps), Why use (features), 1–2 long-form sections, FAQ accordion, Related tools (4) | Same order; every workspace is inline (no modal) |
| Blog | /blog with category filter (Image Optimization, Web Performance, PDF Workflows), 5 guides, article pages with breadcrumb, meta row, tables, H2 sections | Same structure, original articles |
| Settings modal | Encoder defaults (compression level, quality, auto-download) stored in browser | Settings modal: default JPG/WebP quality, auto-download — localStorage |
| History drawer | Recent conversion records in localStorage | History drawer: file name, tool, sizes, date — localStorage (no files stored) |
| Legal pages | /about, /privacy, /terms, /contact all 404 on reference | Added: About, Contact, Privacy Policy, Terms, Disclaimer |
| SEO | sitemap.xml, robots.txt present; ads.txt 404 | sitemap, robots, ads.txt route, OG, JSON-LD |

## Verified tool routes (from the reference sitemap)

Image (11): jpg-to-png, png-to-jpg, png-to-webp, jpg-to-webp, webp-to-jpg, webp-to-png, svg-to-png, svg-to-jpg, svg-to-webp, image-compressor, image-resizer

PDF (29) grouped as on the reference:
- Organize (5): merge-pdf, split-pdf, remove-pages, organize-pages, scan-to-pdf
- Optimize (3): compress-pdf, repair-pdf, ocr-pdf
- Convert to PDF (5): jpg-to-pdf, word-to-pdf, powerpoint-to-pdf, excel-to-pdf, html-to-pdf
- Convert from PDF (5): pdf-to-jpg, pdf-to-word, pdf-to-powerpoint, pdf-to-excel, pdf-to-markdown
- Edit (6): rotate-pdf, page-numbers, watermark-pdf, crop-pdf, edit-pdf, pdf-forms
- Security (5): unlock-pdf, protect-pdf, sign-pdf, redact-pdf, compare-pdf

Guides (5): jpg-vs-png-vs-webp-guide, compress-images-for-faster-websites, compress-pdf-for-email-and-portals, svg-vs-png-when-to-rasterize, organize-sign-protect-pdfs-privately

## How each Image Cook tool actually works (implementation spec — content must match this)

All processing happens in the visitor's browser. Files are never uploaded to a server.
The only network activity a tool may trigger is downloading its own code (and, for OCR, the
Tesseract engine + language model from a public CDN the first time it is used).

### Image tools (browser Canvas API)
- **Format converters** (jpg/png/webp/svg pairs): decode the image in the browser, draw to a canvas, re-encode with `canvas.toBlob`. Multiple files at once, paste from clipboard, per-file download or ZIP of all. JPG output: transparent areas are filled with a chosen background colour (default white). JPG/WebP output have a quality slider (default 92). PNG output is lossless. SVG input: rasterised at the SVG's intrinsic size multiplied by a scale factor (1x–4x), max 8192 px per side. EXIF metadata is not carried over (a privacy benefit). Animated WebP/GIF: only the first frame. Max 50 MB per file.
- **Image Compressor**: JPG, PNG, WebP input. Output format: keep original, JPG or WebP. Quality slider 10–100 (default 75), optional max width/height downscale. Shows before/after size and % saved per file; if the result is larger than the original it keeps the original and says so. Honest limitation: PNG→PNG re-encoding in a browser is lossless, so PNG savings come mainly from resizing or switching to WebP/JPG.
- **Image Resizer**: width/height in pixels or percentage, aspect-ratio lock, presets (e.g. 1080×1080 Instagram, 1280×720 YouTube thumbnail, 1920×1080 Full HD, 600×600 passport-style square at 300 dpi is NOT claimed), output format choice (same/JPG/PNG/WebP), high-quality smoothing (step-down resampling for big reductions). Batch supported.

### PDF tools (pdf-lib fork @cantoo/pdf-lib, PDF.js for rendering/text, all client-side)
- **Merge PDF**: add 2+ PDFs, reorder with up/down buttons or drag, remove, merge in order. Copies pages; form fields and bookmarks/outlines are NOT guaranteed to survive (be honest — do not claim bookmarks are preserved).
- **Split PDF**: modes: every page to its own PDF (ZIP), custom ranges like `1-3, 5, 8-10` each to a PDF (ZIP), or extract selected pages into one PDF.
- **Remove Pages**: page thumbnails, click to mark for deletion or type ranges, save new PDF.
- **Organize Pages**: thumbnail grid; move left/right (and drag), rotate per page, duplicate, delete; save.
- **Scan to PDF**: uses the device camera (getUserMedia) to capture pages, or pick photos from the gallery; reorder/remove captures; optional grayscale "document" enhancement (contrast boost); page size A4/Letter/fit. Camera needs HTTPS and permission.
- **Compress PDF**: two honest modes. (1) "Lossless clean-up": re-saves with object streams and removes unused objects — small savings, text stays selectable. (2) "Strong (rasterise)": renders each page to a JPEG at a chosen DPI/quality and rebuilds the PDF — large savings for scanned docs, but text is no longer selectable/searchable. Shows before/after size.
- **Repair PDF**: tries a tolerant parse and rewrite with pdf-lib; if that fails, renders whatever pages PDF.js can read into a new image-based PDF. Works for some damaged files (bad xref tables, truncated trailers); cannot recover data that is truly missing.
- **OCR PDF**: renders each page with PDF.js and recognises text with Tesseract.js (languages: English, Spanish, French, German, Portuguese, Italian, Hindi). Output: downloadable .txt and copyable text, per page. Does not create a searchable PDF layer. First run downloads the OCR engine (~several MB) from a CDN; the document itself is never uploaded. Accuracy depends on scan quality.
- **JPG to PDF**: JPG, PNG, WebP images → one PDF; page size (A4, Letter, fit to image), orientation (auto/portrait/landscape), margin (none/small/large), reorder images.
- **Word to PDF**: .docx only (not legacy .doc). Converted with mammoth.js to clean HTML, then laid out into a paginated PDF with jsPDF. Keeps headings, paragraphs, bold/italic, lists, simple tables and embedded images. Does not reproduce exact Word page layout, headers/footers, text boxes, or custom fonts. Non-Latin scripts may not render (standard PDF fonts).
- **PowerPoint to PDF**: .pptx only. Reads slide XML in the browser and places each slide's text boxes and pictures at their original positions on a landscape page. Themes, backgrounds, charts, SmartArt, animations and custom fonts are not reproduced — a simplified, readable handout-style PDF.
- **Excel to PDF**: .xlsx, .xls, .csv, .ods via SheetJS. Choose sheet(s), each sheet rendered as a table with gridlines, auto-paginated, portrait/landscape. Cell values only (formulas shown as their computed values when stored in the file), no charts or conditional formatting.
- **HTML to PDF**: paste HTML or upload a .html/.htm file; rendered in the browser and saved as PDF with jsPDF. Remote images/CSS may not load because of browser cross-origin rules. Fetching a live URL is not supported (browser security prevents it without a server).
- **PDF to JPG**: render each page with PDF.js at 72/150/300 DPI, JPG quality slider, choose pages; download single or ZIP.
- **PDF to Word**: extracts text with PDF.js, rebuilds paragraphs and headings (by font size) into a .docx with the docx library. Text-focused: images, columns, and exact layout are not preserved; scanned PDFs need OCR first.
- **PDF to PowerPoint**: each PDF page becomes a full-slide high-resolution image in a .pptx (pptxgenjs). Looks identical, but slide content is an image (not editable text).
- **PDF to Excel**: groups text items by rows and columns using their positions; outputs .xlsx (one sheet per page) or .csv. Works best for digitally generated tables; merged cells and scanned tables are not reliable.
- **PDF to Markdown**: extracts text, detects headings by relative font size, bullet/numbered lists, and paragraphs; outputs .md with preview and copy.
- **Rotate PDF**: rotate all pages or selected pages by 90/180/270 degrees with thumbnails.
- **Add Page Numbers**: position (6 positions), format ("1", "Page 1", "Page 1 of N", "1 / N"), starting number, font size, skip first page option.
- **Add Watermark**: text watermark (text, size, colour, opacity, rotation, position center/tiled) or image watermark (PNG/JPG, scale, opacity); applies to all pages.
- **Crop PDF**: set margins to trim (top/right/bottom/left) with a live preview on a page; apply to all pages or the current page. Uses the PDF CropBox (content outside is hidden, not deleted).
- **Edit PDF**: page preview; add text boxes (font size, colour), rectangles, highlights, white-out boxes, and today's date; drag to position; delete items; export. Cannot edit existing text in the PDF.
- **PDF Forms**: detects AcroForm fields (text, checkbox, radio, dropdown, option list); fill them in a generated form; optionally flatten. PDFs without interactive fields are reported as such. XFA forms are not supported.
- **Unlock PDF**: removes the password from a PDF *when you know the password* (or when it only has owner restrictions and opens without a password). It does not crack or guess passwords.
- **Protect PDF**: encrypts with AES-256 using a user password (needed to open) and optional owner password; permission toggles for printing, copying and editing.
- **Sign PDF**: draw a signature (mouse/touch), type it (choice of script-like fonts rendered to image), or upload an image; place it on any page by clicking/dragging, resize; can add several placements. This is a visual signature, not a certificate-based digital signature.
- **Redact PDF**: draw boxes over areas or search for words/phrases to mark automatically; on export, every page containing a redaction is flattened to an image with the black boxes burned in, so the hidden text is truly removed (those pages lose text selectability). Pages without redactions remain untouched.
- **Compare PDF**: upload two PDFs; word-level text diff per page (added/removed highlighted) and a visual pixel-difference overlay for each page pair.
