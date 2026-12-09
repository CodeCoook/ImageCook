import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { Guide } from "@/data/types";

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

/** `headingLevel` keeps the page outline in order: "h2" where the cards sit directly under the page's h1. */
export function GuideCard({ guide, headingLevel = "h3" }: { guide: Guide; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <Link href={`/blog/${guide.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-colors hover:border-brand-200 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs">
        <span className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">{guide.category}</span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-muted">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {guide.readMinutes} min read
        </span>
      </div>
      <Heading className="mt-4 text-[1.05rem] font-bold leading-snug text-ink group-hover:text-brand-700">{guide.title}</Heading>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{guide.excerpt}</p>
      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-brand-600">
          Read guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <time dateTime={guide.updated} className="text-xs text-muted">{formatDate(guide.updated)}</time>
      </div>
    </Link>
  );
}
