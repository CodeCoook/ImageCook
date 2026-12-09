import type { Guide } from "./types";

export const GUIDES_A: Guide[] = [
  // ─────────────────────────────────────────────────────────────
  // 1. JPG vs PNG vs WebP
  // ─────────────────────────────────────────────────────────────
  {
    slug: "jpg-vs-png-vs-webp-guide",
    title: "JPG vs PNG vs WebP: Which Image Format Should You Choose?",
    metaTitle: "JPG vs PNG vs WebP: Which Image Format to Use",
    metaDescription:
      "Learn how JPG, PNG and WebP differ in compression, transparency and browser support, and which format to pick for photos, logos, screenshots and websites.",
    category: "Image Optimization",
    readMinutes: 6,
    published: "2026-11-04",
    updated: "2026-12-01",
    excerpt:
      "JPG, PNG and WebP each solve a different problem. This guide explains how they compress images, where each one shines, and a simple way to decide which to use.",
    relatedTools: ["jpg-to-webp", "png-to-jpg", "png-to-webp", "image-compressor"],
    body: [
      {
        type: "p",
        text: "Most images you handle day to day are saved in one of three formats: JPG (also written JPEG), PNG or WebP. They can all hold the same picture, yet the same photo might be 300 KB as a JPG, 2 MB as a PNG and under 200 KB as a WebP. Picking the right one affects how fast a page loads, whether a logo keeps its transparent background, and whether text in a screenshot stays sharp. This guide walks through how each format works and gives you a practical way to choose.",
      },
      { type: "h2", text: "How the three formats compress images" },
      {
        type: "p",
        text: "Every image format is a strategy for storing millions of pixel colours in as few bytes as possible. The key difference is whether that strategy is lossy, meaning some detail is permanently discarded to save space, or lossless, meaning every pixel can be reconstructed exactly.",
      },
      { type: "h3", text: "JPG: lossy compression built for photographs" },
      {
        type: "p",
        text: "JPG has been the default format for digital photos since the early 1990s. It splits an image into small blocks and throws away fine colour and detail information that the human eye is not very sensitive to. On a photo of a landscape or a face, that loss is hard to notice at sensible quality settings, and the file shrinks dramatically. The trade-off shows up on sharp edges: text, thin lines and flat areas of colour can develop blurry halos or blocky artefacts. JPG also has no support for transparency, so any transparent area must be filled with a solid colour when you save.",
      },
      { type: "h3", text: "PNG: lossless compression for graphics and screenshots" },
      {
        type: "p",
        text: "PNG stores every pixel exactly. It compresses well when an image contains large areas of identical colour, which is why logos, icons, diagrams and user-interface screenshots are often small as PNGs. It also supports a full alpha channel, so edges can fade smoothly into any background. Photographs are a different story: because every subtle variation in colour has to be preserved, a photo saved as PNG is usually several times larger than the same photo as a good-quality JPG.",
      },
      { type: "h3", text: "WebP: a modern format that does both" },
      {
        type: "p",
        text: "WebP was designed for the web and supports both lossy and lossless modes, plus transparency and animation. In lossy mode it typically produces files noticeably smaller than a JPG of similar visual quality; reductions in the range of roughly 25 to 35 percent are common, though the exact saving depends on the image. In lossless mode it is usually smaller than an equivalent PNG. All current major browsers display WebP, including Chrome, Edge, Firefox and Safari, so for websites it is now a safe default. Support is less consistent in some older desktop software, email clients and print workflows.",
      },
      { type: "h2", text: "Side-by-side comparison" },
      {
        type: "table",
        rows: [
          ["Feature", "JPG", "PNG", "WebP"],
          ["Compression", "Lossy", "Lossless", "Lossy or lossless"],
          ["Transparency", "No", "Yes (full alpha)", "Yes (full alpha)"],
          ["Animation", "No", "No (APNG is a separate extension)", "Yes"],
          ["Best for", "Photos, complex images", "Logos, icons, screenshots, graphics with text", "Almost anything on the web"],
          ["Typical photo size", "Small", "Large", "Smallest"],
          ["Compatibility", "Universal", "Universal", "All modern browsers; patchier in older apps"],
          ["Re-saving repeatedly", "Quality degrades each time", "No loss", "Lossy mode degrades; lossless does not"],
        ],
      },
      { type: "h2", text: "Which format to use, by situation" },
      { type: "h3", text: "Photos for a website or blog" },
      {
        type: "p",
        text: "Use WebP if your site or content management system accepts it. If it does not, use JPG at a quality between about 70 and 85, which is where most photos look clean while staying small. Avoid PNG for photos unless you need pixel-perfect archival copies.",
      },
      { type: "h3", text: "Logos, icons and graphics with transparency" },
      {
        type: "p",
        text: "If you have the original vector file, an SVG is often the best choice for the web. When you need a raster file, PNG is the most compatible option with transparency, and lossless WebP is a smaller alternative for websites. Never save a logo as JPG if it needs to sit on coloured backgrounds; the transparent area will become a white or coloured box.",
      },
      { type: "h3", text: "Screenshots and images containing text" },
      {
        type: "p",
        text: "PNG keeps text crisp and is usually compact for interface screenshots with flat colours. If a screenshot contains a large photo or gradient, try lossless or high-quality lossy WebP and compare the results. JPG tends to put visible fuzz around letters.",
      },
      { type: "h3", text: "Email attachments, documents and printing" },
      {
        type: "p",
        text: "Compatibility matters more than file size here. JPG and PNG open everywhere, including older versions of Office, print shops and many email clients. If someone sends you a WebP that will not open in their software, convert it to JPG or PNG before passing it on.",
      },
      {
        type: "tip",
        text: "A quick rule of thumb: if the image came from a camera, start with WebP or JPG. If it was drawn, designed or captured from a screen, start with PNG or lossless WebP. Then compare file sizes and pick the smallest result that still looks right.",
      },
      { type: "h2", text: "Common mistakes to avoid" },
      {
        type: "ul",
        items: [
          "Converting a JPG to PNG to improve quality. Detail removed by JPG compression cannot be restored; the PNG will simply be larger.",
          "Editing and re-saving the same JPG many times. Each lossy save adds a little more degradation. Keep a lossless master and export JPGs from it.",
          "Uploading huge originals. A 6000-pixel-wide photo shown in a 1200-pixel column wastes bandwidth regardless of format. Resize first, then compress.",
          "Assuming every app supports WebP. Browsers do, but some desktop tools, upload forms and email clients still expect JPG or PNG.",
          "Forgetting the background when converting to JPG. Transparent pixels have to become a colour, usually white, so check the result on the background it will actually appear on.",
        ],
      },
      { type: "h2", text: "Converting between formats with Image Cook" },
      {
        type: "p",
        text: "Image Cook's converters run entirely in your browser, so your images are not uploaded anywhere. To modernise a photo library for a website, use JPG to WebP or PNG to WebP and adjust the quality slider; the default of 92 is deliberately conservative, and many photos look the same at lower values with a much smaller file. When you need maximum compatibility, WebP to JPG and WebP to PNG turn modern files back into formats that open everywhere.",
      },
      {
        type: "p",
        text: "When converting a transparent PNG to JPG, the PNG to JPG tool lets you choose the background colour that fills the transparent areas, which avoids surprise black or white boxes. Converted files also drop EXIF metadata such as camera details and, in some cases, GPS location, which is a small privacy bonus when sharing photos publicly.",
      },
      {
        type: "p",
        text: "If the format is already right and you simply need a smaller file, the Image Compressor lets you lower quality, optionally switch to WebP or JPG, and cap the maximum width or height. It shows the before and after size for each image and keeps the original if compression would make it larger, so you never end up with a worse file by accident.",
      },
      { type: "h2", text: "A simple decision checklist" },
      {
        type: "ol",
        items: [
          "Does the image need transparency? If yes, rule out JPG.",
          "Is it a photograph or a graphic? Photos favour lossy WebP or JPG; graphics favour PNG or lossless WebP.",
          "Where will it be used? For websites, prefer WebP. For email, documents, print and older software, prefer JPG or PNG.",
          "Is it larger than its display size? Resize it to the dimensions it will actually be shown at.",
          "Compare the output. Look at the result at 100 percent zoom and choose the smallest file that still looks good.",
        ],
      },
      {
        type: "p",
        text: "There is no single best image format, only the best one for a particular image and destination. Once you know what JPG, PNG and WebP are each good at, the choice usually takes seconds, and the payoff is faster pages, cleaner graphics and fewer compatibility headaches.",
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 2. Compress images for faster websites
  // ─────────────────────────────────────────────────────────────
  {
    slug: "compress-images-for-faster-websites",
    title: "How to Compress Images for Faster Websites and Better Core Web Vitals",
    metaTitle: "How to Compress Images for Faster Websites",
    metaDescription:
      "A practical workflow for faster pages: resize, compress at quality 70–85, use WebP, set width and height, serve responsive sizes and lazy-load the right images.",
    category: "Web Performance",
    readMinutes: 6,
    published: "2026-11-11",
    updated: "2026-12-01",
    excerpt:
      "Images are often the heaviest part of a web page. Here is a step-by-step workflow for shrinking them and marking them up so they help, rather than hurt, your Core Web Vitals.",
    relatedTools: ["image-compressor", "image-resizer", "jpg-to-webp", "png-to-webp"],
    body: [
      {
        type: "p",
        text: "On many websites, images account for more downloaded bytes than scripts, stylesheets and fonts combined. That makes them one of the easiest places to win back speed. Faster images improve the experience for visitors on slow mobile connections, and they directly influence Core Web Vitals, the set of user-experience metrics Google uses as one of many signals in search. This guide covers what to do to the image files themselves and how to place them in your HTML so the browser can load them efficiently.",
      },
      { type: "h2", text: "How images affect Core Web Vitals" },
      {
        type: "p",
        text: "Two of the three Core Web Vitals are strongly tied to images.",
      },
      {
        type: "ul",
        items: [
          "Largest Contentful Paint (LCP) measures how long it takes for the biggest visible element to render. On most pages that element is a hero image, a banner or a large product photo. Google considers an LCP of 2.5 seconds or less to be good.",
          "Cumulative Layout Shift (CLS) measures how much content jumps around while a page loads. Images without reserved space are a classic cause: text renders, then an image arrives and pushes everything down. A CLS score of 0.1 or less is considered good.",
        ],
      },
      {
        type: "p",
        text: "The third metric, Interaction to Next Paint, is mostly about JavaScript, although very heavy pages can still slow down interactions on low-end phones. Fixing image weight and layout handles the bulk of image-related problems.",
      },
      { type: "h2", text: "Step 1: Resize to the size you actually display" },
      {
        type: "p",
        text: "The biggest saving almost always comes from resizing, not from the compression setting. A modern phone camera produces images around 4000 pixels wide, while a blog content column might be 700 to 800 pixels wide. Serving the original means the browser downloads many times more pixels than it can show and then throws them away.",
      },
      {
        type: "p",
        text: "A good rule is to export images at about twice their largest displayed width, which keeps them sharp on high-density (retina) screens without going overboard. For a 750-pixel column, a 1500-pixel-wide image is plenty. Image Cook's Image Resizer lets you set an exact width with the aspect ratio locked, and its high-quality smoothing option helps large reductions stay crisp rather than jagged.",
      },
      { type: "h2", text: "Step 2: Compress in the 70–85 quality range" },
      {
        type: "p",
        text: "Lossy formats like JPG and WebP have a quality setting, usually on a 0 to 100 scale. The relationship between quality and file size is not linear. Dropping from 100 to around 85 often removes a large chunk of the file with no visible change, while going below about 60 starts to show smudging, banding in skies and blocky edges.",
      },
      {
        type: "p",
        text: "For most photographs on the web, a quality somewhere between 70 and 85 is the sweet spot. Busy, detailed scenes hide compression well and can go lower; images with smooth gradients, skin tones or fine text may need to stay toward the top of the range. The only reliable test is to look: compare the compressed image with the original at 100 percent zoom on the kind of screen your visitors use.",
      },
      {
        type: "tip",
        text: "In Image Cook's Image Compressor, the quality slider starts at 75 and you can also set a maximum width or height in the same step. Run a few images at 75, 80 and 85 and compare the before and after sizes it reports to find the lowest setting your eye accepts, then apply it to the whole batch.",
      },
      { type: "h2", text: "Step 3: Prefer WebP for photos and graphics" },
      {
        type: "p",
        text: "WebP generally produces smaller files than JPG at similar visual quality, and it supports transparency, so it can also replace many PNGs. Every current major browser displays it. If your platform accepts WebP uploads, converting with JPG to WebP or PNG to WebP is one of the simplest wins available.",
      },
      {
        type: "p",
        text: "One honest caveat about PNG: re-saving a PNG as PNG does not shrink it much in a browser-based tool, because the format is lossless. Real PNG savings come from resizing, or from converting to WebP or, for photos without transparency, to JPG.",
      },
      {
        type: "table",
        rows: [
          ["Image type", "Recommended format", "Suggested starting quality"],
          ["Hero or banner photo", "WebP (JPG fallback if needed)", "75–85"],
          ["Blog or product photo", "WebP or JPG", "70–80"],
          ["Thumbnail", "WebP or JPG", "65–75"],
          ["Logo or icon", "SVG, or PNG / lossless WebP", "Lossless"],
          ["Screenshot with text", "PNG or lossless WebP", "Lossless or 85+"],
        ],
      },
      { type: "h2", text: "Step 4: Always set width and height" },
      {
        type: "p",
        text: "To prevent layout shift, the browser needs to know an image's proportions before the file arrives. Add width and height attributes to every img element that match the image's intrinsic pixel size, for example width=\"1500\" height=\"1000\". Modern browsers use those values to calculate the aspect ratio and reserve the right amount of space, even if your CSS then scales the image to fit its container with max-width: 100% and height: auto.",
      },
      {
        type: "p",
        text: "For images sized entirely by CSS, such as background images or elements in a grid, the aspect-ratio CSS property does the same job. Either way, the goal is that nothing on the page moves when the image finishes loading.",
      },
      { type: "h2", text: "Step 5: Serve responsive sizes" },
      {
        type: "p",
        text: "A phone with a 400-pixel-wide screen does not need the same file as a 27-inch monitor. The srcset and sizes attributes let you offer several widths of the same image and let the browser pick the most appropriate one. A typical set might include 480, 800, 1200 and 1600 pixel versions. The sizes attribute tells the browser how wide the image will be displayed at different viewport widths so it can choose before layout is complete.",
      },
      {
        type: "p",
        text: "Creating the variants is easy with a batch resizer: export the same source at each width, keep consistent file names such as photo-800.webp and photo-1200.webp, and reference them in srcset. Many site builders and frameworks generate these automatically, but they still benefit from a well-compressed, sensibly sized source image.",
      },
      { type: "h2", text: "Step 6: Lazy-load below the fold, not above it" },
      {
        type: "p",
        text: "Adding loading=\"lazy\" to an img tag tells the browser to wait until the image is close to the viewport before downloading it. That saves bandwidth on long pages and lets important resources load first. It is a good default for images further down the page.",
      },
      {
        type: "p",
        text: "The common mistake is lazy-loading the hero image. Because lazy images are deliberately delayed, doing this to your LCP element usually makes LCP worse. Load the main above-the-fold image normally, and consider adding fetchpriority=\"high\" to it so the browser treats it as urgent.",
      },
      { type: "h2", text: "A quick pre-publish checklist" },
      {
        type: "ol",
        items: [
          "Resize each image to roughly twice its largest display width.",
          "Convert photos to WebP where your platform supports it.",
          "Compress at a quality between 70 and 85, checking the result visually.",
          "Add width and height attributes, or an aspect-ratio rule, to every image.",
          "Provide responsive sizes with srcset and sizes for large images.",
          "Lazy-load images below the fold; never lazy-load the LCP image.",
          "Test the page with a tool such as Lighthouse or PageSpeed Insights and check which element is reported as the LCP.",
        ],
      },
      { type: "h2", text: "Keep the originals" },
      {
        type: "p",
        text: "Compression is a one-way process for lossy formats. Always keep the full-resolution originals somewhere safe and export web versions from them. If you later redesign the site with a wider layout, or a better format becomes widely supported, you can regenerate everything from clean sources instead of re-compressing already compressed files.",
      },
      {
        type: "p",
        text: "Because Image Cook processes files locally in your browser, you can run through this workflow on unpublished product shots or client photos without uploading them to a third-party server. Resize, compress and convert in a few passes, and your pages will be lighter, steadier and quicker to show their most important content.",
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 3. SVG vs PNG
  // ─────────────────────────────────────────────────────────────
  {
    slug: "svg-vs-png-when-to-rasterize",
    title: "SVG vs PNG: When to Keep Vectors and When to Rasterize",
    metaTitle: "SVG vs PNG: When to Keep Vectors or Rasterize",
    metaDescription:
      "Know when an SVG is the right file and when you need a PNG instead, plus which scale factor to export at for retina screens, email, Office and social posts.",
    category: "Image Optimization",
    readMinutes: 5,
    published: "2026-11-18",
    updated: "2026-12-01",
    excerpt:
      "SVG stays sharp at any size, but plenty of places cannot display it. Learn when to keep a vector, when to export a PNG, and what resolution to choose when you do.",
    relatedTools: ["svg-to-png", "svg-to-jpg", "svg-to-webp", "image-resizer"],
    body: [
      {
        type: "p",
        text: "SVG files are a favourite of designers and developers: one small file that looks perfectly sharp on a phone, a 4K monitor or a projector. Yet sooner or later you will try to upload a logo somewhere and see a message saying the file type is not supported. Knowing when to keep a graphic as SVG and when to convert it into a PNG, and at what size, saves a lot of blurry logos and frustrated uploads.",
      },
      { type: "h2", text: "Vector versus raster in plain terms" },
      {
        type: "p",
        text: "An SVG (Scalable Vector Graphics) file is a set of instructions: draw a circle here, fill this path with that colour, place this text in this font. Because the image is drawn fresh every time it is displayed, it can be scaled to any size without losing quality. SVG is actually a text format based on XML, so simple icons are often only a few kilobytes.",
      },
      {
        type: "p",
        text: "A PNG is a raster image, a fixed grid of pixels. It looks perfect at its native size, but if you enlarge it beyond that, the software has to invent pixels and the edges turn soft or jagged. Converting an SVG to PNG is called rasterizing: you choose a pixel size and the vector drawing is rendered into that grid once.",
      },
      { type: "h2", text: "When to keep the SVG" },
      {
        type: "ul",
        items: [
          "Logos, icons and illustrations on your own website. Browsers render SVG natively, it stays sharp on every screen density, and it can be styled or animated with CSS.",
          "Interface graphics that appear at several sizes, such as a logo used in both a header and a footer.",
          "Simple charts and diagrams where crisp lines and readable labels matter.",
          "Your master artwork. Even if you export PNGs for other uses, keep the SVG or the original design file as the source of truth.",
        ],
      },
      {
        type: "p",
        text: "SVG is a poor fit for photographs or highly detailed artwork with thousands of gradients and textures. Those files can become larger and slower to render than an equivalent raster image, and they rarely benefit from being vectors in the first place.",
      },
      { type: "h2", text: "When you need to rasterize" },
      { type: "h3", text: "Email" },
      {
        type: "p",
        text: "SVG support across email clients is inconsistent, and several widely used clients, including Gmail and desktop Outlook, do not display SVG images reliably. For email signatures, newsletters and transactional emails, use PNG, or JPG for photographic content. Export at twice the displayed size and set the display width in the HTML so the image looks crisp on high-density screens.",
      },
      { type: "h3", text: "Microsoft Office and other documents" },
      {
        type: "p",
        text: "Recent versions of Microsoft 365 can insert SVG files into Word and PowerPoint, but older versions of Office, many PDF workflows and plenty of other document tools cannot. If a file will be shared with people whose software you do not control, a PNG is the safer choice. For slides, a PNG that is around 2000 pixels on its longest side usually looks sharp even when projected.",
      },
      { type: "h3", text: "Social media and link previews" },
      {
        type: "p",
        text: "Social platforms generally expect JPG, PNG or sometimes WebP uploads for posts, profile pictures and cover images, and Open Graph preview images for shared links should also be raster files. Rasterize the SVG to the size the platform recommends, often 1080 pixels wide for posts or 1200 by 630 pixels for link previews.",
      },
      { type: "h3", text: "Upload forms, marketplaces and app stores" },
      {
        type: "p",
        text: "Many content management systems, e-commerce platforms and online forms block SVG uploads entirely. That is partly a security measure, because SVG files can contain scripts. In these cases you have no choice but to supply a PNG, JPG or WebP.",
      },
      { type: "h2", text: "Choosing the right scale factor" },
      {
        type: "p",
        text: "Every SVG has an intrinsic size defined by its width, height or viewBox, for example 200 by 60 pixels for a logo. Rasterizing at 1x produces exactly that many pixels. On standard screens that is fine, but on retina and other high-density displays, each CSS pixel is drawn with two or three physical pixels, so a 1x image looks noticeably soft.",
      },
      {
        type: "table",
        rows: [
          ["Destination", "Suggested scale", "Why"],
          ["Standard-density screens only", "1x", "Matches display size exactly"],
          ["Websites and apps (retina laptops, most phones)", "2x", "Sharp on high-density screens with modest file size"],
          ["Very high-density phones, zoomable graphics", "3x", "Extra detail for 3x displays and pinch-zoom"],
          ["Email signatures and newsletters", "2x", "Crisp on retina, small enough for inboxes"],
          ["Slides, documents, posters", "3x–4x", "Room for enlargement and projection"],
          ["Social posts and link previews", "Whatever reaches the target width", "Platforms resize to their own dimensions"],
        ],
      },
      {
        type: "tip",
        text: "When you rasterize at 2x, still display the image at its 1x size. A 400 by 120 pixel PNG made from a 200 by 60 logo should be shown with width=\"200\" in HTML or scaled to the same physical size in a document. That is what makes it look sharp rather than just big.",
      },
      { type: "h2", text: "PNG, JPG or WebP for the rasterized file?" },
      {
        type: "ul",
        items: [
          "PNG is the default for logos and icons. It is lossless and keeps transparent backgrounds, so the graphic can sit on any colour.",
          "WebP also keeps transparency and is usually smaller, which makes it a good choice for websites where every kilobyte counts.",
          "JPG is useful only when the destination refuses transparency or needs a solid background, such as some profile picture uploads or print services. Choose the background colour deliberately rather than accepting a default black or white.",
        ],
      },
      { type: "h2", text: "How to rasterize an SVG with Image Cook" },
      {
        type: "p",
        text: "Image Cook's SVG to PNG tool renders your SVG directly in the browser, so the file never leaves your device. Drop in one or several SVGs, pick a scale factor from 1x to 4x, and download each PNG individually or all of them as a ZIP. The output is capped at 8192 pixels per side, which is far more than most uses require.",
      },
      {
        type: "p",
        text: "SVG to WebP works the same way and keeps transparency in a smaller file. SVG to JPG adds a background colour picker so transparent areas become the colour you choose. If you need an exact pixel width that does not line up neatly with a scale factor, rasterize at a scale slightly above your target and then use the Image Resizer to bring it down to the precise dimensions with the aspect ratio locked.",
      },
      { type: "h2", text: "Things that can go wrong" },
      {
        type: "ul",
        items: [
          "Missing fonts. If an SVG references a font that is not installed or embedded, the text may render in a fallback font. Converting text to outlines in your design software before exporting avoids this.",
          "Linked external images. SVGs that point to images hosted elsewhere may not render those parts in a browser-based converter. Embed them in the file first.",
          "No defined size. An SVG without width, height or a viewBox may render at an unexpected size. Open it in a text editor and check the root svg element.",
          "Upscaling a PNG later. If you need a bigger version, go back to the SVG and rasterize again rather than enlarging an existing PNG.",
        ],
      },
      {
        type: "p",
        text: "The simple principle is to keep vectors as long as the destination understands them, and rasterize only at the last step, at the right scale for where the image is going. Hold on to the original SVG and you can always produce a fresh, sharp PNG for the next request.",
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // 4. Resize images for social media
  // ─────────────────────────────────────────────────────────────
  {
    slug: "resize-images-for-social-media",
    title: "How to Resize Images for Social Media Without Distortion",
    metaTitle: "Resize Images for Social Media Without Distortion",
    metaDescription:
      "Common image sizes for square, portrait and story posts, YouTube thumbnails and link previews, plus how to crop and resize so photos never look stretched.",
    category: "Image Optimization",
    readMinutes: 5,
    published: "2026-11-25",
    updated: "2026-12-01",
    excerpt:
      "A practical reference for widely used social media image sizes and aspect ratios, and a step-by-step method for resizing photos so they stay sharp and never look stretched.",
    relatedTools: ["image-resizer", "image-compressor", "png-to-jpg", "webp-to-jpg"],
    body: [
      {
        type: "p",
        text: "Upload a photo at the wrong shape and a social platform will crop it for you, often cutting off a head, a product or the last word of a headline. Upload it at the wrong size and it may be recompressed until it looks soft. Getting dimensions right before you post gives you control over what people actually see. This guide lists widely used sizes and explains how to resize without stretching or squashing your images.",
      },
      {
        type: "tip",
        text: "Platforms change their layouts and recommended sizes from time to time. The dimensions below are widely used and work well at the time of writing, but always check the platform's current help pages before preparing a large campaign or paid ad.",
      },
      { type: "h2", text: "Aspect ratio matters more than pixel size" },
      {
        type: "p",
        text: "The aspect ratio is the relationship between width and height, such as 1:1 for a square or 16:9 for a widescreen video frame. Platforms display images in slots with a particular aspect ratio. If your image has the same ratio, it fills the slot neatly. If it does not, the platform will crop it, add bars, or in the worst case stretch it.",
      },
      {
        type: "p",
        text: "Pixel dimensions mainly control sharpness and file size. Most platforms resize uploads to their own display sizes, so going far beyond the recommended dimensions gains nothing and can make the platform's compression more aggressive. Going below them can make images look blurry on high-density phone screens.",
      },
      { type: "h2", text: "Widely used social image sizes" },
      {
        type: "table",
        rows: [
          ["Placement", "Common size (pixels)", "Aspect ratio"],
          ["Square feed post", "1080 × 1080", "1:1"],
          ["Portrait feed post", "1080 × 1350", "4:5"],
          ["Stories, Reels, Shorts and other full-screen vertical formats", "1080 × 1920", "9:16"],
          ["YouTube video thumbnail", "1280 × 720", "16:9"],
          ["Link preview / Open Graph image", "1200 × 630", "About 1.91:1"],
          ["Landscape post on most feeds", "1200 × 675 or 1600 × 900", "16:9"],
          ["Tall pin-style image", "1000 × 1500", "2:3"],
        ],
      },
      { type: "h3", text: "Square and portrait feed posts" },
      {
        type: "p",
        text: "On photo-centric feeds, 1080 pixels wide is the long-standing standard. A 1080 by 1080 square is the safest all-round choice, while a 1080 by 1350 portrait image takes up more vertical space in a scrolling feed, which can make it more noticeable. Profile grids on some platforms show a cropped preview of each post, so keep the main subject near the centre.",
      },
      { type: "h3", text: "Stories and vertical video covers" },
      {
        type: "p",
        text: "Full-screen vertical formats use 1080 by 1920. The top and bottom of the screen are usually covered by profile names, captions, buttons and reply bars, so keep text and faces within the middle area. A margin of roughly 250 pixels at the top and bottom is a common safety zone.",
      },
      { type: "h3", text: "YouTube thumbnails" },
      {
        type: "p",
        text: "A 1280 by 720 image at 16:9 matches the video player shape and is the size most creators use. YouTube has historically set an upload limit of a couple of megabytes for custom thumbnails, so a well-compressed JPG is the practical format. Remember that thumbnails are often seen very small on phones: bold, short text reads better than detailed captions.",
      },
      { type: "h3", text: "Link previews and Open Graph images" },
      {
        type: "p",
        text: "When you share a web page, most social networks and messaging apps build a preview card from the page's Open Graph image. A 1200 by 630 image is widely recommended and displays well across platforms. Some apps crop these previews to a square or a narrower shape, so keep the essential content centred and avoid putting text right at the edges.",
      },
      { type: "h2", text: "Why images get distorted" },
      {
        type: "p",
        text: "Distortion happens when you force an image into a new aspect ratio by changing the width and height independently. A 4000 by 3000 photo (4:3) resized directly to 1080 by 1080 (1:1) without cropping is squashed horizontally: circles become ovals and faces look thinner. The fix is always the same. Change the shape by cropping, then change the size by resizing with the aspect ratio locked.",
      },
      { type: "h2", text: "Step-by-step: resize without distortion" },
      {
        type: "ol",
        items: [
          "Pick the target. Decide on the placement and note both its pixel size and its aspect ratio.",
          "Crop to the right shape first. Use your phone's built-in photo editor or any image editor with an aspect-ratio crop, choose 1:1, 4:5, 9:16 or 16:9, and frame the subject. Cropping is where you decide what stays in the picture.",
          "Resize with the aspect ratio locked. Open the cropped image in Image Cook's Image Resizer, keep the lock enabled and enter the target width. The height follows automatically and will match the target if the crop was correct.",
          "Use high-quality smoothing for big reductions. Shrinking a large camera photo down to 1080 pixels in one step can produce jagged edges; the resizer's high-quality option resamples in stages for a cleaner result.",
          "Choose the output format. JPG is the most widely accepted for photos. PNG suits graphics with text or flat colours. Some platforms convert everything on upload anyway.",
          "Check file size. If the platform has an upload limit, run the result through the Image Compressor at a quality of around 80 to 85 and compare.",
        ],
      },
      {
        type: "p",
        text: "If your source image is already the right shape, for example a square graphic made in a design tool, you can skip cropping and go straight to resizing. The Image Resizer includes presets for common sizes such as 1080 by 1080 and 1280 by 720 to save typing, and it can process a whole batch at once.",
      },
      { type: "h2", text: "When you cannot crop without losing something" },
      {
        type: "p",
        text: "Sometimes a wide group photo simply will not fit in a tall story without cutting people out. In that case, place the image on a canvas of the target shape in an editor and fill the remaining space with a solid colour, a blurred copy of the photo or a simple design element. This letterboxing keeps the whole picture visible and undistorted.",
      },
      { type: "h2", text: "Quality tips for sharper social images" },
      {
        type: "ul",
        items: [
          "Start from the largest original you have. Downscaling keeps detail; upscaling a small image cannot add it back.",
          "Avoid repeatedly saving the same JPG. Export from the original each time you need a new size.",
          "Upload at or near the recommended size so the platform does less resizing of its own.",
          "Make text large and high-contrast. Many people will see your image at a fraction of its real size.",
          "Convert WebP files to JPG if a platform rejects them. Image Cook's WebP to JPG tool does this in the browser.",
          "Remember that converting or resizing in Image Cook drops EXIF metadata, which removes details such as camera information or GPS location before you share.",
        ],
      },
      { type: "h2", text: "Build a small template set" },
      {
        type: "p",
        text: "If you post regularly, create one blank template for each shape you use, typically square, portrait, vertical and widescreen, with safe zones marked. Design inside those templates, export at the matching size, and resizing becomes a quick final step rather than a repair job.",
      },
      {
        type: "p",
        text: "The dimensions will keep shifting a little as platforms redesign their apps, but the method does not change: get the shape right by cropping, get the size right by resizing with a locked ratio, and keep the important content away from the edges. Do that and your images will look intentional wherever they appear.",
      },
    ],
  },
];
