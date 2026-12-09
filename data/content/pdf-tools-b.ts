import type { ToolContent } from "../types";

export const PDF_TOOL_CONTENT_B: Record<string, ToolContent> = {
  // ───────────────────────── PDF to PowerPoint ─────────────────────────
  "pdf-to-powerpoint": {
    h1: "Convert PDF to PowerPoint Slides",
    intro:
      "Turn every page of a PDF into its own slide in a .pptx file, so you can present a report, handout or design proof in PowerPoint, Keynote or Google Slides. Each slide shows a sharp, full-size image of the original page.",
    steps: [
      {
        title: "Choose your PDF",
        text: "Drop a PDF onto the page or pick it from your device. The file is opened in your browser and never sent to a server.",
      },
      {
        title: "Let each page become a slide",
        text: "Every page is rendered at high resolution and placed as a full-slide image, in the same order as the original document.",
      },
      {
        title: "Download the .pptx",
        text: "Save the presentation and open it in PowerPoint or any app that reads .pptx files. Add titles, notes or extra slides around the converted pages as needed.",
      },
    ],
    features: [
      {
        title: "Pixel-faithful slides",
        text: "Because each page is placed as an image, fonts, charts and layouts look exactly as they did in the PDF. Nothing shifts or reflows.",
      },
      {
        title: "One page, one slide",
        text: "Page order is preserved, so a 20-page PDF becomes a 20-slide deck that you can step through in presentation mode.",
      },
      {
        title: "Works with any slideshow app",
        text: "The output is a standard .pptx file that PowerPoint, Keynote, LibreOffice Impress and Google Slides can all open.",
      },
      {
        title: "Private by design",
        text: "Rendering and packaging happen on your device. Confidential board papers or client decks are not uploaded anywhere.",
      },
    ],
    sections: [
      {
        heading: "When an image-based slide deck is the right choice",
        paragraphs: [
          "A lot of material only exists as a PDF: an annual report from a supplier, a research paper, a set of architectural drawings, or a design proof exported from InDesign. When you need to walk a room through it, presenting a PDF viewer full-screen is clumsy. Converting it into slides lets you use the presenter view, a clicker and the familiar slide sorter, and you can drop your own title and discussion slides in between the converted pages.",
          "This converter takes the approach that keeps the visuals intact: each page is rendered as a high-resolution picture and placed to fill a slide. That means typography, colours, vector charts and complex layouts arrive exactly as the author designed them. Tools that try to rebuild PDF pages as editable text boxes often produce overlapping text, substituted fonts and broken tables, which can take longer to clean up than starting from scratch.",
        ],
      },
      {
        heading: "What you can and cannot change afterwards",
        paragraphs: [
          "Be clear about the trade-off before you convert. The content of each slide is a picture, so you cannot click into a sentence and retype it, change a number in a table, or restyle a heading. You can, however, do everything PowerPoint allows with images: crop a slide's image to zoom into one chart, add arrows and callouts on top, place a text box over a section to highlight it, or add speaker notes underneath.",
          "If you need editable text, a better route is to pull the words out with PDF to Word or PDF to Markdown and build fresh slides from that text. For a quick review meeting, though, a faithful image deck is usually what people want: everyone sees the document as it really looks, and nobody argues about whether the conversion changed a figure.",
        ],
      },
      {
        heading: "Tips for a smoother presentation",
        paragraphs: [
          "Long PDFs produce large .pptx files, because every slide carries a high-resolution image. If you only need a handful of pages, use Split PDF or Remove Pages first so the deck contains just what you will discuss. That keeps the file easier to email and quicker to open on a conference-room laptop.",
          "If a page is sideways in the source, rotate it with Rotate PDF before converting so the slide comes out upright. And when the original PDF is a phone scan, it is worth cleaning it up first; the slide will reproduce whatever the page looks like, including shadows and skewed edges.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf), including multi-page documents",
      output: "PowerPoint presentation (.pptx), one full-slide image per page",
      limits: [
        "Slide content is an image, so text and tables are not editable in PowerPoint.",
        "Large or long PDFs create large .pptx files because each slide holds a high-resolution picture.",
        "Password-protected PDFs need to be unlocked first with a password you know.",
        "Links, form fields and animations from the PDF are not carried over to the slides.",
      ],
    },
    faqs: [
      {
        q: "Can I edit the text on the converted slides?",
        a: "No. Each page is placed on its slide as an image, which is why it looks identical to the PDF. You can add new text boxes, shapes and notes on top, but the original wording cannot be retyped in place.",
      },
      {
        q: "Will my fonts and charts look the same?",
        a: "Yes. Because the page is rendered exactly as a PDF viewer would show it and then stored as a picture, there is no font substitution or reflow. What you saw in the PDF is what appears on the slide.",
      },
      {
        q: "Does it work with Google Slides and Keynote?",
        a: "The output is a standard .pptx file. Google Slides can import it, and Keynote and LibreOffice Impress can open it directly.",
      },
      {
        q: "Is my PDF uploaded to convert it?",
        a: "No. The pages are rendered and the presentation is assembled inside your browser. The document stays on your device the whole time.",
      },
      {
        q: "How do I convert only some pages?",
        a: "Trim the PDF first with Split PDF or Remove Pages, then convert the smaller file. You can also delete unwanted slides in PowerPoint afterwards.",
      },
    ],
    related: ["powerpoint-to-pdf", "pdf-to-jpg", "split-pdf", "pdf-to-word"],
  },

  // ───────────────────────── PDF to Excel ─────────────────────────
  "pdf-to-excel": {
    h1: "PDF to Excel: Extract Tables into a Spreadsheet",
    intro:
      "Pull rows and columns out of a digitally created PDF and into an Excel workbook or CSV file, with one sheet per page. It works by reading where each piece of text sits on the page and lining it up into cells.",
    steps: [
      {
        title: "Add a digital PDF",
        text: "Select a PDF that was exported from software such as an accounting system, a bank portal or a spreadsheet. The file is read locally in your browser.",
      },
      {
        title: "Pick XLSX or CSV",
        text: "Choose an Excel workbook with one sheet per page, or a plain CSV file for importing into databases, scripts and other tools.",
      },
      {
        title: "Download and tidy up",
        text: "Save the file and open it in Excel, Numbers or Google Sheets. Check headers, number formats and any wrapped rows before you start calculating.",
      },
    ],
    features: [
      {
        title: "Position-based table detection",
        text: "Text is grouped into rows and columns using its location on the page, which suits the plain grid layouts most reports use.",
      },
      {
        title: "One sheet per page",
        text: "XLSX output keeps each PDF page on its own sheet, so you always know where a row came from.",
      },
      {
        title: "CSV for data pipelines",
        text: "Choose CSV when the data is headed for a database import, a Python or R script, or a budgeting app.",
      },
      {
        title: "Statements stay private",
        text: "Bank statements and payroll reports are processed in your browser and never uploaded to a server.",
      },
    ],
    sections: [
      {
        heading: "Where PDF to Excel saves real time",
        paragraphs: [
          "Retyping figures from a PDF is slow and error-prone. Common cases where extraction helps are bank and credit card statements you want to categorise, supplier price lists you need to compare, inventory or sales reports exported from an older system that only offers PDF, and appendices of government or academic reports that publish data only as printed tables.",
          "The converter looks at every piece of text on a page along with its coordinates. Items that share a vertical position become a row, and items that line up horizontally become columns. For a clean, machine-generated table with consistent spacing, that produces a usable grid in seconds, and you can spend your time checking the numbers rather than typing them.",
        ],
      },
      {
        heading: "Know which PDFs convert well",
        paragraphs: [
          "The best results come from PDFs created directly by software, where the text is real text you can select. Scanned paper documents are just pictures of text, so there is nothing for the converter to read. For those, run OCR PDF first to recognise the words, and expect to rebuild the table by hand from that output.",
          "Some table designs are tricky for any position-based approach. Merged header cells that span several columns, cells containing several wrapped lines, multi-level headings and tables without clear column spacing can land in the wrong columns or split across rows. Tables that continue across several pages will appear on separate sheets, so you may need to copy them together and remove repeated header rows.",
        ],
      },
      {
        heading: "Checking the result before you rely on it",
        paragraphs: [
          "Treat the output as a fast first draft. Before building formulas, scan the first few rows against the PDF to confirm the columns line up, and check a total or two: if a column sum in the spreadsheet matches the total printed in the PDF, you can be fairly confident nothing slipped. Watch for currency symbols, thousands separators and minus signs shown as brackets, which a spreadsheet may treat as text until you reformat the column.",
          "If a page contains a lot of surrounding prose with only a small table, you will also get those sentences as rows. Deleting them in the spreadsheet is usually quicker than trying to crop the PDF first. For layouts that really do not convert cleanly, PDF to Markdown or PDF to Word can still give you the raw text to work from.",
        ],
      },
    ],
    specs: {
      input: "Digitally created PDF (.pdf) with selectable text",
      output: "Excel workbook (.xlsx, one sheet per page) or CSV (.csv)",
      limits: [
        "Scanned PDFs have no text layer and will not produce usable tables; use OCR first.",
        "Merged cells, wrapped multi-line cells and complex headers may be split or misaligned.",
        "Formulas, cell formatting and charts are not recreated; you get values as text and numbers.",
        "Tables that span several pages are placed on separate sheets rather than joined.",
      ],
    },
    faqs: [
      {
        q: "Does PDF to Excel work on scanned documents?",
        a: "Not directly. A scan is an image with no readable text, so the converter has nothing to place into cells. Run OCR PDF to extract the text first, then rebuild the table from that output.",
      },
      {
        q: "Why are some values in the wrong column?",
        a: "Columns are inferred from where text sits on the page. Merged cells, uneven spacing or text that wraps onto two lines can shift a value into a neighbouring column. A quick check against the PDF usually reveals and fixes these in a minute or two.",
      },
      {
        q: "Should I choose XLSX or CSV?",
        a: "Choose XLSX if you want to work in Excel or Google Sheets and keep each page on its own sheet. Choose CSV if you are importing the data into another program, database or script that expects plain comma-separated values.",
      },
      {
        q: "Will my formulas be recovered?",
        a: "No. A PDF only stores the printed result of a calculation, not the formula behind it. You will get the values, and can add new formulas in your spreadsheet.",
      },
      {
        q: "Is it safe to convert bank statements here?",
        a: "The conversion runs entirely in your browser, so the statement is not uploaded to any server. As with any sensitive file, save the output somewhere you trust.",
      },
    ],
    related: ["excel-to-pdf", "ocr-pdf", "pdf-to-word", "pdf-to-markdown"],
  },

  // ───────────────────────── PDF to Markdown ─────────────────────────
  "pdf-to-markdown": {
    h1: "Convert PDF to Markdown (.md)",
    intro:
      "Extract the text of a PDF into clean Markdown, with headings, bullet and numbered lists, and paragraphs detected for you. Preview the result, copy it, or download a .md file.",
    steps: [
      {
        title: "Open a text-based PDF",
        text: "Choose a PDF with selectable text, such as an exported report, manual or paper. Everything is processed in your browser.",
      },
      {
        title: "Review the Markdown preview",
        text: "Headings are inferred from relative font size, lists from bullets and numbering, and the rest becomes paragraphs. Read through the preview to check the structure.",
      },
      {
        title: "Copy or download",
        text: "Copy the Markdown to your clipboard or save it as a .md file for your notes app, documentation repo or AI workflow.",
      },
    ],
    features: [
      {
        title: "Headings from font size",
        text: "Larger text is mapped to Markdown heading levels, giving the document an outline you can navigate and split on.",
      },
      {
        title: "Lists kept as lists",
        text: "Bulleted and numbered items are written as proper Markdown list syntax rather than loose lines.",
      },
      {
        title: "Preview, copy, download",
        text: "See the output before saving, copy it in one click, or download a .md file.",
      },
      {
        title: "Local processing",
        text: "Internal manuals and contracts never leave your device during conversion, which matters before you decide what to share with any AI service.",
      },
    ],
    sections: [
      {
        heading: "Why Markdown is a good format for PDF text",
        paragraphs: [
          "Markdown is plain text with a light layer of structure: a pound sign for a heading, a dash for a bullet. That makes it readable by people and easy for software to process. It drops straight into note apps such as Obsidian and Notion, static site generators, GitHub wikis and documentation tools, and it diffs cleanly in version control, unlike a PDF or a Word file.",
          "Converting to Markdown is also a good way to rescue content from PDFs that were only ever meant for printing. An old policy handbook, a product manual or a set of meeting minutes becomes something you can search, edit, link and reuse without fighting fixed page layouts.",
        ],
      },
      {
        heading: "Preparing documents for LLMs and RAG pipelines",
        paragraphs: [
          "If you are feeding documents to a large language model, or indexing them for retrieval-augmented generation, Markdown is one of the most practical input formats. Headings give you natural places to split a long document into chunks, so each chunk carries a meaningful title, and models tend to handle structured plain text better than text pasted from a PDF viewer, which often arrives with broken lines and stray page headers.",
          "A few habits improve results. Skim the preview and delete repeated running headers, footers and page numbers that would otherwise appear in every chunk. Check that heading levels make sense, since a large pull-quote can be mistaken for a heading. And because the conversion runs locally, you can review and strip anything confidential before the text goes anywhere near an external AI service.",
        ],
      },
      {
        heading: "Limits worth knowing",
        paragraphs: [
          "The converter works from the PDF's text layer. Scanned pages have none, so run OCR PDF first and work from its plain-text output. Images and charts are not included in the Markdown, and tables are not rebuilt as Markdown tables; their contents come through as text, so use PDF to Excel when the table itself is what you need.",
          "Multi-column layouts, such as academic papers and newsletters, are the other common challenge. Depending on how the PDF was produced, text from neighbouring columns can be interleaved, so give long papers a quick read-through before relying on the output.",
          "Very long documents can also be easier to handle in parts. Splitting a 300-page manual into chapters with Split PDF before converting gives you smaller Markdown files that are simpler to review and map naturally onto separate pages in a documentation site.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf) with selectable text",
      output: "Markdown (.md) file or copied text",
      limits: [
        "Scanned PDFs need OCR first because there is no text to extract.",
        "Images and charts are not included, and tables are not converted to Markdown table syntax.",
        "Heading levels are inferred from font size, so decorative large text may be treated as a heading.",
        "Multi-column layouts can produce interleaved text that needs a manual check.",
      ],
    },
    faqs: [
      {
        q: "How are headings detected?",
        a: "The converter compares the font size of each line with the document's normal body text. Noticeably larger text becomes a heading, with the largest sizes mapped to higher-level headings. It works well for most reports and manuals, but it is worth checking the outline in the preview.",
      },
      {
        q: "Is the Markdown suitable for ChatGPT, Claude or a RAG system?",
        a: "Yes, Markdown is a common choice for that kind of work because headings make good chunk boundaries. Remove repeated headers and footers first so they do not pollute every chunk.",
      },
      {
        q: "Are tables and images kept?",
        a: "No. Images are left out, and table contents come through as plain text rather than Markdown tables. If you need the table structure, try PDF to Excel instead.",
      },
      {
        q: "Can I convert a scanned PDF to Markdown?",
        a: "Not directly, because a scan contains pictures of text rather than text. Use OCR PDF to recognise the words first, then add Markdown structure by hand or in your editor.",
      },
      {
        q: "Does my document get uploaded?",
        a: "No. Text extraction and Markdown generation both run in your browser, so the file stays on your device.",
      },
    ],
    related: ["pdf-to-word", "ocr-pdf", "pdf-to-excel", "split-pdf"],
  },

  // ───────────────────────── Rotate PDF ─────────────────────────
  "rotate-pdf": {
    h1: "Rotate PDF Pages",
    intro:
      "Turn sideways or upside-down pages the right way up by rotating the whole document or just the pages you select, in steps of 90, 180 or 270 degrees.",
    steps: [
      {
        title: "Load the PDF",
        text: "Add your file and a thumbnail of every page appears, so you can see at a glance which ones are the wrong way round.",
      },
      {
        title: "Rotate all or selected pages",
        text: "Apply 90°, 180° or 270° to the whole document, or pick individual pages from the thumbnails and rotate only those.",
      },
      {
        title: "Save the corrected file",
        text: "Download the new PDF. The rotation is stored in the file, so it opens correctly in every viewer and prints the right way up.",
      },
    ],
    features: [
      {
        title: "Page thumbnails",
        text: "See every page before you change anything, which makes it easy to catch the one landscape table in a portrait report.",
      },
      {
        title: "Selective rotation",
        text: "Rotate a single page, a handful of pages, or everything at once without affecting the rest.",
      },
      {
        title: "Text stays as text",
        text: "Rotating changes the page orientation only. Selectable text, links and image quality are not degraded.",
      },
      {
        title: "Nothing to upload",
        text: "The change is made in your browser, which is quick even for long documents and keeps the file on your device.",
      },
    ],
    sections: [
      {
        heading: "Why pages end up the wrong way round",
        paragraphs: [
          "Most rotation problems come from scanning. A multifunction printer's feeder may pull one page in upside down, a phone scan app may guess the orientation wrongly, or someone may lay a landscape spreadsheet sideways on the glass. Merged documents cause the rest: when a landscape chart is combined with portrait letters, the chart often appears turned on its side.",
          "Rotating in your PDF viewer only changes the view for that session. When you email the file, the recipient sees the original orientation. Saving a rotated copy fixes the problem for everyone, including people reading on a phone and anyone printing the document.",
        ],
      },
      {
        heading: "Choosing the right angle",
        paragraphs: [
          "Rotation is applied clockwise. Use 90° when the top of the page currently points left, 270° when it points right, and 180° when the page is upside down. If you are not sure, rotate one page, look at the thumbnail and adjust before saving.",
          "For a document with many mixed pages, such as a scanned bundle where every other page came through upside down, select just the affected pages and rotate them together. If you also need to reorder, duplicate or delete pages, Organize Pages offers rotation alongside those tools on one board.",
          "Double-sided scans deserve a second look. Feeders that scan both sides of a sheet sometimes flip every back page, so the problem follows a regular pattern: pages 2, 4, 6 and so on. Spotting that pattern in the thumbnails lets you select exactly those pages and fix the whole document in a single pass, rather than hunting for them one at a time.",
        ],
      },
      {
        heading: "Rotation, cropping and readability",
        paragraphs: [
          "Rotation changes which way is up; it does not straighten a slightly skewed scan. A page photographed a few degrees off will still look tilted after a 90-degree turn. For that, rescanning with Scan to PDF and keeping the paper square to the camera usually gives a cleaner result.",
          "After rotating, consider whether the page also needs trimming. Scans often carry dark borders or a strip of the scanner lid, which Crop PDF can hide so the page reads cleanly on screen and in print.",
          "It is also worth fixing orientation before running other tools. OCR recognises text far more reliably on upright pages, page numbers stamped onto a sideways page will end up in an odd corner, and a PDF converted to slides or images keeps whatever orientation the page had. Rotating first saves rework later.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "PDF (.pdf) with corrected page rotation",
      limits: [
        "Rotation is in 90-degree steps only; slightly skewed scans cannot be straightened.",
        "Encrypted PDFs must be unlocked first with the password you know.",
        "Very large documents take longer to generate thumbnails on older devices.",
      ],
    },
    faqs: [
      {
        q: "Can I rotate just one page?",
        a: "Yes. Select the page from the thumbnails and apply the rotation only to it. Every other page stays exactly as it was.",
      },
      {
        q: "Does rotating reduce quality?",
        a: "No. The page's orientation is changed in the file rather than being turned into a new image, so text remains selectable and images keep their original quality.",
      },
      {
        q: "Which direction does 90 degrees turn the page?",
        a: "Rotation is clockwise. If the page currently looks upside down, use 180°. If the top of the page is on the right, use 270°.",
      },
      {
        q: "Will the rotation stick when I send the file?",
        a: "Yes. The rotation is saved inside the downloaded PDF, so anyone who opens or prints it sees the corrected orientation.",
      },
      {
        q: "Can I fix a slightly tilted scan?",
        a: "Not with this tool, which rotates in quarter turns. For a crooked scan, rescanning the page squarely usually gives the best result.",
      },
    ],
    related: ["organize-pages", "scan-to-pdf", "crop-pdf", "merge-pdf"],
  },

  // ───────────────────────── Add Page Numbers ─────────────────────────
  "page-numbers": {
    h1: "Add Page Numbers to a PDF",
    intro:
      "Stamp page numbers onto every page of a PDF, choosing where they sit, how they read and which number to start from. Formats include plain numbers, Page 1, Page 1 of N and 1 / N.",
    steps: [
      {
        title: "Upload your PDF",
        text: "Choose the document you want to number. It is processed locally in your browser.",
      },
      {
        title: "Set position and format",
        text: "Pick one of six positions (top or bottom; left, centre or right), a format such as Page 1 of N, a starting number and a font size. Tick skip first page if the document has a cover.",
      },
      {
        title: "Download the numbered PDF",
        text: "Save the result and check a few pages, especially the first two, to confirm the numbering looks the way you want.",
      },
    ],
    features: [
      {
        title: "Six placement options",
        text: "Top left, top centre, top right, bottom left, bottom centre or bottom right, so numbers can avoid existing headers and footers.",
      },
      {
        title: "Four number formats",
        text: "Choose 1, Page 1, Page 1 of N or 1 / N to suit a report, contract or slide handout.",
      },
      {
        title: "Custom starting number",
        text: "Start at any number, which is useful when the PDF is one part of a larger bundle.",
      },
      {
        title: "Skip the cover page",
        text: "Leave the first page unnumbered so a title page or cover letter stays clean.",
      },
    ],
    sections: [
      {
        heading: "Where page numbers make a real difference",
        paragraphs: [
          "Page numbers sound trivial until someone on a call says the clause is on the page after the table. Contracts and legal filings often require numbered pages so every party can cite the same location, and many courts and tribunals set rules about pagination of submitted bundles. Board packs, tender responses, theses and printed training manuals all benefit for the same reason: people can point to an exact page.",
          "Numbering is especially useful after you have merged several files. A bundle built from a cover letter, a signed agreement and three appendices will have no consistent numbering of its own. Adding numbers as the last step gives the combined document one continuous sequence that matches its table of contents.",
        ],
      },
      {
        heading: "Choosing a format and position",
        paragraphs: [
          "Page 1 of N is the most reassuring format for contracts and anything signed, because a reader can tell immediately whether a page is missing. A plain number at the bottom centre is the classic choice for reports and books. For documents that will be printed double-sided and bound, consider bottom right so the number sits on the outer edge of right-hand pages, or simply centre it so it works on both sides.",
          "Look at the existing design before choosing a position. Many PDFs already have a footer with a company name or a confidentiality line, and a number stamped on top of it is hard to read. Moving the number to the opposite corner, or to the top, avoids the clash. Keep the font size modest; it should be findable without competing with the content.",
        ],
      },
      {
        heading: "Using the starting number and cover option",
        paragraphs: [
          "When a document is volume two of a set, or an exhibit that begins at a specific page in a larger court bundle, set the starting number so the sequence continues where the previous file ended. If the PDF opens with a cover, tick skip first page so the title page stays clean. Check the downloaded file to confirm the second page shows the number you expect, and adjust the starting number if not.",
          "If the order of pages is not final yet, number last. Rearranging pages after numbering will put the stamped numbers out of sequence, because they are printed onto the page content. Use Organize Pages or Merge PDF first, then add the numbers.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "PDF (.pdf) with page numbers stamped on the pages",
      limits: [
        "Numbers are drawn onto the page content and will not update if you reorder pages later.",
        "Existing page numbers in the PDF are not detected or removed, so check for overlaps.",
        "Numbers use a standard font; custom fonts and Roman numerals are not available.",
      ],
    },
    faqs: [
      {
        q: "Can I leave the cover page without a number?",
        a: "Yes. Turn on the skip first page option and the cover will be left unnumbered. Check the second page in the downloaded file and adjust the starting number if you want the count to begin differently.",
      },
      {
        q: "What does Page 1 of N mean?",
        a: "N is replaced with the total number of pages, so a 12-page file reads Page 1 of 12, Page 2 of 12 and so on. It is a common choice for contracts because a missing page is obvious.",
      },
      {
        q: "Can I start numbering at a number other than 1?",
        a: "Yes. Set the starting number to continue a sequence from another document, for example when a PDF is the second part of a larger bundle.",
      },
      {
        q: "What if my PDF already has page numbers?",
        a: "The tool does not remove or detect existing numbers. Choose a position that does not overlap them, or the two will be printed on top of each other.",
      },
      {
        q: "Should I add numbers before or after merging?",
        a: "After. Merge and arrange your pages first, then number the final document so the sequence runs continuously from start to finish.",
      },
    ],
    related: ["merge-pdf", "organize-pages", "watermark-pdf", "remove-pages"],
  },

  // ───────────────────────── Add Watermark ─────────────────────────
  "watermark-pdf": {
    h1: "Add a Watermark to a PDF",
    intro:
      "Stamp a text or logo watermark across every page of a PDF. Control the size, colour, opacity and angle, and choose a single centred mark or a tiled pattern.",
    steps: [
      {
        title: "Add your PDF",
        text: "Open the document you want to mark. It stays in your browser throughout.",
      },
      {
        title: "Design the watermark",
        text: "For text, set the wording, size, colour, opacity, rotation and whether it is centred or tiled. For an image, upload a PNG or JPG logo and set its scale and opacity.",
      },
      {
        title: "Apply and download",
        text: "The watermark is added to every page. Download the marked copy and keep your original unwatermarked file safe.",
      },
    ],
    features: [
      {
        title: "Text or image marks",
        text: "Use words such as DRAFT or CONFIDENTIAL, or place your logo from a PNG or JPG file.",
      },
      {
        title: "Opacity and rotation",
        text: "A faint, angled mark keeps the content readable while making it clear the document is marked.",
      },
      {
        title: "Centred or tiled",
        text: "Place one large mark in the middle of each page, or repeat it across the page so it is hard to crop out.",
      },
      {
        title: "Every page covered",
        text: "The watermark is applied consistently across the whole document in one pass.",
      },
    ],
    sections: [
      {
        heading: "Common reasons to watermark a PDF",
        paragraphs: [
          "Watermarks communicate status at a glance. A large DRAFT across a contract stops anyone mistaking an early version for the final one. CONFIDENTIAL or INTERNAL ONLY reminds readers how a document should be handled. Photographers and designers use a faint logo on proofs so clients can review work before paying, and estate agents and publishers mark sample pages so they are clearly not the finished product.",
          "Watermarks are also useful for tracking. If you send the same document to several parties, such as bidders in a tender or candidates in a recruitment process, putting each recipient's name in the watermark makes every copy distinct. A copy that turns up somewhere it should not be can then be traced back.",
        ],
      },
      {
        heading: "Getting the balance right",
        paragraphs: [
          "A watermark should be noticeable without making the document hard to read. For text, an opacity of roughly 15 to 30 percent with a mid-grey or muted colour works well on most pages, and a 45-degree angle keeps it clear of horizontal lines of text. Bolder settings suit proofs where the deterrent matters more than comfort.",
          "Tiled marks are harder to remove by cropping, since there is no clean area to cut around, but they add more visual noise. A single centred mark is tidier for internal drafts. For logos, a PNG with a transparent background looks far better than a JPG with a white box around it, especially on pages with coloured backgrounds.",
        ],
      },
      {
        heading: "What a watermark does not do",
        paragraphs: [
          "A watermark is a visible label, not a lock. Someone with a full PDF editor and enough patience can often remove or cover it, and it does nothing to stop a file being opened, copied or printed. If you need to control access, combine it with Protect PDF to set a password and restrict printing or copying.",
          "Always keep your original file. Once the watermark is added it becomes part of the page content, and there is no undo button in the downloaded copy. Watermark a copy for each audience, and go back to the clean original when you need a new version.",
          "Think about order, too. If you also plan to add page numbers or a signature, decide whether they should sit above or below the watermark visually, and check that a tiled pattern does not run straight through a signature line or a table of figures that people need to read.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf); PNG or JPG for image watermarks",
      output: "PDF (.pdf) with the watermark on every page",
      limits: [
        "The watermark is applied to all pages; per-page selection is not available.",
        "A watermark is a visual deterrent and can be removed by someone with editing software.",
        "Text watermarks use standard fonts, so some non-Latin characters may not display.",
      ],
    },
    faqs: [
      {
        q: "Can I use my company logo as a watermark?",
        a: "Yes. Upload a PNG or JPG and set its scale and opacity. A PNG with a transparent background gives the cleanest result.",
      },
      {
        q: "What opacity should I use?",
        a: "For readable documents, something in the 15 to 30 percent range is a good starting point. Go higher for proofs or samples where you want the mark to be impossible to ignore.",
      },
      {
        q: "Can a watermark be removed?",
        a: "It is harder to remove than a sticky note, but a determined person with editing tools can often get rid of it. Treat it as a clear label and deterrent rather than a security control.",
      },
      {
        q: "Can I watermark only some pages?",
        a: "This tool applies the watermark to every page. If you only need a few pages marked, split them out, watermark that part and merge the document back together.",
      },
      {
        q: "Is my document uploaded?",
        a: "No. The watermark is drawn onto the pages in your browser, so the PDF and any logo you use stay on your device.",
      },
    ],
    related: ["protect-pdf", "page-numbers", "sign-pdf", "split-pdf"],
  },

  // ───────────────────────── Crop PDF ─────────────────────────
  "crop-pdf": {
    h1: "Crop PDF Pages and Trim Margins",
    intro:
      "Trim the top, right, bottom and left edges of PDF pages with a live preview, then apply the crop to a single page or the whole document.",
    steps: [
      {
        title: "Open the PDF",
        text: "Add your document and a preview of the page appears so you can see exactly what will be kept.",
      },
      {
        title: "Set the margins to trim",
        text: "Adjust the top, right, bottom and left values and watch the preview update. Move through pages to check the crop suits them.",
      },
      {
        title: "Apply and save",
        text: "Choose whether the crop applies to the current page only or to all pages, then download the trimmed PDF.",
      },
    ],
    features: [
      {
        title: "Live crop preview",
        text: "See the result on the actual page as you adjust each margin, rather than guessing with numbers.",
      },
      {
        title: "Four independent edges",
        text: "Trim more from one side than another, which suits scans with an uneven border.",
      },
      {
        title: "One page or all",
        text: "Fix a single odd page or apply a consistent crop across the full document.",
      },
      {
        title: "Non-destructive cropping",
        text: "The crop uses the PDF's crop box, so the original page content is hidden rather than rewritten or degraded.",
      },
    ],
    sections: [
      {
        heading: "Good reasons to crop a PDF",
        paragraphs: [
          "Scanned pages are the most common case. Flatbed scanners and phone apps often capture a dark border, the edge of the scanner lid or a strip of desk around the paper. Trimming those edges makes the document look cleaner and much easier to read on a phone, where every millimetre of white margin shrinks the text.",
          "Cropping also helps when reading wide-margin documents on small screens. Academic papers and printed books often have generous margins that waste space on a tablet; a modest trim lets the text fill more of the display. Designers use cropping to remove printer's crop marks and bleed from print-ready files before sending a proof by email.",
        ],
      },
      {
        heading: "Cropping hides content; it does not delete it",
        paragraphs: [
          "This tool sets the PDF's crop box, which tells viewers and printers which part of the page to show. Everything outside that box is still inside the file. That is useful because the crop can be reversed later in a full PDF editor, and nothing is re-rendered, so text stays sharp and selectable.",
          "It also means cropping is not a way to remove sensitive information. If the margin you are trimming contains a name, an account number or a handwritten note, it may still be recoverable by someone who resets the crop box or extracts the text. For anything confidential, use Redact PDF, which burns black boxes into the page and genuinely removes what is underneath.",
        ],
      },
      {
        heading: "Practical tips",
        paragraphs: [
          "Check several pages before applying a crop to the whole document. Scans of a bound book often alternate between left and right pages, so a crop that suits odd pages may clip text on even ones. In that case, crop the pages that need it individually.",
          "Leave a little breathing room. Trimming right up to the edge of the text can look cramped and may clip descenders, footnote markers or page numbers sitting close to the margin. A few millimetres of white space around the content usually looks more professional than an edge-to-edge crop, both on screen and when printed.",
          "Because the hidden content stays in the file, cropping does not usually make the PDF smaller. If file size is the goal, use Compress PDF afterwards. And if a page is also sideways, rotate it first so the top, right, bottom and left margins correspond to the edges you actually see.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "PDF (.pdf) with an updated crop box",
      limits: [
        "Content outside the crop area is hidden, not deleted, and can be restored or extracted.",
        "Cropping does not normally reduce file size.",
        "Crop settings apply either to the current page or to all pages, not to custom page ranges.",
        "Do not use cropping to remove confidential information; use redaction instead.",
      ],
    },
    faqs: [
      {
        q: "Does cropping permanently remove the trimmed area?",
        a: "No. The tool changes the visible area using the PDF crop box, so the content outside it is still stored in the file. That keeps quality intact, but it means cropping is not suitable for hiding private information.",
      },
      {
        q: "Will cropping make my PDF smaller?",
        a: "Usually not, because the trimmed content remains in the file. Run Compress PDF afterwards if you need a smaller file.",
      },
      {
        q: "Can I crop each page differently?",
        a: "You can apply a crop to the current page only, then move to another page and set different margins. For a single consistent crop, apply it to all pages at once.",
      },
      {
        q: "Does cropping affect text quality?",
        a: "No. Nothing is re-rendered, so text remains sharp and selectable and images keep their original resolution.",
      },
    ],
    related: ["rotate-pdf", "redact-pdf", "compress-pdf", "organize-pages"],
  },

  // ───────────────────────── Edit PDF ─────────────────────────
  "edit-pdf": {
    h1: "Edit a PDF: Add Text, Shapes and Highlights",
    intro:
      "Add text boxes, rectangles, highlights, white-out boxes and today's date on top of PDF pages, drag them into place and export a new copy. It is built for annotating and filling in, not for rewriting the existing text.",
    steps: [
      {
        title: "Open the page you want to mark up",
        text: "Load your PDF and move to the right page in the preview. Nothing is uploaded.",
      },
      {
        title: "Add and position items",
        text: "Insert text boxes with your choice of font size and colour, rectangles, highlights, white-out boxes or today's date. Drag each item into place and delete any you do not need.",
      },
      {
        title: "Export the edited PDF",
        text: "Download the result with your additions placed on the pages. Keep the original if you might want to start again.",
      },
    ],
    features: [
      {
        title: "Text anywhere",
        text: "Type into blank lines, add a note in the margin or label a diagram, with adjustable size and colour.",
      },
      {
        title: "Highlights and shapes",
        text: "Draw attention to a clause with a highlight, or box off a section with a rectangle.",
      },
      {
        title: "White-out for tidy corrections",
        text: "Cover a stray mark or an outdated label with a white box, then type the correction on top.",
      },
      {
        title: "One-click date stamp",
        text: "Insert today's date where a form or letter asks for it, then drag it into position.",
      },
    ],
    sections: [
      {
        heading: "What this editor is good for",
        paragraphs: [
          "Most everyday PDF edits are additions rather than rewrites. You need to fill in a form that has no interactive fields, write your name and address on a printed application, add a note for a colleague, highlight the paragraph a client should read, or date a letter before you sign it. For those jobs, placing new text and shapes on top of the page is quick and reliable.",
          "Teachers use it to mark up worksheets, landlords to complete inventory forms, and project teams to circle issues on drawings before a review. Because everything happens in the browser, it is also handy on a borrowed computer where you cannot install a desktop PDF editor.",
          "A little care makes additions look deliberate rather than pasted on. Zoom in on the preview when positioning text over a printed line, match the size of nearby text, and use a dark blue or black colour for answers on forms. Highlights work best kept to short phrases; highlighting whole pages defeats the purpose.",
        ],
      },
      {
        heading: "Why existing text cannot be changed",
        paragraphs: [
          "A PDF is not like a Word document. Text is stored as positioned characters, often with embedded font subsets that only contain the letters already used, and without the paragraph structure needed to reflow a sentence when you change a word. This editor does not attempt to rewrite existing text; it adds new content on top.",
          "When you need to correct a word, the practical workaround is to place a white-out box over it and type the replacement in a text box on top. Match the font size and colour as closely as you can. For anything longer than a few words, it is usually better to go back to the source document, or convert with PDF to Word, make the change and export a fresh PDF.",
        ],
      },
      {
        heading: "White-out is not redaction",
        paragraphs: [
          "This is the most important thing to understand about any cover-up tool in a normal PDF editor. A white-out box or a black rectangle hides text visually, but the original words are still in the file underneath. Anyone can select and copy them, search for them, or simply delete the box. Real-world disclosures of supposedly hidden information have happened exactly this way.",
          "If you are removing personal data, account numbers, or anything privileged before sharing a document, use Redact PDF instead. It flattens affected pages so the covered text is genuinely gone, not just hidden behind a shape.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "PDF (.pdf) with added text, shapes, highlights and dates",
      limits: [
        "Existing text in the PDF cannot be edited or retyped; you can only add content on top.",
        "White-out boxes hide content visually but do not remove it from the file.",
        "Added text uses standard fonts, so it may not exactly match the document's original typeface.",
        "Interactive form fields are better filled with the PDF Forms tool.",
      ],
    },
    faqs: [
      {
        q: "Can I change a word that is already in the PDF?",
        a: "Not directly. The editor adds new content on top of the page rather than rewriting existing text. A common workaround is to cover the word with a white-out box and type the correction in a text box over it.",
      },
      {
        q: "Is white-out safe for hiding private information?",
        a: "No. White-out only covers text visually, and the original words remain in the file where they can be copied or searched. Use Redact PDF for anything sensitive, because it actually removes the covered content.",
      },
      {
        q: "Can I fill in a form that has no fillable fields?",
        a: "Yes. Add text boxes over the blank lines and drag them into position. If the form does have interactive fields, PDF Forms is faster and keeps the fields tidy.",
      },
      {
        q: "Can I sign a document with this editor?",
        a: "You can type your name, but for a drawn or uploaded signature use Sign PDF, which is designed for placing and resizing signature images.",
      },
      {
        q: "Are my edits uploaded anywhere?",
        a: "No. The page preview, your additions and the exported file are all handled inside your browser.",
      },
    ],
    related: ["sign-pdf", "pdf-forms", "redact-pdf", "crop-pdf"],
  },

  // ───────────────────────── PDF Forms ─────────────────────────
  "pdf-forms": {
    h1: "Fill PDF Forms Online",
    intro:
      "Fill in the interactive fields of a PDF form, including text fields, checkboxes, radio buttons, dropdowns and option lists, then save a completed copy. You can also flatten the result so the answers can no longer be changed.",
    steps: [
      {
        title: "Open a fillable PDF",
        text: "Add the form. The tool detects its interactive fields and builds an easy-to-use form from them. If none are found, it tells you.",
      },
      {
        title: "Complete the fields",
        text: "Type into text fields, tick checkboxes, choose radio options and pick values from dropdowns and lists.",
      },
      {
        title: "Save or flatten",
        text: "Download the filled PDF with fields still editable, or flatten it so the answers become a fixed part of the page.",
      },
    ],
    features: [
      {
        title: "Automatic field detection",
        text: "Text fields, checkboxes, radio groups, dropdowns and option lists are found and listed for you.",
      },
      {
        title: "Clear, simple form view",
        text: "Fill fields in a tidy generated form instead of hunting for tiny boxes on a zoomed-out page.",
      },
      {
        title: "Optional flattening",
        text: "Lock answers into the page so they display the same everywhere and cannot be casually edited.",
      },
      {
        title: "Personal data stays local",
        text: "Tax numbers, addresses and medical details are entered in your browser and never uploaded.",
      },
    ],
    sections: [
      {
        heading: "Typical forms you can complete",
        paragraphs: [
          "Many official and business forms are published as fillable PDFs: tax and benefits forms, visa and permit applications, insurance claims, new-starter and HR forms, rental applications, school enrolment packs and supplier onboarding questionnaires. Filling them electronically avoids the print, handwrite and scan cycle, and typed answers are far easier for the receiving office to read.",
          "Some browsers and basic viewers can display fillable fields but do not always save them reliably, or they lose answers when the file is reopened elsewhere. Filling the form here and downloading a fresh copy gives you a file with the values written into the fields properly.",
          "Before you start, check whether the form asks for specific formats, such as dates written day-month-year or names in capitals. Fields cannot always enforce those rules, and an official form with a wrongly formatted entry may be returned to you.",
        ],
      },
      {
        heading: "Should you flatten the completed form?",
        paragraphs: [
          "Flattening turns the filled fields into ordinary page content. The answers look the same, but they are no longer editable form fields. That is useful when you are submitting a final version, sending a form to several people who should not change it, or when you have noticed that a recipient's viewer displays empty boxes where your answers should be. Flattened forms also print consistently.",
          "Leave the form unflattened if the recipient needs to read the data back out of the fields automatically, or if you expect to come back and edit answers later. Some organisations process submitted forms by extracting field values, and a flattened copy would defeat that. When in doubt, save both versions and keep the editable one for yourself.",
        ],
      },
      {
        heading: "When a form is not detected",
        paragraphs: [
          "If the tool reports that the PDF has no interactive fields, the form is a flat document: lines and boxes printed on the page with nothing behind them. Scanned paper forms are always like this. In that case, use Edit PDF to place text boxes on the lines and Sign PDF if a signature is needed.",
          "A smaller group of forms, often older government templates created in Adobe LiveCycle, use a format called XFA. These are not supported, and they also fail in most non-Adobe viewers. If you see a message asking you to open the file in Adobe Reader, it is probably an XFA form, and the issuing organisation's own instructions are the safest route.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf) with AcroForm interactive fields",
      output: "Filled PDF (.pdf), with fields editable or flattened",
      limits: [
        "XFA (Adobe LiveCycle) forms are not supported.",
        "PDFs without interactive fields cannot be filled here; use Edit PDF to add text instead.",
        "Calculated fields and form scripts are not run, so totals may need to be entered manually.",
        "Signature fields are not signed; add a visual signature with Sign PDF if needed.",
      ],
    },
    faqs: [
      {
        q: "Why does it say my PDF has no fields?",
        a: "The form is probably a flat PDF with printed lines but no interactive fields behind them, which is always the case for scanned forms. You can still complete it by adding text with Edit PDF.",
      },
      {
        q: "What does flattening do?",
        a: "Flattening converts the filled fields into fixed page content. The answers still appear, but they can no longer be edited as form fields, and they display consistently in every viewer.",
      },
      {
        q: "Can I fill XFA or LiveCycle forms?",
        a: "No. XFA is an older Adobe-specific format that most tools outside Adobe Reader cannot handle. Follow the issuing organisation's instructions for those forms.",
      },
      {
        q: "Can I save and finish the form later?",
        a: "Yes. Download the filled form without flattening, and you can open it again later to change or complete the remaining fields.",
      },
      {
        q: "Is my personal information sent anywhere?",
        a: "No. Field detection, filling and saving all happen in your browser, so the information you type stays on your device.",
      },
    ],
    related: ["sign-pdf", "edit-pdf", "merge-pdf", "protect-pdf"],
  },

  // ───────────────────────── Unlock PDF ─────────────────────────
  "unlock-pdf": {
    h1: "Unlock a PDF with Your Password",
    intro:
      "Remove the password and permission restrictions from a PDF you are entitled to open, using the password you already know. The result is an unencrypted copy that opens without prompting.",
    steps: [
      {
        title: "Select the protected PDF",
        text: "Add the file. It is decrypted locally in your browser, so the document and password are never uploaded.",
      },
      {
        title: "Enter the password",
        text: "Type the password you use to open the file. If the PDF only has permission restrictions and opens without a password, no password is needed.",
      },
      {
        title: "Download the unlocked copy",
        text: "Save the decrypted PDF. It opens without a password and can be printed, copied from and edited normally.",
      },
    ],
    features: [
      {
        title: "Removes open passwords",
        text: "Stop typing the same password every time you open a statement or report you have already been given access to.",
      },
      {
        title: "Clears permission restrictions",
        text: "Lift owner restrictions that block printing, copying or editing on a file that otherwise opens freely.",
      },
      {
        title: "No guessing or cracking",
        text: "The tool only works with a password you supply. It does not attempt to break into files.",
      },
      {
        title: "Decrypted on your device",
        text: "Neither the PDF nor the password travels over the internet during unlocking.",
      },
    ],
    sections: [
      {
        heading: "Legitimate reasons to unlock a PDF",
        paragraphs: [
          "Banks, payroll providers, utilities and tax offices often send PDFs protected with a password, frequently built from your date of birth or part of an account number. That protects the file in transit, but once it is safely on your own computer, typing the password every time becomes tedious. Unlocking a copy is also often necessary before other work: merging statements for a mortgage application, uploading to a portal that rejects encrypted files, or compressing a file for email.",
          "Accountants and bookkeepers run into this constantly: a client forwards a year of statements, each locked with the same password, and the files must be combined into one tidy PDF for the records. Unlocking each one first makes the merge straightforward.",
          "Another common case is a document that opens freely but refuses to print or let you copy text, because the author set owner restrictions. If you have the right to use the content, such as your own exported report, removing those restrictions makes the file practical to work with.",
        ],
      },
      {
        heading: "What this tool will not do",
        paragraphs: [
          "Unlock PDF does not crack, guess or bypass passwords. If a PDF needs a password to open and you do not know it, this tool cannot help, and that is by design. Contact whoever sent the document; they can resend it or tell you the password format they used.",
          "If the password you know is rejected, check the obvious things first: caps lock, a keyboard layout that swaps characters, and whether the sender's instructions specify a format such as uppercase letters or a particular date order. Statement passwords are often built from details in a fixed pattern that is easy to get slightly wrong.",
          "Only unlock documents you own or are authorised to use. Removing protection from someone else's file to get around their restrictions may breach an agreement or the law where you live. The tool is meant for convenience with your own files, not for getting around another person's controls.",
        ],
      },
      {
        heading: "Handle the unlocked copy with care",
        paragraphs: [
          "An unlocked PDF has no protection at all. Anyone who gets hold of the file can read it. Store it somewhere sensible, avoid leaving it in shared download folders, and delete it once you have finished the task that required it.",
          "If you need to share the document after making changes, you can add fresh protection with Protect PDF, choosing a new password and the permissions you want. That way you control who can open the file without being stuck with the original sender's restrictions.",
        ],
      },
    ],
    specs: {
      input: "Password-protected or permission-restricted PDF (.pdf)",
      output: "Unencrypted PDF (.pdf) without password or restrictions",
      limits: [
        "You must know the open password; the tool does not crack, guess or recover passwords.",
        "Only use it on files you own or are authorised to unlock.",
        "Some uncommon or proprietary encryption schemes may not be supported.",
      ],
    },
    faqs: [
      {
        q: "Can this tool unlock a PDF if I forgot the password?",
        a: "No. It only removes protection when you provide the correct password, or when the file opens without one and just has permission restrictions. It does not crack or guess passwords.",
      },
      {
        q: "What is the difference between an open password and restrictions?",
        a: "An open password (user password) is required to view the file at all. Restrictions set by an owner password allow viewing but may block printing, copying or editing. This tool can remove both when you are entitled to.",
      },
      {
        q: "Is it legal to unlock a PDF?",
        a: "Unlocking your own documents, such as your bank statements, is generally fine. Removing protection from someone else's file without permission may breach terms or local law, so only unlock files you are authorised to use.",
      },
      {
        q: "Is my password sent to a server?",
        a: "No. Decryption happens entirely in your browser, so neither the password nor the document leaves your device.",
      },
      {
        q: "Can I add a new password afterwards?",
        a: "Yes. Use Protect PDF to encrypt the unlocked file again with a password and permissions of your choice.",
      },
    ],
    related: ["protect-pdf", "merge-pdf", "compress-pdf", "repair-pdf"],
  },

  // ───────────────────────── Protect PDF ─────────────────────────
  "protect-pdf": {
    h1: "Password Protect a PDF with AES-256",
    intro:
      "Encrypt a PDF with AES-256 so it needs a password to open, and optionally restrict printing, copying and editing. Encryption runs in your browser, so the unprotected file is never uploaded.",
    steps: [
      {
        title: "Choose the PDF",
        text: "Add the document you want to protect. It is processed locally on your device.",
      },
      {
        title: "Set passwords and permissions",
        text: "Enter a user password that will be required to open the file. Optionally add a separate owner password and choose whether printing, copying and editing are allowed.",
      },
      {
        title: "Download and share separately",
        text: "Save the encrypted PDF. Send the password through a different channel from the file, such as a phone call or message.",
      },
    ],
    features: [
      {
        title: "AES-256 encryption",
        text: "The strongest encryption option in the PDF standard, supported by current versions of mainstream PDF readers.",
      },
      {
        title: "Separate owner password",
        text: "Keep control of permissions with an owner password that differs from the one recipients use to open the file.",
      },
      {
        title: "Permission toggles",
        text: "Decide whether readers may print, copy text or edit the document.",
      },
      {
        title: "Encrypted before it leaves",
        text: "The file is protected on your device, so an unencrypted copy is never sent to anyone else's server.",
      },
    ],
    sections: [
      {
        heading: "When to password-protect a document",
        paragraphs: [
          "Email is not a secure channel. Messages pass through several servers, get forwarded, and sit in mailboxes for years. Encrypting a PDF before you attach it means that if the email ends up in the wrong inbox, the content is still unreadable without the password. That is sensible for payslips, tax returns, medical letters, signed contracts, HR records, and anything containing identity numbers or bank details.",
          "Protection also helps when files are stored somewhere many people can reach, such as a shared drive or a USB stick passed around an office. An encrypted PDF remains protected wherever it is copied, unlike folder permissions, which only apply in one place.",
          "Some organisations require encrypted attachments for anything containing personal data, as part of their data protection policies. Encrypting a PDF in the browser means the unprotected version is never handed to an outside service in the process, which helps keep that policy intact.",
        ],
      },
      {
        heading: "User password, owner password and permissions",
        paragraphs: [
          "The user password is the one needed to open the document; it is what actually protects the content. The owner password controls the permission settings. If you allow printing but block copying and editing, recipients can read and print but their reader should stop them selecting text or changing pages. Using a different owner password means a recipient cannot simply switch those permissions off.",
          "Be realistic about permissions. They are honoured by well-behaved PDF readers, but some software ignores them, and anyone who can open a document can ultimately photograph or retype it. Encryption with a strong user password is the real protection; permissions are a useful signal of intent and a barrier to casual copying.",
        ],
      },
      {
        heading: "Choosing and sharing passwords",
        paragraphs: [
          "AES-256 is only as strong as the password behind it. A short word or a date of birth can be guessed quickly by password-cracking software. Use a long passphrase of several unrelated words, or a random password from a password manager, and avoid reusing one you use elsewhere.",
          "Never put the password in the same email as the file. Send it by text message, a phone call or a separate messaging app. And keep your own record: if you lose the password, there is no recovery option, and the encrypted file cannot be opened by this or any legitimate tool.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "AES-256 encrypted PDF (.pdf) with optional permission restrictions",
      limits: [
        "Forgotten passwords cannot be recovered, so keep a secure record.",
        "Print, copy and edit restrictions depend on the reader software respecting them.",
        "Very old PDF readers may not support AES-256 encryption.",
        "Already encrypted PDFs should be unlocked first before applying new protection.",
      ],
    },
    faqs: [
      {
        q: "How secure is AES-256 PDF encryption?",
        a: "AES-256 is a strong, widely used encryption standard and the highest level defined for PDFs. In practice, the weak point is usually the password, so use a long, unique one.",
      },
      {
        q: "What is the difference between the user and owner password?",
        a: "The user password is required to open the document. The owner password controls permissions such as printing, copying and editing, so recipients who only know the user password cannot change those settings.",
      },
      {
        q: "Can recipients still print or copy the PDF?",
        a: "Only if you allow it. Mainstream readers enforce these restrictions, but some software ignores them, so do not rely on permissions alone for highly sensitive content.",
      },
      {
        q: "What happens if I forget the password?",
        a: "The file cannot be opened without it, and Image Cook has no way to recover it because the password never leaves your device. Keep your original unencrypted file or store the password in a password manager.",
      },
      {
        q: "Is the document uploaded during encryption?",
        a: "No. Encryption is performed in your browser, so the unprotected file never leaves your computer or phone.",
      },
    ],
    related: ["unlock-pdf", "redact-pdf", "watermark-pdf", "sign-pdf"],
  },

  // ───────────────────────── Sign PDF ─────────────────────────
  "sign-pdf": {
    h1: "Sign a PDF Online",
    intro:
      "Add your signature to a PDF by drawing it, typing it in a handwriting-style font, or uploading an image, then place and resize it on any page. This creates a visual signature, not a certificate-based digital signature.",
    steps: [
      {
        title: "Create your signature",
        text: "Draw it with a mouse, trackpad or finger, type your name and pick a script-style font, or upload a photo or scan of your handwritten signature.",
      },
      {
        title: "Place it on the page",
        text: "Click or drag to position the signature on any page, resize it to fit the signature line, and add more placements for initials on other pages.",
      },
      {
        title: "Download the signed PDF",
        text: "Save the document with your signature on the pages. Your signature image and the file stay on your device.",
      },
    ],
    features: [
      {
        title: "Draw, type or upload",
        text: "Three ways to create a signature, so you can sign on a phone, a laptop or with an existing scan.",
      },
      {
        title: "Multiple placements",
        text: "Sign the final page and initial every other page in one session.",
      },
      {
        title: "Drag and resize",
        text: "Position the signature precisely on the line and scale it to look natural next to the printed text.",
      },
      {
        title: "No account required",
        text: "Sign without creating a profile or storing your signature on a third-party service.",
      },
    ],
    sections: [
      {
        heading: "Everyday documents you can sign this way",
        paragraphs: [
          "Plenty of paperwork just needs a signature on the page: a tenancy renewal, a school trip consent form, a freelance contract, a delivery note, an expense claim, or a letter of authority. Printing, signing with a pen and scanning the result takes time and produces a fuzzy, crooked file. Adding a clean signature directly to the PDF is faster and gives the recipient a far more legible document.",
          "For the most natural look, sign on white paper with a dark pen, photograph it in good light and upload it as your signature image; a PNG with a transparent background sits neatly on top of the signature line. Drawing with a finger on a phone screen also works well. Typed signatures are fine for informal approvals, though some recipients prefer something closer to handwriting.",
        ],
      },
      {
        heading: "Visual signatures versus digital certificates",
        paragraphs: [
          "It is worth being precise about what this tool does. It places an image of your signature onto the page, which is often described as an electronic signature. It does not add a certificate-based digital signature, the cryptographic kind that embeds an identity certificate and shows a validation panel in Adobe Reader confirming who signed and that the file has not changed since.",
          "For many day-to-day agreements a visual signature is all that is asked for. But some processes specifically require a certificate-based or qualified signature, for example certain government filings, some regulated financial documents and some notarial or property transactions. If the instructions mention a digital certificate, a signing service with identity verification, or a specific e-signature platform, follow them rather than using a visual signature.",
        ],
      },
      {
        heading: "Signing safely",
        paragraphs: [
          "Read the whole document before signing, and check that every page is present; adding page numbers first makes it easy for both parties to confirm the page count. After signing, keep a copy of exactly what you sent. Since a visual signature does not lock the file, a clean record of the signed version is your best reference if a dispute ever arises.",
          "Treat your signature image like any other personal data. Avoid leaving it in shared folders, and be cautious about sending it to anyone as a standalone file. Because signing happens in your browser, the signature you draw or upload here is not stored on a server.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf); PNG or JPG for uploaded signature images",
      output: "PDF (.pdf) with your signature placed on the selected pages",
      limits: [
        "This is a visual signature, not a certificate-based digital signature with identity verification.",
        "The signed file is not locked or tamper-evident; keep a copy of what you sent.",
        "There is no audit trail, email workflow or multi-party signing process.",
        "Existing signature fields in a PDF are not cryptographically signed.",
      ],
    },
    faqs: [
      {
        q: "Is a signature added with this tool legally binding?",
        a: "In many countries, electronic signatures, including a signature image placed on a PDF, can be valid for a wide range of everyday agreements. Whether a particular signature is binding depends on your jurisdiction, the type of document and what the parties agreed to accept, and some documents require a certificate-based or witnessed signature. This is general information, not legal advice; if the stakes are high, check the requirements with the other party or a qualified adviser.",
      },
      {
        q: "Is this a digital signature?",
        a: "No. It is a visual signature: an image of your signature placed on the page. It does not embed a digital certificate or show signature validation in PDF readers.",
      },
      {
        q: "Can I add initials on every page?",
        a: "Yes. You can add several placements, so you can initial each page and put a full signature on the last one.",
      },
      {
        q: "How do I make an uploaded signature look natural?",
        a: "Sign with a dark pen on plain white paper, photograph it in even light and crop tightly around it. A PNG with a transparent background blends best with the signature line.",
      },
      {
        q: "Is my signature stored anywhere?",
        a: "No. The signature you draw, type or upload is used in your browser to create the signed PDF and is not sent to a server.",
      },
    ],
    related: ["pdf-forms", "edit-pdf", "protect-pdf", "compare-pdf"],
  },

  // ───────────────────────── Redact PDF ─────────────────────────
  "redact-pdf": {
    h1: "Redact a PDF and Permanently Remove Sensitive Text",
    intro:
      "Black out names, numbers and passages in a PDF by drawing boxes or searching for words. On export, each redacted page is flattened so the hidden text is genuinely removed, not just covered.",
    steps: [
      {
        title: "Load the document",
        text: "Open the PDF in your browser. Nothing is uploaded, which matters when the reason you are redacting is that the content is sensitive.",
      },
      {
        title: "Mark what to remove",
        text: "Draw boxes over areas such as signatures, photos or account details, or search for a word or phrase to mark every occurrence automatically. Review each page.",
      },
      {
        title: "Export the redacted PDF",
        text: "Every page with a redaction is flattened into an image with black boxes burned in. Pages without redactions are left untouched.",
      },
    ],
    features: [
      {
        title: "True content removal",
        text: "Redacted pages are flattened, so the text under each box no longer exists in the exported file.",
      },
      {
        title: "Search and mark",
        text: "Find every instance of a name, email or reference number and mark them in one step.",
      },
      {
        title: "Draw custom areas",
        text: "Box off images, handwriting, stamps and signatures that text search cannot find.",
      },
      {
        title: "Untouched clean pages",
        text: "Only pages containing redactions are flattened; the rest keep their selectable text.",
      },
    ],
    sections: [
      {
        heading: "The black-box mistake",
        paragraphs: [
          "The most common redaction failure is drawing a black rectangle over text in an ordinary PDF editor or word processor and saving the file. On screen it looks redacted, but the original text is still there underneath. Anyone can select the hidden area and copy it, search for a name, or simply move the box. Court filings, government reports and corporate disclosures have all leaked information this way, sometimes with serious consequences.",
          "Real redaction means the content is removed from the file, not hidden behind a shape. This tool does that by flattening every page that contains a redaction: the page is rendered to an image with the black boxes burned in, and the original text and vector content of that page are discarded. There is nothing left underneath to copy.",
        ],
      },
      {
        heading: "Where redaction is needed",
        paragraphs: [
          "Legal teams redact privileged material and third-party personal data before producing documents in discovery or disclosure. HR departments redact employee details before sharing investigation reports. Individuals responding to data subject access requests, landlords sharing references, journalists protecting sources and businesses publishing contracts under freedom-of-information rules all face the same task: share the document, minus specific details.",
          "Be thorough. Search for each name in its variations, such as a first name alone, initials or a nickname, as well as email addresses, phone numbers, account and case references. Then read every page yourself, because search only finds text in the PDF's text layer. Scanned pages, images, handwritten notes and signatures will not be found by search and need boxes drawn by hand.",
        ],
      },
      {
        heading: "Trade-offs and final checks",
        paragraphs: [
          "Because redacted pages become images, their remaining text can no longer be selected or searched, and the file may grow larger. That is the price of genuine removal. If the recipient needs searchable text, run OCR on the redacted output, which only reads what is visibly left on the page.",
          "Before sending, open the exported file and try to select text on a redacted page and search for a redacted term; neither should work. Redaction covers what is on the pages, so also check whether the PDF has a descriptive title, author name, attachments or comments that reveal information, and keep the unredacted original stored securely in case you need to revise the redactions.",
        ],
      },
    ],
    specs: {
      input: "PDF (.pdf)",
      output: "Redacted PDF (.pdf) with affected pages flattened to images",
      limits: [
        "Pages containing redactions lose selectable and searchable text because they are flattened.",
        "Text search only finds words in the text layer; scanned content must be boxed manually.",
        "Flattened pages can increase file size.",
        "Document properties and attachments are separate from page content and should be checked independently.",
      ],
    },
    faqs: [
      {
        q: "Is the redacted text really gone?",
        a: "Yes, on every page that contains a redaction. Those pages are flattened into images with the black boxes burned in, so the original text underneath is not present in the exported file.",
      },
      {
        q: "Why can't I just draw a black box in a normal PDF editor?",
        a: "A drawn box only covers text visually. The words remain in the file and can be copied, searched or revealed by deleting the box, which is how many accidental disclosures have happened.",
      },
      {
        q: "Why is the text on some pages no longer selectable?",
        a: "Pages with redactions are converted to images to guarantee removal, which also removes their text layer. Pages without any redactions keep their original selectable text.",
      },
      {
        q: "Will search find text in a scanned document?",
        a: "No. Search relies on the PDF's text layer, and scanned pages are pictures of text. Draw redaction boxes manually on those pages and check each one carefully.",
      },
      {
        q: "Is my document uploaded for redaction?",
        a: "No. Marking and flattening happen entirely in your browser, so the unredacted content never leaves your device.",
      },
    ],
    related: ["protect-pdf", "compare-pdf", "edit-pdf", "remove-pages"],
  },

  // ───────────────────────── Compare PDF ─────────────────────────
  "compare-pdf": {
    h1: "Compare Two PDF Files and Find Differences",
    intro:
      "Upload two versions of a PDF to see what changed. A word-level text diff highlights added and removed words on each page, and a visual overlay shows pixel differences between page pairs.",
    steps: [
      {
        title: "Add both versions",
        text: "Select the original PDF and the revised PDF. Both are read in your browser and never uploaded.",
      },
      {
        title: "Review the text changes",
        text: "For each page, added words and removed words are highlighted, so edits to wording, figures and dates stand out.",
      },
      {
        title: "Check the visual overlay",
        text: "Switch to the pixel-difference view to spot changes in images, signatures, layout, logos and anything else the text diff cannot see.",
      },
    ],
    features: [
      {
        title: "Word-level text diff",
        text: "See exactly which words were added or removed on each page, not just that a paragraph changed.",
      },
      {
        title: "Visual difference overlay",
        text: "Pixel comparison catches changed images, moved elements and edits in scanned pages.",
      },
      {
        title: "Page-by-page review",
        text: "Work through the documents one page pair at a time, with changes highlighted on each.",
      },
      {
        title: "Confidential by default",
        text: "Draft agreements and unpublished reports are compared locally without leaving your device.",
      },
    ],
    sections: [
      {
        heading: "Catching changes between versions of an agreement",
        paragraphs: [
          "Contracts often go back and forth several times before signing, and not every change arrives with tracked changes switched on. A counterparty may send a clean PDF of what they describe as the agreed version. Comparing it with the last draft you approved shows whether a payment term, notice period, liability cap or date has quietly shifted. Even honest mistakes, such as an older clause pasted back in, are easy to miss when reading two 30-page documents side by side.",
          "The same check is valuable before you sign anything sent for signature, when reviewing a new edition of terms and conditions, a revised policy or a renewed insurance schedule, and when a printer returns final proofs of a brochure or report.",
        ],
      },
      {
        heading: "Text diff and visual diff do different jobs",
        paragraphs: [
          "The text diff compares the words on each pair of pages and highlights additions and removals. It is the best way to spot changed wording, numbers and names, and it ignores trivial shifts in line breaks. It depends on both PDFs having a real text layer, so scanned documents will not produce a meaningful text comparison.",
          "The visual overlay compares the rendered pages pixel by pixel. It catches what text comparison misses: a swapped logo, a modified chart, a moved signature, a changed photograph, or edits within a scanned page. It is also more sensitive, so a small change in margins or font rendering can light up a whole page. Use the text view to read the changes and the visual view to confirm nothing else moved.",
        ],
      },
      {
        heading: "Getting a clean comparison",
        paragraphs: [
          "Pages are compared in pairs by position: page 1 with page 1, page 2 with page 2, and so on. If a paragraph has been inserted that pushes text onto the next page, the following pages will show differences that are really just reflow. When that happens, focus on the first page where changes appear, and use Split PDF or Remove Pages to align sections if you need a closer look.",
          "Comparison shows what changed, not whether the change matters. Read flagged passages in context and keep both original files. For legally significant documents, a comparison is a strong aid to careful review rather than a substitute for it.",
        ],
      },
    ],
    specs: {
      input: "Two PDF files (.pdf)",
      output: "On-screen comparison: per-page word-level text diff and visual difference overlay",
      limits: [
        "Pages are paired by position, so inserted or deleted pages cause later pages to show reflow differences.",
        "Scanned PDFs have no text layer; only the visual comparison is meaningful for them.",
        "The visual overlay is sensitive to small layout shifts and font rendering differences.",
        "The comparison is viewed in the browser rather than exported as a redline document.",
      ],
    },
    faqs: [
      {
        q: "Can I compare two versions of a contract?",
        a: "Yes, that is one of the most common uses. The text diff highlights words that were added or removed on each page, which makes changes to terms, figures and dates easy to spot.",
      },
      {
        q: "Does it work with scanned PDFs?",
        a: "The visual overlay works with scans because it compares how the pages look. The text diff needs a text layer, so scanned documents will not give useful word-level results unless they already contain recognised text.",
      },
      {
        q: "Why does every page after a certain point show differences?",
        a: "Pages are compared by position. If content was added or removed earlier, text shifts onto later pages and those pages appear different. Look at the first page where changes start to find the real edit.",
      },
      {
        q: "What does the visual overlay show that the text diff does not?",
        a: "It reveals changes in images, logos, signatures, charts and layout, as well as edits in scanned pages. Anything that changes the appearance of the page can show up there.",
      },
      {
        q: "Are my documents uploaded for comparison?",
        a: "No. Both files are rendered and compared inside your browser, so confidential drafts stay on your device.",
      },
    ],
    related: ["redact-pdf", "pdf-to-word", "merge-pdf", "sign-pdf"],
  },
};
