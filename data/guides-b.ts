import type { Guide } from "./types";

export const GUIDES_B: Guide[] = [
  // ---------------------------------------------------------------------------
  // 1. Compress a PDF for email and portals
  // ---------------------------------------------------------------------------
  {
    slug: "compress-pdf-for-email-and-portals",
    title: "How to Compress a PDF for Email and Upload Portals",
    metaTitle: "Compress a PDF for Email and Upload Portals",
    metaDescription:
      "Get a PDF under 1–2 MB for job, university and government portals. Learn why PDFs get large, lossless vs rasterising compression and the right scan settings.",
    category: "PDF Workflows",
    readMinutes: 7,
    published: "2026-11-18",
    updated: "2026-12-01",
    excerpt:
      "Upload portals often reject anything over 1 or 2 MB. Here is why PDFs grow so large, which compression approach suits your file, and how to scan so you rarely need to compress at all.",
    relatedTools: ["compress-pdf", "scan-to-pdf", "jpg-to-pdf", "image-compressor"],
    body: [
      {
        type: "p",
        text: "You have finished the application, attached your CV and transcript, pressed submit, and the portal answers with a short, unhelpful message: file too large. Job boards, university admissions systems and government services frequently cap each upload at 1 MB, 2 MB or 5 MB, and a PDF made from a phone photo or an office scanner can easily be ten times that. The good news is that most oversized PDFs can be brought under the limit in a minute or two, as long as you understand what is actually taking up the space.",
      },
      {
        type: "h2",
        text: "Why PDFs get so big",
      },
      {
        type: "p",
        text: "A PDF is a container. It can hold text, vector drawings, fonts, images and a good deal of housekeeping data. Text and vector graphics are very compact, so a ten-page report typed in a word processor and exported to PDF is usually well under a megabyte. When a file balloons, the cause is almost always one of the following.",
      },
      {
        type: "ul",
        items: [
          "Scanned pages. A scanner or phone produces a photograph of each page. Every page is a full image, and high resolution, full colour scans add up very quickly.",
          "Embedded photos and graphics. A brochure or portfolio with large photos carries those photos at whatever resolution they were inserted, even if they appear small on the page.",
          "Fonts. PDFs usually embed the fonts they use so the document looks the same everywhere. A subset of a font is small, but some programs embed complete font files, and documents using many typefaces can carry several hundred kilobytes of font data.",
          "Leftover data. Some editors append changes to the end of the file instead of rewriting it, so deleted images and old versions of pages may still be inside. Unused objects, duplicate resources and large metadata blocks also add weight.",
        ],
      },
      {
        type: "p",
        text: "Knowing which of these applies tells you which kind of compression will help. A typed document with bloated internals needs a different treatment from a stack of colour scans.",
      },
      {
        type: "h2",
        text: "Two approaches: lossless clean-up and rasterising",
      },
      {
        type: "p",
        text: "There are broadly two ways to shrink a PDF, and they make very different trade-offs. Image Cook's Compress PDF tool offers both, and it shows you the before and after size so you can judge the result.",
      },
      {
        type: "h3",
        text: "Lossless clean-up",
      },
      {
        type: "p",
        text: "Lossless clean-up rewrites the file more efficiently. It packs internal objects into compressed object streams and drops objects that nothing refers to any more. Nothing you can see on the page changes: text stays selectable and searchable, links keep working, and vector graphics stay sharp at any zoom. The savings are usually modest, often a few percent and occasionally more for files that were saved inefficiently. If your document is mostly text and only slightly over the limit, try this first.",
      },
      {
        type: "h3",
        text: "Strong compression by rasterising",
      },
      {
        type: "p",
        text: "The strong mode renders every page to a JPEG image at a resolution and quality you choose, then builds a new PDF from those images. For scanned documents this can cut the size dramatically, because the original scan images were often stored at far higher resolution or quality than anyone needs. The cost is real, though: after rasterising, the text is part of a picture. It can no longer be selected, copied or searched, and screen readers cannot read it. Small print may also soften if you choose a low resolution.",
      },
      {
        type: "table",
        rows: [
          ["", "Lossless clean-up", "Strong (rasterise)"],
          ["Typical saving", "Small", "Large for scans and image-heavy files"],
          ["Selectable, searchable text", "Kept", "Lost"],
          ["Visual quality", "Unchanged", "Depends on the DPI and quality you choose"],
          ["Best for", "Typed documents, forms, reports", "Scans, photo-based PDFs, certificates"],
        ],
      },
      {
        type: "tip",
        text: "Before rasterising a document that a reviewer may need to search or copy from, such as a CV that will be parsed by an applicant tracking system, check whether the portal accepts a slightly larger file or a second upload. Machine-readable text can matter more than shaving off the last few hundred kilobytes.",
      },
      {
        type: "h2",
        text: "A practical routine for hitting a 1–2 MB limit",
      },
      {
        type: "ol",
        items: [
          "Check the real limit. Read the portal's instructions carefully; some limits apply per file and some to the whole application. Aim for a little under the stated figure, since some systems count megabytes slightly differently.",
          "Run lossless clean-up first. If that gets you under the limit, stop there and keep your text intact.",
          "If the file is a scan, try strong compression at 150 DPI with a medium quality setting. Open the result and zoom to 100 percent. If small print is still clear, you are done.",
          "If text looks blurry, go up to 200 DPI or raise the quality. If the file is still too big, lower the quality a step before you lower the resolution, because resolution affects legibility more.",
          "If only a few pages are heavy, such as a photo appendix, consider splitting them out with Split PDF and compressing just those pages, then merging the parts back together with Merge PDF.",
          "Keep the original. Always save the compressed copy under a new name so you can go back if a reviewer later asks for a higher quality version.",
        ],
      },
      {
        type: "h2",
        text: "Scan it right and you may not need to compress",
      },
      {
        type: "p",
        text: "The cheapest megabytes are the ones you never create. Most oversized application PDFs come from scans made with default settings designed for photographs rather than paperwork. The table below shows how many pixels a single A4 page contains at common resolutions. These are simple arithmetic, not estimates: the page is 8.27 by 11.69 inches, multiplied by the dots per inch.",
      },
      {
        type: "table",
        rows: [
          ["Resolution", "A4 page in pixels", "Suitable for"],
          ["150 DPI", "about 1240 × 1754", "On-screen reading, typed text in normal sizes"],
          ["200 DPI", "about 1654 × 2339", "Most forms, letters, ID copies and transcripts"],
          ["300 DPI", "about 2480 × 3508", "Small print, fine detail, documents that may be printed or OCR'd"],
          ["600 DPI", "about 4961 × 7016", "Archival or photographic work, rarely needed for portals"],
        ],
      },
      {
        type: "p",
        text: "Doubling the resolution roughly quadruples the number of pixels, which is why a 600 DPI scan is so much heavier than a 300 DPI one. Colour matters too: an uncompressed colour pixel needs three times the data of a grayscale pixel. For most paperwork the best settings are 200 to 300 DPI in grayscale, saved as JPEG or a compressed PDF rather than TIFF or PNG. Use colour only when colour carries meaning, such as a stamp, a signature in blue ink that must be visible as such, or a photograph on an ID document.",
      },
      {
        type: "p",
        text: "If you are scanning with a phone, Image Cook's Scan to PDF tool captures pages with your camera and has an optional grayscale document enhancement that boosts contrast, which also tends to produce smaller files than raw colour photos. If you already have photos of the pages, JPG to PDF combines them into one document, and you can run them through the Image Compressor or Image Resizer beforehand to trim each one.",
      },
      {
        type: "h2",
        text: "Email limits are different from portal limits",
      },
      {
        type: "p",
        text: "Email services generally allow larger attachments than application portals, often in the region of 20 to 25 MB, but there is a catch. Attachments are encoded as text for transport, which inflates them by roughly a third, so a file that is close to the limit on disk may still be rejected. The recipient's mail server may also have a lower limit than yours, and a mailbox that is nearly full can bounce a message that your provider accepted. For email, a sensible target is to keep the total of all attachments well below 10 MB unless you know the recipient can handle more.",
      },
      {
        type: "tip",
        text: "If a document will be read on screen and never printed, 150 DPI is usually plenty. If it might be printed, checked by OCR software, or contains footnotes and small tables, stay at 200 DPI or above.",
      },
      {
        type: "h2",
        text: "What to avoid",
      },
      {
        type: "ul",
        items: [
          "Compressing the same file repeatedly. Each rasterising pass with JPEG adds artefacts; always start again from the original.",
          "Shrinking an identity document until it is hard to read. A rejected application costs far more time than a slightly larger upload.",
          "Rasterising a fillable form you still need to fill in. Fill and flatten it first with PDF Forms, then compress.",
          "Uploading sensitive documents to unknown websites just to compress them. Image Cook processes files in your browser and does not upload them, which matters for transcripts, payslips and passports.",
        ],
      },
      {
        type: "h2",
        text: "Quick checklist before you upload",
      },
      {
        type: "ul",
        items: [
          "The file is under the stated limit, with a little margin to spare.",
          "Every page is present and in the right order.",
          "Small print, signatures and stamps are still readable at 100 percent zoom.",
          "The file name is clear, for example Surname_Transcript_2026.pdf, and contains no characters the portal might reject.",
          "You have kept the uncompressed original somewhere safe.",
        ],
      },
      {
        type: "p",
        text: "With a little care at the scanning stage and the right compression mode for the job, getting a PDF under a strict upload limit stops being a last-minute scramble and becomes a routine step.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Organize, sign and protect PDFs privately
  // ---------------------------------------------------------------------------
  {
    slug: "organize-sign-protect-pdfs-privately",
    title: "How to Merge, Sign and Password-Protect PDFs Privately",
    metaTitle: "Merge, Sign and Protect PDFs Privately",
    metaDescription:
      "Merge, sign and password-protect PDFs in your browser without uploading them. What AES-256 protection does and doesn't do, and visual vs digital signatures.",
    category: "PDF Workflows",
    readMinutes: 6,
    published: "2026-11-21",
    updated: "2026-12-01",
    excerpt:
      "Contracts, tax forms and medical letters do not need to pass through a stranger's server. Here is how to assemble, sign and lock PDFs locally, and what each step really protects.",
    relatedTools: ["merge-pdf", "sign-pdf", "protect-pdf", "organize-pages"],
    body: [
      {
        type: "p",
        text: "Many everyday PDF tasks involve the most personal documents people own: tenancy agreements, payslips, bank letters, medical reports, visa paperwork. Yet the usual way to combine or sign them online is to upload the files to a service, let its servers do the work and download the result. That may be perfectly fine with a reputable provider, but it does mean a copy of your document travels across the internet and sits, at least briefly, on someone else's computer. For many tasks that step is no longer necessary.",
      },
      {
        type: "h2",
        text: "Why local processing matters",
      },
      {
        type: "p",
        text: "Modern browsers are capable enough to read, rearrange and write PDF files entirely on your own device. When a tool works this way, the web page downloads the program code, and your file is opened from your disk into the browser's memory, processed there and saved back to your disk. Nothing is sent anywhere. Image Cook's PDF tools work like this: Merge PDF, Organize Pages, Sign PDF and Protect PDF all run in your browser tab, and the document never leaves your machine.",
      },
      {
        type: "p",
        text: "This has some practical benefits beyond privacy. There is no upload to wait for, which helps on slow connections, and there is no question of how long a server keeps your file, because no server ever had it. If you want to check this for yourself, open your browser's developer tools, switch to the network panel and watch it while you process a file: you will see the page's own scripts load, but not your document being sent.",
      },
      {
        type: "tip",
        text: "Local processing protects the file while you work on it. It does not protect the file once you email it, put it in a shared folder or upload it to a portal. Think about each place the finished document will go.",
      },
      {
        type: "h2",
        text: "Step 1: Assemble and tidy the document",
      },
      {
        type: "p",
        text: "Start by getting the pages right, because signing and protecting should come last. Merge PDF combines several files in the order you choose; you can drag them into sequence or use the up and down buttons. Be aware that merging copies pages rather than whole documents, so form fields and bookmarks from the source files are not guaranteed to survive. If you rely on a fillable form, fill it in first and flatten it with PDF Forms before merging.",
      },
      {
        type: "p",
        text: "Once the pages are together, Organize Pages shows a thumbnail grid where you can move, rotate, duplicate or delete individual pages. This is the moment to remove a blank page from a double-sided scan, turn a sideways landscape table the right way round, or move an appendix to the end. If you only need part of a long document, Split PDF extracts the pages you want into a new file.",
      },
      {
        type: "h2",
        text: "Step 2: Sign it",
      },
      {
        type: "p",
        text: "Sign PDF lets you draw your signature with a mouse, trackpad or finger, type your name in a handwriting-style font, or upload an image of your signature. You then click or drag to place it on any page, resize it, and add it in several places if the document needs initials on each page.",
      },
      {
        type: "h3",
        text: "Visual signatures and certificate-based digital signatures",
      },
      {
        type: "p",
        text: "The word signature is used for two quite different things in the PDF world, and it is worth knowing which one you are dealing with. The following is a general explanation, not legal advice.",
      },
      {
        type: "table",
        rows: [
          ["", "Visual e-signature", "Certificate-based digital signature"],
          ["What it is", "An image of a signature placed on the page", "Cryptographic data tied to a certificate that identifies the signer"],
          ["How it is created", "Drawn, typed or uploaded and placed on a page", "Usually with a certificate issued by a trust service or your organisation"],
          ["Detects later changes", "No; the page can be edited afterwards", "Yes; a PDF reader can show if the file changed after signing"],
          ["Proves identity", "Only through surrounding evidence, such as the email it came from", "Through the certificate chain, to the degree the issuer verified the signer"],
          ["Typical use", "Everyday forms, letters, internal approvals, many agreements", "Regulated filings, some contracts, situations that call for stronger assurance"],
        ],
      },
      {
        type: "p",
        text: "Image Cook's Sign PDF creates a visual signature. That is what most day-to-day paperwork asks for: a landlord, school or employer simply wants a signed copy back. Many jurisdictions recognise electronic signatures of this kind for a wide range of documents, but the rules vary by country and by document type, and some transactions require a particular form of signature or a witness. If you are unsure what a specific document needs, ask the organisation that requested it or a qualified adviser.",
      },
      {
        type: "tip",
        text: "Keep an unsigned copy of the final document as well as the signed one. If you need to correct a detail later, you can start from the clean version instead of trying to edit around your signature.",
      },
      {
        type: "h2",
        text: "Step 3: Password-protect it",
      },
      {
        type: "p",
        text: "Protect PDF encrypts the document with AES-256, a widely used and well-regarded encryption standard. You set a user password, which anyone must enter to open the file, and optionally an owner password together with permission settings for printing, copying text and editing.",
      },
      {
        type: "h3",
        text: "What AES-256 protection does",
      },
      {
        type: "ul",
        items: [
          "Without the open password, the contents of the file are unreadable. Someone who intercepts the attachment or finds it in a shared folder sees only encrypted data.",
          "The strength of the protection depends heavily on the password. AES-256 with a long, unpredictable passphrase is very hard to break; with a short or guessable password, an attacker can simply try likely candidates.",
          "Encryption travels with the file, so it stays protected wherever it is copied, until someone opens it with the password.",
        ],
      },
      {
        type: "h3",
        text: "What it does not do",
      },
      {
        type: "ul",
        items: [
          "It does not control what happens after someone opens the file. Anyone with the password can read, screenshot, print or forward the contents.",
          "Permission settings such as no printing or no copying rely on the reader software to respect them. Mainstream readers do, but some tools ignore them, so treat permissions as a polite instruction rather than a lock.",
          "It does not hide the fact that the file exists, its name, or its size.",
          "It cannot be undone without the password. Unlock PDF removes protection only when you know the password; it does not guess or crack passwords. If you forget it, the contents are effectively lost.",
        ],
      },
      {
        type: "tip",
        text: "Never send the password in the same email as the protected file. Share it through a different channel, such as a text message or a phone call, so that one intercepted message is not enough to open the document.",
      },
      {
        type: "h2",
        text: "Putting the steps in the right order",
      },
      {
        type: "ol",
        items: [
          "Merge the source files and arrange the pages with Organize Pages.",
          "Fill and flatten any form fields with PDF Forms.",
          "Add your signature, and initials if required, with Sign PDF.",
          "Check every page one last time, including page order and orientation.",
          "Encrypt the finished file with Protect PDF and store the password somewhere safe, such as a password manager.",
          "Send the file and the password separately.",
        ],
      },
      {
        type: "p",
        text: "Protecting comes last because most tools, including editors and mergers, need to open the document to change it. If you encrypt first, you will have to unlock the file before every edit and protect it again afterwards.",
      },
      {
        type: "h2",
        text: "A few habits that help",
      },
      {
        type: "ul",
        items: [
          "Use clear file names that describe the document without revealing sensitive details, for example Lease_Signed_2026.pdf rather than one containing an account number.",
          "Delete temporary copies from your Downloads folder once the final version is safely stored.",
          "If you work on a shared or public computer, close the browser tab when you finish and clear downloads you no longer need.",
          "For high-stakes documents, ask the recipient how they would like to receive them. Some organisations provide their own secure upload portal, which may be preferable to email.",
        ],
      },
      {
        type: "p",
        text: "Handled this way, the whole job of assembling, signing and locking a document can be done on your own device, with each step doing exactly what you expect of it and nothing more.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. How to redact a PDF properly
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-redact-a-pdf-properly",
    title: "How to Redact a PDF Properly (and Prove It Worked)",
    metaTitle: "How to Redact a PDF Properly and Verify It",
    metaDescription:
      "Black boxes drawn in a normal editor often leave the text underneath. Learn what true PDF redaction means, how to check metadata and how to verify the result.",
    category: "PDF Workflows",
    readMinutes: 6,
    published: "2026-11-24",
    updated: "2026-12-01",
    excerpt:
      "A black rectangle on the screen is not the same as removing information from a file. This guide explains why cover-ups fail, what real redaction involves and how to test your result before sharing it.",
    relatedTools: ["redact-pdf", "pdf-to-markdown", "compare-pdf", "edit-pdf"],
    body: [
      {
        type: "p",
        text: "Redaction looks simple: find the sensitive parts of a document and black them out. On paper that is exactly how it works, because ink covers ink and nothing is left underneath. A PDF is different. What you see on screen is only one view of the file, and a black box that hides a name visually may leave the name itself sitting in the file, ready to be copied, searched or extracted. Over the years, poorly redacted PDFs released by companies, courts and public bodies have exposed exactly the details they were meant to hide. The mistakes are easy to make and, fortunately, easy to avoid once you know what to look for.",
      },
      {
        type: "h2",
        text: "Why black rectangles often fail",
      },
      {
        type: "p",
        text: "A PDF page is built from instructions: draw this text at this position in this font, draw this image here, fill this rectangle with black. When you add a black box in an ordinary editor, a drawing app or an annotation tool, the editor usually adds one more instruction on top. The original text instruction is still there. The page looks redacted, but the text has not gone anywhere.",
      },
      {
        type: "p",
        text: "That hidden text can come back out in several ordinary ways:",
      },
      {
        type: "ul",
        items: [
          "Copy and paste. Select the area around the black box, copy it and paste it into a text editor, and the covered words often appear.",
          "Search. Pressing Ctrl+F or Cmd+F and typing a covered name will highlight it, confirming it is still present.",
          "Text extraction. Converters, screen readers, search engines and data tools read the text layer directly and ignore drawn shapes.",
          "Removing the box. If the rectangle was added as an annotation or comment, anyone can select it and delete it, or hide annotations in their reader.",
          "Hidden text under scans. A scanned page that has been through OCR may contain an invisible text layer behind the image. Blacking out the image leaves the recognised text untouched.",
        ],
      },
      {
        type: "p",
        text: "The same applies to highlighter tools set to black, to white-out boxes, and to changing the text colour to match the background. All of these change appearance, not content. In Image Cook's own Edit PDF tool, the rectangle and white-out options are designed for covering and annotating, not for redaction, and should not be used to remove sensitive information.",
      },
      {
        type: "h2",
        text: "What true redaction means",
      },
      {
        type: "p",
        text: "A properly redacted document has the sensitive information removed from the file itself, not merely hidden from view. After redaction, there should be no way to recover the content by copying, searching, extracting, deleting objects or examining the file's internals. Typically, true redaction does three things: removes the underlying text and any image areas beneath the marked regions, places an opaque mark where the content used to be so readers can see something was withheld, and leaves no earlier version of the page in the file.",
      },
      {
        type: "p",
        text: "Image Cook's Redact PDF tool takes a deliberately thorough approach. You draw boxes over areas, or search for words and phrases to mark them automatically. When you export, every page that contains a redaction is flattened into an image with the black boxes burned in. Because the page is rebuilt from pixels, there is no text layer left on that page for anyone to recover. Pages without any redactions are left untouched.",
      },
      {
        type: "table",
        rows: [
          ["Method", "Looks redacted", "Text still recoverable", "Notes"],
          ["Black rectangle drawn in an editor", "Yes", "Usually", "The original text remains under the shape"],
          ["Annotation or highlight set to black", "Yes", "Yes", "Can be deleted or hidden by the reader"],
          ["White text or white-out box", "Yes", "Yes", "Copy and paste reveals it"],
          ["Page flattened to an image with boxes burned in", "Yes", "No, on those pages", "Redacted pages lose selectable text"],
        ],
      },
      {
        type: "p",
        text: "The trade-off of flattening is that redacted pages are no longer selectable or searchable. For documents being released or disclosed, that is usually acceptable and often preferable. If the recipient needs searchable text from those pages, they can run OCR on the result, which will only find the words that are still visible.",
      },
      {
        type: "h2",
        text: "A careful redaction workflow",
      },
      {
        type: "ol",
        items: [
          "Work on a copy. Keep the original safely stored and never send it by mistake; name the redacted version clearly, for example Report_REDACTED.pdf.",
          "Make a list of what must go: names, addresses, account numbers, signatures, faces, case references. Include every spelling and format, such as both 07700 900123 and 07700900123.",
          "Use search to find each term, then review every page by eye. Search cannot find text inside images, logos, handwritten notes or charts.",
          "Mark generously. Cover the full height of letters, including tails on letters like g and y, and extend boxes slightly beyond the text.",
          "Check context. A job title, a date or a unique phrase next to a redacted name can identify the person just as clearly as the name.",
          "Export the redacted file and then verify it, as described below.",
        ],
      },
      {
        type: "tip",
        text: "Consider making redaction boxes a consistent size where practical. A box that exactly fits a short word can hint at its length, which may be enough to guess a name from a short list of candidates.",
      },
      {
        type: "h2",
        text: "Do not forget metadata and other hidden content",
      },
      {
        type: "p",
        text: "The visible pages are only part of a PDF. Before sharing, check the places people rarely look:",
      },
      {
        type: "ul",
        items: [
          "Document properties. Open the properties or document information panel in your PDF reader and read the title, author, subject and keywords. A title such as Disciplinary report for J. Smith defeats careful page redaction.",
          "File name. The name of the file travels with it, so make sure it does not contain anything you have redacted.",
          "Bookmarks and outlines. Section titles in the sidebar may repeat names or case details.",
          "Comments, attachments and form fields. Reviewer notes, embedded files and filled-in fields can all hold sensitive text.",
          "Unredacted pages. Remember that pages without redactions keep their original text layer, so make sure nothing sensitive appears on them in a form you missed, such as small print in a footer.",
        ],
      },
      {
        type: "p",
        text: "If the document properties contain sensitive text, change them with a dedicated metadata editor or recreate the document from a clean source, then check again. Do not assume any tool has cleared fields you have not inspected yourself.",
      },
      {
        type: "h2",
        text: "How to verify the result",
      },
      {
        type: "p",
        text: "Verification is the step that separates a careful redaction from a hopeful one. Treat the exported file as if you were someone trying to recover what you removed.",
      },
      {
        type: "ol",
        items: [
          "Open the redacted file in a different PDF reader from the one you used to create it.",
          "Search for every term on your list. There should be no matches.",
          "Select all text on each redacted page and paste it into a plain text editor. On flattened pages there should be nothing to select.",
          "Extract the whole document's text, for example with Image Cook's PDF to Markdown tool, and search the output for your terms.",
          "Use Compare PDF against the original to see every page that differs, and confirm that the only differences are the ones you intended.",
          "Re-check the document properties, bookmarks and file name.",
        ],
      },
      {
        type: "tip",
        text: "Ask a colleague to try to find a redacted detail without telling them where it was. A fresh pair of eyes is often better at spotting the one mention you overlooked.",
      },
      {
        type: "h2",
        text: "When to get specialist help",
      },
      {
        type: "p",
        text: "For legal disclosure, freedom of information responses or documents with regulatory requirements, your organisation may have specific redaction standards, such as particular codes printed on each box or logs recording what was removed and why. A browser tool can do the technical removal well, but it cannot decide what should be withheld. That judgement belongs to whoever is responsible for the release.",
      },
      {
        type: "p",
        text: "The core principle is simple: hiding is not removing. Use a tool that genuinely removes the content, review the hidden corners of the file, and verify the output before it leaves your hands.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. Scan documents with your phone
  // ---------------------------------------------------------------------------
  {
    slug: "scan-documents-with-your-phone",
    title: "How to Scan Documents with Your Phone and Get Clean PDFs",
    metaTitle: "How to Scan Documents with Your Phone",
    metaDescription:
      "Get sharp, readable phone scans: lighting, a flat surface, the right angle and contrast, sensible file sizes, combining pages into one PDF and running OCR.",
    category: "PDF Workflows",
    readMinutes: 6,
    published: "2026-11-27",
    updated: "2026-12-01",
    excerpt:
      "Your phone camera can produce scans good enough for most applications and records, if you control the light, the angle and the file size. Here is a practical routine from capture to searchable text.",
    relatedTools: ["scan-to-pdf", "jpg-to-pdf", "compress-pdf", "ocr-pdf"],
    body: [
      {
        type: "p",
        text: "Few people own a flatbed scanner any more, and few need one. The camera in a typical modern phone captures far more detail than a page of paperwork requires. The difference between a scan that looks professional and one that gets rejected by a portal is rarely the phone. It is the light, the surface, the angle and what happens to the image afterwards. This guide walks through each of those, then shows how to turn the photos into a tidy PDF and, if you need it, extract the text.",
      },
      {
        type: "h2",
        text: "Light: the biggest single factor",
      },
      {
        type: "p",
        text: "Cameras struggle in dim, uneven light. They raise sensitivity, which adds grain, and slow the shutter, which adds blur. Good, even lighting solves both problems at once.",
      },
      {
        type: "ul",
        items: [
          "Use soft daylight from a window, ideally on an overcast day or with the sun not shining directly on the page.",
          "Avoid the flash. On glossy or laminated paper it creates a bright hot spot that can wipe out text completely, and on matte paper it often leaves the edges darker than the centre.",
          "Watch for your own shadow. If the light comes from behind you, you and your phone will cast a shadow across the page. Position yourself so the light falls from the side or in front.",
          "Indoors at night, two lamps on opposite sides of the page give more even results than a single ceiling light.",
        ],
      },
      {
        type: "h2",
        text: "Surface and background",
      },
      {
        type: "p",
        text: "Lay the document flat on a table rather than holding it. Paper that has been folded will try to curl, so smooth it gently or place something heavy just outside the frame at the corners. A dark, plain background such as a wooden desk or a dark sheet of card makes the page edges stand out clearly, which helps both you and any automatic cropping. Busy patterns, like a tablecloth, make the page harder to separate from its surroundings.",
      },
      {
        type: "p",
        text: "For a book or bound document, press the pages as flat as you can near the spine. Curvature near the binding distorts lines of text and is one of the hardest problems to fix afterwards.",
      },
      {
        type: "h2",
        text: "Angle, framing and focus",
      },
      {
        type: "p",
        text: "Hold the phone directly above the page with the screen parallel to the paper. Even a modest tilt turns a rectangular page into a trapezium, with one end of each line larger than the other. Correcting perspective after the fact is possible in some apps, but it is always easier to avoid it.",
      },
      {
        type: "ul",
        items: [
          "Frame the page so it fills most of the screen, with a small margin of background around all four edges.",
          "Tap the screen on the text to focus, and wait a moment before capturing.",
          "Rest your elbows on the table or hold the phone with both hands to reduce shake.",
          "Avoid digital zoom. Move the phone closer instead, because zooming only enlarges pixels.",
        ],
      },
      {
        type: "tip",
        text: "Check the first capture at full size before you scan the rest of a long document. Zoom in on the smallest text on the page; if it is crisp, keep the same setup for every page.",
      },
      {
        type: "h2",
        text: "Contrast and colour",
      },
      {
        type: "p",
        text: "A photo of a white page rarely looks white. It tends to come out slightly grey, yellow or blue depending on the light. For text documents, a grayscale image with boosted contrast looks cleaner, reads more easily and produces a smaller file. Image Cook's Scan to PDF tool includes an optional grayscale document enhancement for exactly this purpose. Keep colour for pages where it matters, such as coloured stamps, photographs, highlighted passages, or ID documents where an official may need to see the original colours.",
      },
      {
        type: "h2",
        text: "Keeping file sizes sensible",
      },
      {
        type: "p",
        text: "Phone photos are large. A 12-megapixel camera captures roughly 4000 by 3000 pixels, which works out at well over 300 pixels per inch across an A4 page when the page fills the frame. That is more than most paperwork needs, and a multi-page document assembled from full-size photos can be tens of megabytes.",
      },
      {
        type: "table",
        rows: [
          ["Problem", "Likely cause", "What to do"],
          ["Blurry text", "Camera shake, missed focus or low light", "Brace the phone, tap to focus, add light"],
          ["Bright patch across the page", "Flash or direct lamp on glossy paper", "Turn off the flash and move the light to the side"],
          ["Dark shadow over one side", "You or the phone blocking the light", "Change your position relative to the light source"],
          ["Page looks like a trapezium", "Phone not parallel to the paper", "Hold the phone directly above the page"],
          ["Grey or yellow background", "Colour cast from indoor lighting", "Use grayscale document enhancement"],
          ["PDF too large to upload", "Full-resolution colour photos", "Use grayscale, then Compress PDF"],
        ],
      },
      {
        type: "p",
        text: "If the finished PDF is still too large for a portal, Compress PDF has a strong mode that re-renders each page at a lower resolution. Because a phone scan is already an image, you lose nothing in terms of selectable text, and 150 to 200 DPI is usually enough for clear on-screen reading.",
      },
      {
        type: "h2",
        text: "Combining pages into a single PDF",
      },
      {
        type: "p",
        text: "Most recipients want one PDF, not a dozen loose photos. There are two easy routes with Image Cook.",
      },
      {
        type: "ol",
        items: [
          "Capture directly with Scan to PDF. Open the tool on your phone, allow camera access when the browser asks, and capture each page in turn. You can reorder or remove captures, choose A4, Letter or a page size that fits the image, and save one PDF. You can also pick existing photos from your gallery instead of using the camera.",
          "Convert photos you already have with JPG to PDF. Add the images, arrange them in order, choose page size, orientation and margins, and create the document. JPG, PNG and WebP images are all accepted.",
        ],
      },
      {
        type: "p",
        text: "Camera access in a browser requires a secure (HTTPS) connection and your permission, and the images are processed on your phone rather than uploaded. If you later need to add, remove or rotate a page, Organize Pages and Merge PDF let you adjust the document without rescanning everything.",
      },
      {
        type: "h2",
        text: "Getting the text out with OCR",
      },
      {
        type: "p",
        text: "A scan is a picture of text, so you cannot search it or copy from it straight away. Optical character recognition, or OCR, analyses the image and works out the words. Image Cook's OCR PDF tool recognises text in English, Spanish, French, German, Portuguese, Italian and Hindi, and gives you the result as copyable text or a downloadable .txt file for each page. It does not add a hidden searchable layer to the PDF itself, so keep the PDF as your visual record and the text file as your working copy.",
      },
      {
        type: "p",
        text: "OCR accuracy depends almost entirely on the scan. Sharp, evenly lit, straight pages with good contrast recognise well. Blur, shadows, skewed lines and very small print all cause mistakes, so the capture habits above pay off twice. Always proofread recognised text before relying on it, particularly numbers, names and dates, where a single misread character matters.",
      },
      {
        type: "tip",
        text: "If you know you will need OCR, scan at a higher effective resolution and compress afterwards. OCR works from the detail in the image, so it is better to recognise text from the full-quality scan and then compress a copy for sharing.",
      },
      {
        type: "h2",
        text: "A quick routine to remember",
      },
      {
        type: "ul",
        items: [
          "Find soft, even light and switch off the flash.",
          "Lay the page flat on a dark, plain surface.",
          "Hold the phone directly above, fill the frame, tap to focus.",
          "Use grayscale enhancement for text pages and colour only where it matters.",
          "Combine pages into one PDF, check every page, then compress if needed.",
          "Run OCR if you need the words, and proofread the result.",
        ],
      },
      {
        type: "p",
        text: "With this routine a phone becomes a dependable scanner for everything from receipts to signed contracts, and the results are clear enough for almost any portal, archive or inbox.",
      },
    ],
  },
];
