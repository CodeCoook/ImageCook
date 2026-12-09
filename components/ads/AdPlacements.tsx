"use client";

import type { AdPlacement } from "@/lib/ads";
import { AdSlot } from "./AdSlot";

/**
 * Layout wrappers around <AdSlot>. Each one bakes in the spacing that keeps the ad clearly
 * separated from surrounding content and controls, so pages can't accidentally place an ad
 * flush against a button.
 */

/** Generic full-width responsive unit inside the page container. */
export function ResponsiveAd({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  return (
    // Margins live on the slot itself, so an unconfigured slot leaves no empty gap.
    <div className="container-page">
      <AdSlot placement={placement} className={`mx-auto max-w-4xl ${className}`} />
    </div>
  );
}

const TOOL_POSITION: Record<"top" | "content" | "bottom" | "sidebar" | "article", { placement: AdPlacement; container: boolean; cls: string }> = {
  // Above the tool card: tablet/desktop only, with ~48px clear space before the card.
  top: { placement: "toolTop", container: false, cls: "mx-auto mt-10 mb-4 max-w-4xl" },
  // Below the tool card and its privacy note: at least 48px from any tool button.
  content: { placement: "toolContent", container: true, cls: "mx-auto mt-12 mb-2 max-w-4xl" },
  // After the instructions/FAQ.
  bottom: { placement: "toolBottom", container: true, cls: "mx-auto my-6 max-w-4xl" },
  // In the article sidebar, under the formats card (not sticky).
  sidebar: { placement: "toolSidebar", container: false, cls: "pt-2" },
  // Inside the explanatory article, between two sections (below 1024px, where the sidebar is hidden).
  article: { placement: "toolArticle", container: false, cls: "my-10" },
};

export function ToolPageAd({ position }: { position: keyof typeof TOOL_POSITION }) {
  const { placement, container, cls } = TOOL_POSITION[position];
  const slot = <AdSlot placement={placement} className={cls} />;
  return container ? <div className="container-page">{slot}</div> : slot;
}

/** Ads between editorial sections (homepage, directory, guides). */
export function ContentAd({ placement, className = "" }: { placement: Extract<AdPlacement, "homeTop" | "homeMid" | "homeBottom" | "directory" | "article" | "articleTop" | "articleEnd">; className?: string }) {
  return <AdSlot placement={placement} className={className} />;
}
