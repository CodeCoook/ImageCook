"use client";

import { FileText, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { ImageConverter } from "@/components/tools/image/ImageConverter";
import { PDF_TOOLS } from "@/data/tools";
import { PdfToolBrowser } from "./PdfToolBrowser";

type Tab = "image" | "pdf";

export function HomeWorkspace() {
  const [tab, setTab] = useState<Tab>("image");
  const tabBtn = (t: Tab) =>
    `flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition-colors sm:text-[0.95rem] ${
      tab === t ? "bg-white text-ink shadow-card ring-1 ring-line" : "text-slate-600 hover:text-ink"
    }`;
  return (
    <div id="workspace" className="scroll-mt-24 rounded-3xl border border-line bg-white p-2 shadow-lift sm:p-3">
      <div role="tablist" aria-label="Workspace" className="flex gap-1 rounded-2xl bg-slate-100/80 p-1">
        <button role="tab" id="tab-image" aria-controls="panel-image" aria-selected={tab === "image"} type="button" className={tabBtn("image")} onClick={() => setTab("image")}>
          <ImageIcon className={`hidden h-4 w-4 min-[400px]:block ${tab === "image" ? "text-brand" : ""}`} aria-hidden="true" /> Image converter
          <span className="hidden text-xs font-medium text-muted lg:inline">JPG · PNG · WebP · SVG</span>
        </button>
        <button role="tab" id="tab-pdf" aria-controls="panel-pdf" aria-selected={tab === "pdf"} type="button" className={tabBtn("pdf")} onClick={() => setTab("pdf")}>
          <FileText className={`hidden h-4 w-4 min-[400px]:block ${tab === "pdf" ? "text-brand" : ""}`} aria-hidden="true" /> PDF tools
          <span className="hidden rounded-full bg-slate-200/70 px-2 py-0.5 text-xs font-semibold text-slate-600 sm:inline">{PDF_TOOLS.length}</span>
        </button>
      </div>
      <div className="p-3 sm:p-5">
        <div role="tabpanel" id="panel-image" aria-labelledby="tab-image" hidden={tab !== "image"}>
          <ImageConverter showPresets initialFrom="jpg" initialTo="png" />
        </div>
        <div role="tabpanel" id="panel-pdf" aria-labelledby="tab-pdf" hidden={tab !== "pdf"}>
          <PdfToolBrowser />
        </div>
      </div>
    </div>
  );
}
