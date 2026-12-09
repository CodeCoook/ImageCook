/**
 * The public origin used for canonical URLs, the sitemap, robots.txt and social images.
 * Set NEXT_PUBLIC_SITE_URL (e.g. https://www.example.com) before building for production;
 * no domain is hard-coded here. Trailing slashes are removed so every URL has one form.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  // Hosting platforms that expose the production origin at build time.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  if (process.env.NETLIFY === "true" && process.env.URL) return process.env.URL.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production" && typeof window === "undefined" && !warned) {
    warned = true;
    console.warn(
      "\n⚠ NEXT_PUBLIC_SITE_URL is not set. Canonical URLs and Open Graph images will point to http://localhost:3000, and the sitemap will be empty.\n" +
        "  Set it to your production domain (see .env.example) before deploying.\n",
    );
  }
  return "http://localhost:3000";
}
let warned = false;

const SITE_URL = resolveSiteUrl();

/**
 * False when a production build has no real domain (it fell back to localhost). The sitemap and
 * robots.txt then leave out absolute URLs instead of publishing localhost addresses.
 */
export const SITE_URL_CONFIGURED = !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(SITE_URL) || process.env.NODE_ENV !== "production";

export const SITE = {
  name: "Image Cook",
  tagline: "Image & PDF tools that run in your browser",
  description:
    "Image Cook is a free set of image and PDF tools — convert, compress, resize, merge, split, sign and protect files directly in your browser, without uploading them.",
  url: SITE_URL,
  /** Set NEXT_PUBLIC_CONTACT_EMAIL before launch. Never hard-code a fake address. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  locale: "en_US",
  /** Date the legal pages were last reviewed. Update when you edit them. */
  legalUpdated: "2026-12-02",
  launchYear: 2026,
} as const;

/** Absolute URL for a site path. The homepage is the bare origin (no trailing slash), matching Next's canonical tag. */
export function absoluteUrl(path = "/"): string {
  if (path === "/" || path === "") return SITE.url;
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
