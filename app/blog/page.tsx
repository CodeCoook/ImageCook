import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GuideBrowser } from "@/components/home/GuideBrowser";
import { SupportBand } from "@/components/layout/SupportBand";
import { BookOpen } from "lucide-react";
import { GUIDES, GUIDE_CATEGORIES } from "@/data/guides";
import { PAGE_OG } from "@/lib/og";
import { JsonLd } from "@/components/ui/JsonLd";
import { collectionJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "Image & PDF Guides and How-To Tutorials";
const DESCRIPTION =
  "Practical guides on choosing image formats, compressing images for fast websites, shrinking PDFs for upload portals, redacting and signing documents safely.";

export const metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/blog",
  og: PAGE_OG.blog,
});

export default function BlogIndex() {
  return (
    <>
      <section className="bg-hero">
        <div className="container-page pb-10 pt-8">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Guides", href: "/blog" }]} />
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-brand-700">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Practical tutorials
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-[2.6rem]">
              Image & PDF <span className="text-gradient">workflow guides</span>
            </h1>
            <p className="mt-4 text-muted sm:text-lg">
              Clear, tested advice for picking the right image format, speeding up web pages, and handling PDFs privately on your own device.
            </p>
          </div>
        </div>
      </section>
      <div className="container-page py-10">
        <GuideBrowser guides={GUIDES} categories={GUIDE_CATEGORIES} />
      </div>
      <SupportBand />
      <JsonLd data={collectionJsonLd({ path: "/blog", name: TITLE, description: DESCRIPTION, items: GUIDES.map((g) => ({ name: g.title, path: `/blog/${g.slug}` })) })} />
    </>
  );
}
