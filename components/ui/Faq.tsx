import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/data/types";

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {items.map((item, i) => (
        <details key={i} className="group" {...(i === 0 ? { open: true } : {})}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            <h3 className="text-[0.98rem]">{item.q}</h3>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 leading-relaxed text-[0.95rem] text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
