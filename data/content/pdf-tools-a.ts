import type { ToolContent } from "../types";

export const PDF_TOOL_CONTENT_A: Record<string, ToolContent> = {
  // ───────────────────────── Merge PDF ─────────────────────────
  "merge-pdf": {
    h1: "Merge PDF Files into One Document",
    intro:
      "Combine two or more PDFs into a single file and set the page order before you save. The merge runs inside your browser, so contracts, statements and applications stay on your own device.",
    steps: [
      {
        title: "Add your PDFs",
        text: "Drop in two or more PDF files, or click to choose them. Each file appears as a row in the list so you can see exactly what will be combined.",
      },
      {
        title: "Set the order",
        text: "Drag rows into place or use the up and down buttons until the documents are in the sequence you want. Remove any file you added by mistake.",
      },
      {
        title: "Merge and download",
        text: "Press Merge to copy every page, file by file, into one new PDF. Download the result and check it before you send it on.",
      },
    ],
    features: [
      {
        title: "Order before you combine",
        text: "Arrange files with drag and drop or arrow buttons, so the cover letter really does come before the CV.",
      },
      {
        title: "Pages copied as-is",
        text: "Each page is copied into the new file rather than re-rendered, so text stays sharp and selectable.",
      },
      {
        title: "No upload step",
        text: "The merge happens in your browser tab. Nothing is sent to a server, which matters when the files contain ID numbers or salaries.",
      },
      {
        title: "Works on any device",
        text: "There is nothing to install, so you can combine files on a work laptop, a shared computer or a phone.",
      },
    ],
    sections: [
      {
        heading: "When a single PDF is better than several",
        paragraphs: [
          "Many upload forms accept only one file per field. Visa and immigration portals, university admissions systems and job sites often ask for supporting documents as a single PDF, and if you attach five separate files the extra ones are simply ignored or rejected. Merging your passport scan, bank statement and invitation letter into one document is the easiest way to make sure the reviewer sees everything.",
          "The same applies to everyday admin. An expense claim is easier to approve when every receipt sits in one file behind the summary sheet. A tenancy pack reads better when the agreement, inventory and deposit certificate are bound together. And a teacher marking coursework would much rather open one PDF per student than a folder of fragments.",
          "Order matters more than people expect. Reviewers tend to read from the first page, so put the document they need most at the front — usually a cover letter, form or summary — and supporting evidence after it.",
        ],
      },
      {
        heading: "What carries over, and what may not",
        paragraphs: [
          "Merging copies the pages themselves: text, images, vector graphics and page sizes come across unchanged, and text you could select in the originals stays selectable. Pages with different sizes, such as an A4 letter followed by a US Letter statement, keep their own dimensions in the merged file.",
          "Some document-level extras are not guaranteed to survive. Bookmarks (the outline panel in a PDF reader) and interactive form fields belong to the original file's structure rather than to individual pages, so they may be missing or stop working after the merge. If you need to keep a filled-in form, fill it and flatten it first so the answers become part of the page.",
          "Password-protected PDFs generally need the password removed before they can be combined. If you know the password, unlock the file first and then add it to the merge list.",
        ],
        bullets: [
          "Tip: name the merged file clearly, for example surname-visa-documents.pdf, before you upload it anywhere.",
          "Tip: if the combined file is too large for a portal, run it through Compress PDF afterwards.",
        ],
      },
      {
        heading: "Preparing files before you merge",
        paragraphs: [
          "A merge works best when each input is already in good shape. Rotate sideways scans, delete blank pages and fill in any forms before combining, because tidying a three-page file is quicker than hunting through a forty-page one. Mixing portrait and landscape pages is fine; each keeps its own orientation.",
          "Think about the final size as well. Merging adds file sizes together, so five 2 MB scans become a 10 MB PDF. Check the portal's limit before you start and, if needed, compress the merged file or the largest inputs before submitting.",
        ],
      },
    ],
    specs: {
      input: "Two or more PDF files",
      output: "One combined PDF",
      limits: [
        "Bookmarks/outlines and interactive form fields are not guaranteed to be preserved.",
        "Password-protected PDFs need to be unlocked before merging.",
        "Very large batches are limited by your device's available memory.",
      ],
    },
    faqs: [
      {
        q: "How many PDFs can I merge at once?",
        a: "You need at least two files, and there is no fixed upper count. The practical limit is your device's memory, since every page is processed in the browser. For very large batches, merge in a few smaller groups and then combine those.",
      },
      {
        q: "Will the merged PDF keep my bookmarks?",
        a: "Not reliably. The tool copies pages into a new document, and bookmarks and form fields live outside the pages themselves, so they may be lost. The visible content of every page is kept.",
      },
      {
        q: "Does merging reduce the quality of my pages?",
        a: "No. Pages are copied rather than converted into images, so text and graphics look exactly as they did in the originals. The merged file is roughly the size of the inputs added together.",
      },
      {
        q: "Are my files uploaded anywhere?",
        a: "No. The PDFs are read and combined by code running in your browser tab, and the result is created on your device. Closing the tab clears them from memory.",
      },
      {
        q: "Can I change the order after adding files?",
        a: "Yes. Drag a file up or down the list, or use the arrow buttons next to it. You can also remove a file and add it again at any point before you press Merge.",
      },
    ],
    related: ["split-pdf", "organize-pages", "compress-pdf", "repair-pdf"],
  },

  // ───────────────────────── Split PDF ─────────────────────────
  "split-pdf": {
    h1: "Split a PDF into Pages or Page Ranges",
    intro:
      "Break one PDF into smaller files: every page on its own, custom ranges such as 1-3, 5, 8-10, or just the pages you pick combined into a new document.",
    steps: [
      {
        title: "Open your PDF",
        text: "Choose the PDF you want to divide. The tool reads it in your browser and shows how many pages it contains.",
      },
      {
        title: "Pick a split mode",
        text: "Choose 'every page' to get one file per page, 'custom ranges' to type groups like 1-3, 5, 8-10, or 'extract selected pages' to pull chosen pages into a single PDF.",
      },
      {
        title: "Download the results",
        text: "Multiple output files are bundled into one ZIP, while an extraction downloads as a single PDF. Open a file or two to confirm the page numbers are right.",
      },
    ],
    features: [
      {
        title: "Three ways to split",
        text: "One file per page, one file per range, or one file built from the pages you select — covering most real splitting jobs.",
      },
      {
        title: "Flexible range syntax",
        text: "Type ranges and single pages together, separated by commas, the same way you would in a print dialog.",
      },
      {
        title: "ZIP for many files",
        text: "When a split produces several PDFs they arrive in one ZIP download instead of a flood of separate files.",
      },
      {
        title: "Kept on your computer",
        text: "Your document is divided locally in the browser, so pages from a medical report or payslip never pass through a server.",
      },
    ],
    sections: [
      {
        heading: "Choosing the right split mode",
        paragraphs: [
          "Every page to its own PDF is the blunt option. It suits a batch of scanned invoices saved as one long file, where each page is a separate invoice that needs to be filed or emailed individually. You get a ZIP with one PDF per page, numbered in order.",
          "Custom ranges are for documents with natural sections. A 40-page board pack might hold an agenda on pages 1-2, minutes on 3-9 and a finance report on 10-40. Typing 1-2, 3-9, 10-40 produces three tidy files in one go. Single pages work too, so 1-3, 5, 8-10 creates three files: pages one to three, page five alone, and pages eight to ten.",
          "Extract selected pages is different: instead of several files, it gives you one new PDF containing only the pages you choose. This is what you want when a portal asks for 'the signature page and the summary' from a long contract, or when you need to send a landlord just the two relevant pages of a bank statement rather than all twelve.",
        ],
      },
      {
        heading: "Practical tips for clean results",
        paragraphs: [
          "Page numbers in the tool refer to the physical position of the page in the file, starting at 1. That may not match the numbers printed on the pages, especially if the document has a cover or roman-numbered preface. Check the page count shown after opening the file, and count from the very first sheet.",
          "Splitting does not re-render anything, so text stays selectable and images keep their resolution. Each output file is usually smaller than the original, but not always proportionally: fonts and images shared across pages may need to be included in each piece. If an extract is still too big for an upload limit, compress it afterwards.",
          "Splitting is also a sensible first step before sharing. Rather than sending a whole annual report and pointing to page 37, extract that page and send only what the reader needs. It keeps the email small and avoids sharing information that was never meant for that recipient.",
        ],
      },
      {
        heading: "Splitting for email and sharing",
        paragraphs: [
          "Email providers and messaging apps cap attachment sizes, and a long scanned document can easily go over them. Splitting a large PDF into sections lets you send it across several messages, each under the limit, with clear names such as part-1-of-3.",
          "Splitting also helps when different people need different parts. Send the finance pages to your accountant and the legal pages to your solicitor, rather than asking each of them to scroll past material that isn't relevant to them.",
        ],
      },
    ],
    specs: {
      input: "One PDF file",
      output: "Multiple PDFs in a ZIP, or a single extracted PDF",
      limits: [
        "Page numbers refer to position in the file, not to numbers printed on the pages.",
        "Password-protected PDFs must be unlocked first.",
        "Bookmarks and form fields are not guaranteed to carry into the split files.",
      ],
    },
    faqs: [
      {
        q: "How do I type custom page ranges?",
        a: "Use a hyphen for a range and commas between groups, for example 1-3, 5, 8-10. Each group becomes its own PDF inside the ZIP. Spaces after commas are fine.",
      },
      {
        q: "What is the difference between custom ranges and extracting pages?",
        a: "Custom ranges create one separate PDF for each range you type. Extracting selected pages puts all of the chosen pages together into a single new PDF. Pick extraction when you want one file to send.",
      },
      {
        q: "Will splitting make the text blurry?",
        a: "No. Pages are copied into the new files rather than turned into images, so text remains sharp and selectable, and images keep their original quality.",
      },
      {
        q: "Why is my download a ZIP file?",
        a: "When a split produces more than one PDF, the files are bundled into a ZIP so you get a single download. Most operating systems open ZIP files with a double-click.",
      },
      {
        q: "Is the original PDF changed?",
        a: "No. The tool creates new files and leaves your original untouched on your device. Nothing is uploaded at any stage.",
      },
    ],
    related: ["merge-pdf", "remove-pages", "organize-pages", "compress-pdf"],
  },

  // ───────────────────────── Remove Pages ─────────────────────────
  "remove-pages": {
    h1: "Remove Pages from a PDF",
    intro:
      "Delete blank, duplicate or unwanted pages from a PDF by clicking their thumbnails or typing page ranges, then save a clean copy.",
    steps: [
      {
        title: "Load the PDF",
        text: "Open the file and wait for the page thumbnails to appear, so you can see every page at a glance.",
      },
      {
        title: "Mark pages to delete",
        text: "Click a thumbnail to mark it for removal, or type ranges such as 2, 7-9 to mark several pages at once. Click a marked page again to keep it.",
      },
      {
        title: "Save the new PDF",
        text: "Save to create a new PDF without the marked pages. Your original file is left exactly as it was.",
      },
    ],
    features: [
      {
        title: "See before you delete",
        text: "Thumbnails show each page's content, which helps you spot blank scans and duplicates without opening a separate reader.",
      },
      {
        title: "Click or type ranges",
        text: "Mark individual pages with a click, or enter ranges when you need to drop a long run of pages.",
      },
      {
        title: "Original stays intact",
        text: "Saving produces a new file, so if you remove the wrong page you can simply start again from the original.",
      },
      {
        title: "Private page clean-up",
        text: "Thumbnails are drawn and pages removed inside your browser; the document is not transmitted anywhere.",
      },
    ],
    sections: [
      {
        heading: "Common reasons to delete pages",
        paragraphs: [
          "Scanners are the biggest source of unwanted pages. Duplex scanning a stack of single-sided documents leaves a blank page after every real one, and feeding a stack twice by accident creates duplicates. Thumbnails make these easy to spot: a column of white squares is hard to miss.",
          "Downloaded documents often carry padding you do not need. Bank statements end with pages of terms, utility bills include marketing inserts, and exported reports may have an empty final page. Removing them before you upload makes the file smaller and easier for whoever has to review it.",
          "Sometimes the goal is relevance. A job application might ask for your degree certificate but not the full transcript bundle, or a visa portal might want the photo page of a document but not the rest. Trimming the file down to what was actually requested looks more organised and reduces what you share.",
        ],
      },
      {
        heading: "Removing pages versus hiding content",
        paragraphs: [
          "Deleting a page takes the whole page out of the new document. If you only want to hide part of a page — an account number, a home address, a signature — removing the page is the wrong tool, because you lose the rest of the content too. For that, use a redaction tool that covers the area and permanently removes the text underneath.",
          "If you need to remove pages and also change the order of the rest, Organize Pages handles both on one board. Remove Pages is the quicker choice when deleting is the only job.",
          "After saving, open the new file and scroll through it once. Confirm the page count is what you expect and that nothing important went with the pages you removed. Because the original is untouched, fixing a mistake only takes a few seconds.",
        ],
        bullets: [
          "Blank pages from double-sided scanning",
          "Duplicate pages from re-scans",
          "Terms-and-conditions pages at the end of statements",
          "Cover sheets and fax headers",
        ],
      },
      {
        heading: "Working with long documents",
        paragraphs: [
          "For documents with dozens or hundreds of pages, typing ranges is faster than clicking. Scroll through the thumbnails once, note the positions of the sections you want to drop, then enter them together, for example 1, 15-22, 40-48.",
          "Thumbnails are drawn on your own device, so very long files can take a little longer to appear on older phones and laptops. Let them finish loading before you start marking pages, so you can be sure each one shows what you expect.",
        ],
      },
    ],
    specs: {
      input: "One PDF file",
      output: "A new PDF without the marked pages",
      limits: [
        "Removes whole pages only; use Redact PDF to hide part of a page.",
        "Password-protected PDFs must be unlocked first.",
        "Thumbnails for very long documents take longer to render on slower devices.",
      ],
    },
    faqs: [
      {
        q: "Can I remove several pages at once?",
        a: "Yes. Click as many thumbnails as you like, or type ranges such as 1, 4-6, 12 to mark them together. All marked pages are removed when you save.",
      },
      {
        q: "Does deleting pages change the quality of the rest?",
        a: "No. The remaining pages are kept as they were, with selectable text and original image quality. Only the marked pages are left out of the new file.",
      },
      {
        q: "I removed the wrong page. Can I undo it?",
        a: "Your original PDF is never modified, so you can reopen it and mark the pages again. Before saving, you can also click a marked thumbnail to unmark it.",
      },
      {
        q: "Should I remove a page to hide sensitive information?",
        a: "Only if the entire page should go. If you want to hide a few details while keeping the rest of the page, use Redact PDF, which blacks out chosen areas and removes the text underneath.",
      },
    ],
    related: ["organize-pages", "split-pdf", "redact-pdf", "merge-pdf"],
  },

  // ───────────────────────── Organize Pages ─────────────────────────
  "organize-pages": {
    h1: "Organize PDF Pages: Reorder, Rotate, Duplicate and Delete",
    intro:
      "Rearrange a PDF on a visual board of page thumbnails. Move, rotate, duplicate or delete pages, then save the document in its new order.",
    steps: [
      {
        title: "Open the PDF",
        text: "Choose your file and every page is laid out as a thumbnail in a grid, in its current order.",
      },
      {
        title: "Rearrange the pages",
        text: "Drag a thumbnail to a new spot or use the move left and move right buttons. Rotate individual pages, duplicate any page you need twice, and delete the ones you don't.",
      },
      {
        title: "Save the new version",
        text: "Save to build a fresh PDF that matches the board exactly, then download it.",
      },
    ],
    features: [
      {
        title: "Visual thumbnail board",
        text: "You work with actual page previews, so you can see which page is the signature sheet without guessing from numbers.",
      },
      {
        title: "Per-page rotation",
        text: "Turn a single sideways scan upright without rotating the rest of the document.",
      },
      {
        title: "Duplicate when needed",
        text: "Copy a page in place — useful for a form that needs to appear twice, or a divider repeated between sections.",
      },
      {
        title: "Edits stay local",
        text: "The board, previews and final file are all produced in your browser, with no copy of your document held elsewhere.",
      },
    ],
    sections: [
      {
        heading: "Fixing the order of scanned and assembled documents",
        paragraphs: [
          "Page order goes wrong in predictable ways. A stack fed into a scanner upside down comes out reversed. A double-sided original scanned as two passes interleaves badly. A document merged from several sources lands with the appendix in front of the introduction. On a thumbnail board all of these are quick to fix, because you can see the content of each page rather than trying to remember that page 14 should really be page 3.",
          "Rotation errors are just as common. Phone scans and flatbed scans of landscape tables often arrive sideways. Rotating only the affected pages keeps the rest of the document in its correct orientation, and the rotation is saved into the file so it displays correctly in any PDF reader.",
          "Duplicating pages is a less obvious but handy feature. If a form needs to be submitted with a copy of the same declaration page for each applicant, or a booklet needs the same blank notes page in several places, duplicate it on the board rather than re-scanning.",
        ],
      },
      {
        heading: "A sensible workflow for bigger reorganisations",
        paragraphs: [
          "For a large document, start by deleting what you know you do not need — blank pages, duplicates, cover sheets. Fewer thumbnails make the remaining moves easier. Then fix rotation, and only then work on order, moving the pages that belong at the front first.",
          "If pages need to come from more than one PDF, merge the files first and then organise the combined document here. If you only need to delete pages, Remove Pages is quicker; if you only need to turn pages, Rotate PDF has a simpler interface for the whole file.",
          "When you are done, give the saved file a new name so you can tell it apart from the original, and flick through it once in a regular PDF reader. Adding page numbers afterwards is a good finishing touch for anything that will be printed or discussed in a meeting.",
        ],
      },
      {
        heading: "Checking your work before saving",
        paragraphs: [
          "The board shows the final document in reading order, left to right and top to bottom. Before saving, run your eye along it once the way a reader would: cover, contents, body, appendices. It is easy to drop a page one slot too far, and a quick pass catches it.",
          "If you are unsure which way a sideways page should face, look for a header, page number or logo as a guide. After duplicating a page, move the copy to where it belongs before you save.",
        ],
      },
    ],
    specs: {
      input: "One PDF file",
      output: "A reorganised PDF",
      limits: [
        "Works on one PDF at a time; merge files first to combine pages from several documents.",
        "Password-protected PDFs must be unlocked first.",
        "Very long documents produce many thumbnails and may feel slower on older devices.",
      ],
    },
    faqs: [
      {
        q: "Can I rotate just one page?",
        a: "Yes. Each thumbnail has its own rotate control, so you can turn a single sideways page without affecting the others. The rotation is saved into the new PDF.",
      },
      {
        q: "How do I move a page to a different position?",
        a: "Drag the thumbnail to where it belongs, or use the move left and move right buttons for small adjustments. The grid updates immediately so you can see the new order.",
      },
      {
        q: "Will reorganising reduce the quality of my pages?",
        a: "No. Pages are copied into the new document rather than re-rendered, so text stays selectable and images are unchanged.",
      },
      {
        q: "Can I add pages from another PDF here?",
        a: "Not directly. Use Merge PDF to combine the files first, then open the merged document in Organize Pages to arrange everything.",
      },
      {
        q: "Is my document uploaded while I work on it?",
        a: "No. Thumbnails are rendered and the final file is built in your browser. Nothing about the document leaves your device.",
      },
    ],
    related: ["rotate-pdf", "remove-pages", "merge-pdf", "page-numbers"],
  },

  // ───────────────────────── Scan to PDF ─────────────────────────
  "scan-to-pdf": {
    h1: "Scan Documents to PDF with Your Camera",
    intro:
      "Use your phone or laptop camera as a document scanner. Capture pages one by one, or pick photos you already have, and save them as a single multi-page PDF.",
    steps: [
      {
        title: "Capture or choose pages",
        text: "Allow camera access and photograph each page, or select existing photos from your gallery. Every capture is added to a list of pages.",
      },
      {
        title: "Tidy and set options",
        text: "Reorder or remove captures, switch on the grayscale document enhancement if you want crisper contrast, and choose A4, Letter or fit-to-image page size.",
      },
      {
        title: "Create the PDF",
        text: "Build the PDF and download it. Each capture becomes one page, in the order you set.",
      },
    ],
    features: [
      {
        title: "Camera or gallery",
        text: "Shoot pages live with your device camera, or use photos you took earlier — both end up in the same PDF.",
      },
      {
        title: "Document enhancement",
        text: "An optional grayscale mode boosts contrast so printed text stands out from grey, shadowy paper.",
      },
      {
        title: "Standard page sizes",
        text: "Place captures on A4 or US Letter pages for printing, or let each page fit the photo exactly.",
      },
      {
        title: "No scanner app needed",
        text: "Everything runs in the browser, so you skip installing an app and your photos are not sent off for processing.",
      },
    ],
    sections: [
      {
        heading: "Everyday paperwork you can scan in a minute",
        paragraphs: [
          "Most people do not own a flatbed scanner any more, yet plenty of processes still ask for paper documents as PDFs. Expense systems want receipts, schools want signed permission slips, landlords want payslips, and insurers want photos of invoices and repair estimates. A phone camera is more than good enough for these, as long as you turn the photos into a proper PDF rather than attaching a handful of loose images.",
          "Scanning several pages into one file keeps related paperwork together. A three-page lease, a set of handwritten lecture notes or a stack of receipts for one business trip each make sense as a single PDF that you can file, email or upload in one go.",
          "If you already photographed the pages earlier — perhaps at the office or on the train — choose them from your gallery instead of using the live camera. The rest of the process is the same.",
        ],
      },
      {
        heading: "Getting clean, readable scans",
        paragraphs: [
          "Light matters more than camera quality. Place the page on a dark, flat surface near a window or under even overhead light, and avoid standing so your own shadow falls across it. Hold the camera directly above the page rather than at an angle, and fill the frame with the document; pages are saved as photographed, so whatever is in the shot ends up in the PDF.",
          "The grayscale document enhancement is worth trying for printed text, receipts and forms. It removes colour casts from warm indoor lighting and raises contrast, which makes faint thermal-paper receipts easier to read. For colour photos, coloured stamps or diagrams where colour carries meaning, leave it off.",
          "Choose A4 or Letter if the PDF will be printed or submitted to an office that expects standard paper, and fit-to-image if it will only be viewed on screen. Camera photos are large, so if a portal has a size limit, run the finished PDF through Compress PDF. If you need the text from your scan, OCR PDF can recognise it afterwards.",
        ],
        bullets: [
          "Camera access requires a secure (HTTPS) page and your permission in the browser prompt.",
          "If the camera is blocked, you can still pick existing photos from your device.",
        ],
      },
    ],
    specs: {
      input: "Live camera captures or photos chosen from your device",
      output: "One multi-page PDF (A4, Letter or fit to image)",
      limits: [
        "Camera capture needs HTTPS and browser permission; it may be unavailable on some desktop browsers or devices.",
        "No automatic edge detection or perspective correction — frame each page carefully.",
        "The scan is an image; text is not selectable until you run OCR.",
        "Camera photos are large, so the PDF may need compressing for upload limits.",
      ],
    },
    faqs: [
      {
        q: "Why isn't my camera working?",
        a: "Browsers only allow camera access on secure pages and after you grant permission. Check that you allowed the camera in the browser prompt or site settings, and that no other app is using it. You can always pick photos from your gallery instead.",
      },
      {
        q: "What does the document enhancement do?",
        a: "It converts the capture to grayscale and boosts contrast, so dark text stands out against the paper. It works well for printed pages and receipts, but leave it off when colour is important.",
      },
      {
        q: "Can I change the page order after capturing?",
        a: "Yes. Captures appear in a list where you can reorder them or remove any you are not happy with before creating the PDF.",
      },
      {
        q: "Is the text in my scanned PDF searchable?",
        a: "No. Each page is a photo, so the text cannot be selected or searched. Use OCR PDF to recognise the text and copy it or save it as a .txt file.",
      },
      {
        q: "Are my photos uploaded?",
        a: "No. The camera feed and your photos are processed in the browser, and the PDF is created on your device.",
      },
    ],
    related: ["jpg-to-pdf", "compress-pdf", "ocr-pdf", "organize-pages"],
  },

  // ───────────────────────── Compress PDF ─────────────────────────
  "compress-pdf": {
    h1: "Compress a PDF to Reduce File Size",
    intro:
      "Shrink a PDF with either a lossless clean-up that keeps text selectable or a strong mode that rebuilds pages as compressed images. You see the size before and after, so you know whether it worked.",
    steps: [
      {
        title: "Choose your PDF",
        text: "Open the PDF you need to make smaller. Its current file size is shown so you have a starting point.",
      },
      {
        title: "Pick a compression mode",
        text: "Use Lossless clean-up for small, safe savings, or Strong (rasterise) for big reductions, where you set the DPI and image quality for the rebuilt pages.",
      },
      {
        title: "Compare and download",
        text: "Check the before and after sizes, then download the compressed file. If it is still too big, try Strong mode with a lower DPI or quality.",
      },
    ],
    features: [
      {
        title: "Two honest modes",
        text: "A gentle clean-up that keeps everything intact, and a strong mode that trades selectable text for much smaller files.",
      },
      {
        title: "Before and after sizes",
        text: "The result shows both sizes, so you can check against a portal's limit before you try to upload.",
      },
      {
        title: "Adjustable strong mode",
        text: "Set the resolution and JPEG quality used to rebuild pages, balancing sharpness against size.",
      },
      {
        title: "Compressed on your device",
        text: "Your file is processed locally in the browser, which is reassuring when the PDF holds passport scans or financial records.",
      },
    ],
    sections: [
      {
        heading: "Which mode should you use?",
        paragraphs: [
          "Lossless clean-up re-saves the PDF in a more compact structure and drops objects that are no longer used. Text stays selectable and searchable, links keep working and nothing is visibly changed. The catch is that savings are usually modest — often a few percent, sometimes more for files that have been edited many times. It is the right first try for digitally created documents such as exported reports or contracts.",
          "Strong (rasterise) takes a different approach: it renders every page as a JPEG image at the DPI and quality you choose, then builds a new PDF from those images. For scanned documents and photo-heavy files this can cut the size dramatically, because it replaces oversized scans with sensibly sized images. The trade-off is real: the text in the output is part of a picture, so it can no longer be selected, searched or copied, and very small print can soften at low settings.",
          "A good rule: if the PDF came from a scanner or phone camera, go straight to Strong mode. If it came from Word, Excel or a website, start with Lossless and only switch to Strong if you must hit a strict limit.",
        ],
      },
      {
        heading: "Meeting upload limits on portals and email",
        paragraphs: [
          "Size limits are everywhere: government and visa portals commonly cap uploads at 1-2 MB per document, job sites and university applications at a few megabytes, and many email providers reject attachments around 20-25 MB. A three-page phone scan can easily be 10 MB, so compression is often the difference between a successful submission and an error message.",
          "When using Strong mode, start with a mid-range DPI and quality and check the result. If the file is still too large, step down gradually rather than jumping to the lowest settings, and zoom in on the output to make sure small print and signatures are still legible. A file that fits the limit but cannot be read will usually be rejected by a human reviewer anyway.",
          "If compression alone is not enough, reduce what is in the file. Remove blank or unnecessary pages, split a long document so you only upload the pages requested, or, for image-based PDFs, rebuild from smaller source images. Combining these steps usually gets even stubborn files under the limit.",
        ],
        bullets: [
          "Scanned or photographed pages: Strong mode",
          "Digitally created documents you need to search or copy from: Lossless clean-up",
          "Files that must stay editable or accessible: Lossless only",
        ],
      },
    ],
    specs: {
      input: "One PDF file",
      output: "A compressed PDF with before/after size shown",
      limits: [
        "Lossless clean-up usually gives small savings on already-optimised files.",
        "Strong (rasterise) mode turns pages into images, so text is no longer selectable or searchable.",
        "Links and form fields do not survive Strong mode.",
        "Results vary by file; an already-compressed PDF may barely shrink.",
      ],
    },
    faqs: [
      {
        q: "Why did my PDF barely get smaller?",
        a: "Lossless clean-up can only remove waste in the file's structure, and many PDFs are already reasonably efficient. If the file is mostly scanned pages or large photos, try Strong mode, which recompresses the page images and usually saves much more.",
      },
      {
        q: "Will I still be able to select text after compressing?",
        a: "With Lossless clean-up, yes — text is untouched. With Strong (rasterise) mode, no: each page becomes an image, so text can't be selected, searched or copied.",
      },
      {
        q: "What DPI should I choose in Strong mode?",
        a: "Higher DPI keeps fine detail but produces bigger files; lower DPI is smaller but softer. Start in the middle of the range, check that small text is readable, and lower it step by step only if you need to.",
      },
      {
        q: "Can I compress a PDF to an exact size like 200 KB?",
        a: "There is no target-size setting, but the before and after sizes let you adjust and retry quickly. Lowering the DPI and quality in Strong mode, or removing unneeded pages, brings the size down further.",
      },
      {
        q: "Is my PDF uploaded to compress it?",
        a: "No. Both modes run in your browser, and the compressed file is created on your device without being sent anywhere.",
      },
    ],
    related: ["image-compressor", "remove-pages", "split-pdf", "pdf-to-jpg"],
  },

  // ───────────────────────── Repair PDF ─────────────────────────
  "repair-pdf": {
    h1: "Repair a Damaged or Corrupted PDF",
    intro:
      "Try to recover a PDF that won't open or shows errors. The tool first attempts to rebuild the file's structure, and if that fails it saves whatever pages can still be read into a new PDF.",
    steps: [
      {
        title: "Open the damaged file",
        text: "Choose the PDF that is failing to open or displaying errors in your usual reader.",
      },
      {
        title: "Run the repair",
        text: "The tool reads the file tolerantly and rewrites a clean structure. If that is not possible, it falls back to rendering each readable page into a new image-based PDF.",
      },
      {
        title: "Check what was recovered",
        text: "Download the result and open it in your normal PDF reader. Compare the page count and content with what you expected.",
      },
    ],
    features: [
      {
        title: "Two recovery strategies",
        text: "A structural rebuild first, then a page-by-page rendering fallback if the structure is beyond saving.",
      },
      {
        title: "Fixes common structural faults",
        text: "Broken cross-reference tables and cut-off file endings are typical problems this approach can often work around.",
      },
      {
        title: "Salvages readable pages",
        text: "Even when the file can't be rebuilt, pages that can still be drawn are kept rather than lost with the rest.",
      },
      {
        title: "Recovery without uploading",
        text: "A broken file can still contain private data; here it is analysed by code running in your own browser.",
      },
    ],
    sections: [
      {
        heading: "Why PDFs break",
        paragraphs: [
          "A PDF contains an index, called a cross-reference table, that tells a reader where each page, font and image is stored inside the file. If a download is interrupted, an email attachment is mangled, or a program crashes while saving, that index can end up pointing to the wrong places or missing its final section entirely. Readers then refuse to open the file or display blank pages, even though most of the actual content may still be there.",
          "Files can also be damaged by faulty USB drives, sync conflicts in cloud folders, or software that writes non-standard PDFs. In many of these cases the page data itself is fine; it is the map to that data that is broken.",
          "Before repairing, it is worth simply downloading the file again or asking the sender to resend it. A fresh copy is always better than a repaired one.",
        ],
      },
      {
        heading: "What to expect from a repair",
        paragraphs: [
          "The first strategy parses the file in a forgiving way, ignoring minor errors, and writes out a clean new PDF with a fresh structure. When this works, the result looks just like the original should, with selectable text and normal file size.",
          "If the structure is too damaged for that, the tool renders every page it can still read and assembles those renderings into a new PDF. You get a document you can open and print, but its pages are images: text won't be selectable or searchable, and the file may be larger than before. You can run OCR on it afterwards if you need the text.",
          "No tool can bring back data that is genuinely missing. If a file was truncated halfway through, the pages stored in the lost part are gone, and if the content was overwritten, there is nothing left to recover. In those cases the repaired file may have fewer pages than the original, and the honest answer is to find another copy — an earlier email, a backup, or the original source document.",
        ],
      },
      {
        heading: "Preventing damaged PDFs in future",
        paragraphs: [
          "Most corruption happens while a file is being transferred or saved. Let downloads finish completely before opening them, eject USB drives properly instead of pulling them out, and wait for cloud folders to finish syncing before moving or renaming files.",
          "Keep important PDFs in more than one place, such as your email and a cloud drive. For anything you can't easily replace — signed contracts, certificates, tax returns — a second copy is far more dependable than any repair tool.",
        ],
      },
    ],
    specs: {
      input: "One damaged or unreadable PDF",
      output: "A rebuilt PDF, or an image-based PDF of the readable pages",
      limits: [
        "Cannot recover pages or content that are truly missing from the file.",
        "If the fallback is used, pages become images and text is no longer selectable.",
        "Encrypted files need the correct password and may not be repairable.",
        "Some severely corrupted files cannot be opened at all.",
      ],
    },
    faqs: [
      {
        q: "Can every corrupted PDF be repaired?",
        a: "No. The tool works well on files with structural problems, such as a broken index or a cut-off ending. If the actual page data is missing or overwritten, it cannot be recreated.",
      },
      {
        q: "Why is the text in my repaired PDF not selectable?",
        a: "That happens when the structural rebuild failed and the fallback was used. The readable pages were rendered as images to save them. Run OCR PDF on the result if you need to copy the text.",
      },
      {
        q: "The repaired file has fewer pages. Why?",
        a: "Only pages that could still be read were included. Missing pages were most likely in a damaged or truncated part of the file, so look for another copy of the original if you need them.",
      },
      {
        q: "Is it safe to repair a confidential document here?",
        a: "The file is processed in your browser and never uploaded. The repaired copy is created directly on your device.",
      },
    ],
    related: ["compress-pdf", "ocr-pdf", "pdf-to-jpg", "unlock-pdf"],
  },

  // ───────────────────────── OCR PDF ─────────────────────────
  "ocr-pdf": {
    h1: "OCR PDF: Extract Text from Scanned Documents",
    intro:
      "Recognise the text in scanned or photographed PDF pages and get it as plain text you can copy or download. Seven languages are supported, and the document itself is processed on your device.",
    steps: [
      {
        title: "Open a scanned PDF",
        text: "Choose a PDF made from scans or photos — the kind where you can't select text in a normal reader.",
      },
      {
        title: "Choose the language",
        text: "Select the document's language from English, Spanish, French, German, Portuguese, Italian or Hindi, then start recognition. Pages are processed one at a time.",
      },
      {
        title: "Copy or save the text",
        text: "Review the recognised text for each page, copy what you need, or download everything as a .txt file.",
      },
    ],
    features: [
      {
        title: "Seven supported languages",
        text: "Pick the language that matches your document for noticeably better accuracy than a one-size-fits-all model.",
      },
      {
        title: "Page-by-page results",
        text: "Text is shown separately for each page, so it's easy to find and copy a specific section.",
      },
      {
        title: "Plain text output",
        text: "Download a .txt file that opens anywhere, ready to paste into an email, a document or a spreadsheet.",
      },
      {
        title: "Document never uploaded",
        text: "Only the OCR engine is downloaded, once; the pages themselves are read and recognised inside your browser.",
      },
    ],
    sections: [
      {
        heading: "When you need OCR",
        paragraphs: [
          "A scanned PDF is a set of pictures of pages. It looks like text, but to a computer it is just pixels, so you can't search it, select a sentence or copy a figure. Optical character recognition looks at those pixels and works out which letters they represent, giving you real text to work with.",
          "Typical uses are practical: copying a clause from a scanned contract into an email, pulling the amounts out of a photographed receipt for an expense spreadsheet, quoting from an old printed report for a school assignment, or getting the text of a letter so you can run it through a translator. Instead of retyping, you edit the recognised text and fix the occasional mistake.",
          "This tool gives you the text itself — copyable on screen and downloadable as a .txt file. It does not turn the PDF into a searchable PDF with a hidden text layer; the original file stays as it was.",
        ],
      },
      {
        heading: "Getting the most accurate results",
        paragraphs: [
          "Accuracy depends mostly on the scan. Clear, straight, evenly lit pages of printed text recognise very well. Blurry photos, pages shot at a steep angle, faint thermal receipts, decorative fonts and handwriting all reduce accuracy, sometimes sharply. If you are scanning new pages, use good light and hold the camera square to the page.",
          "Always pick the correct language. Each language model knows its own alphabet and common words, so recognising a French letter with the English model will mangle accented characters. Documents that mix languages will be strongest in whichever language you choose.",
          "The first time you run OCR, the recognition engine and language data are downloaded from a public CDN, which can take a moment on a slow connection. After that, recognition runs locally. Long documents take time because each page is rendered and analysed in turn, so leave the tab open until it finishes, and proofread numbers and names before you rely on them.",
        ],
      },
      {
        heading: "Working with the recognised text",
        paragraphs: [
          "Plain text has no formatting, so headings, columns and tables come out as simple lines. For multi-column pages or tables, check that the reading order makes sense and reformat the parts you need by hand, or paste figures into a spreadsheet and arrange them there.",
          "Because results are shown per page, you can copy just the page you need. For longer documents, download the .txt file and use your text editor's search to find a name, date or amount quickly.",
        ],
      },
    ],
    specs: {
      input: "PDF (scanned or image-based pages work best)",
      output: "Plain text per page, copyable or downloadable as .txt",
      limits: [
        "Does not create a searchable PDF; output is plain text only.",
        "Languages: English, Spanish, French, German, Portuguese, Italian and Hindi.",
        "Accuracy depends on scan quality; handwriting and low-resolution images recognise poorly.",
        "The first run downloads the OCR engine (several MB) from a CDN.",
      ],
    },
    faqs: [
      {
        q: "Will this make my PDF searchable?",
        a: "No. The tool extracts the text and gives it to you as copyable text and a .txt download, but it does not add a text layer to the PDF. Your original file is unchanged.",
      },
      {
        q: "Is my document uploaded for OCR?",
        a: "No. The first time you use the tool, your browser downloads the OCR engine and language data from a public CDN. Your PDF is then rendered and recognised locally and is never sent anywhere.",
      },
      {
        q: "Can it read handwriting?",
        a: "Only poorly. The engine is designed for printed text, so neat block capitals may partly work but cursive handwriting generally will not. Expect to correct a lot by hand.",
      },
      {
        q: "Why are some words wrong?",
        a: "Recognition errors usually come from blur, low resolution, shadows, unusual fonts or choosing the wrong language. Rescanning in better light or selecting the correct language often helps more than anything else.",
      },
      {
        q: "Why does the first run take longer?",
        a: "The OCR engine and language model are several megabytes and are downloaded on first use. Your browser can usually reuse them afterwards, so later runs start faster.",
      },
    ],
    related: ["scan-to-pdf", "pdf-to-word", "pdf-to-markdown", "compress-pdf"],
  },

  // ───────────────────────── JPG to PDF ─────────────────────────
  "jpg-to-pdf": {
    h1: "Convert JPG Images to PDF",
    intro:
      "Turn JPG, PNG and WebP images into one PDF, one image per page. Set the page size, orientation and margins, and put the images in order before you convert.",
    steps: [
      {
        title: "Add your images",
        text: "Select or drop JPG, PNG or WebP files. They appear as a list you can reorder by dragging, and you can remove any you don't need.",
      },
      {
        title: "Set up the pages",
        text: "Choose A4, Letter or fit to image for page size, auto, portrait or landscape for orientation, and none, small or large for margins.",
      },
      {
        title: "Convert and save",
        text: "Create the PDF and download it. Each image sits on its own page in the order you arranged.",
      },
    ],
    features: [
      {
        title: "Mix image formats",
        text: "Combine JPG photos, PNG screenshots and WebP images in the same PDF without converting them first.",
      },
      {
        title: "Page size and orientation",
        text: "Use standard A4 or Letter for printing, or fit each page to its image; auto orientation follows each picture's shape.",
      },
      {
        title: "Margin control",
        text: "Add a white border for a printed look, or run images edge to edge with no margin.",
      },
      {
        title: "Photos stay with you",
        text: "Images are placed into the PDF by your browser, so personal photos and ID scans never leave your device.",
      },
    ],
    sections: [
      {
        heading: "Why convert images to a PDF",
        paragraphs: [
          "Upload forms often accept PDF only, or allow just one file per document. If you photographed both sides of an ID card, three pages of a bank statement or a set of certificates, combining the images into a single PDF keeps them together and in the right order, and avoids the reviewer receiving a stray image with no context.",
          "PDFs are also easier to share and print. A document of several images opens as one file on any device, scrolls in sequence, and prints at a predictable size. That makes it a better format than a zip of photos for sending homework, a portfolio, signed forms or a batch of receipts.",
          "Order is set before conversion, so take a moment to arrange images the way a reader would expect — front of a card before the back, page 1 before page 2. Renaming photos beforehand is not necessary; just drag them into place in the list.",
        ],
      },
      {
        heading: "Choosing page settings",
        paragraphs: [
          "A4 is the standard paper size in most of the world; Letter is common in the United States and Canada. Pick whichever your recipient will print on. Images are scaled to fit inside the page and margins while keeping their proportions, so nothing is stretched or cropped. Fit to image makes every page exactly the size of its picture, which suits on-screen viewing and portfolios.",
          "Auto orientation chooses portrait or landscape per page based on the image's shape, which is ideal for a mix of tall document photos and wide screenshots. Force portrait or landscape when you need every page to match, such as for printing in a binder.",
          "Margins are mostly a matter of taste. A small margin makes scanned documents look like normal pages and prevents printers from cutting off the edges. No margin is best for photos and slides. If the finished PDF is too large for an upload limit, resize or compress the images first, or compress the PDF afterwards.",
        ],
        bullets: [
          "ID card front and back: A4, small margin, auto orientation",
          "Photo portfolio: fit to image, no margin",
          "Screenshots for a report: A4, landscape, small margin",
        ],
      },
      {
        heading: "Preparing photos of documents",
        paragraphs: [
          "If your images are phone photos of paper, crop them to the edges of the page and straighten them in your gallery app first. Cropped images fill the PDF page neatly and look much more professional than a document surrounded by desk or carpet.",
          "When the final PDF must stay under a strict size limit, shrink large photos with the Image Resizer before converting. A 4000-pixel-wide photo is far more detail than a document needs for on-screen reading.",
        ],
      },
    ],
    specs: {
      input: "JPG/JPEG, PNG and WebP images",
      output: "One PDF with one image per page",
      limits: [
        "One image per page; multiple images per page are not supported.",
        "Large phone photos produce large PDFs; resize or compress images first if size matters.",
        "Images are placed as pictures, so any text in them is not selectable.",
      ],
    },
    faqs: [
      {
        q: "Can I put PNG and WebP images in the same PDF as JPGs?",
        a: "Yes. You can mix JPG, PNG and WebP files freely in one conversion. Each image becomes a page in the order shown in the list.",
      },
      {
        q: "Will my images be stretched to fill the page?",
        a: "No. Images are scaled to fit within the page and margins while keeping their original proportions. Choose fit to image if you want the page to match the picture exactly.",
      },
      {
        q: "What does auto orientation do?",
        a: "It sets each page to portrait or landscape depending on whether the image is taller or wider. Choose portrait or landscape instead if you want every page to be the same.",
      },
      {
        q: "Why is my PDF so large?",
        a: "Phone photos are often several megabytes each, and they are placed into the PDF at their full resolution. Resize or compress the images before converting, or run the PDF through Compress PDF afterwards.",
      },
      {
        q: "Are my images uploaded?",
        a: "No. The images are read and assembled into a PDF by your browser, and the file is created on your device.",
      },
    ],
    related: ["scan-to-pdf", "merge-pdf", "compress-pdf", "image-resizer"],
  },

  // ───────────────────────── Word to PDF ─────────────────────────
  "word-to-pdf": {
    h1: "Convert Word (DOCX) to PDF",
    intro:
      "Turn a Word .docx document into a PDF without installing Office. Headings, paragraphs, bold and italic text, lists, simple tables and images are carried into a paginated PDF.",
    steps: [
      {
        title: "Choose a .docx file",
        text: "Select a Word document saved in the .docx format. Older .doc files need to be re-saved as .docx in Word or another editor first.",
      },
      {
        title: "Convert in your browser",
        text: "The document's content is read and laid out onto PDF pages, keeping its headings, lists, tables and images in order.",
      },
      {
        title: "Review and download",
        text: "Download the PDF and scroll through it to check that tables, images and page breaks look right before you share it.",
      },
    ],
    features: [
      {
        title: "No Office required",
        text: "Convert on a Chromebook, tablet or borrowed computer where Word isn't installed.",
      },
      {
        title: "Structure carried over",
        text: "Headings, paragraphs, bold and italic, bulleted and numbered lists, simple tables and embedded images come through.",
      },
      {
        title: "Automatic pagination",
        text: "Content flows onto standard pages, so long documents become a properly paged PDF.",
      },
      {
        title: "Document stays private",
        text: "Your .docx is read by the browser itself, so a CV, contract or thesis is not handed to a third-party server.",
      },
    ],
    sections: [
      {
        heading: "Good uses for a quick DOCX to PDF conversion",
        paragraphs: [
          "Sending a PDF instead of a Word file is often the polite choice. A recruiter can open it on any device, a client can't accidentally edit your proposal, and a school portal that only accepts PDF will take it without complaint. This converter is designed for exactly those everyday documents: CVs, cover letters, essays, reports, letters and meeting notes.",
          "It is particularly useful when you are away from your usual computer. If you wrote a document in Word but now only have a phone, tablet or library computer, you can still produce a PDF without installing anything or signing in to an online office suite.",
          "Because the conversion happens in the browser, it is also a reasonable choice for documents you would rather not upload: payslip summaries, references, medical letters or draft contracts.",
        ],
      },
      {
        heading: "How the conversion works, and its limits",
        paragraphs: [
          "The converter reads the content and structure of your document — text, headings, emphasis, lists, tables and pictures — and lays it out onto fresh PDF pages. It does not run Microsoft Word, so the result is a clean, readable version of your content rather than a pixel-perfect copy of how Word displays it.",
          "In practice that means a few things won't match. Page breaks may fall in different places. Headers and footers, text boxes, columns and floating shapes are not reproduced. Custom or decorative fonts are replaced with standard PDF fonts, and documents written in non-Latin scripts such as Arabic, Chinese or Devanagari may not display correctly. Complex tables with merged cells may be simplified.",
          "For documents where exact layout matters — a designed brochure, a form with precise boxes, a letterhead with a footer — export to PDF from Word itself (File, then Save As or Export) for the most faithful result. For text-led documents, this tool is quick and dependable. Afterwards you can add page numbers or merge the PDF with other files.",
        ],
      },
      {
        heading: "Preparing your document for the best result",
        paragraphs: [
          "Use Word's built-in heading styles rather than simply making text bold and large; styled headings are recognised as real headings during conversion. Keep tables simple, with one header row and no merged cells, and insert images in line with the text so they stay where you expect.",
          "If your document relies on a header or footer for page numbers, add them after conversion with Add Page Numbers. Reference codes or dates that normally sit in a footer can go in the body text instead.",
        ],
      },
    ],
    specs: {
      input: "Word .docx files only (not legacy .doc)",
      output: "A paginated PDF",
      limits: [
        "Exact Word page layout, headers/footers, text boxes and custom fonts are not reproduced.",
        "Non-Latin scripts may not render correctly because standard PDF fonts are used.",
        "Complex tables may be simplified; simple tables convert best.",
      ],
    },
    faqs: [
      {
        q: "Can I convert an old .doc file?",
        a: "No, only .docx is supported. Open the .doc file in Word, LibreOffice or Google Docs and save or download it as .docx, then convert that.",
      },
      {
        q: "Will my PDF look exactly like my Word document?",
        a: "It will contain the same content and structure, but not an exact copy of the layout. Page breaks, fonts and spacing can differ, and headers, footers and text boxes are not included. For a pixel-perfect copy, use Word's own Save as PDF.",
      },
      {
        q: "Are images in my document included?",
        a: "Yes. Images embedded in the document are placed in the PDF in the flow of the text. Images positioned with text wrapping may move to sit between paragraphs.",
      },
      {
        q: "Why do some characters appear wrong or missing?",
        a: "The PDF uses standard fonts that cover Latin alphabets. Text in scripts such as Arabic, Hindi or Chinese, and some special symbols, may not render. Exporting from Word directly is the better route for those documents.",
      },
      {
        q: "Is my Word document uploaded?",
        a: "No. The .docx is read and converted entirely inside your browser, and the PDF is created on your device.",
      },
    ],
    related: ["pdf-to-word", "html-to-pdf", "powerpoint-to-pdf", "merge-pdf"],
  },

  // ───────────────────────── PowerPoint to PDF ─────────────────────────
  "powerpoint-to-pdf": {
    h1: "Convert PowerPoint (PPTX) Slides to PDF",
    intro:
      "Turn a .pptx presentation into a simple PDF handout. Each slide becomes a landscape page with its text and pictures placed where they were on the slide.",
    steps: [
      {
        title: "Select a .pptx file",
        text: "Choose a PowerPoint presentation saved as .pptx. Older .ppt files need re-saving as .pptx first.",
      },
      {
        title: "Convert the slides",
        text: "The tool reads each slide's text boxes and pictures and positions them on a landscape PDF page in the same layout.",
      },
      {
        title: "Download the handout",
        text: "Save the PDF and look through it to make sure the content you need is all there.",
      },
    ],
    features: [
      {
        title: "Slide layout kept",
        text: "Text and pictures are placed at their original positions, so each page reads like the slide it came from.",
      },
      {
        title: "One slide per page",
        text: "Every slide becomes its own landscape page, making the PDF easy to scroll through or print.",
      },
      {
        title: "Lightweight handouts",
        text: "Because decorative themes are left out, the PDF stays focused on content and is usually small enough to email.",
      },
      {
        title: "Converted on-device",
        text: "Your deck is unpacked and laid out in the browser, so unreleased plans and client pitches aren't sent away.",
      },
    ],
    sections: [
      {
        heading: "When a simplified slide PDF is what you need",
        paragraphs: [
          "Not every presentation needs to look exactly like it did on the projector. Students often need lecture slides as a PDF to annotate or print, colleagues want a readable copy of last week's deck to refer back to, and conference organisers sometimes ask for a PDF of your talk for their archive. In all these cases the words and pictures matter far more than the background gradient.",
          "This converter produces exactly that kind of handout. It reads what is on each slide — the text in text boxes and the pictures you inserted — and places them on a landscape page in the same arrangement. The result is light, readable and prints cleanly in black and white.",
          "It is also handy when you can't open the file properly. If someone sends a .pptx and you have no presentation software on the device you're using, converting it gives you a quick way to read the content.",
        ],
      },
      {
        heading: "What is and isn't reproduced",
        paragraphs: [
          "The converter works directly from the slide data inside the .pptx file. It does not run PowerPoint, so anything that depends on PowerPoint's rendering is left out. That includes design themes and slide backgrounds, charts, SmartArt diagrams, animations and transitions, and custom fonts, which are replaced with a standard font. Speaker notes are not part of the output either.",
          "For text-and-picture decks — lectures, training material, project updates — this usually doesn't matter. For decks that rely on charts or heavily designed layouts, the output will be missing important information. In that case, export to PDF from PowerPoint, Keynote or Google Slides, which renders the slides exactly.",
          "A useful check: flip through the PDF and look for slides that seem empty or sparse. That usually means the original slide relied on a chart, SmartArt or a background image. If you need those visuals too, a screenshot or an export from the original app is the better option.",
        ],
      },
      {
        heading: "Getting a better handout from your deck",
        paragraphs: [
          "If a slide's key content is a chart or SmartArt diagram, paste it back into the slide as a picture before converting (copy it, then use Paste Special and choose an image format). Pictures are carried into the PDF, so the visual appears where a chart would otherwise leave a gap.",
          "Decks built on dark themes can look quite different once the background is gone. Flip through the PDF and check any slides that used light text on a dark design, and adjust a copy of the deck if something is hard to read.",
        ],
      },
    ],
    specs: {
      input: "PowerPoint .pptx files only",
      output: "A landscape PDF with one slide per page",
      limits: [
        "Themes, backgrounds, charts, SmartArt, animations and custom fonts are not reproduced.",
        "Legacy .ppt files are not supported; re-save as .pptx first.",
        "Output is a simplified, handout-style PDF rather than an exact slide rendering.",
      ],
    },
    faqs: [
      {
        q: "Will my PDF look exactly like my slides?",
        a: "No. You get the text and pictures from each slide in their original positions, but themes, backgrounds, charts, SmartArt and custom fonts are not included. For an exact copy, export to PDF from PowerPoint itself.",
      },
      {
        q: "Are charts included?",
        a: "No. Charts and SmartArt are not reproduced, so those areas will appear empty. If the charts matter, export from PowerPoint or paste them in as pictures before converting.",
      },
      {
        q: "Can I convert a .ppt file?",
        a: "Only .pptx is supported. Open the .ppt in PowerPoint, LibreOffice Impress or Google Slides and save it as .pptx first.",
      },
      {
        q: "Are speaker notes added to the PDF?",
        a: "No. The PDF contains the slide content only, one slide per landscape page.",
      },
      {
        q: "Is my presentation uploaded?",
        a: "No. The .pptx is opened and converted inside your browser, and the PDF is created on your device.",
      },
    ],
    related: ["pdf-to-powerpoint", "word-to-pdf", "excel-to-pdf", "compress-pdf"],
  },

  // ───────────────────────── Excel to PDF ─────────────────────────
  "excel-to-pdf": {
    h1: "Convert Excel Spreadsheets to PDF",
    intro:
      "Turn XLSX, XLS, ODS or CSV files into tidy PDF tables with gridlines. Choose which sheets to include and whether pages run portrait or landscape.",
    steps: [
      {
        title: "Open your spreadsheet",
        text: "Select an .xlsx, .xls, .ods or .csv file. The tool lists the sheets it finds inside.",
      },
      {
        title: "Pick sheets and orientation",
        text: "Tick the sheet or sheets you want in the PDF and choose portrait or landscape. Wide tables usually fit better in landscape.",
      },
      {
        title: "Create the PDF",
        text: "Each selected sheet is laid out as a gridded table and split across pages automatically. Download the PDF and check the page breaks.",
      },
    ],
    features: [
      {
        title: "Four spreadsheet formats",
        text: "Works with modern and older Excel files, OpenDocument spreadsheets and plain CSV exports.",
      },
      {
        title: "Choose your sheets",
        text: "Include only the sheets someone needs to see, leaving working tabs and lookup tables out.",
      },
      {
        title: "Readable gridded tables",
        text: "Cells are drawn with gridlines and spread over as many pages as needed, so rows aren't cut off.",
      },
      {
        title: "Figures stay confidential",
        text: "Budgets and payroll sheets are read by the browser on your machine, not passed to an online converter.",
      },
    ],
    sections: [
      {
        heading: "Sharing spreadsheets as PDFs",
        paragraphs: [
          "A spreadsheet is a working file; a PDF is a finished one. When you send a budget to a landlord, a timesheet to an agency, a price list to a customer or a grade summary to a parent, a PDF shows the numbers clearly without inviting edits or exposing hidden columns and formulas. It also opens on phones where spreadsheet apps often struggle.",
          "CSV files benefit in particular. Many systems — banking apps, online shops, school platforms — export data as CSV, which looks like a jumble when opened in a text viewer. Converting it to a gridded PDF gives you something readable to print, file or attach to an expense claim.",
          "Selecting sheets is a quiet but useful feature. A workbook might contain a clean summary tab alongside raw data, calculations and notes to yourself. Export just the summary and the recipient sees only what you meant to share.",
        ],
      },
      {
        heading: "Tips for a clean layout",
        paragraphs: [
          "The PDF shows the values stored in each cell. If a cell holds a formula, the result saved in the file is what appears — the formula itself is not shown. Files saved by Excel and similar apps normally store these results, but if a cell appears blank, open the file in your spreadsheet app, let it recalculate, save it, and convert again.",
          "Width is the most common problem. A sheet with many columns can become cramped in portrait, so switch to landscape for wide tables. Before converting, it also helps to delete empty columns and rows, move notes and scratch calculations to a sheet you won't export, and keep a single header row at the top so the table reads naturally.",
          "This converter focuses on the data. Charts, conditional formatting colours, images and cell styling such as custom fills are not carried over, so a dashboard-style sheet will come out as a plain table. If the visual formatting is essential, use your spreadsheet app's own print-to-PDF option.",
        ],
      },
      {
        heading: "Printing large workbooks",
        paragraphs: [
          "Sheets with thousands of rows become long PDFs. Before converting, consider copying just the rows the reader needs into a new sheet — this month's transactions, one team's rota, one class's marks — and exporting that sheet alone.",
          "Tables are paginated automatically, so rows continue across as many pages as necessary. For long printouts, adding page numbers afterwards makes it much easier for everyone to find the same row in a meeting.",
        ],
      },
    ],
    specs: {
      input: "Excel .xlsx and .xls, OpenDocument .ods, and .csv",
      output: "A paginated PDF with gridded tables (portrait or landscape)",
      limits: [
        "Cell values only; formulas appear as their stored computed results.",
        "Charts, images and conditional formatting are not included.",
        "Very wide sheets may be cramped; landscape orientation helps.",
      ],
    },
    faqs: [
      {
        q: "Which spreadsheet formats can I convert?",
        a: "You can convert .xlsx and older .xls Excel files, .ods files from LibreOffice or OpenOffice, and .csv files. Each sheet you select becomes a table in the PDF.",
      },
      {
        q: "Will my formulas show in the PDF?",
        a: "No. The PDF shows each cell's value, which for formulas is the computed result saved in the file. If a formula cell appears empty, recalculate and save the file in your spreadsheet app, then convert it again.",
      },
      {
        q: "Are charts included?",
        a: "No. Only cell data is converted, so charts, images and conditional formatting colours are left out. Use your spreadsheet app's print to PDF if you need them.",
      },
      {
        q: "My table is too wide. What can I do?",
        a: "Switch to landscape orientation, which gives more room for columns. Removing unused columns before converting also helps the remaining data fit comfortably.",
      },
      {
        q: "Is my spreadsheet uploaded?",
        a: "No. The file is read and converted in your browser, so the data never leaves your device.",
      },
    ],
    related: ["pdf-to-excel", "word-to-pdf", "html-to-pdf", "merge-pdf"],
  },

  // ───────────────────────── HTML to PDF ─────────────────────────
  "html-to-pdf": {
    h1: "Convert HTML to PDF",
    intro:
      "Paste HTML code or upload an .html file and save the rendered result as a PDF. Useful for invoices, receipts, email templates and simple reports you've built as web pages.",
    steps: [
      {
        title: "Add your HTML",
        text: "Paste HTML into the editor, or upload a .html or .htm file from your device.",
      },
      {
        title: "Render the page",
        text: "Your HTML is rendered by the browser into pages. Inline styles and embedded images give the most reliable results.",
      },
      {
        title: "Save as PDF",
        text: "Convert the rendered page into a paginated PDF and download it.",
      },
    ],
    features: [
      {
        title: "Paste or upload",
        text: "Work from a snippet copied out of your code editor or from a complete .html file saved on disk.",
      },
      {
        title: "Good for generated documents",
        text: "Turn HTML invoices, receipts, certificates or email templates into files you can attach or archive.",
      },
      {
        title: "Automatic page breaks",
        text: "Long content is split across PDF pages so nothing runs off the bottom.",
      },
      {
        title: "Rendered locally",
        text: "Your markup is drawn by your own browser; customer names and order details in it aren't sent anywhere.",
      },
    ],
    sections: [
      {
        heading: "Who this is for",
        paragraphs: [
          "Plenty of documents start life as HTML. Small businesses and developers generate invoices and receipts from templates, marketers build email newsletters in HTML, and students in web design courses often need to hand in a PDF of their page alongside the code. This tool gives you a straightforward way to turn that markup into a file that anyone can open, print or attach.",
          "It also helps with archiving. An HTML email template or a generated report may depend on files that later disappear; saving a PDF captures how it looked at that moment.",
          "If you are a developer testing a template, pasting the HTML here is a quick way to see how it holds up as a printable document before you wire up a server-side PDF pipeline.",
        ],
      },
      {
        heading: "Why some pages don't look right — and how to fix it",
        paragraphs: [
          "Browsers apply strict cross-origin rules to protect you. When your HTML refers to images, fonts or stylesheets hosted on another website, the browser may refuse to let the page use them while building the PDF. The result can be missing images or plain, unstyled text. The fix is to make the HTML self-contained: put your CSS in a style block or inline style attributes, and embed small images as data URIs rather than linking to remote files.",
          "This tool cannot fetch a live web page from a URL. Doing that needs a server to download the page on your behalf, and Image Cook deliberately runs without one. To capture a public website, open it in your browser and use the browser's own Print, then Save as PDF option instead.",
          "Layouts built for wide screens may not suit a portrait page. Simple, single-column designs with fixed or percentage widths convert best. If you control the HTML, keep the content width modest, avoid fixed-position elements, and check the output for awkward page breaks in long tables.",
        ],
        bullets: [
          "Use inline or embedded CSS, not links to external stylesheets",
          "Embed images as data URIs where possible",
          "Prefer simple, single-column layouts",
          "For live websites, use your browser's Print to PDF",
        ],
      },
      {
        heading: "Preparing an invoice or receipt template",
        paragraphs: [
          "For billing documents, give the content a modest fixed width and use an HTML table for line items, with totals in their own row. Stick to common system fonts so the output looks consistent, and include your logo as an embedded image so it can't be blocked.",
          "Before sending the PDF to a customer, compare it with the source data: totals, dates and reference numbers are the details people query first, and a quick check saves a follow-up email.",
        ],
      },
    ],
    specs: {
      input: "Pasted HTML, or an uploaded .html / .htm file",
      output: "A paginated PDF",
      limits: [
        "Cannot fetch a live URL; paste the HTML or upload a file instead.",
        "Remote images, fonts and CSS may not load because of browser cross-origin rules.",
        "Interactive elements and script-driven content may not appear in the PDF.",
      ],
    },
    faqs: [
      {
        q: "Can I convert a website by entering its URL?",
        a: "No. Browsers do not allow a page to download another site's content without a server, and this tool runs entirely in your browser. To save a live website, use your browser's Print and choose Save as PDF.",
      },
      {
        q: "Why are my images or styles missing?",
        a: "Images, fonts and stylesheets hosted on other domains can be blocked by browser cross-origin rules during conversion. Put your CSS inside the HTML and embed images as data URIs for reliable results.",
      },
      {
        q: "Does JavaScript in my HTML run?",
        a: "Don't rely on it. The PDF captures the rendered content, and interactive behaviour such as buttons, animations or content loaded by scripts is unlikely to appear. Static HTML converts most predictably.",
      },
      {
        q: "Can I convert an HTML email template?",
        a: "Yes. Paste the template's HTML or upload the file. Email templates usually use inline styles, which convert well, but images linked from remote servers may not appear.",
      },
      {
        q: "Is my HTML sent to a server?",
        a: "No. The HTML is rendered and turned into a PDF in your browser, so the content stays on your device.",
      },
    ],
    related: ["word-to-pdf", "merge-pdf", "compress-pdf", "pdf-to-markdown"],
  },

  // ───────────────────────── PDF to JPG ─────────────────────────
  "pdf-to-jpg": {
    h1: "Convert PDF Pages to JPG Images",
    intro:
      "Export the pages of a PDF as JPG images at 72, 150 or 300 DPI. Choose which pages to convert, set the quality, and download images one at a time or together in a ZIP.",
    steps: [
      {
        title: "Open the PDF",
        text: "Choose the PDF you want to turn into images. Its pages are listed so you can see what you're working with.",
      },
      {
        title: "Set resolution, quality and pages",
        text: "Pick 72, 150 or 300 DPI, adjust the JPG quality slider, and select all pages or only the ones you need.",
      },
      {
        title: "Download the images",
        text: "Save single images individually, or download every converted page at once in a ZIP file.",
      },
    ],
    features: [
      {
        title: "Three resolution choices",
        text: "72 DPI for quick previews, 150 DPI for screens and documents, 300 DPI for printing and fine detail.",
      },
      {
        title: "Quality slider",
        text: "Balance image sharpness against file size, which helps when an upload form has a strict limit.",
      },
      {
        title: "Convert only what you need",
        text: "Select specific pages instead of exporting a whole 50-page document to get one image.",
      },
      {
        title: "Rendered in your browser",
        text: "Pages are drawn to images on your own device, so the PDF and the JPGs never touch a remote server.",
      },
    ],
    sections: [
      {
        heading: "Why turn PDF pages into images",
        paragraphs: [
          "Some places simply don't accept PDFs. Many application forms ask for a JPG of a certificate or ID document, social media and messaging apps display images instantly but treat PDFs as attachments, and slide or design tools let you drop in an image but not a PDF page. Converting the page you need to JPG solves all of these.",
          "Images are also handy for previews. A JPG of a report's cover page works as a thumbnail on a website or in a newsletter, and a picture of a single chart can be pasted straight into a chat or presentation without asking the reader to open a document.",
          "Because every page is rendered exactly as it appears, the JPG looks just like the PDF: fonts, layout and graphics are frozen into the image. The flip side is that the text inside the JPG can't be selected or edited.",
        ],
      },
      {
        heading: "Choosing DPI and quality",
        paragraphs: [
          "DPI controls how many pixels are used for each inch of the page. At 72 DPI an A4 page is roughly 600 pixels wide — fine for a thumbnail, but small text will be hard to read. 150 DPI gives about 1240 pixels across, a good default for viewing on screen and for most upload forms. 300 DPI produces about 2480 pixels across, which is what you want for printing or for zooming in on small print, at the cost of much larger files.",
          "The quality slider controls JPG compression. Higher settings keep edges crisp but make bigger files; lower settings shrink files but can add blurry halos around text. For documents, start high and only lower it if you need to meet a size limit. If a portal says something like 'JPG under 500 KB', try 150 DPI first, then reduce quality step by step.",
          "When you convert many pages, the ZIP download keeps them together in a single file. If you later need to turn the images back into a PDF, JPG to PDF will do that — though a PDF rebuilt from images loses selectable text.",
        ],
      },
      {
        heading: "Images for application forms",
        paragraphs: [
          "When a form asks for a JPG of a single page — a degree certificate, a utility bill, a signed declaration — convert only that page at 150 DPI and compare the result with the stated size limit. If it is still too heavy, lower the quality slider or run it through the Image Compressor.",
          "Some forms also specify exact pixel dimensions. Convert at a DPI that gives you a larger image than required, then use the Image Resizer to bring it to the precise size.",
        ],
      },
    ],
    specs: {
      input: "One PDF file",
      output: "JPG images (single download or ZIP)",
      limits: [
        "Text in the output images cannot be selected or edited.",
        "300 DPI on many pages can be slow and produce large ZIP files.",
        "Transparent areas are rendered on a white background, as JPG has no transparency.",
      ],
    },
    faqs: [
      {
        q: "Which DPI should I choose?",
        a: "Use 150 DPI for on-screen viewing and most upload forms, 300 DPI when you will print the image or need to read very small text, and 72 DPI for small previews. Higher DPI means larger files.",
      },
      {
        q: "Can I convert just one page?",
        a: "Yes. Select only the pages you need before converting. A single page can be downloaded on its own without a ZIP.",
      },
      {
        q: "Why is my ZIP file so big?",
        a: "High DPI and high quality settings across many pages add up quickly. Lower the DPI to 150, reduce quality slightly, or convert fewer pages to bring the size down.",
      },
      {
        q: "Can I edit the text in the JPG?",
        a: "No. The page is turned into a picture, so its text is part of the image. Use PDF to Word if you need editable text.",
      },
      {
        q: "Is my PDF uploaded to convert it?",
        a: "No. Pages are rendered and saved as JPGs inside your browser, so your document stays on your device.",
      },
    ],
    related: ["jpg-to-pdf", "pdf-to-powerpoint", "image-compressor", "split-pdf"],
  },

  // ───────────────────────── PDF to Word ─────────────────────────
  "pdf-to-word": {
    h1: "Convert PDF to an Editable Word Document",
    intro:
      "Extract the text from a PDF into a .docx file you can edit in Word, Google Docs or LibreOffice. Paragraphs are rebuilt and headings are detected from font size.",
    steps: [
      {
        title: "Choose a text-based PDF",
        text: "Select a PDF whose text you can already select in a normal PDF reader — for example one exported from Word or downloaded from a website.",
      },
      {
        title: "Convert to DOCX",
        text: "The tool extracts the text, joins lines back into paragraphs and marks larger text as headings, then builds a Word document.",
      },
      {
        title: "Download and tidy up",
        text: "Open the .docx in your word processor, check the headings and paragraph breaks, and make your edits.",
      },
    ],
    features: [
      {
        title: "Real editable text",
        text: "The output is genuine Word text you can change, restyle and spell-check — not a picture of the page.",
      },
      {
        title: "Headings detected",
        text: "Larger text is turned into Word headings, giving the document a usable structure and navigation pane.",
      },
      {
        title: "Paragraphs rebuilt",
        text: "Broken lines are joined back into flowing paragraphs so you don't have to fix every line ending by hand.",
      },
      {
        title: "Text extracted locally",
        text: "The PDF is read in your browser tab, keeping contracts and reports off third-party conversion servers.",
      },
    ],
    sections: [
      {
        heading: "When text-first conversion is the right choice",
        paragraphs: [
          "Most of the time, people convert a PDF to Word because they want to reuse or change the words: updating an old CV when the original file is lost, editing a contract template a client sent as PDF, quoting a report in an essay, or making corrections to a letter. For these jobs, what matters is clean, editable text with a sensible structure — and that's what this converter focuses on.",
          "Instead of trying to imitate the PDF's exact layout with dozens of floating text boxes, it rebuilds the content as ordinary paragraphs and headings. That makes the Word file much easier to edit: text reflows naturally when you add a sentence, and styles can be changed for the whole document at once.",
          "The result works in any word processor that opens .docx, including Microsoft Word, Google Docs, LibreOffice Writer and Pages.",
        ],
      },
      {
        heading: "What won't carry over",
        paragraphs: [
          "Because the conversion is text-focused, images are not included, and layouts with multiple columns, sidebars or text wrapped around pictures are flattened into a single flow of text. Tables come out as text rather than Word tables, and exact fonts, spacing and page breaks aren't preserved. Expect to spend a few minutes on formatting if the original was heavily designed.",
          "Scanned PDFs are a special case. If the PDF is made of page images, there is no text inside it to extract, and the Word file will be empty or nearly so. A quick test: open the PDF and try to select a sentence. If you can't, run it through OCR PDF instead, which recognises the text and gives it to you as plain text you can paste into a document.",
          "If you need the PDF's appearance rather than its words — for example a designed flyer you just want to include in a report — convert the page to an image with PDF to JPG instead, or keep it as a PDF.",
        ],
        bullets: [
          "Best for: letters, reports, CVs, essays, contracts and other text-heavy documents",
          "Less suited to: brochures, magazines, multi-column layouts and forms",
          "Not suited to: scanned pages without a text layer (use OCR PDF)",
        ],
      },
      {
        heading: "Cleaning up the converted document",
        paragraphs: [
          "After converting, open Word's navigation pane to see the detected headings and fix any that sit at the wrong level. Use find and replace to remove stray double spaces, and delete any page numbers or running headers that came through as ordinary text.",
          "Then apply your own styles. Because the document is built from plain paragraphs and headings rather than positioned text boxes, changing the font or spacing across the whole file takes only a few clicks.",
        ],
      },
    ],
    specs: {
      input: "PDF with selectable text",
      output: "Editable Word .docx",
      limits: [
        "Images, multi-column layouts and exact formatting are not preserved.",
        "Tables are extracted as text, not as Word tables.",
        "Scanned PDFs contain no text to extract; use OCR PDF first.",
      ],
    },
    faqs: [
      {
        q: "Why is my Word file empty?",
        a: "The PDF is most likely a scan, meaning each page is an image with no text inside. Use OCR PDF to recognise the text, then paste it into a document.",
      },
      {
        q: "Will the Word document look the same as the PDF?",
        a: "Not exactly. The converter keeps the text, paragraphs and headings, but not images, columns, exact fonts or page layout. It is designed to give you text that is easy to edit rather than a visual copy.",
      },
      {
        q: "How are headings detected?",
        a: "Text noticeably larger than the body text is treated as a heading. This works well for most reports and articles, but you may want to adjust a few heading levels in Word afterwards.",
      },
      {
        q: "Can it convert tables into Word tables?",
        a: "No. Table contents come through as text. For tabular data, PDF to Excel is a better fit because it arranges text into rows and columns.",
      },
      {
        q: "Is my PDF uploaded?",
        a: "No. Text extraction and building the .docx happen in your browser, so the document never leaves your device.",
      },
    ],
    related: ["ocr-pdf", "word-to-pdf", "pdf-to-markdown", "pdf-to-excel"],
  },
};
