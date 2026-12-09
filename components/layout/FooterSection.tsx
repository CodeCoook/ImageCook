"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export type FooterLink = { href: string; label: string; strong?: boolean };

/**
 * One footer link group. Below 768px it is a collapsible row (closed by default, so the footer
 * stays short on phones); from 768px up it is a plain always-open column.
 */
export function FooterSection({ title, links, twoColumn = false }: { title: string; links: FooterLink[]; twoColumn?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-line md:border-0">
      {/* Mobile: a full-width 48px tap target. */}
      <h2 className="md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left text-[0.95rem] font-bold text-ink"
        >
          {title}
          <span className={`grid h-7 w-7 place-items-center rounded-full transition-colors ${open ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-600"}`}>
            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </span>
        </button>
      </h2>
      {/* Desktop: a static heading. */}
      <h2 className="mb-3 hidden label-caps !text-ink md:block">{title}</h2>
      <ul
        id={id}
        className={`${open ? "grid" : "hidden"} gap-x-4 pb-3 md:grid md:gap-y-1 md:pb-0 ${twoColumn ? "min-[340px]:grid-cols-2 md:grid-cols-1" : ""}`}
      >
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`flex min-h-11 items-center rounded-md text-[0.94rem] transition-colors hover:text-brand-700 md:min-h-0 md:py-1 md:text-sm ${
                l.strong ? "font-semibold text-brand-700" : "text-muted"
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
