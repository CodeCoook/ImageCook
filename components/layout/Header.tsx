"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, History, Menu, Settings2, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { IMAGE_TOOLS, PDF_GROUP_ORDER, PDF_TOOLS, TOOL_GROUPS, toolsInGroup } from "@/data/tools";
import { SettingsModal } from "./SettingsModal";
import { HistoryDrawer } from "./HistoryDrawer";

type Menu = "image" | "pdf" | null;

export function Header() {
  const [open, setOpen] = useState<Menu>(null);
  const [mobile, setMobile] = useState(false);
  const [settings, setSettings] = useState(false);
  const [history, setHistory] = useState(false);
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setMobile(false));
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const isImage = IMAGE_TOOLS.some((t) => pathname === `/${t.slug}`);
  const isPdf = PDF_TOOLS.some((t) => pathname === `/${t.slug}`);
  const navBtn = (active: boolean) =>
    `inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[0.92rem] font-semibold transition-colors ${
      active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
    }`;
  const iconBtn =
    "hidden h-9 w-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-ink sm:grid";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav ref={navRef} aria-label="Main" className="relative hidden items-center gap-0.5 lg:flex">
          <button type="button" className={navBtn(isImage || open === "image")} aria-expanded={open === "image"} aria-haspopup="true" onClick={() => setOpen(open === "image" ? null : "image")}>
            Image Tools
            <ChevronDown className={`h-4 w-4 transition-transform ${open === "image" ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <button type="button" className={navBtn(isPdf || open === "pdf")} aria-expanded={open === "pdf"} aria-haspopup="true" onClick={() => setOpen(open === "pdf" ? null : "pdf")}>
            PDF Tools
            <ChevronDown className={`h-4 w-4 transition-transform ${open === "pdf" ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <Link href="/blog" className={navBtn(pathname.startsWith("/blog"))} aria-current={pathname.startsWith("/blog") ? "page" : undefined}>
            Guides
          </Link>
          <Link href="/about" className={navBtn(pathname === "/about")} aria-current={pathname === "/about" ? "page" : undefined}>
            About
          </Link>
          <Link href="/contact" className={navBtn(pathname === "/contact")} aria-current={pathname === "/contact" ? "page" : undefined}>
            Contact
          </Link>

          {open === "image" && (
            <div className="absolute left-0 top-[calc(100%+0.5rem)] w-[34rem] rounded-2xl border border-line bg-white p-3 shadow-lift">
              <div className="grid grid-cols-2 gap-1">
                {IMAGE_TOOLS.map((t) => (
                  <MenuLink key={t.slug} slug={t.slug} name={t.name} icon={t.icon} desc={t.chip ?? t.badge} />
                ))}
              </div>
              <Link href="/tools#image-tools" className="mt-2 block rounded-lg bg-brand-50 px-3 py-2 text-center text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100">
                Browse all tools
              </Link>
            </div>
          )}
          {open === "pdf" && (
            <div className="absolute left-1/2 top-[calc(100%+0.5rem)] w-[min(60rem,calc(100vw-3rem))] -translate-x-1/2 rounded-2xl border border-line bg-white p-4 shadow-lift">
              <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                {PDF_GROUP_ORDER.map((g) => (
                  <div key={g}>
                    <p className="mb-1 px-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-muted">{TOOL_GROUPS[g].label}</p>
                    {toolsInGroup(g).map((t) => (
                      <MenuLink key={t.slug} slug={t.slug} name={t.name} icon={t.icon} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setSettings(true)} className={iconBtn} aria-label="Open settings" title="Settings">
            <Settings2 className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setHistory(true)} className={iconBtn} aria-label="Open recent activity" title="Recent activity">
            <History className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
          </button>
          <Link href="/tools" className="ml-2 hidden h-9 items-center whitespace-nowrap rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-600 md:inline-flex">
            All tools
          </Link>
          <button type="button" onClick={() => setMobile(true)} className="ml-1 grid h-10 w-10 place-items-center rounded-lg border border-line-strong bg-white text-ink transition-colors hover:bg-slate-50 lg:hidden" aria-label="Open menu" aria-expanded={mobile}>
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {mobile &&
        createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobile(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[min(24rem,100%)] flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <Logo />
              <button type="button" onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-lg transition-colors hover:bg-brand-50 hover:text-brand-700" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <Link href="/tools" className="mb-3 flex h-11 items-center justify-center rounded-xl bg-brand font-semibold text-white transition-colors hover:bg-brand-600">
                Browse all tools
              </Link>
              <MobileSection title="Image tools">
                {IMAGE_TOOLS.map((t) => (
                  <MenuLink key={t.slug} slug={t.slug} name={t.name} icon={t.icon} />
                ))}
              </MobileSection>
              {PDF_GROUP_ORDER.map((g) => (
                <MobileSection key={g} title={TOOL_GROUPS[g].label}>
                  {toolsInGroup(g).map((t) => (
                    <MenuLink key={t.slug} slug={t.slug} name={t.name} icon={t.icon} />
                  ))}
                </MobileSection>
              ))}
              <div className="mt-3 grid gap-1 border-t border-line pt-3">
                <Link href="/blog" className="rounded-lg px-3 py-2.5 font-semibold transition-colors hover:bg-brand-50 hover:text-brand-700">Guides</Link>
                <Link href="/tools" className="rounded-lg px-3 py-2.5 font-semibold transition-colors hover:bg-brand-50 hover:text-brand-700">All tools</Link>
                <Link href="/about" className="rounded-lg px-3 py-2.5 font-semibold transition-colors hover:bg-brand-50 hover:text-brand-700">About</Link>
                <Link href="/contact" className="rounded-lg px-3 py-2.5 font-semibold transition-colors hover:bg-brand-50 hover:text-brand-700">Contact</Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-line p-3">
              <button type="button" onClick={() => { setMobile(false); setSettings(true); }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line-strong font-semibold transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">
                <Settings2 className="h-4 w-4" aria-hidden="true" /> Settings
              </button>
              <button type="button" onClick={() => { setMobile(false); setHistory(true); }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line-strong font-semibold transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">
                <History className="h-4 w-4" aria-hidden="true" /> History
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      <SettingsModal open={settings} onClose={() => setSettings(false)} />
      <HistoryDrawer open={history} onClose={() => setHistory(false)} />
    </header>
  );
}

function MenuLink({ slug, name, icon, desc }: { slug: string; name: string; icon: string; desc?: string }) {
  const active = usePathname() === `/${slug}`;
  return (
    <Link
      href={`/${slug}`}
      aria-current={active ? "page" : undefined}
      className={`group flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-brand-50 hover:text-brand-700 ${active ? "bg-brand-50 font-semibold text-brand-700" : "text-ink"}`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md transition-colors ${active ? "bg-brand text-white" : "bg-slate-100 text-slate-600 group-hover:bg-white group-hover:text-brand-600"}`}>
        <ToolIcon name={icon} className="h-3.5 w-3.5" />
      </span>
      <span className="font-medium">{name}</span>
      {desc && <span className="ml-auto whitespace-nowrap text-xs text-muted">{desc}</span>}
    </Link>
  );
}

function MobileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group mb-1 rounded-xl" open={title === "Image tools"}>
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2.5 font-semibold text-ink transition-colors hover:bg-brand-50 hover:text-brand-700 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="grid gap-0.5 pb-2 pl-1">{children}</div>
    </details>
  );
}
