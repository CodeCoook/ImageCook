import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Lightbulb } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GuideCard, formatDate } from "@/components/ui/GuideCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { ToolCard } from "@/components/ui/ToolCard";
import { ContentAd } from "@/components/ads/AdPlacements";
import { SupportBand } from "@/components/layout/SupportBand";
import { GUIDES, getGuide } from "@/data/guides";
import { getTool, TOOLS } from "@/data/tools";
import type { GuideBlock } from "@/data/types";
import { guideOg } from "@/lib/og";
import { articleJsonLd, pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  return pageMetadata({
    title: g.metaTitle,
    description: g.metaDescription,
    path: `/blog/${g.slug}`,
    type: "article",
    publishedTime: g.published,
    modifiedTime: g.updated,
    section: g.category,
    og: guideOg(g),
  });
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

type ToolLink = { name: string; href: string };

/**
 * Contextual links: the first time a guide names one of its related tools exactly (e.g. "Image
 * Compressor"), that mention links to the tool. Each tool is linked at most once per guide, and only
 * where the text already names it, so no links or keywords are added to the copy. Limiting this to the
 * guide's related tools keeps links off passing mentions (such as a "common mistakes" list).
 */
function planToolLinks(body: GuideBlock[], related: string[]): Map<string, ToolLink[]> {
  const tools = TOOLS.filter((t) => related.includes(t.slug)).sort((a, b) => b.name.length - a.name.length);
  const used = new Set<string>();
  const plan = new Map<string, ToolLink[]>();
  const visit = (key: string, text?: string) => {
    if (!text) return;
    const found: ToolLink[] = [];
    for (const t of tools) {
      if (used.has(t.slug) || !mentionPattern(t.name).test(text)) continue;
      // Skip a shorter name that only appears inside a longer one already linked here.
      if (found.some((f) => f.name.includes(t.name))) continue;
      used.add(t.slug);
      found.push({ name: t.name, href: `/${t.slug}` });
    }
    if (found.length) plan.set(key, found);
  };
  body.forEach((b, i) => {
    if (b.type === "p" || b.type === "tip") visit(`${i}`, b.text);
    if (b.type === "ul" || b.type === "ol") b.items?.forEach((item, j) => visit(`${i}.${j}`, item));
  });
  return plan;
}

const mentionPattern = (name: string) => new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`);

/** Renders `text` with the planned mentions turned into links (first occurrence of each). */
function Linked({ text, links }: { text?: string; links?: ToolLink[] }) {
  if (!text || !links?.length) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let rest = text;
  const pending = [...links];
  while (pending.length) {
    let best: { link: ToolLink; index: number } | null = null;
    for (const link of pending) {
      const m = mentionPattern(link.name).exec(rest);
      if (m && (!best || m.index < best.index)) best = { link, index: m.index };
    }
    if (!best) break;
    pending.splice(pending.indexOf(best.link), 1);
    parts.push(rest.slice(0, best.index));
    parts.push(
      <Link key={best.link.href} href={best.link.href}>
        {best.link.name}
      </Link>,
    );
    rest = rest.slice(best.index + best.link.name.length);
  }
  parts.push(rest);
  return <>{parts}</>;
}

function Block({ b, i, links }: { b: GuideBlock; i: number; links: Map<string, ToolLink[]> }) {
  switch (b.type) {
    case "h2":
      return <h2 id={slugify(b.text ?? "")} className="scroll-mt-24">{b.text}</h2>;
    case "h3":
      return <h3>{b.text}</h3>;
    case "ul":
      return <ul>{b.items?.map((item, j) => <li key={item}><Linked text={item} links={links.get(`${i}.${j}`)} /></li>)}</ul>;
    case "ol":
      return <ol>{b.items?.map((item, j) => <li key={item}><Linked text={item} links={links.get(`${i}.${j}`)} /></li>)}</ol>;
    case "tip":
      return (
        <div className="not-prose my-6 flex gap-3 rounded-2xl border border-brand-100 border-l-4 border-l-brand bg-brand-50 p-5 text-[0.95rem] leading-relaxed text-slate-700">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
          <p className="!mt-0"><Linked text={b.text} links={links.get(`${i}`)} /></p>
        </div>
      );
    case "table": {
      const [head, ...rows] = b.rows ?? [];
      return (
        <div className="my-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            {head && (
              <thead className="bg-canvas">
                <tr>{head.map((h) => <th key={h} scope="col" className="border-b border-line px-4 py-3 font-semibold text-ink">{h}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  {r.map((c, j) => <td key={j} className="px-4 py-3 align-top text-slate-600">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    default:
      return <p><Linked text={b.text} links={links.get(`${i}`)} /></p>;
  }
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const toolLinks = planToolLinks(g.body, g.relatedTools);
  const toc = g.body.filter((b) => b.type === "h2" && b.text);
  const tools = g.relatedTools.map(getTool).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const more = GUIDES.filter((x) => x.slug !== g.slug && x.category === g.category).concat(GUIDES.filter((x) => x.slug !== g.slug && x.category !== g.category)).slice(0, 3);
  // Place one in-article ad roughly in the middle, before an H2 (never inside lists/tables).
  const h2Indexes = g.body.map((b, i) => (b.type === "h2" ? i : -1)).filter((i) => i > 0);
  // Short guides get only the unit after the introduction; the mid and end units need enough text around them.
  const adBefore = h2Indexes.length >= 4 ? h2Indexes[Math.floor(h2Indexes.length / 2)] : -1;
  const adAtEnd = g.readMinutes >= 6 && h2Indexes.length >= 4;

  return (
    <>
      <div className="container-page pt-8">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides", href: "/blog" }, { name: g.title, href: `/blog/${g.slug}` }]} />
      </div>
      <div className="container-page grid gap-10 pb-10 lg:grid-cols-[1fr_17rem]">
        <article className="min-w-0 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-10">
          <header>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{g.category}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" /> {g.readMinutes} min read</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-4 w-4" aria-hidden="true" /> Published <time dateTime={g.published}>{formatDate(g.published)}</time>
              </span>
              {g.updated !== g.published && (
                <span>
                  Updated <time dateTime={g.updated}>{formatDate(g.updated)}</time>
                </span>
              )}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-[2.4rem]">{g.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">{g.excerpt}</p>
          </header>
          <ContentAd placement="articleTop" className="mt-8" />
          <div className="prose-ic mt-6 border-t border-line pt-2">
            {g.body.map((b, i) => (
              <div key={i}>
                {i === adBefore && <ContentAd placement="article" className="not-prose my-10" />}
                <Block b={b} i={i} links={toolLinks} />
              </div>
            ))}
          </div>
          {adAtEnd && <ContentAd placement="articleEnd" className="mt-10" />}
          {tools.length > 0 && (
            <section className="mt-12 border-t border-line pt-8" aria-labelledby="tools-heading">
              <h2 id="tools-heading" className="text-xl font-extrabold text-ink">Tools mentioned in this guide</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
            </section>
          )}
        </article>
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            {toc.length > 0 && (
              <nav aria-label="On this page" className="card p-5">
                <p className="label-caps">On this page</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {toc.map((h) => (
                    <li key={h.text}><a href={`#${slugify(h.text!)}`} className="text-slate-600 hover:text-brand">{h.text}</a></li>
                  ))}
                </ul>
              </nav>
            )}
            <Link href="/blog" className="block rounded-2xl border border-line bg-white p-5 text-sm font-semibold text-brand-600 shadow-card hover:border-brand-200">
              ← All guides
            </Link>
          </div>
        </aside>
      </div>
      <section className="container-page pb-6" aria-labelledby="more-heading">
        <h2 id="more-heading" className="mb-5 text-xl font-extrabold text-ink">More guides</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {more.map((x) => <GuideCard key={x.slug} guide={x} />)}
        </div>
      </section>
      <SupportBand />
      <JsonLd data={articleJsonLd(g, guideOg(g))} />
    </>
  );
}
