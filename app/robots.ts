import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL_CONFIGURED } from "@/lib/site";

/**
 * Every public page is crawlable, and nothing is blocked by default.
 * - /_next/ (CSS, JS, fonts) and /og/, /brand/ and the icons stay open, because Google needs them to
 *   render pages and show images.
 * - The site has no API, login, admin or account routes to hide. The 404 page carries its own noindex.
 * - Duplicates are handled with canonical tags, not Disallow: a blocked URL can't pass on its canonical.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    // Leave out the Sitemap line rather than point at localhost when no production domain is set.
    ...(SITE_URL_CONFIGURED ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
