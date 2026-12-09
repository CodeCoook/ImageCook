import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileInput, FileOutput, Info, ShieldCheck } from "lucide-react";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { ToolPageAd } from "@/components/ads/AdPlacements";
import { SupportBand } from "@/components/layout/SupportBand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { GuideCard } from "@/components/ui/GuideCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ToolCard } from "@/components/ui/ToolCard";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { TOOL_CONTENT } from "@/data/content";
import { GUIDES } from "@/data/guides";
import { getTool, TOOL_GROUPS, TOOLS } from "@/data/tools";
import { toolOg } from "@/lib/og";
import { faqJsonLd, pageMetadata, toolJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return pageMetadata({ title: tool.metaTitle, description: tool.metaDescription, path: `/${tool.slug}`, og: toolOg(tool) });
}

export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  const content = TOOL_CONTENT[slug];
  if (!tool || !content) notFound();

  const related = content.related.map(getTool).filter((t): t is NonNullable<typeof t> => Boolean(t)).slice(0, 4);
  const guides = GUIDES.filter((g) => g.relatedTools.includes(slug)).slice(0, 2);
  const group = TOOL_GROUPS[tool.group];
  const categoryLabel = tool.category === "image" ? "Image tools" : "PDF tools";

  return (
    <div className="relative">
      <section className="bg-hero">
        <div className="container-page pb-10 pt-6 sm:pt-8">
          <div className={`mx-auto ${tool.wide ? "max-w-6xl" : "max-w-4xl"}`}>
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: categoryLabel, href: `/tools#${tool.category}-tools` },
                { name: tool.name, href: `/${tool.slug}` },
              ]}
            />
          </div>
          <div className="mx-auto mt-6 max-w-3xl text-center sm:mt-8">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-line">
              <ToolIcon name={tool.icon} className="h-3.5 w-3.5 text-brand" /> {group.label}
            </span>
            <h1 className="mt-4 text-[1.85rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[2.5rem]">{content.h1}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted sm:mt-4 sm:text-lg">{content.intro}</p>
          </div>

          <ToolPageAd position="top" />

          <div className={`mx-auto mt-8 rounded-3xl border border-line bg-white shadow-lift ${tool.wide ? "max-w-6xl p-2.5 sm:p-4" : "max-w-4xl p-3 sm:p-6"}`}>
            <ToolWorkspace slug={tool.slug} />
          </div>
          <p className="mx-auto mt-4 max-w-4xl text-balance text-center text-xs leading-relaxed text-muted">
            <ShieldCheck className="-mt-0.5 mr-1.5 inline-block h-4 w-4 align-middle text-success" aria-hidden="true" />
            Processed locally in your browser. Your files are not uploaded to {SITE.name}.
          </p>
        </div>
      </section>

      <ToolPageAd position="content" />

      <section className="container-page py-12" aria-labelledby="howto-heading">
        <SectionHeading eyebrow="Workflow" title={<span id="howto-heading">How to use {tool.name}</span>} subtitle="Three quick steps, all inside your browser." />
        <ol className="grid gap-4 md:grid-cols-3">
          {content.steps.map((s, i) => (
            <li key={s.title} className="card flex gap-4 p-5 md:flex-col md:gap-0 md:p-6">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">{i + 1}</span>
              <div className="min-w-0">
                <h3 className="font-bold text-ink md:mt-4">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-white py-12" aria-labelledby="why-heading">
        <div className="container-page">
          <SectionHeading eyebrow="Capabilities" title={<span id="why-heading">Why use {SITE.name} for {tool.name}</span>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {content.features.map((f) => (
              <div key={f.title} className="flex gap-3 rounded-2xl border border-line bg-canvas/60 p-5 lg:flex-col lg:gap-0">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-brand lg:mt-0" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="font-bold text-ink lg:mt-3">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
          <article className="prose-ic max-w-none">
            {content.sections.map((s, si) => (
              <div key={s.heading}>
                {si === 1 && <ToolPageAd position="article" />}
                <h2>{s.heading}</h2>
                {s.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {s.bullets && (
                  <ul>
                    {s.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </article>
          <aside className="h-fit space-y-4">
            <div className="card p-5">
              <h2 className="font-bold text-ink">Formats & limits</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex gap-2.5">
                  <FileInput className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Input</dt>
                    <dd className="text-muted">{content.specs.input}</dd>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <FileOutput className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Output</dt>
                    <dd className="text-muted">{content.specs.output}</dd>
                  </div>
                </div>
              </dl>
              <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-muted">
                {content.specs.limits.map((l) => (
                  <li key={l} className="flex gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
            {guides.length > 0 && (
              <div className="card p-5">
                <h2 className="font-bold text-ink">Related guides</h2>
                <ul className="mt-3 space-y-2.5">
                  {guides.map((g) => (
                    <li key={g.slug}>
                      <Link href={`/blog/${g.slug}`} className="text-sm font-medium text-brand-600 hover:underline">
                        {g.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <ToolPageAd position="sidebar" />
          </aside>
        </div>
      </section>

      <section className="container-page py-12" aria-labelledby="faq-heading">
        <SectionHeading eyebrow="FAQ" title={<span id="faq-heading">Frequently asked questions</span>} subtitle={`Common questions about ${tool.name}.`} />
        <Faq items={content.faqs} />
      </section>

      <ToolPageAd position="bottom" />

      <section className="container-page py-12" aria-labelledby="related-heading">
        <SectionHeading
          eyebrow="Keep going"
          title={<span id="related-heading">Related tools</span>}
          subtitle="Switch straight to another image or PDF utility."
          action={
            <Link href="/tools" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
              All tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {related.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>

      {guides.length > 0 && (
        <section className="container-page pb-4 pt-8" aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="mb-5 text-xl font-extrabold text-ink">Learn more</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {guides.map((g) => (
              <GuideCard key={g.slug} guide={g} />
            ))}
          </div>
        </section>
      )}

      <SupportBand />

      <JsonLd data={toolJsonLd(tool, toolOg(tool), content.features.map((f) => f.title))} />
      <JsonLd data={faqJsonLd(content.faqs)} />
    </div>
  );
}
