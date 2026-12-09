import Link from "next/link";
import { ArrowRight, Check, Cpu, Download, History, Layers3, LockKeyhole, Upload, WandSparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { HomeWorkspace } from "@/components/home/HomeWorkspace";
import { DirectTools } from "@/components/home/DirectTools";
import { AdRails } from "@/components/ads/AdSlot";
import { ResponsiveAd } from "@/components/ads/AdPlacements";
import { SupportBand } from "@/components/layout/SupportBand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GuideCard } from "@/components/ui/GuideCard";
import { ToolCard } from "@/components/ui/ToolCard";
import { Faq } from "@/components/ui/Faq";
import { JsonLd } from "@/components/ui/JsonLd";
import { GUIDES } from "@/data/guides";
import { IMAGE_TOOLS, PDF_TOOLS } from "@/data/tools";
import { PAGE_OG } from "@/lib/og";
import { faqJsonLd, pageMetadata, siteAppJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: `Free Online Image & PDF Tools in Your Browser | ${SITE.name}`,
  absoluteTitle: true,
  description:
    "Convert, compress, resize and crop images, and merge, split, sign or protect PDFs online for free. No sign-up, and your files are processed on your device.",
  path: "/",
  og: PAGE_OG.home,
});

const FEATURES = [
  {
    icon: Cpu,
    title: "Your device does the work",
    text: "Images are re-encoded by your browser’s own graphics engine and PDFs are rebuilt with open-source libraries in the page. No queue, no upload wait.",
  },
  {
    icon: LockKeyhole,
    title: "Files never leave your computer",
    text: "Files are read from your disk into memory and the result comes back as a download. We have no file servers, so there is nothing to store or leak.",
  },
  {
    icon: Layers3,
    title: "Transparency and quality you control",
    text: "PNG and WebP keep transparency, JPG gets the background colour you choose, and lossy formats have a quality slider so you decide size versus detail.",
  },
  {
    icon: History,
    title: "Preferences stay in your browser",
    text: "No accounts. Your default settings and a short list of recent jobs (names and sizes only) stay in local storage, and you can clear them any time.",
  },
];

const STEPS = [
  { icon: Upload, title: "Add your files", text: "Drag files onto a tool, browse your device, or paste an image from the clipboard. Nothing is sent anywhere." },
  { icon: WandSparkles, title: "Choose your settings", text: "Pick the output format, quality, page range or layout. Sensible defaults mean most jobs need no changes." },
  { icon: Download, title: "Download the result", text: "Processing happens in seconds on your device. Save each file individually or grab a whole batch as one ZIP." },
];

const HOME_FAQS = [
  {
    q: "Are my files uploaded to a server?",
    a: "No. Every Image Cook tool reads your file inside the browser tab and produces the result there too. The only things your browser downloads from us are the web page and the code for the tool you open. The OCR tool additionally fetches its recognition engine from a public CDN the first time you use it, but your document still stays on your device.",
  },
  {
    q: "Is Image Cook really free?",
    a: "Yes. All tools are free to use without an account, watermarks or daily limits. The site is supported by advertising, which is kept separate from the tools themselves.",
  },
  {
    q: "What is the largest file I can process?",
    a: "Image tools accept files up to 50 MB and PDF tools up to 100 MB. In practice the limit is your device’s memory: very large scans or hundreds of high-resolution pages may be slow on older phones, so split big jobs into smaller batches if needed.",
  },
  {
    q: "Do the tools work on phones and tablets?",
    a: "Yes. The layout adapts to small screens and the tools work in current versions of Chrome, Safari, Edge, Firefox and Samsung Internet. Scan to PDF can use your phone’s camera directly.",
  },
  {
    q: "Which formats are supported?",
    a: "Images: JPG, PNG, WebP and SVG (SVG as an input). Documents: PDF, plus Word .docx, PowerPoint .pptx, Excel/ODS/CSV spreadsheets and HTML for conversion to PDF. Each tool page lists its exact formats and limitations.",
  },
  {
    q: "Will converting a JPG to PNG improve its quality?",
    a: "No format change can restore detail that JPG compression already removed. Converting to PNG prevents further loss on future edits and allows transparency, but the picture will look the same as the JPG you started with.",
  },
];

