# Image Cook

Free image and PDF tools that run entirely in the browser — no uploads, no accounts.
Built with Next.js (App Router), React, TypeScript, Tailwind CSS and lucide-react.

- **11 image tools** — JPG/PNG/WebP/SVG converters, Image Compressor, Image Resizer & Editor (crop, rotate, flip, borders, rounded corners, filters, adjustments, backgrounds; Canvas API)
- **29 PDF tools** — organise, optimise, convert, edit and secure PDFs (pdf-lib fork `@cantoo/pdf-lib`, PDF.js, JSZip, jsPDF, mammoth, docx, pptxgenjs, SheetJS, Tesseract.js)
- **8 long-form guides**, About, Contact, Privacy Policy, Terms, Disclaimer
- SEO: per-page metadata, canonical URLs, Open Graph image, JSON-LD (Organization, WebSite, WebApplication, FAQPage, Article, BreadcrumbList, CollectionPage, AboutPage, ContactPage, WebPage), `sitemap.xml`, `robots.txt`
- AdSense-ready: central config, safe responsive ad slots, auto-generated `ads.txt`

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Requires Node.js 20+ (`npm install` also copies the PDF.js worker into `public/vendor/`).

## Configuration (`.env.local`)

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your production URL — used for canonical tags, sitemap and Open Graph. **Required for launch.** |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Address used by the Contact page. **Required for launch** (no fake address is shipped). |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense publisher ID (`ca-pub-…`). Leave empty until approved — no ad code loads without it. |
| `NEXT_PUBLIC_AD_SLOT_*` | Ad-unit slot IDs for each placement (see the table below). Empty = placement not shown. |
| `NEXT_PUBLIC_AD_DISABLED` | Optional comma-separated placements to switch off, e.g. `toolTop,sidebar`. |

### AdSense notes
- All ad configuration lives in `lib/ads.ts` (`AD_PLACEMENTS`: slot ID, on/off, format, reserved height, minimum breakpoint). Components: `AdSlot` (core unit), `ResponsiveAd`, `ToolPageAd`, `ContentAd`, `AdRails` in `components/ads/`.
- Placements are outside tool workspaces, notifications and permission prompts, never next to upload or download buttons, always labelled "Advertisement", and reserve their height to prevent layout shift. No interstitials and nothing is ever gated behind an ad.

| Placement | Env variable | Where |
|---|---|---|
| `homeTop` | `NEXT_PUBLIC_AD_SLOT_HOME_TOP` | Home, below the "Convert right here" workspace (≥56px clear space) |
| `homeMid` | `NEXT_PUBLIC_AD_SLOT_HOME_MID` | Home, between the image-tools grid and "Why Image Cook" |
| `homeBottom` | `NEXT_PUBLIC_AD_SLOT_HOME_BOTTOM` | Home, after the FAQ, before the footer |
| `directory` | `NEXT_PUBLIC_AD_SLOT_DIRECTORY` | `/tools`, between image and PDF sections |
| `toolTop` | `NEXT_PUBLIC_AD_SLOT_TOOL_TOP` | Tool pages, above the tool card (≥768px only, 48px clear space) |
| `toolContent` | `NEXT_PUBLIC_AD_SLOT_TOOL_CONTENT` | Tool pages, below the tool card (stays visible while a task runs; ≥48px from tool buttons) |
| `toolSidebar` | `NEXT_PUBLIC_AD_SLOT_TOOL_SIDEBAR` | Tool pages, article sidebar (≥1024px, not sticky) |
| `toolArticle` | `NEXT_PUBLIC_AD_SLOT_TOOL_ARTICLE` | Tool pages, inside the explanatory article after its first section (<1024px only, where the sidebar is hidden) |
| `toolBottom` | `NEXT_PUBLIC_AD_SLOT_TOOL_BOTTOM` | Tool pages, after the FAQ |
| `sidebar` | `NEXT_PUBLIC_AD_SLOT_SIDEBAR` | Home, vertical rails on ≥1536px screens (not sticky) |
| `articleTop` | `NEXT_PUBLIC_AD_SLOT_ARTICLE_TOP` | Guides, after the introduction |
| `article` | `NEXT_PUBLIC_AD_SLOT_ARTICLE` | Guides, one unit before a mid-article heading (guides with 4+ sections) |
| `articleEnd` | `NEXT_PUBLIC_AD_SLOT_ARTICLE_END` | Guides, after the last section (6+ min read, 4+ sections) |
- In development, empty slots show a dashed outline labelled with the placement name; in production nothing renders until IDs are set.
- `/ads.txt` is generated from `NEXT_PUBLIC_ADSENSE_CLIENT`.
- For visitors in the EEA/UK/Switzerland, Google requires a certified consent management platform (CMP). Enable Google's own "Privacy & messaging" consent message in your AdSense account before serving ads there.
- Approval is never guaranteed; review the content and policies before applying.
- The full page-by-page audit, Auto ads / overlay recommendations and the dashboard checklist are in [`docs/adsense-audit.md`](docs/adsense-audit.md).

