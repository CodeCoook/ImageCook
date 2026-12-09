import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { FooterSection, type FooterLink } from "@/components/layout/FooterSection";
import { IMAGE_TOOLS, PDF_TOOLS } from "@/data/tools";
import { SITE } from "@/lib/site";

const POPULAR_PDF = ["merge-pdf", "split-pdf", "compress-pdf", "pdf-to-jpg", "jpg-to-pdf", "word-to-pdf", "sign-pdf", "protect-pdf", "edit-pdf"];

const LEGAL: FooterLink[] = [
  { href: "/privacy-policy", label: "Privacy policy" },
  { href: "/terms", label: "Terms & conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Footer() {
  const pdf = PDF_TOOLS.filter((t) => POPULAR_PDF.includes(t.slug));
  const sections: { title: string; links: FooterLink[]; twoColumn?: boolean }[] = [
    { title: "Image tools", twoColumn: true, links: IMAGE_TOOLS.map((t) => ({ href: `/${t.slug}`, label: t.name })) },
    {
      title: "PDF tools",
      twoColumn: true,
      links: [...pdf.map((t) => ({ href: `/${t.slug}`, label: t.name })), { href: "/tools#pdf-tools", label: `All ${PDF_TOOLS.length} PDF tools`, strong: true }],
    },
    {
      title: "Useful links",
      links: [
        { href: "/tools", label: "All tools" },
        { href: "/blog", label: "Guides" },
        { href: "/blog/jpg-vs-png-vs-webp-guide", label: "JPG vs PNG vs WebP" },
        { href: "/blog/compress-images-for-faster-websites", label: "Compress images for the web" },
        { href: "/blog/how-to-redact-a-pdf-properly", label: "Redact a PDF properly" },
      ],
    },
    { title: "Company", links: [{ href: "/about", label: "About us" }, { href: "/contact", label: "Contact" }, ...LEGAL] },
  ];

  return (
    <footer className="border-t border-line bg-white">
      <div className="container-page pt-10 pb-8 md:pt-14">
        <div className="grid gap-8 md:grid-cols-4 md:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="max-w-md md:col-span-4 lg:col-span-1 lg:max-w-sm">
            <Logo tagline />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Free image and PDF tools that do their work inside your browser. Convert, compress, organise and protect files without
              uploading them or creating an account.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> Files are processed on your device
            </p>
          </div>
          {/* Mobile: one bordered stack of collapsible groups. md+: columns. */}
          <nav aria-label="Footer" className="border-t border-line md:contents md:border-0">
            {sections.map((s) => (
              <FooterSection key={s.title} {...s} />
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted md:mt-12 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center hover:text-brand-700 md:min-h-0">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
