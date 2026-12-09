"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";

/** Slider with a live value, a reset-to-default button and full keyboard support. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  def,
  unit = "",
  hint,
  onChange,
  format,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  def?: number;
  unit?: string;
  hint?: ReactNode;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  disabled?: boolean;
}) {
  const id = useId();
  const changed = def !== undefined && Math.abs(value - def) > 1e-9;
  const shown = format ? format(value) : `${step < 1 ? value.toFixed(step < 0.1 ? 2 : 1) : Math.round(value)}${unit}`;
  return (
    <div className={disabled ? "opacity-50" : ""}>
      <div className="mb-1 flex min-w-0 items-center gap-2">
        <label htmlFor={id} className="min-w-0 flex-1 truncate text-[0.8rem] font-semibold text-ink">
          {label}
        </label>
        <span className="shrink-0 rounded-md bg-brand-50 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-brand-700">{shown}</span>
        {def !== undefined && (
          <button
            type="button"
            onClick={() => onChange(def)}
            disabled={!changed || disabled}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-slate-100 hover:text-ink disabled:invisible"
            aria-label={`Reset ${label}`}
            title={`Reset ${label}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <input
        id={id}
        type="range"
        className="range block h-6 w-full cursor-pointer touch-pan-y"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="mt-0.5 text-xs leading-snug text-muted">{hint}</p>}
    </div>
  );
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function normalizeHex(v: string): string | null {
  const m = v.trim().match(HEX);
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return `#${h.toLowerCase()}`;
}

/** Native colour picker plus a HEX text field that accepts #rgb or #rrggbb. */
export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const id = useId();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = normalizeHex(text) !== null;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[0.8rem] font-semibold text-ink">
        {label}
      </label>
      <div className="flex min-w-0 items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
          aria-label={`${label} picker`}
        />
        <input
          id={id}
          value={text}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value);
            const hex = normalizeHex(e.target.value);
            if (hex) onChange(hex);
          }}
          onBlur={() => setText(value)}
          className={`field min-w-0 flex-1 font-mono uppercase ${valid ? "" : "!border-red-300"}`}
          aria-invalid={!valid}
          aria-label={`${label} HEX value`}
        />
      </div>
    </div>
  );
}

/** Whole-number input that only commits valid values (in range) and restores on blur. */
export function NumberField({
  label,
  value,
  onChange,
  min = 1,
  max = 99999,
  suffix,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block truncate text-[0.8rem] font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          disabled={disabled}
          value={text}
          onChange={(e) => {
            const clean = e.target.value.replace(/[^\d]/g, "").slice(0, 5);
            setText(clean);
            const n = parseInt(clean, 10);
            if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
          }}
          onBlur={() => setText(String(value))}
          className={`field tabular-nums disabled:bg-slate-50 disabled:text-muted ${suffix ? "pr-9" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

export function PanelSection({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h4 className="min-w-0 label-caps">{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Square-ish tile button used for presets and quick actions. */
export function Tile({
  active,
  onClick,
  children,
  label,
  className = "",
  disabled,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      className={`flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-center text-xs font-semibold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        active ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand/30" : "border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50/40"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold text-ink">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs leading-snug text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-brand" : "bg-slate-300"}`}
      >
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}
