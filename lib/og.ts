/**
 * Social preview (Open Graph / X card) images.
 *
 * Every indexable page has its own 1200×630 PNG in `public/og/`. The images are generated from the
 * specs below by `npm run og` (scripts/generate-og-images.mjs), so the picture, its alt text and the
 * page metadata always come from one place. Re-run `npm run og` after changing a tool name,
 * description or guide title, then commit the PNGs.
 *
 * Imports here must stay relative (no "@/" alias): the generator script loads this file directly.
 */
import { TOOL_GROUPS, TOOLS } from "../data/tools";
import { GUIDES } from "../data/guides";
import type { Guide, ToolMeta } from "../data/types";
import { SITE } from "./site";

export const OG_SIZE = { width: 1200, height: 630 } as const;

export type OgKind = "home" | "page" | "image" | "pdf" | "guide";

export interface OgSpec {
  /** Public path of the PNG, e.g. "/og/tools/merge-pdf.png". */
  path: string;
  kind: OgKind;
  /** Small label above the title. */
  eyebrow: string;
  title: string;
  tagline: string;
  /** lucide icon name (PascalCase), drawn large on the right. */
  icon: string;
  /** Extra icons for the homepage collage. */
  icons?: string[];
  /** "JPG" → "PNG" style chips for converters. */
  formats?: [string, string];
  alt: string;
}

/** Format chips for "X to Y" converters, shown as the file type people recognise. */
const FORMATS: Record<string, string> = {
  JPG: "JPG", PNG: "PNG", WEBP: "WEBP", SVG: "SVG", PDF: "PDF", HTML: "HTML",
  WORD: "DOCX", POWERPOINT: "PPTX", EXCEL: "XLSX", MARKDOWN: "MD",
};

function alt(title: string, tagline: string) {
  return `${SITE.name} — ${title}: ${tagline.replace(/\.$/, "")}`;
}

function spec(s: Omit<OgSpec, "alt"> & { alt?: string }): OgSpec {
  return { ...s, alt: s.alt ?? alt(s.title, s.tagline) };
}

export type PageKey = "home" | "tools" | "blog" | "about" | "contact" | "privacy" | "terms" | "disclaimer";

export const PAGE_OG: Record<PageKey, OgSpec> = {
  home: spec({
    path: "/og/home.png",
    kind: "home",
    eyebrow: "Free online tools",
    title: "Free Image & PDF Tools",
    tagline: "Convert, compress, resize, merge, sign and protect files right in your browser.",
    icon: "Scaling",
    icons: ["Scaling", "Minimize2", "Combine", "Signature"],
  }),
  tools: spec({
    path: "/og/tools.png",
    kind: "page",
    eyebrow: "Tool directory",
    title: "All Image & PDF Tools",
    tagline: `${TOOLS.length} free tools to convert, compress, edit and secure files in your browser.`,
    icon: "LayoutGrid",
  }),
  blog: spec({
    path: "/og/blog.png",
    kind: "page",
    eyebrow: "Guides",
    title: "Image & PDF Guides",
    tagline: "Practical how-tos on image formats, compression, PDFs and document privacy.",
    icon: "BookOpen",
  }),
  about: spec({
    path: "/og/about.png",
    kind: "page",
    eyebrow: "About",
    title: "About Image Cook",
    tagline: "Everyday file tools built around one idea: your files stay on your device.",
    icon: "Info",
  }),
  contact: spec({
    path: "/og/contact.png",
    kind: "page",
    eyebrow: "Contact",
    title: "Contact Us",
    tagline: "Questions, bug reports, format requests and feedback are all welcome.",
    icon: "Mail",
  }),
  privacy: spec({
    path: "/og/privacy-policy.png",
    kind: "page",
    eyebrow: "Legal",
    title: "Privacy Policy",
    tagline: "How Image Cook handles data: files are processed on your device, not uploaded.",
    icon: "ShieldCheck",
  }),
  terms: spec({
    path: "/og/terms.png",
    kind: "page",
    eyebrow: "Legal",
    title: "Terms and Conditions",
    tagline: "The terms that apply when you use Image Cook's tools, guides and website.",
    icon: "Scale",
  }),
  disclaimer: spec({
    path: "/og/disclaimer.png",
    kind: "page",
    eyebrow: "Legal",
    title: "Disclaimer",
    tagline: "What to know about tool accuracy, conversion limits and advertising on the site.",
    icon: "TriangleAlert",
  }),
};

export function toolOg(tool: ToolMeta): OgSpec {
  const m = /^(\w+) to (\w+)$/.exec(tool.name);
  const from = m && FORMATS[m[1].toUpperCase()];
  const to = m && FORMATS[m[2].toUpperCase()];
  const formats: [string, string] | undefined = from && to ? [from, to] : undefined;
  return spec({
    path: `/og/tools/${tool.slug}.png`,
    kind: tool.category,
    eyebrow: `${tool.category === "image" ? "Image tool" : "PDF tool"} · ${TOOL_GROUPS[tool.group].label}`,
    title: tool.name,
    tagline: tool.cardDescription,
    icon: tool.icon,
    formats,
  });
}

export function guideOg(guide: Guide): OgSpec {
  return spec({
    path: `/og/blog/${guide.slug}.png`,
    kind: "guide",
    eyebrow: `Guide · ${guide.category}`,
    title: guide.title,
    tagline: `${guide.readMinutes} min read`,
    icon: "BookOpen",
    alt: `${SITE.name} guide: ${guide.title}`,
  });
}

export function allOgSpecs(): OgSpec[] {
  return [...Object.values(PAGE_OG), ...TOOLS.map(toolOg), ...GUIDES.map(guideOg)];
}