## Brand

**Logo.** The site uses the brand name as a text logo, with no symbol: "Image" in ink and "Cook" in brand red, set in Plus Jakarta Sans ExtraBold with tight tracking. The tagline is "Edit. Transform. Perfect." The navbar and footer show only this text.

**Favicon and app icons.** Browsers and home screens need a square graphic, so these use an "IC" monogram (I = Image, C = Cook): bold white geometric letters on a solid `#E53935` tile. Both letters share one stroke width, and the C is a ring opened on the right. That keeps the icon readable at 16 px. The monogram is used only for icons and never appears on the pages.

| Asset | Use |
|---|---|
| `public/brand/logo.svg` / `logo-dark.svg` | Text logo, for light / dark backgrounds |
| `public/brand/logo-tagline.svg` / `logo-tagline-dark.svg` | Text logo with the tagline |
| `public/brand/logo@2x.png` | Text logo as a PNG, for places that don't accept SVG |
| `public/logo.png` | 512×512 text logo used in structured data |
| `public/favicon.ico` | IC monogram, 16 + 32 + 48 px, for browsers and tools that only request `/favicon.ico` |
| `public/favicon.svg` | IC monogram tab icon (scalable) |
| `public/favicon-16x16.png`, `favicon-32x32.png` | IC monogram PNG tab icons |
| `public/apple-touch-icon.png` | iOS home-screen / bookmark icon (180×180, full-bleed; iOS rounds the corners) |
| `public/android-chrome-192x192.png`, `android-chrome-512x512.png` | Android / PWA app icons (manifest) |
| `public/android-chrome-maskable-512x512.png` | Android maskable icon (letters inside the safe zone) |

The icons are declared once in `app/layout.tsx` (`metadata.icons`) and `app/manifest.ts`, so every route uses the same set. There are no `app/icon.*` or `app/apple-icon.*` files on purpose: Next.js would use those instead of the set above.

In the site itself, the logo is `components/ui/Logo.tsx` (`Wordmark`, `Logo`).

All the files are generated by:
```bash
npm run brand
```
The text logo is converted to outlines with the site font, so the SVGs look the same without the font installed. Run `npm run og` afterwards if the brand changes.

**Colours** are defined once, as `@theme` tokens in `app/globals.css`:

| Token | Value | Use |
|---|---|---|
| `brand` | `#E53935` | Primary actions, active states, key icons |
| `brand-600` | `#C62828` | Hover, text links |
| `brand-700` | `#B71C1C` | Dark red: pressed states, text on soft red |
| `brand-50` | `#FFF5F5` | Soft red: tinted surfaces, selected items |
| `ink` / `text` | `#202124` | Headings and body text |
| `muted` | `#666666` | Secondary text |
| `line` | `#EEEEEE` | Light borders and dividers |
| `line-strong` | `#D9D9D9` | Form fields and controls |
| `success` | `#198754` | Success states |
| `danger` | `#DC3545` | Errors |

Tailwind's `slate` greys are remapped to neutral greys, and `emerald` to greens built on `#198754`, so existing classes follow the palette. Use red for actions and highlights, and keep surfaces white or very light.

## SEO & social previews

