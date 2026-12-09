export type ToolCategory = "image" | "pdf";

export type ToolGroup =
  | "image-convert"
  | "image-optimize"
  | "pdf-organize"
  | "pdf-optimize"
  | "pdf-convert-to"
  | "pdf-convert-from"
  | "pdf-edit"
  | "pdf-security";

/** Lightweight metadata used for cards, menus, sitemap and routing. */
export interface ToolMeta {
  slug: string;
  name: string;
  category: ToolCategory;
  group: ToolGroup;
  /** lucide-react icon name, resolved in components/ui/ToolIcon.tsx */
  icon: string;
  /** Short uppercase label shown on cards, e.g. "Popular" */
  badge: string;
  /** One sentence (max ~140 chars) for tool cards and menus. */
  cardDescription: string;
  /** <title> without the brand suffix, max ~60 chars. */
  metaTitle: string;
  /** Meta description, 140–160 chars, unique. */
  metaDescription: string;
  /** Short chip text for the "Direct tools" strip, e.g. "Lossless" */
  chip?: string;
  popular?: boolean;
  /**
   * "required": the tool downloads something from the internet while it runs
   * (e.g. the OCR engine). Every other tool works offline once its page has loaded.
   */
  network?: "required";
  /** Full-width workspace (multi-panel editors). */
  wide?: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ContentSection {
  /** Rendered as an H2 */
  heading: string;
  /** Each string is one paragraph of plain text. */
  paragraphs: string[];
  /** Optional bullet list rendered after the paragraphs. */
  bullets?: string[];
}

/** Long-form, original, per-tool page content. */
export interface ToolContent {
  /** Page H1 */
  h1: string;
  /** 1–2 sentence lead under the H1 */
  intro: string;
  /** Exactly 3 steps for "How to use" */
  steps: { title: string; text: string }[];
  /** 4 benefit cards for "Why use Image Cook for …" */
  features: { title: string; text: string }[];
  /** 2–3 long-form sections (150–300 words total each section) */
  sections: ContentSection[];
  /** Supported input/output formats and honest limitations */
  specs: {
    input: string;
    output: string;
    limits: string[];
  };
  /** 4–6 FAQs, answers 2–4 sentences */
  faqs: FaqItem[];
  /** 4 related tool slugs */
  related: string[];
}

export interface GuideBlock {
  type: "p" | "h2" | "h3" | "ul" | "ol" | "table" | "tip";
  text?: string;
  items?: string[];
  /** For tables: first row is the header */
  rows?: string[][];
}

export interface Guide {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: "Image Optimization" | "Web Performance" | "PDF Workflows";
  readMinutes: number;
  /** ISO date */
  published: string;
  updated: string;
  excerpt: string;
  /** Tool slugs to link to at the end of the article */
  relatedTools: string[];
  body: GuideBlock[];
}
