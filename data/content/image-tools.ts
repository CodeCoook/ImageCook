import type { ToolContent } from "../types";

export const IMAGE_TOOL_CONTENT: Record<string, ToolContent> = {
  // ───────────────────────── JPG to PNG ─────────────────────────
  "jpg-to-png": {
    h1: "Convert JPG to PNG Online",
    intro:
      "Turn JPG and JPEG photos into PNG files that won't pick up any more compression damage when you edit and save them again. The conversion runs inside your browser, so your photos stay on your own device.",
    steps: [
      {
        title: "Add your JPG files",
        text: "Drag and drop one or more JPG or JPEG images onto the converter, browse for them, or paste an image straight from your clipboard.",
      },
      {
        title: "Convert to PNG",
        text: "Each photo is decoded and saved as a lossless PNG. There is no quality slider to worry about, because PNG stores every pixel exactly as it is.",
      },
      {
        title: "Download the results",
        text: "Save each PNG individually, or download everything at once as a single ZIP file when you have converted a batch.",
      },
    ],
    features: [
      {
        title: "Stops further quality loss",
        text: "PNG keeps pixels exactly as they are, so you can edit, annotate and re-save the file many times without adding new JPG-style artefacts.",
      },
      {
        title: "Batch and clipboard input",
        text: "Convert a whole folder of photos in one go, or paste a copied image directly instead of saving it to disk first.",
      },
      {
        title: "Camera data left behind",
        text: "EXIF details such as GPS location and camera model are not copied into the PNG, which is useful when you share photos publicly.",
      },
      {
        title: "No uploads involved",
        text: "The conversion uses your browser's own image engine. Your photos are never sent to a server, and the tool keeps working if your connection drops after the page loads.",
      },
    ],
    sections: [
      {
        heading: "When converting JPG to PNG is worth it",
        paragraphs: [
          "JPG is a lossy format: every time a JPG is opened, edited and saved again, the encoder throws away a little more detail. For a photo that will go through several rounds of cropping, retouching or annotation, that adds up to visible blockiness and smeared edges. Converting to PNG once at the start gives you a working copy that stays exactly the same no matter how often you save it.",
          "PNG is also the better home for anything sharp you add on top of a photo. Arrows, captions, interface mock-ups and screenshots with text look clean in PNG, while JPG tends to leave faint halos around hard edges. Some upload forms, design tools and documentation systems also ask for PNG specifically, and converting is the simplest way to meet that requirement.",
        ],
      },
      {
        heading: "What a PNG cannot do for a JPG",
        paragraphs: [
          "Changing the format does not bring back detail the JPG has already lost. Any blur, noise or compression blocks in the original are copied faithfully into the PNG, pixel for pixel. The PNG is a perfect record of the JPG you started with, not an upgraded version of it.",
          "Expect the file to grow, often to several times the size of the original. JPG is designed to squeeze photographs efficiently, while PNG's lossless compression works best on flat colours and simple graphics. A 2 MB phone photo can easily become a PNG of 8 MB or more. That is normal and is not a sign that anything went wrong.",
          "The background will not become transparent either. JPG has no transparency, so a product shot on a white backdrop converts to a PNG with the same white backdrop. Cutting out a subject needs a background removal step in an image editor; the converter only changes the file format.",
        ],
      },
      {
        heading: "Practical tips before you convert",
        paragraphs: [
          "Keep your original JPG. It is smaller, and it carries the camera metadata that the PNG copy leaves behind. Use the PNG as your editing master and export a final JPG or WebP once you are done.",
          "Think about where the image is going. For a web page, a PNG of a photograph is usually far heavier than it needs to be, and JPG to WebP will serve visitors better. For print, the pixel dimensions matter far more than the format, so a PNG will not print any sharper than the JPG it came from.",
        ],
      },
    ],
    specs: {
      input: "JPG / JPEG images (up to 50 MB each)",
      output: "PNG (lossless)",
      limits: [
        "Cannot restore detail or remove artefacts already present in the JPG.",
        "PNG files of photos are usually several times larger than the original JPG.",
        "EXIF metadata such as camera settings and GPS location is not carried over.",
        "Maximum file size is 50 MB per image.",
      ],
    },
    faqs: [
      {
        q: "Does converting JPG to PNG improve image quality?",
        a: "No. PNG can only store the pixels the JPG already contains, including any compression artefacts. What it does is prevent further loss from that point on, because saving a PNG again never discards detail.",
      },
      {
        q: "Will my photo get a transparent background?",
        a: "No. JPG files have no transparency information, so whatever background was in the photo stays in the PNG. To make a background transparent you need to remove it in an image editor after converting.",
      },
      {
        q: "Why is the PNG so much bigger than my JPG?",
        a: "PNG uses lossless compression, which cannot discard the fine variation found in photographs the way JPG does. Photos commonly end up several times larger as PNG. If file size matters, keep the JPG or convert to WebP instead.",
      },
      {
        q: "Are my photos uploaded anywhere?",
        a: "No. The image is decoded and re-encoded by your browser on your own device. Nothing is sent to Image Cook or any other server.",
      },
      {
        q: "Is the original EXIF data kept?",
        a: "No. Camera details, timestamps and GPS coordinates are not written into the PNG. That is helpful for privacy, but keep your original JPG if you need that information later.",
      },
    ],
    related: ["png-to-jpg", "jpg-to-webp", "image-compressor", "jpg-to-pdf"],
  },

  // ───────────────────────── PNG to JPG ─────────────────────────
  "png-to-jpg": {
    h1: "Convert PNG to JPG Online",
    intro:
      "Shrink oversized PNG photos and screenshots into compact JPG files that open everywhere. Choose the quality and the colour used for any transparent areas, all without uploading a thing.",
    steps: [
      {
        title: "Drop in your PNGs",
        text: "Add one or many PNG files by dragging them in, browsing your folders, or pasting an image you have just copied.",
      },
      {
        title: "Set quality and background",
        text: "Adjust the quality slider (92 by default) and pick the background colour that will fill transparent areas, which is white unless you change it.",
      },
      {
        title: "Save your JPGs",
        text: "Download each converted JPG on its own or grab the whole batch as a ZIP archive.",
      },
    ],
    features: [
      {
        title: "Choose the fill colour",
        text: "Transparent pixels are filled with a colour you pick, so a logo can sit on white, black or your exact brand colour instead of an unpredictable default.",
      },
      {
        title: "Quality on a slider",
        text: "Trade a little detail for a much smaller file, or keep quality high for prints and portfolios. The default of 92 is close to visually identical for most photos.",
      },
      {
        title: "Large savings on photos",
        text: "Photographs saved as PNG often shrink dramatically as JPG, which makes them easier to email, upload and share in chat apps.",
      },
      {
        title: "Converted on your device",
        text: "Your screenshots may contain private information. Because conversion happens locally in the browser, they never travel across the internet.",
      },
    ],
    sections: [
      {
        heading: "Why PNG photos are so heavy",
        paragraphs: [
          "PNG is lossless, which makes it excellent for logos, diagrams and interface graphics with flat areas of colour. Photographs are a different story. Their subtle gradients and sensor noise leave little for lossless compression to work with, so a photo exported as PNG can weigh several megabytes where a JPG of the same picture might be a few hundred kilobytes.",
          "Phone screenshots, exports from design apps and images saved from some editors often default to PNG. If those files are photos or busy screenshots heading for email, a messaging app or an upload form with a size cap, converting to JPG is usually the quickest way to bring them down to a manageable size.",
        ],
      },
      {
        heading: "What happens to transparency",
        paragraphs: [
          "JPG has no alpha channel, so it cannot store transparent or semi-transparent pixels. During conversion every transparent area is filled with the background colour you choose. Fully transparent regions become solid colour, and soft edges such as drop shadows or anti-aliased outlines are blended into it.",
          "That blending is why the colour choice matters. If the JPG will sit on a dark slide or a coloured web section, set the background to match so the edges look natural. If you need the image to stay see-through on any background, JPG is the wrong format; keep the PNG or convert to WebP, which supports transparency.",
        ],
      },
      {
        heading: "Picking a sensible quality setting",
        paragraphs: [
          "For most photos, quality between 80 and 92 gives a file that is hard to tell apart from the original at normal viewing size. Going lower saves more space but starts to introduce blockiness in smooth areas such as skies and skin tones.",
          "Screenshots full of small text are the exception. JPG compression tends to leave faint ripples around letters, and these become noticeable at lower settings. If a text-heavy screenshot must become a JPG, keep the quality high, or consider WebP for a smaller file with cleaner edges.",
          "Every file in a batch uses the same settings, so if you are mixing photos with text-heavy screenshots, it can pay to convert them in two groups: photos at a lower setting for email and chat, screenshots at a higher one. The converted files also leave behind any metadata stored in the originals, which keeps details such as the software that created them out of what you share.",
        ],
      },
    ],
    specs: {
      input: "PNG images (up to 50 MB each)",
      output: "JPG with adjustable quality",
      limits: [
        "Transparency is replaced by a solid background colour; JPG cannot store it.",
        "JPG is lossy, so some fine detail is discarded, especially at lower quality settings.",
        "Animated PNGs are converted using the first frame only.",
        "Metadata embedded in the PNG is not carried over.",
      ],
    },
    faqs: [
      {
        q: "What happens to the transparent parts of my PNG?",
        a: "They are filled with the background colour you select, which is white by default. Semi-transparent edges are blended into that colour, so choose one that matches where the image will be shown.",
      },
      {
        q: "How much smaller will my file be?",
        a: "It depends on the content. Photographs and detailed screenshots often shrink by well over half, while simple graphics with flat colours may not get much smaller and can even look worse as JPG.",
      },
      {
        q: "What quality setting should I use?",
        a: "The default of 92 keeps photos looking essentially unchanged. For email or web use, 80 to 85 usually offers a good balance. Avoid low settings for screenshots with small text, as letters can pick up visible fuzz.",
      },
      {
        q: "Can I convert many PNG files at once?",
        a: "Yes. Add as many files as you like and they are converted together. You can download them one by one or as a single ZIP.",
      },
      {
        q: "Should I convert logos to JPG?",
        a: "Usually not. Logos and icons have sharp edges and flat colours that PNG, WebP or SVG handle better. Use JPG only when a platform insists on it, and set the background colour to match where the logo will appear.",
      },
    ],
    related: ["jpg-to-png", "png-to-webp", "image-compressor", "jpg-to-pdf"],
  },

  // ───────────────────────── PNG to WebP ─────────────────────────
  "png-to-webp": {
    h1: "Convert PNG to WebP Online",
    intro:
      "Make PNG graphics lighter for the web by converting them to WebP, which keeps transparent backgrounds intact. Set the quality, convert in batches and download, with every step handled in your browser.",
    steps: [
      {
        title: "Load your PNG images",
        text: "Drag in one or more PNG files, select them from your computer, or paste an image from the clipboard.",
      },
      {
        title: "Choose a quality level",
        text: "Use the quality slider, which starts at 92, to balance file size against detail. Transparent areas are carried across automatically.",
      },
      {
        title: "Download the WebP files",
        text: "Save the converted images individually or bundle the whole batch into one ZIP download.",
      },
    ],
    features: [
      {
        title: "Transparency carries across",
        text: "Unlike JPG, WebP supports an alpha channel, so cut-out product shots, logos and icons keep their see-through backgrounds.",
      },
      {
        title: "Lighter pages, faster loads",
        text: "Smaller image files mean less data for visitors to download, which helps pages appear sooner, especially on mobile connections.",
      },
      {
        title: "Tunable compression",
        text: "The quality slider lets you push file sizes down for thumbnails or keep fine lines crisp for interface graphics and diagrams.",
      },
      {
        title: "Private by design",
        text: "Unreleased designs and client artwork stay on your machine. The converter never uploads your files.",
      },
    ],
    sections: [
      {
        heading: "Why WebP is a good fit for web graphics",
        paragraphs: [
          "WebP was built for the web. It supports both transparency and efficient compression, and every major current browser can display it. For a site full of PNG product cut-outs, banners or illustrated headers, switching to WebP is one of the simplest ways to reduce page weight without redesigning anything.",
          "Lighter images help in practical ways: pages render sooner on slow connections, mobile visitors use less data, and the largest image on a page reaches the screen faster, which is something performance tools such as Lighthouse pay close attention to.",
        ],
      },
      {
        heading: "What to expect from the conversion",
        paragraphs: [
          "This converter produces lossy WebP at the quality you choose, with transparency preserved. Savings vary with the content. Photographs or detailed renders that were saved as PNG usually shrink dramatically. Flat graphics with a handful of colours are already compact as PNG, so the gain may be modest, and a very small icon occasionally comes out no smaller at all.",
          "Because the output is lossy, very low settings can soften thin lines, small text and sharp edges. For interface graphics, charts and anything with lettering, stay around 85 to 92 and check the result at full size. For decorative photos and backgrounds you can usually go lower without anyone noticing.",
          "Batch conversion makes it practical to process a whole asset folder at once. A sensible routine is to convert a few representative images first, compare them with the originals at actual size, settle on a quality value, and then run the rest with that setting. Download everything as a ZIP and the files are ready to drop into your project.",
        ],
      },
      {
        heading: "Where PNG still has a place",
        paragraphs: [
          "Keep your original PNGs as masters. Some desktop software, older email clients and certain upload forms still refuse WebP, and you will want a PNG to fall back on. If you plan to edit an image again, edit the PNG and export a fresh WebP rather than converting a WebP repeatedly.",
          "If your site has to support very old browsers, you can serve WebP with a PNG fallback using the HTML picture element, so every visitor gets an image they can display. When you swap PNGs for WebP on an existing site, remember to update the file references in your pages, templates and stylesheets.",
        ],
      },
    ],
    specs: {
      input: "PNG images (up to 50 MB each)",
      output: "WebP (lossy, with transparency)",
      limits: [
        "Output is lossy WebP; very low quality settings can soften fine lines and text.",
        "Simple, flat-colour graphics may see only small size reductions.",
        "WebP encoding depends on browser support; current Chrome, Edge and Firefox handle it, while some Safari versions do not.",
        "Animated PNGs are converted using the first frame only.",
      ],
    },
    faqs: [
      {
        q: "Does WebP keep the transparent background of my PNG?",
        a: "Yes. WebP supports an alpha channel, so transparent and semi-transparent areas are kept. You do not need to choose a background colour as you would for JPG.",
      },
      {
        q: "Is the WebP output lossless?",
        a: "No. The converter creates lossy WebP at the quality you set, which is what gives the large size savings. At the default of 92 the difference is very hard to see for most images.",
      },
      {
        q: "Why did one of my files barely shrink?",
        a: "Small graphics with only a few flat colours are already very efficient as PNG. WebP's advantage is biggest on photos and detailed artwork. If a file does not get smaller, simply keep the PNG.",
      },
      {
        q: "Can every browser display WebP?",
        a: "All major current browsers display WebP. Very old browsers do not, so if you must support them, serve a PNG fallback alongside the WebP version.",
      },
    ],
    related: ["webp-to-png", "jpg-to-webp", "image-compressor", "svg-to-webp"],
  },

  // ───────────────────────── JPG to WebP ─────────────────────────
  "jpg-to-webp": {
    h1: "Convert JPG to WebP Online",
    intro:
      "Re-encode JPG photos as WebP to cut the weight of blogs, shops and portfolios. Choose the quality, convert a whole batch and download, without your images leaving the browser.",
    steps: [
      {
        title: "Add your photos",
        text: "Drop JPG or JPEG files into the converter, browse for them, or paste a copied image. You can add many at once.",
      },
      {
        title: "Set the quality",
        text: "Leave the slider at its default of 92 for near-identical results, or lower it to save more space on thumbnails and background images.",
      },
      {
        title: "Download as WebP",
        text: "Save each WebP file individually or download the full set in a single ZIP, ready to upload to your site.",
      },
    ],
    features: [
      {
        title: "Lighter photo galleries",
        text: "WebP generally stores photographs more efficiently than JPG, which adds up quickly on pages with dozens of images.",
      },
      {
        title: "Batch-friendly workflow",
        text: "Convert an entire product catalogue or blog post's worth of photos in one pass and collect them in a single ZIP.",
      },
      {
        title: "Location data removed",
        text: "GPS coordinates and camera details are not copied into the WebP, so you do not accidentally publish where a photo was taken.",
      },
      {
        title: "Works offline once loaded",
        text: "Processing happens in the browser rather than on a remote server, so nothing is uploaded and conversion continues even without a connection.",
      },
    ],
    sections: [
      {
        heading: "Cutting page weight on photo-heavy pages",
        paragraphs: [
          "Photos are usually the heaviest part of a web page. A recipe blog, an online shop or a photography portfolio can easily carry several megabytes of JPGs on a single page. WebP typically produces noticeably smaller files than JPG at a similar visual quality, so converting is a direct way to make those pages load faster.",
          "Faster images matter beyond convenience. Visitors on mobile data notice the difference, and page-speed tools measure how quickly the main image appears. Most modern content management systems, including WordPress, accept WebP uploads, so the converted files can usually go straight into your media library.",
        ],
      },
      {
        heading: "Avoid stacking compression losses",
        paragraphs: [
          "JPG and WebP are both lossy, which means converting from one to the other is a second round of compression. Each round discards a little more information. To keep results clean, start from the best JPG you have, ideally the original export rather than a copy that has already been downloaded from social media or squeezed by another tool.",
          "Avoid converting the same image back and forth between formats. If you need both a JPG and a WebP, create each one from the original. After converting, compare the result at 100 percent zoom, paying attention to smooth gradients such as skies, where banding shows up first.",
          "As a rough guide, quality between 75 and 85 suits most blog and product photos, while 90 and above is worth it for portfolios where viewers look closely. Lower values are fine for small thumbnails, which are displayed too small for minor artefacts to be noticed.",
        ],
      },
      {
        heading: "Publishing tips",
        paragraphs: [
          "Resize before you convert. A 4000-pixel-wide phone photo displayed in an 800-pixel column wastes most of its bytes no matter which format it uses. Scaling it to the size it will actually be shown, using the Image Resizer, often saves more than the format change itself.",
          "Keep JPG for places WebP is not welcome. Email attachments, print services and some older desktop programs still expect JPG, so hold on to your originals for those uses and treat WebP as the version you publish online.",
          "Finally, write alt text for each image when you publish it. A lighter file makes the page faster, but a short, accurate description is what makes the photo useful to visitors using screen readers and helps search engines understand what it shows.",
        ],
      },
    ],
    specs: {
      input: "JPG / JPEG images (up to 50 MB each)",
      output: "WebP (lossy) with adjustable quality",
      limits: [
        "Converting between two lossy formats adds a second round of compression.",
        "EXIF metadata, including GPS location, is not carried over.",
        "WebP encoding depends on browser support; some Safari versions cannot produce WebP.",
        "Maximum file size is 50 MB per image.",
      ],
    },
    faqs: [
      {
        q: "How much smaller will my photos be as WebP?",
        a: "Results vary by image, but WebP files are commonly a good deal smaller than JPGs of similar visual quality. Detailed, noisy photos save less than clean, evenly lit shots. The converter shows you the new file size so you can judge for yourself.",
      },
      {
        q: "Will converting to WebP reduce quality?",
        a: "Slightly, because WebP re-compresses the image. At the default quality of 92 the change is very hard to see. Lower settings save more space but can introduce banding or softness.",
      },
      {
        q: "Can I use WebP images on my website?",
        a: "Yes. All major current browsers display WebP, and most popular website platforms accept it as an upload format. Keep your JPG originals for email, print and older software.",
      },
      {
        q: "Should I resize photos before converting them?",
        a: "Usually, yes. If the image will be displayed much smaller than its original size, resizing it first removes pixels nobody will see and often saves more than the format change alone.",
      },
      {
        q: "Are my photos uploaded during conversion?",
        a: "No. Your browser does all the work on your device. The files never pass through Image Cook's servers or anyone else's.",
      },
    ],
    related: ["webp-to-jpg", "png-to-webp", "jpg-to-png", "image-compressor"],
  },

  // ───────────────────────── WebP to JPG ─────────────────────────
  "webp-to-jpg": {
    h1: "Convert WebP to JPG Online",
    intro:
      "Turn WebP images into standard JPG files that open in any photo viewer, editor, print service or upload form. Convert one file or a whole batch, entirely within your browser.",
    steps: [
      {
        title: "Add WebP images",
        text: "Drag in the WebP files you want to convert, choose them from a folder, or paste one from your clipboard.",
      },
      {
        title: "Adjust quality and background",
        text: "Set the JPG quality (92 by default) and choose the colour that will replace any transparent areas. White is used unless you pick something else.",
      },
      {
        title: "Download your JPGs",
        text: "Save each JPG separately, or get all of them together in a ZIP file.",
      },
    ],
    features: [
      {
        title: "Opens in nearly anything",
        text: "JPG is understood by almost every app, printer, kiosk and website form, so converted images stop causing 'unsupported format' errors.",
      },
      {
        title: "Background colour control",
        text: "If a WebP has transparent areas, you decide what colour fills them rather than ending up with an unexpected black or white.",
      },
      {
        title: "Handles whole folders",
        text: "Convert many WebP downloads together and collect them as a single ZIP instead of processing them one by one.",
      },
      {
        title: "Stays on your computer",
        text: "Conversion is done by your own browser, so personal pictures are not uploaded to an online service.",
      },
    ],
    sections: [
      {
        heading: "Why you keep ending up with WebP files",
        paragraphs: [
          "Many websites now serve their images as WebP because it keeps pages light. When you right-click and save one of those pictures, you get a .webp file, and that is where trouble starts. Older photo viewers, some versions of desktop editors, office software, printing kiosks and plenty of upload forms still expect JPG or PNG.",
          "Converting to JPG solves the compatibility problem in one step. The resulting file behaves like any other photo: you can attach it to an email, drop it into a document, send it to a photo lab or upload it to a site that rejects WebP. Do remember that images found online usually belong to someone, so make sure you have the right to reuse them.",
          "Batch conversion helps when you have collected a folder of reference pictures or product shots. Drop them all in, convert once and download a single ZIP instead of handling each file separately.",
        ],
      },
      {
        heading: "Transparency and animation",
        paragraphs: [
          "WebP can hold transparent areas, but JPG cannot. When a WebP with a transparent background is converted, those areas are filled with the background colour you choose. For stickers, logos or cut-out products that need to stay see-through, convert to PNG instead.",
          "WebP can also be animated. JPG is a still-image format, so an animated WebP is converted using its first frame only. If you need the full animation, keep the original file.",
          "Colours usually carry across unchanged, because the converter produces ordinary RGB JPGs suitable for screens and most consumer photo printing. If a professional print shop asks for a specific colour profile or a CMYK file, that final step needs dedicated print or photo-editing software.",
        ],
      },
      {
        heading: "Getting a clean result",
        paragraphs: [
          "Most WebP images you download were already compressed with a lossy setting, and converting to JPG compresses them again. To avoid stacking visible artefacts, keep the quality high; the default of 92 is a sensible choice for photos you intend to print or edit.",
          "If you only need a quick preview to share in a chat or attach to a support ticket, a lower setting such as 80 keeps the file small and still looks fine on screen. Converting a low-quality WebP to JPG will not make it sharper, so for important images try to find the highest-resolution source available.",
        ],
      },
    ],
    specs: {
      input: "WebP images, still or animated (up to 50 MB each)",
      output: "JPG with adjustable quality",
      limits: [
        "Transparent areas are filled with a solid background colour.",
        "Animated WebP files are converted using the first frame only.",
        "Re-encoding a lossy WebP as JPG adds another round of compression.",
        "Metadata embedded in the WebP is not carried over.",
      ],
    },
    faqs: [
      {
        q: "Why won't my computer open WebP files?",
        a: "Some older programs and operating system versions were released before WebP became common and simply do not recognise it. Converting to JPG gives you a file that virtually every program can open.",
      },
      {
        q: "What happens to an animated WebP?",
        a: "Only the first frame is converted, because JPG cannot store animation. Keep the original WebP if you need the moving version.",
      },
      {
        q: "My WebP has a transparent background. What will the JPG look like?",
        a: "The transparent area is filled with the background colour you pick, white by default. If you need to keep the transparency, use the WebP to PNG converter instead.",
      },
      {
        q: "Will the JPG be better quality than the WebP?",
        a: "No. The JPG can only show the detail that was in the WebP, and the conversion compresses it once more. A high quality setting keeps any extra loss to a minimum.",
      },
    ],
    related: ["webp-to-png", "jpg-to-webp", "image-compressor", "jpg-to-pdf"],
  },

  // ───────────────────────── WebP to PNG ─────────────────────────
  "webp-to-png": {
    h1: "Convert WebP to PNG Online",
    intro:
      "Convert WebP images into PNG files that keep their transparency and work in design tools, presentation software and editors. Everything is processed locally in your browser.",
    steps: [
      {
        title: "Select WebP files",
        text: "Drag your WebP images into the converter, pick them from your device, or paste a copied image.",
      },
      {
        title: "Convert to lossless PNG",
        text: "Each image is redrawn and saved as PNG, with transparent areas kept exactly as they were. No quality settings are needed.",
      },
      {
        title: "Download the PNGs",
        text: "Grab the converted files one at a time, or download the whole batch as a ZIP.",
      },
    ],
    features: [
      {
        title: "Transparent areas preserved",
        text: "Cut-out graphics, stickers and logos keep their see-through backgrounds, ready to place over any colour or photo.",
      },
      {
        title: "Ready for editing tools",
        text: "PNG is accepted by practically every design, presentation and document program, so WebP assets become usable in your normal workflow.",
      },
      {
        title: "No further loss",
        text: "Once in PNG form, an image can be edited and saved repeatedly without the gradual degradation lossy formats suffer.",
      },
      {
        title: "Local, upload-free conversion",
        text: "The work is done by your browser on your own machine, which keeps client assets and personal images private.",
      },
    ],
    sections: [
      {
        heading: "Bringing WebP into an editing workflow",
        paragraphs: [
          "WebP is great for delivering images on websites, but it is less welcome once you want to work with an image. Slide decks, word processors, some design tools and many print-ready workflows expect PNG or JPG. When the asset has a transparent background, such as a logo, an icon or a product photo with the background removed, PNG is the natural choice because it keeps that transparency.",
          "Converting to PNG gives you a dependable working file. You can layer it in a presentation, add it to a document, or open it in an editor, make changes and save as often as you like without introducing new compression artefacts.",
          "PNG is also the safer home for screenshots and graphics that contain text, such as charts or interface captures that were saved as WebP. Lettering stays crisp, and if you later need to crop, annotate or blur part of the image, those edits will not add blocky artefacts around the words.",
        ],
      },
      {
        heading: "Lossless output is not a quality upgrade",
        paragraphs: [
          "PNG stores pixels without loss, but it can only store the pixels it is given. If the WebP was saved with lossy compression, which is the case for most WebP images on the web, any softness or artefacts are carried into the PNG unchanged. The conversion freezes the image as it is; it does not repair it.",
          "Expect the PNG to be larger than the WebP, sometimes much larger for photographs. That is the cost of lossless storage. If the image is a photo without transparency and file size matters, WebP to JPG will give you a much smaller file.",
          "A quick way to decide: if you plan to change the image or need its transparency, convert to PNG. If you only need it to open somewhere that rejects WebP, JPG is lighter and usually good enough.",
        ],
      },
      {
        heading: "Animated and very large images",
        paragraphs: [
          "Animated WebP files are converted using their first frame only, since this tool creates still PNG images. Each file can be up to 50 MB, which comfortably covers large illustrations and high-resolution photos.",
          "If you need a smaller version of a big image for a slide or a document, run the PNG through the Image Resizer afterwards. Reducing the pixel dimensions to what will actually be displayed is the most effective way to keep a PNG manageable.",
        ],
      },
    ],
    specs: {
      input: "WebP images, still or animated (up to 50 MB each)",
      output: "PNG (lossless, with transparency)",
      limits: [
        "Artefacts from a lossy WebP are copied into the PNG; they are not removed.",
        "PNG files are usually larger than the WebP source, especially for photos.",
        "Animated WebP files are converted using the first frame only.",
      ],
    },
    faqs: [
      {
        q: "Does WebP to PNG keep transparency?",
        a: "Yes. Both formats support an alpha channel, so transparent and semi-transparent areas are carried across exactly.",
      },
      {
        q: "Why is my PNG larger than the WebP?",
        a: "PNG compresses without discarding any information, while most WebP files use lossy compression. Storing the same picture losslessly takes more space, particularly for photographs.",
      },
      {
        q: "Will converting to PNG make a blurry WebP sharper?",
        a: "No. The PNG is an exact copy of the WebP's pixels, so any blur or compression artefacts remain. Converting simply prevents any further loss when you edit and save.",
      },
      {
        q: "Should I choose PNG or JPG for a WebP image?",
        a: "Choose PNG if the image has transparency or will be edited further. Choose JPG for ordinary photos where a smaller file matters more than lossless storage.",
      },
      {
        q: "Is it safe to convert confidential images?",
        a: "The images are processed by your browser on your own device and are never uploaded. Closing the tab clears them from memory.",
      },
    ],
    related: ["png-to-webp", "webp-to-jpg", "image-resizer", "svg-to-png"],
  },

  // ───────────────────────── SVG to PNG ─────────────────────────
  "svg-to-png": {
    h1: "Convert SVG to PNG Online",
    intro:
      "Rasterise SVG logos, icons and illustrations into transparent PNG images at 1x to 4x their original size. Use the result anywhere SVG is not accepted, without sending your artwork to a server.",
    steps: [
      {
        title: "Add your SVG files",
        text: "Drag in one or more SVG files, browse for them, or paste from your clipboard.",
      },
      {
        title: "Choose a scale",
        text: "Pick a scale factor from 1x to 4x. The SVG is rendered at its own width and height multiplied by that factor, so 2x gives a sharper image for high-density screens.",
      },
      {
        title: "Download transparent PNGs",
        text: "Save each PNG separately or download every result together in a ZIP file.",
      },
    ],
    features: [
      {
        title: "Up to 4x resolution",
        text: "Render the same vector at several sizes to get a crisp PNG for retina displays, presentations or print layouts.",
      },
      {
        title: "Transparent background kept",
        text: "Empty areas of the SVG stay transparent in the PNG, so logos sit cleanly on any background colour.",
      },
      {
        title: "Lossless pixel output",
        text: "PNG preserves the flat colours and sharp edges typical of vector art without the halos that JPG compression can add.",
      },
      {
        title: "Artwork stays private",
        text: "Unpublished logos and client illustrations are rendered by your own browser and never leave your device.",
      },
    ],
    sections: [
      {
        heading: "Why turn a vector into a PNG",
        paragraphs: [
          "SVG is ideal for websites: it is small, scales to any size and stays sharp on every screen. Outside the browser, though, support is patchy. Many email clients will not display SVG, social networks and messaging apps usually reject SVG uploads, and documents, slide decks and app store listings frequently ask for a bitmap instead.",
          "A PNG is the most faithful bitmap stand-in for vector artwork. It keeps the transparent background, reproduces flat colours exactly and holds sharp edges without blur, which is why it is the go-to format for logos in email signatures, presentation slides and profile pictures.",
          "It also helps with favicons and app assets. Icon generators, browser extension stores and mobile platforms often ask for PNG files, and rendering from the vector at a suitable scale gives cleaner edges than repeatedly shrinking or enlarging an existing bitmap.",
        ],
      },
      {
        heading: "Picking the right scale",
        paragraphs: [
          "The converter renders your SVG at its intrinsic size, taken from the file's width and height, and multiplies that by the scale you choose. An icon defined as 256 by 256 pixels becomes 256 pixels square at 1x and 1024 pixels square at 4x.",
          "Think about where the PNG will be displayed. For a logo shown at 200 pixels wide on a website or slide, 2x gives a sharp result on high-density screens. For a large banner or a printed flyer, go to 3x or 4x. Each side of the output is capped at 8192 pixels, so a very large SVG may not be able to use the highest scale.",
          "Higher scales also mean heavier files, so do not reach for 4x by default. An email signature logo rendered at 4x can be several times larger than it needs to be, and some email clients will show it at full size if the message does not constrain it.",
        ],
      },
      {
        heading: "Getting a faithful render",
        paragraphs: [
          "The browser draws the SVG as a self-contained image, which means it will not fetch external resources. Text set in a web font linked from elsewhere may fall back to a default font, and images referenced by an outside URL may not appear. Converting text to outlines and embedding images in your design tool before exporting the SVG avoids both problems.",
          "Animations and interactive effects are not captured; you get a single still image of the SVG's initial state. If the result looks cropped or unexpectedly small, check that the SVG has a proper width, height or viewBox defined.",
        ],
      },
    ],
    specs: {
      input: "SVG vector files (up to 50 MB each)",
      output: "PNG (lossless, with transparency) at 1x to 4x scale",
      limits: [
        "Maximum output size is 8192 pixels on each side.",
        "Externally linked fonts and images may not render; embed or outline them first.",
        "Animations and scripts are not run; the output is a single still image.",
        "SVGs without a defined width, height or viewBox may render at an unexpected size.",
      ],
    },
    faqs: [
      {
        q: "What size will my PNG be?",
        a: "The SVG's own width and height multiplied by the scale factor you choose, from 1x to 4x. For example, a 300 by 100 pixel logo at 3x becomes a 900 by 300 pixel PNG.",
      },
      {
        q: "Does the PNG keep a transparent background?",
        a: "Yes. Any area of the SVG without fill stays transparent in the PNG, so you can place the image over any colour or photo.",
      },
      {
        q: "Why does the text in my PNG use the wrong font?",
        a: "If the SVG relies on a font that is linked from the web or not installed on your device, the browser substitutes a default font. Convert the text to outlines in your design software before exporting the SVG to guarantee the right look.",
      },
      {
        q: "Is there a maximum resolution?",
        a: "Yes. Each side of the output is limited to 8192 pixels to keep the browser stable. That is large enough for most screen and print uses.",
      },
      {
        q: "Can I convert animated SVGs?",
        a: "You can, but only a still image is produced. Animation and interactivity are not captured in a PNG.",
      },
    ],
    related: ["svg-to-jpg", "svg-to-webp", "png-to-webp", "image-resizer"],
  },

  // ───────────────────────── SVG to JPG ─────────────────────────
  "svg-to-jpg": {
    h1: "Convert SVG to JPG Online",
    intro:
      "Export SVG artwork as JPG images with the background colour, scale and quality you choose. It is the quickest route when a website, marketplace or form only accepts JPG uploads.",
    steps: [
      {
        title: "Upload your SVGs",
        text: "Drop SVG files onto the converter, pick them from your device or paste one in. Several files can be converted together.",
      },
      {
        title: "Set background, scale and quality",
        text: "Choose a background colour to fill the transparent canvas (white by default), a scale from 1x to 4x, and a JPG quality level starting at 92.",
      },
      {
        title: "Save the JPG images",
        text: "Download each JPG separately or collect them all in one ZIP file.",
      },
    ],
    features: [
      {
        title: "Any background colour",
        text: "Place your artwork on white, black or an exact brand colour, so light logos stay visible and the result matches its destination.",
      },
      {
        title: "Scale before rasterising",
        text: "Render at up to four times the SVG's natural size to get a sharper JPG for large displays or printed material.",
      },
      {
        title: "Accepted almost everywhere",
        text: "JPG works with marketplaces, profile uploads, office software and older systems that refuse vector files.",
      },
      {
        title: "In-browser rendering",
        text: "Your SVG is drawn by your own browser and never uploaded, which matters for unreleased brand assets.",
      },
    ],
    sections: [
      {
        heading: "When JPG is the right target for vector art",
        paragraphs: [
          "For most vector graphics, PNG or WebP is a better raster format than JPG, because they keep transparency and handle flat colours cleanly. Sometimes, though, JPG is the only option. Some marketplaces, job portals, ad platforms, print services and older content systems accept nothing else, and some email or document workflows simply behave more predictably with JPG.",
          "In those cases, converting directly from the SVG gives a better result than exporting a PNG and then converting that. You control the scale at the moment of rasterising, and the image only goes through JPG compression once.",
          "Typical examples include product thumbnails for marketplaces, cover images for listing sites, and artwork for photo printing kiosks that only take photographs. In each case a JPG rendered straight from the source vector is the cleanest option available.",
        ],
      },
      {
        heading: "Why the background colour matters",
        paragraphs: [
          "SVG files usually have a transparent canvas, and JPG cannot store transparency. The empty areas have to become a solid colour, and this tool lets you choose it. White suits most documents and product listings, but it is the wrong choice for a white logo, which would vanish entirely.",
          "Match the background to where the image will appear. If a logo will sit in a dark website header or on a coloured slide, set that exact colour so the edges blend naturally. Anti-aliased outlines are mixed with the background during conversion, so a mismatched colour can leave a faint fringe around shapes.",
        ],
      },
      {
        heading: "Keeping edges crisp in JPG",
        paragraphs: [
          "JPG compression was designed for photographs, and it struggles with the sharp boundaries and solid fills that vector art is made of. At lower quality settings you may see faint ripples around text and shapes, or slight colour shifts in flat areas.",
          "Two settings help. Keep quality high, at 90 or above, for logos and diagrams. Rendering at 2x or more also helps, because the artefacts become proportionally smaller and the image can be scaled down later. If the destination accepts PNG after all, use SVG to PNG for the cleanest result.",
          "Check the finished file before uploading it. Open it at full size and look closely at thin lines, small text and places where two strong colours meet, since that is where JPG artefacts show first. If something looks off, raise the quality or scale and convert again; it only takes a moment.",
        ],
      },
    ],
    specs: {
      input: "SVG vector files (up to 50 MB each)",
      output: "JPG with chosen background colour, 1x to 4x scale and adjustable quality",
      limits: [
        "JPG has no transparency; the background is always filled with a solid colour.",
        "Sharp edges and flat colours can show compression artefacts at lower quality settings.",
        "Maximum output size is 8192 pixels on each side.",
        "Externally linked fonts and images in the SVG may not render.",
      ],
    },
    faqs: [
      {
        q: "Can the JPG have a transparent background?",
        a: "No. The JPG format cannot store transparency, so the empty parts of your SVG are filled with the background colour you choose. If you need transparency, convert to PNG or WebP instead.",
      },
      {
        q: "My white logo disappeared. What happened?",
        a: "It was placed on the default white background. Choose a darker background colour, or one that matches where the logo will be shown, and convert again.",
      },
      {
        q: "What scale should I use?",
        a: "Use 1x if the SVG's natural size already matches your needs, 2x for sharper display on high-density screens, and 3x or 4x for large banners or print. The output cannot exceed 8192 pixels on either side.",
      },
      {
        q: "Why do the edges look slightly fuzzy?",
        a: "JPG compression adds small artefacts around hard edges. Raising the quality setting and rendering at a higher scale both reduce the effect.",
      },
    ],
    related: ["svg-to-png", "svg-to-webp", "png-to-jpg", "jpg-to-pdf"],
  },

  // ───────────────────────── SVG to WebP ─────────────────────────
  "svg-to-webp": {
    h1: "Convert SVG to WebP Online",
    intro:
      "Rasterise SVG illustrations into compact WebP images that keep their transparent backgrounds. Choose the scale and quality, then download, with all processing done on your device.",
    steps: [
      {
        title: "Add SVG files",
        text: "Drag in your SVG artwork, select it from a folder, or paste it from the clipboard. Batches are supported.",
      },
      {
        title: "Pick scale and quality",
        text: "Set a scale between 1x and 4x of the SVG's own size and adjust the WebP quality slider, which defaults to 92.",
      },
      {
        title: "Download WebP images",
        text: "Save the files individually or as a single ZIP, ready to upload to your site or app.",
      },
    ],
    features: [
      {
        title: "Small files with transparency",
        text: "WebP keeps the see-through background of your SVG while usually producing a lighter file than PNG.",
      },
      {
        title: "Predictable rendering",
        text: "A raster image looks the same everywhere, avoiding differences in how browsers and apps interpret complex SVG effects.",
      },
      {
        title: "Resolution on demand",
        text: "Render at 1x, 2x, 3x or 4x to produce exactly the pixel size you need for standard or high-density screens.",
      },
      {
        title: "Your files stay local",
        text: "The SVG is rendered by your browser, so source artwork is never sent over the network.",
      },
    ],
    sections: [
      {
        heading: "Why turn a vector into WebP",
        paragraphs: [
          "Simple SVGs are tiny and perfect for the web, but not every SVG is simple. Detailed illustrations exported from design tools can contain thousands of paths, gradients and filters, which makes the file large and slow for a browser to draw. Rasterising such artwork to WebP often produces a smaller file that displays quickly and consistently.",
          "There are practical reasons too. Many content management systems block SVG uploads by default for security reasons, and some image fields in site builders or ad platforms only accept bitmap formats. WebP gives you a modern, compact format that those platforms accept while keeping the transparent background a JPG would lose.",
        ],
      },
      {
        heading: "Choosing scale and quality",
        paragraphs: [
          "Start from the size the image will actually appear on screen, then account for high-density displays. A hero illustration shown 600 pixels wide looks sharp on most phones and laptops when rendered at twice that width, so if the SVG is defined at 600 pixels, choose 2x. Rendering larger than you need just adds weight.",
          "The output is lossy WebP. A quality of 85 to 92 keeps lines and edges clean for most illustrations, while busy, textured artwork can often go lower without visible change. Transparency is preserved at every quality level.",
          "Every file in a batch uses the same scale, so group SVGs with similar display sizes together. Toolbar icons and a full-width illustration usually need different scale factors, so convert them in separate passes.",
        ],
      },
      {
        heading: "When to keep the SVG instead",
        paragraphs: [
          "For logos, icons and simple diagrams on your own website, the original SVG is usually the better choice. It stays perfectly sharp at any zoom level, can be recoloured with CSS, and is often only a few kilobytes. A WebP version is fixed at the resolution you rendered it, so it will soften if displayed larger.",
          "Keep the SVG as your master file either way. If you later need a different size, render a fresh WebP from the vector rather than resizing an existing raster copy.",
          "When you place the WebP on a web page, set its width and height attributes to the display size rather than the rendered size. The browser then reserves the right space while the page loads, which avoids layout jumps, and the extra pixels keep the image sharp on high-density screens.",
        ],
      },
    ],
    specs: {
      input: "SVG vector files (up to 50 MB each)",
      output: "WebP (lossy, with transparency) at 1x to 4x scale",
      limits: [
        "Maximum output size is 8192 pixels on each side.",
        "The result is a fixed-resolution image and will not stay sharp if enlarged.",
        "Externally linked fonts and images in the SVG may not render.",
        "WebP encoding depends on browser support; some Safari versions cannot produce WebP.",
      ],
    },
    faqs: [
      {
        q: "Does the WebP keep my SVG's transparent background?",
        a: "Yes. WebP supports transparency, so any unfilled areas of the SVG stay transparent in the output.",
      },
      {
        q: "Is WebP smaller than PNG for converted SVGs?",
        a: "Usually, especially for detailed illustrations with gradients and shading. For very simple flat icons the difference can be small, and keeping the original SVG may be the lightest option of all.",
      },
      {
        q: "What scale should I choose for a website?",
        a: "Work out the width the image will be displayed at and render it at roughly twice that for sharp results on high-density screens. Going beyond that mainly increases file size.",
      },
      {
        q: "Can I convert animated SVGs to animated WebP?",
        a: "No. The converter produces a single still image of the SVG's initial state. Animations and interactive effects are not captured.",
      },
    ],
    related: ["svg-to-png", "png-to-webp", "image-compressor", "svg-to-jpg"],
  },

  // ───────────────────────── Image Compressor ─────────────────────────
  "image-compressor": {
    h1: "Compress JPG, PNG and WebP Images",
    intro:
      "Reduce image file sizes with a quality slider, optional downscaling and a clear before-and-after comparison for every file. Compression runs in your browser, so your images are never uploaded.",
    steps: [
      {
        title: "Add the images to shrink",
        text: "Drop in JPG, PNG or WebP files, one or many. Each one is listed with its current size.",
      },
      {
        title: "Set format, quality and size",
        text: "Keep the original format or switch to JPG or WebP, set the quality between 10 and 100 (75 by default), and optionally enter a maximum width or height.",
      },
      {
        title: "Compare and download",
        text: "Check the new size and percentage saved for each image, then download the compressed versions.",
      },
    ],
    features: [
      {
        title: "Before and after sizes",
        text: "Every file shows its original size, its compressed size and the percentage saved, so you can see exactly what you gained.",
      },
      {
        title: "Never makes files bigger",
        text: "If compressing an image would produce a larger file, the original is kept and the tool tells you, rather than handing you a worse result.",
      },
      {
        title: "Downscale while compressing",
        text: "Set a maximum width or height to shrink oversized photos in the same step, often the biggest single saving available.",
      },
      {
        title: "Switch formats for savings",
        text: "Convert to WebP or JPG during compression when the original format is holding the file size back.",
      },
    ],
    sections: [
      {
        heading: "How the compressor reduces file size",
        paragraphs: [
          "There are three levers, and the compressor gives you all of them. The first is quality: JPG and WebP files are re-encoded at the level you choose, and lower settings discard more fine detail in exchange for smaller files. The second is dimensions: setting a maximum width or height reduces the number of pixels, which shrinks the file far more than quality changes alone when the original is larger than it needs to be.",
          "The third lever is format. WebP usually stores the same picture in fewer bytes than JPG, and both are far more compact than PNG for photographs. Switching format during compression can turn a heavy PNG screenshot or photo into something small enough to email or upload comfortably.",
        ],
      },
      {
        heading: "Why PNG files behave differently",
        paragraphs: [
          "Re-saving a PNG as PNG in a browser is lossless, so the quality slider has nothing to throw away. A PNG kept in its original format may barely change in size, and if the result would be larger, the compressor keeps your original and says so.",
          "To make a PNG meaningfully smaller, either reduce its dimensions with the maximum width or height setting, or change the output to WebP, which keeps transparency, or JPG, which suits photos with no transparent areas. This is an honest limitation of browser-based compression, and it is better to know it up front.",
          "For transparent PNGs such as logos and product cut-outs, WebP is usually the best target because it keeps the transparent areas while still offering lossy compression. Check the result on both light and dark backgrounds to make sure the edges still look clean.",
        ],
      },
      {
        heading: "Choosing a quality level",
        paragraphs: [
          "The default of 75 is a reliable starting point for websites and documents; most people cannot tell it apart from the original at normal viewing size. For thumbnails and background images, 60 to 70 often looks fine. For photography portfolios or images that viewers will zoom into, stay at 85 or above.",
          "Watch smooth gradients such as skies and studio backdrops, where banding appears first, and fine text, which can blur. Always compress from your original file rather than one that has already been compressed, as each pass discards a little more. Many upload forms cap images at one or two megabytes, and combining a sensible width with quality around 75 usually gets photos well under that.",
        ],
      },
    ],
    specs: {
      input: "JPG, PNG and WebP images",
      output: "Original format, JPG or WebP",
      limits: [
        "PNG kept as PNG is re-saved losslessly, so savings come mainly from resizing or switching to WebP or JPG.",
        "JPG and WebP compression is lossy; low quality settings can cause banding and blur.",
        "JPG output cannot keep transparency, so choose WebP for images with transparent areas.",
        "Metadata such as EXIF is not carried over, and animated images are reduced to a single frame.",
      ],
    },
    faqs: [
      {
        q: "Why didn't my PNG get smaller?",
        a: "Re-encoding a PNG as PNG in the browser is lossless, so there is little to remove. Set a maximum width or height, or switch the output to WebP or JPG, to achieve a real reduction.",
      },
      {
        q: "What does it mean when the tool keeps my original?",
        a: "Some images are already well optimised, and re-encoding them would make them larger. In that case the compressor returns the original file unchanged and tells you, so you never end up with a bigger download.",
      },
      {
        q: "What quality setting should I use?",
        a: "Start with the default of 75 for web and document use. Go lower for small thumbnails and higher, 85 or above, for photography where fine detail matters.",
      },
      {
        q: "Does compression remove photo metadata?",
        a: "Yes. EXIF data such as camera details and GPS location is not carried into the compressed image. This also trims a few kilobytes and avoids sharing location information by accident.",
      },
      {
        q: "Are my images uploaded to compress them?",
        a: "No. The compression is performed by your browser on your own device, and the files never leave it.",
      },
    ],
    related: ["image-resizer", "png-to-webp", "jpg-to-webp", "compress-pdf"],
  },

  // ───────────────────────── Image Resizer ─────────────────────────
  "image-resizer": {
    h1: "Resize & Edit Images Online",
    intro:
      "Resize, crop, rotate and flip a photo, add borders and rounded corners, apply filters and colour adjustments, and download it as PNG, JPG or WebP. Everything happens in your browser — nothing is uploaded. Add several images to resize them all at once.",
    steps: [
      {
        title: "Open your image",
        text: "Drop in a JPG, PNG or WebP image (GIF, BMP and AVIF open too). One image opens the editor; several images open batch resize.",
      },
      {
        title: "Edit with a live preview",
        text: "Pick a tool on the left — crop, resize, rotate, flip, border, corners, filters, adjustments or background — and change its settings. The preview updates instantly, and Undo or Redo reverses any step.",
      },
      {
        title: "Check and download",
        text: "Choose PNG, JPG or WebP and a quality, review the full-size result with its exact file size, then download it.",
      },
    ],
    features: [
      {
        title: "Crop exactly what you want",
        text: "Drag the handles or type pixel values, with freeform, square, 4:5, 16:9, 4:3, 3:2, custom ratios and ready-made Instagram sizes.",
      },
      {
        title: "Resize to exact pixels",
        text: "Set a width and height or a percentage, keep the aspect ratio, use presets such as 1080×1080 or 1920×1080, and choose contain, cover, fill or fit.",
      },
      {
        title: "Borders, corners and filters",
        text: "Solid, dashed, dotted or double borders, per-corner rounding, fourteen filters and eleven adjustment sliders, all visible before you save.",
      },
      {
        title: "One clean render from the original",
        text: "Every edit is a setting, not a re-saved copy, so the download is rendered once from your original file at full quality.",
      },
    ],
    sections: [
      {
        heading: "How the editor works",
        paragraphs: [
          "When you open an image, Image Cook keeps the original file untouched in your browser's memory and records each change as a setting: the crop rectangle, the rotation, the new size, the border, and so on. The preview is drawn from the original using those settings, and so is the final download. Because the image is resampled only once, no matter how many times you change your mind, quality does not slowly degrade the way it does when a photo is edited and re-saved repeatedly.",
          "The order of operations is fixed and predictable: rotate and flip, crop, straighten, resize, apply colour and filters, then add the background, rounded corners and border. Undo and Redo step through your changes, each tool has its own Reset, and Reset all returns to the original at any time.",
        ],
      },
      {
        heading: "Cropping and resizing for a destination",
        paragraphs: [
          "Crop first to frame the subject and set the shape, then resize to set the pixel count. The crop tool accepts common ratios, a custom ratio, or an Instagram size, which crops to the right shape and sets the exact output size in one step. Crop coordinates are measured in the original image's pixels, so they stay accurate however small the preview is on screen.",
          "If you type a width and height with a different shape from your image and switch off “Maintain aspect ratio”, the fit option decides what happens: contain shows the whole image with background bars, cover fills the frame and trims the overflow, fill stretches to the exact size, original size keeps the pixels as they are on a new canvas, and fit to canvas shrinks the canvas to the scaled image.",
        ],
      },
      {
        heading: "Formats, transparency and quality",
        paragraphs: [
          "PNG is lossless and keeps transparency, which makes it ideal for graphics, screenshots and images with rounded corners. WebP keeps transparency with much smaller files. JPG is best for photographs but cannot be transparent, so any transparent area — including cut-off rounded corners — is filled with your background colour, or white if you have none.",
          "The download dialog renders the real full-size image and shows its exact file size before you save, so you can lower the quality or switch formats until the size suits you. Enlarging an image only spreads its existing pixels over more space; it cannot add detail that was never captured.",
        ],
        bullets: [
          "Batch resize: add several images to apply one size or percentage to all of them, then download a ZIP.",
          "The background option fills transparent areas, padding and letterbox bars — it does not remove an existing photo background.",
        ],
      },
    ],
    specs: {
      input: "JPG, PNG and WebP (GIF, BMP and AVIF also open), up to 50 MB",
      output: "PNG, JPG or WebP, up to 8192 px per side",
      limits: [
        "Animated GIF and WebP files are edited as a single still frame.",
        "EXIF metadata such as camera details and GPS location is not carried over.",
        "Background options fill transparent areas; automatic background removal is not included.",
        "Very large outputs are limited by your device's memory; phones may need smaller sizes.",
      ],
    },
    faqs: [
      {
        q: "How do I resize without stretching my image?",
        a: "Keep “Maintain aspect ratio” on and change either the width or the height; the other side follows automatically. If you need an exact shape such as 1080×1080, crop to that ratio first or use the Cover fit.",
      },
      {
        q: "Can I crop to an exact size for Instagram?",
        a: "Yes. In Crop, choose an Instagram size such as Portrait 1080×1350, position the box over your subject and apply. The image is cropped to that shape and the output is set to exactly that size.",
      },
      {
        q: "Will the download look exactly like the preview?",
        a: "Yes. The preview and the download are produced by the same rendering code from your original image; the preview is simply drawn smaller. The download dialog also shows the final full-size image before you save it.",
      },
      {
        q: "Why are my rounded corners white?",
        a: "JPG files can't be transparent, so the areas outside rounded corners are filled with the background colour (white if you haven't chosen one). Save as PNG or WebP to keep the corners see-through.",
      },
      {
        q: "Can I undo a change?",
        a: "Yes. Use Undo and Redo (or Ctrl+Z and Ctrl+Shift+Z), reset a single tool, or reset everything. Your original file is never modified.",
      },
      {
        q: "Can I resize several images at once?",
        a: "Yes. Add multiple files and they open in batch resize, where the same pixel size or percentage is applied to all of them. Any image in the list can also be opened in the editor.",
      },
      {
        q: "Are my photos uploaded?",
        a: "No. Images are decoded, edited and encoded entirely in your browser on your own device.",
      },
    ],
    related: ["image-compressor", "jpg-to-webp", "png-to-jpg", "jpg-to-pdf"],
  },
};
