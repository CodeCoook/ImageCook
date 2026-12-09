import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { POPULAR_TOOLS } from "@/data/tools";

/** The most-used tools as equal-sized tiles: two per row on phones, four on larger screens. */
export function DirectTools() {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4" aria-label="Popular tools">
      {POPULAR_TOOLS.map((t) => (
        <li key={t.slug}>
          <Link
            href={`/${t.slug}`}
            className="group flex h-full flex-col items-start gap-2.5 rounded-xl border border-line bg-white p-3.5 shadow-card transition-colors hover:border-brand-200 hover:bg-brand-50/40 sm:flex-row sm:items-center sm:gap-3"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
              <ToolIcon name={t.icon} className="h-[1.1rem] w-[1.1rem]" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-snug text-ink">{t.name}</span>
              {t.chip && <span className="mt-0.5 block truncate text-xs text-muted">{t.chip}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
