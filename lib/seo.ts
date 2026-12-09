import type { Metadata } from "next";
import type { Guide, ToolMeta } from "@/data/types";
import { OG_SIZE, type OgSpec } from "./og";
import { absoluteUrl, SITE } from "./site";

/**
 * Builds the complete metadata for one page: unique title and description, canonical URL,
 * Open Graph (with its own 1200×630 image) and X/Twitter card.
 *
 * `title` is the page title without the brand; the root layout's template appends
 * " | Image Cook". Pass `absoluteTitle` when the title already names the brand.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  og,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
  noIndex = false,
}: {
  title: string;
  absoluteTitle?: boolean;
  description: string;
  path: string;
  og: OgSpec;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const image = { url: absoluteUrl(og.path), width: OG_SIZE.width, height: OG_SIZE.height, alt: og.alt, type: "image/png" };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [image],
      ...(type === "article"
        ? { type: "article", publishedTime, modifiedTime, section, authors: [absoluteUrl("/about")] }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
  };
}

// ── Structured data (JSON-LD). Only facts that are visible on the site: no ratings, reviews, people,
// addresses or prices beyond "free". Types used: Organization + WebSite (every page, via the layout),
// WebApplication (homepage and each tool), BreadcrumbList (components/ui/Breadcrumbs), Article (guides),
// CollectionPage + ItemList (/tools, /blog), AboutPage / ContactPage / WebPage, and FAQPage.
//
// "Organization" here is the Image Cook website as the publisher, described only by its name, URL
// and logo (plus the contact email when one is configured). It claims no company details.

const ORG_ID = `${SITE.url}/#organization`;
const WEBSITE_ID = `${SITE.url}/#website`;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE.name,
        url: absoluteUrl("/"),
        logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png"), width: 512, height: 512 },
        ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        url: absoluteUrl("/"),
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

/** Shared facts for every in-browser tool. WebApplication is the schema.org subtype of SoftwareApplication for web apps. */
const BROWSER_APP = {
  operatingSystem: "Any (runs in a web browser)",
  browserRequirements: "Requires JavaScript and a modern browser",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  inLanguage: "en",
} as const;

/** The whole tool suite, on the homepage. */
export function siteAppJsonLd(tools: Pick<ToolMeta, "name">[]) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${SITE.url}/#app`,
    name: SITE.name,
    url: absoluteUrl("/"),
    description: SITE.description,
    applicationCategory: "MultimediaApplication",
    ...BROWSER_APP,
    featureList: tools.map((t) => t.name),
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
  };
}

/** `features` are the capability headings shown on the tool page. */
export function toolJsonLd(tool: ToolMeta, og: OgSpec, features: string[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${absoluteUrl(`/${tool.slug}`)}#app`,
    name: tool.name,
    url: absoluteUrl(`/${tool.slug}`),
    description: tool.metaDescription,
    image: absoluteUrl(og.path),
    applicationCategory: tool.category === "image" ? "MultimediaApplication" : "BusinessApplication",
    ...BROWSER_APP,
    ...(features.length ? { featureList: features } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORG_ID },
  };
}

export function articleJsonLd(g: Guide, og: OgSpec) {
  const url = absoluteUrl(`/blog/${g.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: g.title,
    description: g.metaDescription,
    image: [absoluteUrl(og.path)],
    datePublished: g.published,
    dateModified: g.updated,
    articleSection: g.category,
    inLanguage: "en",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    // The guides are published by the site itself, not by a named person, so the author is the site.
    author: { "@type": "Organization", name: SITE.name, url: absoluteUrl("/") },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

/** A listing page (tool directory, guide index) with the items it links to. */
export function collectionJsonLd({ path, name, description, items }: { path: string; name: string; description: string; items: { name: string; path: string }[] }) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name,
    description,
    url,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
    },
  };
}

/** A single informational page (about, contact, legal). */
export function webPageJsonLd({ type = "WebPage", path, name, description, dateModified }: { type?: "WebPage" | "AboutPage" | "ContactPage"; path: string; name: string; description: string; dateModified?: string }) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#page`,
    name,
    description,
    url,
    inLanguage: "en",
    ...(dateModified ? { dateModified } : {}),
    isPartOf: { "@id": WEBSITE_ID },
    ...(type === "AboutPage" || type === "ContactPage" ? { about: { "@id": ORG_ID } } : {}),
  };
}

/** Only for questions and answers that are shown on the page itself. */
export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
