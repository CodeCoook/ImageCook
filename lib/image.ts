export type ImageFormat = "jpg" | "png" | "webp";

export const MIME: Record<ImageFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const MAX_CANVAS_SIDE = 8192;

export interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

/** Decode any browser-supported image (incl. SVG) into a drawable source. */
export async function loadImage(file: Blob, svgScale = 1): Promise<LoadedImage> {
  const isSvg = file.type === "image/svg+xml" || (file instanceof File && /\.svg$/i.test(file.name));
  if (isSvg) return loadSvg(file, svgScale);

  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      // fall through to <img> decoding (older Safari, unusual files)
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await decodeImg(url);
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

function decodeImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This file could not be decoded as an image. It may be damaged or in an unsupported format."));
    img.src = url;
  });
}

async function loadSvg(file: Blob, scale: number): Promise<LoadedImage> {
  let text = await file.text();
  if (!/<svg[\s>]/i.test(text)) throw new Error("This file does not look like a valid SVG.");
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== "svg" || doc.getElementsByTagName("parsererror").length) {
    throw new Error("The SVG markup could not be parsed.");
  }
  // Work out intrinsic size from width/height or viewBox.
  const num = (v: string | null) => (v && /^[\d.]+(px)?$/.test(v.trim()) ? parseFloat(v) : NaN);
  let w = num(svg.getAttribute("width"));
  let h = num(svg.getAttribute("height"));
  const vb = svg.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  if ((!w || !h) && vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
    if (!w && !h) {
      w = vb[2];
      h = vb[3];
    } else if (!w) w = (h * vb[2]) / vb[3];
    else h = (w * vb[3]) / vb[2];
  }
  if (!w || !h) {
    w = 512;
    h = 512;
  }
  const s = Math.min(scale, MAX_CANVAS_SIDE / Math.max(w, h));
  const outW = Math.max(1, Math.round(w * s));
  const outH = Math.max(1, Math.round(h * s));
  svg.setAttribute("width", String(outW));
  svg.setAttribute("height", String(outH));
  if (!svg.getAttribute("xmlns")) svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  text = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
  try {
    const img = await decodeImg(url);
    return { source: img, width: outW, height: outH, close: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("The SVG could not be rendered. External images or fonts referenced by the SVG are not supported.");
  }
}

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  return c;
}

export function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat, quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) return reject(new Error("Your browser could not encode this image. Try a smaller size or a different format."));
        if (format === "webp" && b.type !== "image/webp") {
          return reject(new Error("This browser cannot create WebP files. Please use a current version of Chrome, Edge, Firefox or Safari 16+."));
        }
        resolve(b);
      },
      MIME[format],
      format === "png" ? undefined : quality,
    );
  });
}

/**
 * Draw an image into a canvas of the target size, using step-down halving for large reductions
 * (noticeably sharper than a single drawImage on most browsers).
 */
export function drawScaled(
  src: LoadedImage,
  targetW: number,
  targetH: number,
  background?: string,
): HTMLCanvasElement {
  targetW = Math.max(1, Math.round(targetW));
  targetH = Math.max(1, Math.round(targetH));
  if (targetW > MAX_CANVAS_SIDE || targetH > MAX_CANVAS_SIDE) {
    throw new Error(`Output is too large. The maximum is ${MAX_CANVAS_SIDE} px per side.`);
  }
  let curSource: CanvasImageSource = src.source;
  let curW = src.width;
  let curH = src.height;
  while (curW / 2 >= targetW && curH / 2 >= targetH) {
    const half = createCanvas(curW / 2, curH / 2);
    const hctx = half.getContext("2d")!;
    hctx.imageSmoothingQuality = "high";
    hctx.drawImage(curSource, 0, 0, half.width, half.height);
    curSource = half;
    curW = half.width;
    curH = half.height;
  }
  const out = createCanvas(targetW, targetH);
  const ctx = out.getContext("2d")!;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(curSource, 0, 0, targetW, targetH);
  return out;
}

export function detectFormat(file: File): ImageFormat | "svg" | null {
  const t = file.type;
  const n = file.name.toLowerCase();
  if (t === "image/jpeg" || /\.jpe?g$/.test(n)) return "jpg";
  if (t === "image/png" || n.endsWith(".png")) return "png";
  if (t === "image/webp" || n.endsWith(".webp")) return "webp";
  if (t === "image/svg+xml" || n.endsWith(".svg")) return "svg";
  return null;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