- **Metadata** — every page builds its metadata with `pageMetadata()` in `lib/seo.ts`. That covers the unique title and description, the canonical URL, Open Graph tags (including the image's size and alt text), the X/Twitter `summary_large_image` card, and the robots setting. Tool titles and descriptions live in `data/tools.ts`, guide titles and descriptions in `data/guides-*.ts`, and the other pages set them in their own `page.tsx`.
- **Domain** — canonical tags, the sitemap, robots.txt and social image URLs all use `NEXT_PUBLIC_SITE_URL`. No domain is hard-coded. On Vercel and Netlify the production domain is picked up automatically if the variable is not set. Otherwise a production build prints a warning and falls back to `http://localhost:3000`. In that case the sitemap is empty and robots.txt has no `Sitemap:` line, so no localhost URLs are ever published.
- **Social images** — `public/og/` holds one 1200×630 PNG per page: home, the directory, guides, about, contact and the legal pages in `og/*.png`, each tool in `og/tools/<slug>.png`, and each guide in `og/blog/<slug>.png`. `public/logo.png` is the square logo used in structured data. All of them are generated from `lib/og.ts` by
  ```bash
  npm run og
  ```
  Run it again after renaming a tool, changing a tool's card description or a guide title, or adding a page, then commit the PNGs. It uses the site font (Plus Jakarta Sans, SIL OFL, stored in `scripts/og-fonts/`) and lucide icons, and needs no network access.
- **Structured data** — JSON-LD comes from the helpers in `lib/seo.ts`:
  - `Organization` (the website as publisher: name, URL, logo) and `WebSite` on every page;
  - `WebApplication` for the whole suite on the homepage;
  - `WebApplication` (with the page's feature list) and `FAQPage` on each tool page, where the FAQ data repeats the questions shown on the page;
  - `Article` on guides, with the published and updated dates that are shown on the page;
  - `CollectionPage` + `ItemList` on `/tools` and `/blog`;
  - `AboutPage`, `ContactPage` and `WebPage` on the about, contact and legal pages;
  - `BreadcrumbList` from the visible breadcrumbs.

  No ratings, reviews, named authors, addresses or company details are claimed.
- **Indexing** — `app/sitemap.ts` lists all 56 public pages by their canonical URL. It gives a `lastmod` date only where a real date is tracked: guides, legal pages and the guide index. It has no `changefreq` or `priority`, because those would be guesses and Google ignores them. `app/robots.ts` allows everything, including the CSS, JS and images Google needs to render pages. The 404 page is `noindex`.
- **Internal links** — each tool page links to four related tools and to the guides that cover it. Each guide links to its tools at their first mention in the text and again in "Tools mentioned in this guide".
- **Google Search Console** — setup steps are in [`docs/search-console.md`](docs/search-console.md).
- **After deploying**, social networks cache link previews. You can refresh one with each platform's own tool, such as the Facebook Sharing Debugger, the LinkedIn Post Inspector, or posting the link again on X.

## Notifications & connectivity

- **Task tracking** — `lib/task-manager.ts` records each run (processing → completed / failed / cancelled). It is fed by the shared hooks (`useJob`, `useImageBatch`) and `Dropzone`, so every tool participates without tool-specific code. Each task can notify at most once.
- **Notifications** — `components/notifications/NotificationProvider.tsx` (mounted once in `app/layout.tsx`) shows an in-app message on completion, plays an optional chime, flags the tab title, and — only if the user enabled it and the browser permission is granted — sends a system notification through the service worker (`public/sw.js`) when the tab is in the background. Clicking it focuses the tab and scrolls to the result.
- **Permission intro** — a small, non-blocking card appears ~5 s into a first visit. The browser prompt is requested only after **Enable Notifications** is clicked; "Maybe later" hides it for 30 days; a denied permission is never asked again.
- **Settings** — Settings → Notifications: browser notifications, task alerts, sound and connection alerts, with the current browser permission and instructions if it is blocked.
- **Connection** — `lib/connection-monitor.ts` (online/offline events + an on-demand check). Local processing is never cancelled when offline. Only network-dependent steps (OCR engine download, or a tool's code that hasn't been downloaded yet) fail, keep the file loaded and can be retried automatically when the connection returns.
- **Offline use** — in production the service worker caches the site's hashed static assets and visited pages, so tools you have opened before keep working offline.
- **Limits** — processing happens inside the tab. If the tab is closed, work stops and no notification can be sent; browsers may also throttle background tabs. Background Sync is not used because there are no server requests to replay. On iPhone/iPad, web notifications require adding the site to the Home Screen.

## Project structure

```
app/                 routes: home, [tool], tools, blog, blog/[slug], legal pages, sitemap, robots, ads.txt, OG image
components/
  layout/            header (menus, settings, history), footer, info pages, contact form
  notifications/     provider, permission intro, toaster, connection banner, settings
  home/              homepage workspace, PDF tool browser, guide browser
  tools/             ToolWorkspace (lazy registry), image/ tools, pdf/ tools, shared/ UI + hooks
  ads/               AdSlot, AdRails, AdSenseScript
  ui/                cards, buttons, breadcrumbs, FAQ, icons, logo
data/                tool registry, per-tool content, guides, types
lib/                 site/ads config, SEO helpers, file/image/PDF utilities, local preferences,
                     task-manager, notifications, connection-monitor, toasts
public/sw.js         service worker (notification clicks, offline cache in production)
docs/                reference analysis and tool behaviour spec
```

Heavy processing libraries are imported dynamically inside each tool, so a page only downloads the code for the tool on it.

## Honest limitations (also stated on each tool page)
- Office conversions are simplified (layout, themes and custom fonts are not reproduced); PDF→Word/Excel/Markdown are text-based.
- Compress PDF "strong" mode and Redact PDF rasterise the affected pages (text no longer selectable on those pages).
- OCR outputs plain text and downloads its engine from a CDN on first use.
- Unlock PDF requires the password; it does not crack passwords. Sign PDF creates a visual signature, not a certificate-based digital signature.
