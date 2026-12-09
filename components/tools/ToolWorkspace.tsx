"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { Loader2 } from "lucide-react";
import type { ImageFormat } from "@/lib/image";
import type { SourceFormat } from "./image/ImageConverter";
import { ToolContext } from "./shared/ToolContext";

function Loading() {
  return (
    <div className="flex min-h-[280px] items-center justify-center gap-2 text-sm text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden="true" /> Loading tool…
    </div>
  );
}



const ImageConverter = dynamic(() => import("./image/ImageConverter").then((m) => m.ImageConverter), { ssr: false, loading: Loading });
const ImageCompressor = dynamic(() => import("./image/ImageCompressor").then((m) => m.ImageCompressor), { ssr: false, loading: Loading });
const ImageResizer = dynamic(() => import("./image/ImageResizer").then((m) => m.ImageResizer), { ssr: false, loading: Loading });

/** Each PDF tool lives in its own chunk, loaded only on its page. */
const PDF_TOOLS: Record<string, ComponentType> = {
  "merge-pdf": dynamic(() => import("./pdf/MergePdf"), { ssr: false, loading: Loading }),
  "split-pdf": dynamic(() => import("./pdf/SplitPdf"), { ssr: false, loading: Loading }),
  "remove-pages": dynamic(() => import("./pdf/RemovePages"), { ssr: false, loading: Loading }),
  "organize-pages": dynamic(() => import("./pdf/OrganizePages"), { ssr: false, loading: Loading }),
  "scan-to-pdf": dynamic(() => import("./pdf/ScanToPdf"), { ssr: false, loading: Loading }),
  "compress-pdf": dynamic(() => import("./pdf/CompressPdf"), { ssr: false, loading: Loading }),
  "repair-pdf": dynamic(() => import("./pdf/RepairPdf"), { ssr: false, loading: Loading }),
  "ocr-pdf": dynamic(() => import("./pdf/OcrPdf"), { ssr: false, loading: Loading }),
  "jpg-to-pdf": dynamic(() => import("./pdf/JpgToPdf"), { ssr: false, loading: Loading }),
  "word-to-pdf": dynamic(() => import("./pdf/WordToPdf"), { ssr: false, loading: Loading }),
  "powerpoint-to-pdf": dynamic(() => import("./pdf/PowerPointToPdf"), { ssr: false, loading: Loading }),
  "excel-to-pdf": dynamic(() => import("./pdf/ExcelToPdf"), { ssr: false, loading: Loading }),
  "html-to-pdf": dynamic(() => import("./pdf/HtmlToPdf"), { ssr: false, loading: Loading }),
  "pdf-to-jpg": dynamic(() => import("./pdf/PdfToJpg"), { ssr: false, loading: Loading }),
  "pdf-to-word": dynamic(() => import("./pdf/PdfToWord"), { ssr: false, loading: Loading }),
  "pdf-to-powerpoint": dynamic(() => import("./pdf/PdfToPowerPoint"), { ssr: false, loading: Loading }),
  "pdf-to-excel": dynamic(() => import("./pdf/PdfToExcel"), { ssr: false, loading: Loading }),
  "pdf-to-markdown": dynamic(() => import("./pdf/PdfToMarkdown"), { ssr: false, loading: Loading }),
  "rotate-pdf": dynamic(() => import("./pdf/RotatePdf"), { ssr: false, loading: Loading }),
  "page-numbers": dynamic(() => import("./pdf/PageNumbers"), { ssr: false, loading: Loading }),
  "watermark-pdf": dynamic(() => import("./pdf/WatermarkPdf"), { ssr: false, loading: Loading }),
  "crop-pdf": dynamic(() => import("./pdf/CropPdf"), { ssr: false, loading: Loading }),
  "edit-pdf": dynamic(() => import("./pdf/EditPdf"), { ssr: false, loading: Loading }),
  "pdf-forms": dynamic(() => import("./pdf/PdfForms"), { ssr: false, loading: Loading }),
  "unlock-pdf": dynamic(() => import("./pdf/UnlockPdf"), { ssr: false, loading: Loading }),
  "protect-pdf": dynamic(() => import("./pdf/ProtectPdf"), { ssr: false, loading: Loading }),
  "sign-pdf": dynamic(() => import("./pdf/SignPdf"), { ssr: false, loading: Loading }),
  "redact-pdf": dynamic(() => import("./pdf/RedactPdf"), { ssr: false, loading: Loading }),
  "compare-pdf": dynamic(() => import("./pdf/ComparePdf"), { ssr: false, loading: Loading }),
};

const CONVERTER_PAIRS: Record<string, [SourceFormat, ImageFormat]> = {
  "jpg-to-png": ["jpg", "png"],
  "png-to-jpg": ["png", "jpg"],
  "png-to-webp": ["png", "webp"],
  "jpg-to-webp": ["jpg", "webp"],
  "webp-to-jpg": ["webp", "jpg"],
  "webp-to-png": ["webp", "png"],
  "svg-to-png": ["svg", "png"],
  "svg-to-jpg": ["svg", "jpg"],
  "svg-to-webp": ["svg", "webp"],
};

export function ToolWorkspace({ slug }: { slug: string }) {
  return (
    <ToolContext.Provider value={{ slug }}>
      <div id="tool-workspace">
        <ToolBody slug={slug} />
      </div>
    </ToolContext.Provider>
  );
}

function ToolBody({ slug }: { slug: string }) {
  const pair = CONVERTER_PAIRS[slug];
  if (pair) return <ImageConverter initialFrom={pair[0]} initialTo={pair[1]} />;
  if (slug === "image-compressor") return <ImageCompressor />;
  if (slug === "image-resizer") return <ImageResizer />;
  const Tool = PDF_TOOLS[slug];
  if (!Tool) return <p className="text-sm text-muted">This tool is not available.</p>;
  return <Tool />;
}
