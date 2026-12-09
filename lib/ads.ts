/**
 * Central Google AdSense configuration — the single place to manage the publisher ID,
 * ad-unit slot IDs, which placements are switched on, and how each one sizes itself.
 *
 * Nothing is rendered or loaded until NEXT_PUBLIC_ADSENSE_CLIENT is a valid publisher ID
 * and the placement has a slot ID. Add them to `.env.local` (see `.env.example`).
 *
 * Placement rules (enforced by where the components are used, see README):
 * - never inside a tool workspace, notification, permission prompt or result panel;
 * - never directly beside upload, download or other tool controls;
 * - always labelled "Advertisement" and given reserved height to avoid layout shift;
 * - no interstitials, no ads that must be viewed or clicked to use a tool.
 */
export type AdPlacement =
  | "homeTop"
  | "homeMid"
  | "homeBottom"
  | "directory"
  | "toolTop"
  | "toolContent"
  | "toolBottom"
  | "toolSidebar"
  | "toolArticle"
  | "sidebar"
  | "article"
  | "articleTop"
  | "articleEnd";

export type AdFormat = "auto" | "horizontal" | "rectangle" | "vertical";

export interface AdPlacementConfig {
  slot: string;
  /** Switch a placement off without removing its slot ID (NEXT_PUBLIC_AD_DISABLED). */
  enabled: boolean;
  format: AdFormat;
  /** Reserved space in px, so the page doesn't jump when the ad loads. */
  minHeight: { mobile: number; desktop: number };
  /** Hide the placement below this breakpoint (keeps tools above the fold on phones). */
  showFrom?: "md" | "lg" | "2xl";
  /** Hide the placement from this breakpoint up (used where a sidebar unit takes over). */
  hideFrom?: "lg";
  /** Human description used in development placeholders and docs. */
  description: string;
}

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";

const DISABLED = new Set(
  (process.env.NEXT_PUBLIC_AD_DISABLED || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
);

const place = (key: AdPlacement, slot: string | undefined, c: Omit<AdPlacementConfig, "slot" | "enabled">): AdPlacementConfig => ({
  slot: slot || "",
  enabled: !DISABLED.has(key),
  ...c,
});

// NOTE: process.env.NEXT_PUBLIC_* must be referenced literally so Next.js can inline them.
export const AD_PLACEMENTS: Record<AdPlacement, AdPlacementConfig> = {
  homeTop: place("homeTop", process.env.NEXT_PUBLIC_AD_SLOT_HOME_TOP, {
    format: "horizontal",
    minHeight: { mobile: 100, desktop: 90 },
    description: "Home — below the converter workspace",
  }),
  homeMid: place("homeMid", process.env.NEXT_PUBLIC_AD_SLOT_HOME_MID, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Home — between the tool grid and the \"Why Image Cook\" section",
  }),
  homeBottom: place("homeBottom", process.env.NEXT_PUBLIC_AD_SLOT_HOME_BOTTOM, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Home — after the FAQ, before the footer",
  }),
  directory: place("directory", process.env.NEXT_PUBLIC_AD_SLOT_DIRECTORY, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "All-tools directory — between the image and PDF sections",
  }),
  toolTop: place("toolTop", process.env.NEXT_PUBLIC_AD_SLOT_TOOL_TOP, {
    format: "horizontal",
    minHeight: { mobile: 0, desktop: 90 },
    showFrom: "md",
    description: "Tool page — leaderboard above the tool card (tablet/desktop only)",
  }),
  toolContent: place("toolContent", process.env.NEXT_PUBLIC_AD_SLOT_TOOL_CONTENT, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Tool page — below the tool card, visible while a task runs",
  }),
  toolBottom: place("toolBottom", process.env.NEXT_PUBLIC_AD_SLOT_TOOL_BOTTOM, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Tool page — below the instructions and FAQ",
  }),
  toolSidebar: place("toolSidebar", process.env.NEXT_PUBLIC_AD_SLOT_TOOL_SIDEBAR, {
    format: "rectangle",
    minHeight: { mobile: 0, desktop: 250 },
    showFrom: "lg",
    description: "Tool page — sidebar next to the article (desktop only)",
  }),
  toolArticle: place("toolArticle", process.env.NEXT_PUBLIC_AD_SLOT_TOOL_ARTICLE, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    hideFrom: "lg",
    description: "Tool page — inside the explanatory article, after its first section (phones/tablets, where the sidebar is hidden)",
  }),
  sidebar: place("sidebar", process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR, {
    format: "vertical",
    minHeight: { mobile: 0, desktop: 600 },
    showFrom: "2xl",
    description: "Wide screens — vertical rail outside the content column",
  }),
  article: place("article", process.env.NEXT_PUBLIC_AD_SLOT_ARTICLE, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Guides — one in-article unit before a mid-article heading",
  }),
  articleTop: place("articleTop", process.env.NEXT_PUBLIC_AD_SLOT_ARTICLE_TOP, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Guides — after the introduction, before the first section",
  }),
  articleEnd: place("articleEnd", process.env.NEXT_PUBLIC_AD_SLOT_ARTICLE_END, {
    format: "auto",
    minHeight: { mobile: 250, desktop: 250 },
    description: "Guides — after the last section of longer guides (6+ min read)",
  }),
};

/** @deprecated kept for older imports — use AD_PLACEMENTS. */
export const AD_SLOTS: Record<AdPlacement, string> = Object.fromEntries(
  Object.entries(AD_PLACEMENTS).map(([k, v]) => [k, v.slot]),
) as Record<AdPlacement, string>;

export const adsEnabled = (): boolean => /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT);

/** True when this placement would actually serve an ad in production. */
export const placementLive = (p: AdPlacement): boolean => adsEnabled() && AD_PLACEMENTS[p].enabled && Boolean(AD_PLACEMENTS[p].slot);

/** "ca-pub-123" → "pub-123" (format used in ads.txt) */
export const publisherIdForAdsTxt = (): string => ADSENSE_CLIENT.replace(/^ca-/, "");
