import type { Guide } from "./types";
import { GUIDES_A } from "./guides-a";
import { GUIDES_B } from "./guides-b";

/** All guides, newest first. */
export const GUIDES: Guide[] = [...GUIDES_A, ...GUIDES_B].sort((a, b) => b.published.localeCompare(a.published));

export const GUIDE_CATEGORIES = ["Image Optimization", "Web Performance", "PDF Workflows"] as const;

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function guideWordCount(g: Guide): number {
  return g.body.reduce((n, b) => {
    const text = [b.text ?? "", ...(b.items ?? []), ...(b.rows ?? []).flat()].join(" ");
    return n + text.split(/\s+/).filter(Boolean).length;
  }, 0);
}