export default function HomePage() {
  const featuredPdf = PDF_TOOLS.filter((t) => t.popular).slice(0, 1);
  return (
    <>
      <div className="relative">
        <AdRails />
        <section className="bg-hero" aria-labelledby="hero-heading">
          <div className="container-page pb-14 pt-12 sm:pb-16 sm:pt-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">Free online image editor & converter</p>
              <h1 id="hero-heading" className="mt-4 text-[2.1rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.5rem]">
                Edit, resize, compress and convert images <span className="text-brand">in your browser</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Fast, free tools for JPG, PNG, WebP and SVG, plus {PDF_TOOLS.length} PDF tools. Your files are processed on your device and never uploaded.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 min-[480px]:flex-row">
                <ButtonLink href="#workspace" size="lg">
                  <Upload className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" /> Convert an image
                </ButtonLink>
                <ButtonLink href="/tools" size="lg" variant="secondary">
                  Browse all {IMAGE_TOOLS.length + PDF_TOOLS.length} tools
                </ButtonLink>
              </div>
              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 text-[0.85rem] text-muted sm:gap-x-6 sm:text-sm">
                {["No uploads", "No watermarks", "No sign-up"].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <Check className="h-4 w-4 text-success" aria-hidden="true" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mx-auto mt-12 max-w-5xl">
              <h2 className="label-caps mb-3 text-center">Popular tools</h2>
              <DirectTools />
            </div>
          </div>
        </section>

        <section className="container-page pb-6 pt-4 sm:pt-6" aria-labelledby="workspace-heading">
          <div className="mx-auto max-w-5xl">
            <div className="mb-5 text-center">
              <h2 id="workspace-heading" className="text-2xl font-extrabold tracking-tight text-ink sm:text-[1.85rem]">Convert right here</h2>
              <p className="mt-2 text-muted">Pick a format, drop your images and download the result. Switch tabs for the PDF tools.</p>
            </div>
            <HomeWorkspace />
          </div>
        </section>

        <ResponsiveAd placement="homeTop" className="mt-14 mb-2" />

        <section className="container-page py-16" aria-labelledby="how-heading">
          <SectionHeading eyebrow="How it works" title={<span id="how-heading">Three steps, no uploads</span>} subtitle="Every tool follows the same simple flow, so once you have used one you know them all." align="center" />
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="card flex gap-4 p-5 sm:p-6 md:flex-col md:gap-0">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-[0.68rem] font-bold text-white">{i + 1}</span>
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-ink md:mt-4">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-line bg-white py-16" aria-labelledby="img-heading">
          <div className="container-page">
            <SectionHeading
              eyebrow="Image tools"
              title={<span id="img-heading">Everything you need to prepare images</span>}
              subtitle="Converters for every common web and photo format, a compressor, and a resizer and editor for cropping, rotating and adjusting."
              action={<Link href="/tools" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand-600 hover:text-brand-700">All tools <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {IMAGE_TOOLS.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
              {featuredPdf.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </div>
        </section>

        <ResponsiveAd placement="homeMid" className="mt-14" />

        <section className="container-page py-16" aria-labelledby="arch-heading">
          <SectionHeading
            eyebrow="Why Image Cook"
            title={<span id="arch-heading">Built for speed, quality and privacy</span>}
            subtitle="Predictable output, no hidden server step, and honest notes about what each tool can and cannot do."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card flex gap-4 p-5 sm:flex-col sm:gap-0 sm:p-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-ink sm:mt-4">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-white py-16" aria-labelledby="guides-heading">
          <div className="container-page">
            <SectionHeading
              eyebrow="Guides"
              title={<span id="guides-heading">Learn image & PDF optimisation</span>}
              subtitle="Practical, plain-English guides on picking formats, speeding up websites and handling documents safely."
              action={<Link href="/blog" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand-600 hover:text-brand-700">All guides <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
            />
            <div className="grid gap-4 md:grid-cols-3">
              {GUIDES.slice(0, 3).map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </div>
        </section>

        <section className="container-page py-16" aria-labelledby="faq-heading">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
            <SectionHeading eyebrow="FAQ" title={<span id="faq-heading">Frequently asked questions</span>} subtitle="Short answers about privacy, limits and formats. Each tool page has its own detailed FAQ as well." />
            <Faq items={HOME_FAQS} />
          </div>
        </section>

        <ResponsiveAd placement="homeBottom" className="mb-12" />
      </div>
      <SupportBand />
      <JsonLd data={siteAppJsonLd([...IMAGE_TOOLS, ...PDF_TOOLS])} />
      <JsonLd data={faqJsonLd(HOME_FAQS)} />
    </>
  );
}
