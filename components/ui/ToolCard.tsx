import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ToolMeta } from "@/data/types";
import { ToolIcon } from "./ToolIcon";

/**
 * Tool link card. Icon on the left, name and a two-line description on the right, so every card
 * in a grid has the same height and the layout is identical on phones and desktops.
 */
export function ToolCard({ tool, headingLevel = "h3" }: { tool: ToolMeta; headingLevel?: "h3" | "h4" }) {
  const H = headingLevel;
  return (
    <Link
      href={`/${tool.slug}`}
      className="group flex h-full items-start gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-card transition-colors duration-150 hover:border-brand-200 hover:bg-brand-50/40 sm:p-5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand transition-colors duration-150 group-hover:bg-brand group-hover:text-white">
        <ToolIcon name={tool.icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <H className="flex items-center gap-1.5 text-[0.98rem] font-bold leading-snug text-ink">
          {tool.name}
          <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
        </H>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{tool.cardDescription}</p>
      </span>
    </Link>
  );
}
