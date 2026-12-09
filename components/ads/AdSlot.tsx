"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { AD_PLACEMENTS, ADSENSE_CLIENT, adsEnabled, type AdPlacement } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const SHOW_FROM: Record<string, string> = { md: "hidden md:block", lg: "hidden lg:block", "2xl": "hidden 2xl:block" };

/**
 * Core responsive AdSense unit, driven entirely by `lib/ads.ts`.
 * - Production: renders nothing until a publisher ID and this placement's slot ID are set.
 * - Development: a dashed, clearly-labelled outline of the reserved space (not a fake ad).
 * - Always labelled "Advertisement"; height is reserved up-front to prevent layout shift.
 * - Only requests an ad when the slot is actually visible (avoids zero-width errors on
 *   placements hidden at the current breakpoint).
 */
export function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  const cfg = AD_PLACEMENTS[placement];
  const ready = adsEnabled() && cfg.enabled && Boolean(cfg.slot);
  const pathname = usePathname();
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!ready || !el || el.getAttribute("data-adsbygoogle-status")) return;
    if (el.offsetWidth === 0) return; // hidden at this screen size
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blocked or script not ready — fail silently, the page works without ads */
    }
  }, [ready, pathname]);

  if (!cfg.enabled) return null;
  const visibility = `${cfg.showFrom ? SHOW_FROM[cfg.showFrom] : ""} ${cfg.hideFrom === "lg" ? "lg:hidden" : ""}`;
  const reserve = {
    "--ad-h-m": `${cfg.minHeight.mobile}px`,
    "--ad-h-d": `${cfg.minHeight.desktop}px`,
  } as CSSProperties;

  if (!ready) {
    if (process.env.NODE_ENV !== "development") return null;
    return (
      <div
        data-ad-placeholder={placement}
        className={`${visibility} ${className}`}
        style={reserve}
        aria-hidden="true"
      >
        <div className="flex min-h-[max(var(--ad-h-m),90px)] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-white/60 px-3 text-center font-mono text-[0.65rem] uppercase tracking-wider text-slate-400 md:min-h-[max(var(--ad-h-d),90px)]">
          <span>Ad placeholder · {placement}</span>
          <span className="normal-case tracking-normal">{cfg.description}</span>
        </div>
      </div>
    );
  }

  return (
    <aside aria-label="Advertisement" data-ad-placement={placement} className={`ad-container ${visibility} ${className}`} style={reserve}>
      <p className="mb-1 text-center text-[0.65rem] uppercase tracking-[0.14em] text-slate-400">Advertisement</p>
      <div className="min-h-[var(--ad-h-m)] md:min-h-[var(--ad-h-d)]">
        <ins
          key={pathname}
          ref={ref}
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={cfg.slot}
          data-ad-format={cfg.format}
          data-full-width-responsive={cfg.format === "vertical" ? "false" : "true"}
        />
      </div>
    </aside>
  );
}

/**
 * Vertical rails on very wide screens, outside the content column (homepage only).
 * Deliberately not sticky: they scroll with the page, never follow the reader or float over content.
 */
export function AdRails() {
  const cfg = AD_PLACEMENTS.sidebar;
  const ready = adsEnabled() && cfg.enabled && Boolean(cfg.slot);
  if (!ready && process.env.NODE_ENV !== "development") return null;
  return (
    <>
      <div className="pointer-events-none absolute inset-y-0 left-4 hidden w-[160px] 2xl:block">
        <div className="pointer-events-auto pt-24">
          <AdSlot placement="sidebar" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-4 hidden w-[160px] 2xl:block">
        <div className="pointer-events-auto pt-24">
          <AdSlot placement="sidebar" />
        </div>
      </div>
    </>
  );
}
