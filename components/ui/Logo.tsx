import Link from "next/link";
import { SITE } from "@/lib/site";

export const BRAND_TAGLINE = "Edit. Transform. Perfect.";

/**
 * The Image Cook wordmark: the brand name set in the site typeface, with no symbol.
 * "Image" is ink (white on dark backgrounds) and "Cook" is brand red. Tight tracking makes it read as one word.
 */
export function Wordmark({ tone = "light", className = "text-[1.3rem]" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`whitespace-nowrap font-extrabold leading-none tracking-[-0.035em] ${tone === "dark" ? "text-white" : "text-ink"} ${className}`}>
      Image<span className={tone === "dark" ? "text-[#FF6B66]" : "text-brand"}>Cook</span>
    </span>
  );
}

/** Brand name linking home. `tagline` adds "Edit. Transform. Perfect." underneath (used in the footer). */
export function Logo({ tagline = false, tone = "light" }: { tagline?: boolean; tone?: "light" | "dark" }) {
  return (
    <Link href="/" className="inline-flex shrink-0 flex-col gap-1.5 rounded-md" aria-label={`${SITE.name} home`}>
      <Wordmark tone={tone} className={tagline ? "text-[1.5rem]" : "text-[1.3rem]"} />
      {tagline && <span className={`text-xs font-medium tracking-wide ${tone === "dark" ? "text-slate-300" : "text-muted"}`}>{BRAND_TAGLINE}</span>}
    </Link>
  );
}
