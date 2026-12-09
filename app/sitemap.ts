import type { MetadataRoute } from "next";
import { TOOLS } from "@/data/tools";
import { GUIDES } from "@/data/guides";
import { absoluteUrl, SITE, SITE_URL_CONFIGURED } from "@/lib/site";

/**
 * Every indexable page, listed with exactly the canonical URL its metadata declares: the homepage,
 * the tool directory, every image and PDF tool, the guide index and each guide, and the about,
 * contact and legal pages. Nothing else exists to exclude: there are no API, admin, redirect or
 * paginated routes, and the 404 page is noindex.
 *
 * lastmod is given only where the project tracks a real date (guides, the guide index and the legal
 * pages). A build timestamp would claim every page changed on every deploy. changefreq and priority
 * are left out on purpose: they would be guesses, and Google ignores both.
 *
 * One file is enough. A sitemap index is only needed above 50,000 URLs or 50 MB.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Never publish localhost URLs: a production build without NEXT_PUBLIC_SITE_URL gets an empty sitemap
  // (and a build warning from lib/site.ts) until the domain is set.
  if (!SITE_URL_CONFIGURED) return [];

  const newestGuide = GUIDES.map((g) => g.updated).sort().at(-1);
  return [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/tools") },
    ...TOOLS.map((t) => ({ url: absoluteUrl(`/${t.slug}`) })),
    { url: absoluteUrl("/blog"), lastModified: newestGuide },
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/blog/${g.slug}`), lastModified: g.updated })),
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/contact") },
    ...["/privacy-policy", "/terms", "/disclaimer"].map((path) => ({ url: absoluteUrl(path), lastModified: SITE.legalUpdated })),
  ];
}
