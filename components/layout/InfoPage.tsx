import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatDate } from "@/components/ui/GuideCard";
import { JsonLd } from "@/components/ui/JsonLd";
import { webPageJsonLd } from "@/lib/seo";

export function InfoPage({
  title,
  path,
  description,
  schemaType = "WebPage",
  intro,
  updated,
  children,
}: {
  title: string;
  path: string;
  /** The page's meta description, reused in its WebPage structured data. */
  description: string;
  schemaType?: "WebPage" | "AboutPage" | "ContactPage";
  intro?: ReactNode;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page max-w-4xl py-8">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: title, href: path }]} />
      <article className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
        {updated && (
          <p className="mt-2 text-sm text-muted">
            Last updated <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        )}
        {intro && <div className="mt-4 text-lg leading-relaxed text-muted">{intro}</div>}
        <div className="prose-ic mt-4">{children}</div>
      </article>
      <JsonLd data={webPageJsonLd({ type: schemaType, path, name: title, description, dateModified: updated })} />
    </div>
  );
}
