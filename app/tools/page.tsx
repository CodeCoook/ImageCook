import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ToolCard } from "@/components/ui/ToolCard";
import { SupportBand } from "@/components/layout/SupportBand";
import { ContentAd } from "@/components/ads/AdPlacements";
import { IMAGE_TOOLS, PDF_GROUP_ORDER, PDF_TOOLS, TOOL_GROUPS, toolsInGroup } from "@/data/tools";
import { PAGE_OG } from "@/lib/og";
import { JsonLd } from "@/components/ui/JsonLd";
import { collectionJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "All Image & PDF Tools — Convert, Compress & Edit";
const DESCRIPTION = `Browse all ${IMAGE_TOOLS.length + PDF_TOOLS.length} free Image Cook tools: JPG, PNG, WebP and SVG converters, an image compressor and editor, plus PDF tools to merge, split, sign and protect.`;

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/tools",
  og: PAGE_OG.tools,
});

export default function ToolsPage() {
  return (
    <>
      <section className="bg-hero">
        <div className="container-page pb-6 pt-8">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "All tools", href: "/tools" }]} />
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">All tools</h1>
          <p className="mt-3 max-w-2xl text-muted">
            {IMAGE_TOOLS.length + PDF_TOOLS.length} free utilities, grouped by what you want to do. Every one of them processes files inside your browser.
          </p>
          <nav aria-label="Tool categories" className="mt-6 flex flex-wrap gap-2">
            <a href="#image-tools" className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:border-brand-200">Image tools</a>
            {PDF_GROUP_ORDER.map((g) => (
              <a key={g} href={`#${g}`} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:border-brand-200">
                {TOOL_GROUPS[g].label}
              </a>
            ))}
          </nav>
        </div>
      </section>
      <div className="container-page py-10">
        <section id="image-tools" className="scroll-mt-24" aria-labelledby="h-image">
          <h2 id="h-image" className="text-2xl font-extrabold text-ink">Image tools</h2>
          <p className="mt-1 text-muted">Convert, compress and resize JPG, PNG, WebP and SVG images.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {IMAGE_TOOLS.map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>
        <ContentAd placement="directory" className="my-12" />
        <div id="pdf-tools" className="scroll-mt-24">
          {PDF_GROUP_ORDER.map((g) => (
            <section key={g} id={g} className="mt-12 scroll-mt-24" aria-labelledby={`h-${g}`}>
              <h2 id={`h-${g}`} className="text-2xl font-extrabold text-ink">{TOOL_GROUPS[g].label}</h2>
              <p className="mt-1 text-muted">{TOOL_GROUPS[g].description}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {toolsInGroup(g).map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
            </section>
          ))}
        </div>
      </div>
      <SupportBand />
      <JsonLd
        data={collectionJsonLd({
          path: "/tools",
          name: TITLE,
          description: DESCRIPTION,
          items: [...IMAGE_TOOLS, ...PDF_TOOLS].map((t) => ({ name: t.name, path: `/${t.slug}` })),
        })}
      />
    </>
  );
}
