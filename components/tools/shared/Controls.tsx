"use client";

import type { ReactNode } from "react";

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
  size = "md",
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  label: string;
  size?: "sm" | "md";
}) {
  return (
    // Options size to their label and grow to fill the row; when a row is full they wrap onto the next
    // row instead of squeezing their text onto two lines.
    <div role="radiogroup" aria-label={label} className="flex w-full flex-wrap gap-1 rounded-xl border border-line bg-slate-100/70 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`inline-flex flex-[1_0_auto] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors ${size === "sm" ? "min-h-8 px-2.5 text-xs" : "min-h-9 px-3 text-sm"} ${
              active ? "bg-white text-brand-700 shadow-sm ring-1 ring-line" : "text-slate-600 hover:bg-white/60 hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function RangeField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix = "",
  hint,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  hint?: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="label !mb-0" htmlFor={id}>
          {label}
        </label>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-ink">
          {value}
          {suffix}
        </span>
      </div>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Toggle({ id, label, checked, onChange, hint }: { id: string; label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-3.5 py-3 hover:border-brand-200">
      <input id={id} type="checkbox" className="check mt-0.5" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function OptionsCard({ title = "Options", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <p className="label-caps mb-4">{title}</p>
      <div className="grid gap-4">{children}</div>
    </div>
  );
}
