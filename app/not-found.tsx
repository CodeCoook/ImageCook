import type { Metadata } from "next";
import Link from "next/link";
import { POPULAR_TOOLS } from "@/data/tools";

// Next.js adds <meta name="robots" content="noindex"> to this page automatically.
export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <p className="font-mono text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">This page isn’t on the menu</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">The link may be broken or the page may have moved. Try one of our popular tools instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {POPULAR_TOOLS.map((t) => (
          <Link key={t.slug} href={`/${t.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-brand-200">
            {t.name}
          </Link>
        ))}
      </div>
      <Link href="/" className="mt-10 inline-flex h-11 items-center rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-600">
        Back to home
      </Link>
    </div>
  );
}
