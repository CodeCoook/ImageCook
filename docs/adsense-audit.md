# AdSense placement audit — Image Cook

_Audited 2 December 2026 (homepage layout updated 3 December 2026) against the code in this repository. Re-run the checks in [QA](#qa-performed) after any layout change._

**Status in one line:** the ad code is complete and policy-conscious, but **no ads are live**. There is no `.env.local`, so `NEXT_PUBLIC_ADSENSE_CLIENT` and every `NEXT_PUBLIC_AD_SLOT_*` value are empty. Until they are set (and the site is approved), production renders **no ad markup and loads no AdSense script**. Approval is never guaranteed.

## How the ad system works

| Piece | File | What it does |
|---|---|---|
| Configuration | `lib/ads.ts` | One entry per placement: slot ID (from env), on/off switch, format, reserved height, breakpoints. Publisher ID is validated (`ca-pub-` + digits); nothing serves without it. |
| Loader | `components/ads/AdSenseScript.tsx` | Mounted **once** in `app/layout.tsx`. Only renders when the publisher ID is valid, so there is never a duplicate or a loader without an account. |
| Unit | `components/ads/AdSlot.tsx` | Responsive `<ins class="adsbygoogle">` inside an `<aside aria-label="Advertisement">` with a visible "Advertisement" label. Reserves height (no layout shift), pushes once per page view, skips units hidden at the current width, **never refreshes**. In development, an empty slot shows a dashed outline labelled "Ad placeholder" (never an imitation ad); in production an empty slot renders nothing. |
| Layout wrappers | `components/ads/AdPlacements.tsx` | `ResponsiveAd`, `ToolPageAd`, `ContentAd`. Spacing is built in, so a page cannot put a unit flush against a control. |
| ads.txt | `app/ads.txt/route.ts` | Generated from the publisher ID. |

Rules followed everywhere:
- No ad inside a tool workspace, result panel, upload area, settings, history, notification or permission card.
- No ad directly beside upload, edit, convert or download controls. Measured gaps are listed under QA.
- No custom pop-ups, pop-unders, interstitials or modal dialogs containing ads. Nothing is gated behind an ad, and no ad appears in response to uploading, editing, converting or downloading.
- No auto-refresh, no "click the ad" wording, no ads styled like buttons or navigation.
- No ads on the 404 page, legal pages, About, Contact, loading states or error states.

## Page-by-page audit

Status key:
- **Code ready · slot IDs missing**: placement implemented, waiting for a slot ID.
- **No ads (by design)**: deliberately left without ads.
- **Recommended, not implemented**: a possible future placement.

### Core pages

| URL | Page type | Existing placements | New / recommended | Policy issues | Status |
|---|---|---|---|---|---|
| `/` | Homepage (hero + popular tools, converter workspace, how-it-works, tool grid, why, guides, FAQ) | `homeTop` (after the converter workspace), `homeMid` (between the tool grid and "Why Image Cook"), `sidebar` rails (≥1536px) | `homeBottom` after the FAQ, before the footer — **added**. Rails changed from sticky to static. | None. `homeTop` sits below the workspace card with 80px+ of clear space plus the card's own padding. An ad between the intro and the workspace was **not** added: it would push the tool below the fold on phones. | Code ready · slot IDs missing |
| `/tools` | Tool directory | `directory` (between image and PDF sections) | — | None | Code ready · slot IDs missing |
| `/blog` | Guide index (cards only) | none | Recommended, not implemented: one unit after the card grid once there are ~12+ guides | Thin listing page today — an ad would outweigh the content | No ads (by design) |
| `/about` | Company info | none | none | Ads on About/Contact/legal pages add little and look spammy to reviewers | No ads (by design) |
| `/contact` | Contact form | none | none | Must not sit beside a form submit button | No ads (by design) |
| `/privacy-policy` | Legal | none | none | — | No ads (by design) |
| `/terms` | Legal | none | none | — | No ads (by design) |
| `/disclaimer` | Legal | none | none | — | No ads (by design) |
| any unknown URL | 404 (noindex) | none | none | AdSense forbids ads on error / no-content pages | No ads (by design) |
| `/ads.txt`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | Non-HTML | — | — | — | n/a |

### Tool pages (40)

All tool pages share one template (`app/[tool]/page.tsx`). Layout from top to bottom: hero with intro, the tool, the privacy note, How to use, Why use, explanatory article with sidebar, FAQ, related tools, guides.

| Position | Placement | Breakpoints | Separation from tool controls |
|---|---|---|---|
| Before the workspace | `toolTop` | ≥768px only (phones go straight to the tool) | 74–114px clear space above the tool card (measured), plus the card border |
| After the workspace / result | `toolContent` | all | Below the card **and** the privacy note; ≥48px margin. Results and download buttons stay inside the card, so the unit never touches them. |
| Informational section | `toolArticle` — **new** | <1024px, after the article's first section | Inside text only |
| Sidebar | `toolSidebar` | ≥1024px, not sticky | Beside article text, not beside the tool |
| After the FAQ | `toolBottom` | all | Text only |

| URL | Page type | Existing placements | New placements | Policy issues | Status |
|---|---|---|---|---|---|
| `/jpg-to-png` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/png-to-jpg` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/png-to-webp` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/jpg-to-webp` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/webp-to-jpg` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/webp-to-png` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/svg-to-png` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/svg-to-jpg` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/svg-to-webp` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/image-compressor` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/image-resizer` | Image tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/merge-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/split-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/remove-pages` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/organize-pages` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/scan-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/compress-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/repair-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/ocr-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/jpg-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/word-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/powerpoint-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/excel-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/html-to-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-to-jpg` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-to-word` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-to-powerpoint` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-to-excel` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-to-markdown` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/rotate-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/page-numbers` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/watermark-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/crop-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/edit-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/pdf-forms` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/unlock-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/protect-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/sign-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/redact-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |
| `/compare-pdf` | PDF tool | `toolTop` (≥768px), `toolContent`, `toolSidebar` (≥1024px), `toolBottom` | `toolArticle` (<1024px) — **added** | None found | Code ready · slot IDs missing |

At most four units render at any one width: desktop gets top/content/sidebar/bottom, phones get content/article/bottom.

### Guides (8)

| URL | Page type | Existing placements | New placements | Policy issues | Status |
|---|---|---|---|---|---|
| `/blog/jpg-vs-png-vs-webp-guide` | Guide (6 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |
| `/blog/compress-images-for-faster-websites` | Guide (6 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |
| `/blog/svg-vs-png-when-to-rasterize` | Guide (5 min) | `article` (mid-article) | `articleTop` — **added**; — (5-min guide: too short for a third unit) | None found | Code ready · slot IDs missing |
| `/blog/resize-images-for-social-media` | Guide (5 min) | `article` (mid-article) | `articleTop` — **added**; — (5-min guide: too short for a third unit) | None found | Code ready · slot IDs missing |
| `/blog/compress-pdf-for-email-and-portals` | Guide (7 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |
| `/blog/organize-sign-protect-pdfs-privately` | Guide (6 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |
| `/blog/how-to-redact-a-pdf-properly` | Guide (6 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |
| `/blog/scan-documents-with-your-phone` | Guide (6 min) | `article` (mid-article) | `articleTop` — **added**; `articleEnd` — **added** | None found | Code ready · slot IDs missing |

Guide rules (`app/blog/[slug]/page.tsx`):
- `articleTop` sits after the title and introduction, before the first section.
- `article` sits before a heading in the middle, and only when the guide has 4 or more sections. It is never placed inside a list, table or callout.
- `articleEnd` sits after the last section, only on guides of 6 or more minutes with 4 or more sections, and before the "Tools mentioned" cards.

## All placements and their slot variables

| Placement | Env variable | Pages | Implemented |
|---|---|---|---|
| `homeTop` | `NEXT_PUBLIC_AD_SLOT_HOME_TOP` | Home | yes (existing) |
| `homeMid` | `NEXT_PUBLIC_AD_SLOT_HOME_MID` | Home | yes (existing) |
| `homeBottom` | `NEXT_PUBLIC_AD_SLOT_HOME_BOTTOM` | Home | **yes (new)** |
| `sidebar` | `NEXT_PUBLIC_AD_SLOT_SIDEBAR` | Home, ≥1536px rails | yes (existing; now non-sticky) |
| `directory` | `NEXT_PUBLIC_AD_SLOT_DIRECTORY` | /tools | yes (existing) |
| `toolTop` | `NEXT_PUBLIC_AD_SLOT_TOOL_TOP` | 40 tool pages | yes (existing) |
| `toolContent` | `NEXT_PUBLIC_AD_SLOT_TOOL_CONTENT` | 40 tool pages | yes (existing) |
| `toolArticle` | `NEXT_PUBLIC_AD_SLOT_TOOL_ARTICLE` | 40 tool pages, <1024px | **yes (new)** |
| `toolSidebar` | `NEXT_PUBLIC_AD_SLOT_TOOL_SIDEBAR` | 40 tool pages, ≥1024px | yes (existing) |
| `toolBottom` | `NEXT_PUBLIC_AD_SLOT_TOOL_BOTTOM` | 40 tool pages | yes (existing) |
| `articleTop` | `NEXT_PUBLIC_AD_SLOT_ARTICLE_TOP` | 8 guides | **yes (new)** |
| `article` | `NEXT_PUBLIC_AD_SLOT_ARTICLE` | 8 guides | yes (existing; now needs 4+ sections) |
| `articleEnd` | `NEXT_PUBLIC_AD_SLOT_ARTICLE_END` | 6 guides | **yes (new)** |

**Missing IDs (all of them):**
- `NEXT_PUBLIC_ADSENSE_CLIENT`
- all 13 `NEXT_PUBLIC_AD_SLOT_*` values above

To fix this, create display ad units in AdSense (Ads → By ad unit → Display ads, "Responsive" size), copy each numeric `data-ad-slot`, and put them in `.env.local` or your host's environment variables. Then rebuild. You can reuse one unit ID for several placements, but separate units give you per-placement reporting. To switch a placement off without deleting its ID, use `NEXT_PUBLIC_AD_DISABLED=toolTop,sidebar`.

## Pop-ups and overlays: what is available, and what to enable

**Nothing on this site opens a pop-up, pop-under or modal containing an ad, and nothing should.** Overlay formats must come only from Google's own Auto ads, which Google controls and keeps policy-compliant. They are switched on in the AdSense dashboard, not in code. The existing loader (`adsbygoogle.js?client=…`) is all Auto ads needs, so **no extra code is required.**

| Format | Availability | Recommendation for Image Cook | Why |
|---|---|---|---|
| **Auto ads (master switch)** | Sites → your site → Ad settings | **On**, with the formats below and **ad load at the lowest setting** to start | Lets you use Google's overlay formats without custom code. The manual units above are respected. |
| **In-page ads** (Auto ads) | Auto ads → In-page formats | **Off at first.** Keep the manual units in control. Turn on later only as an A/B experiment. | Auto-inserted units can land beside tool controls. The manual units are placed deliberately away from them. |
| **Anchor ads** | Overlay formats → Anchor | **On**, bottom position. Leave "allow top anchor" **off**. | Low-friction, dismissible, good mobile revenue. After enabling, check on a phone that the bottom anchor doesn't hide the toast messages or the one-time notification card, which also sit at the bottom. |
| **Side rail ads** | Overlay formats → Side rails | **On** for wide desktop screens. If you do, consider `NEXT_PUBLIC_AD_DISABLED=sidebar` so the homepage doesn't show both Google's rails and its own. | Uses empty margins only; never covers content. |
| **Vignette ads** | Overlay formats → Vignette | **Off**, at least until real traffic data exists. If you test it later, allow only the "on page exit / navigation" trigger. | Vignettes appear when a visitor follows a link. On a tool site, that can be the moment they move from one step to the next. The rule "never force an ad when a user uploads, edits, converts or downloads" is easiest to guarantee with vignettes off. |
| **Multiplex** | Auto ads → In-page → Multiplex | Optional, **off** to start | Fine below content, but it overlaps with the "Related tools" and "More guides" sections. |
| **Ad intents / auto-generated links** | Auto ads → Intent-driven formats | **Off** | It turns words in the instructions into links that look like site navigation. |
| **Optimise existing ad units** | Auto ads | **On** | Lets Google choose the best size for the manual units. |

Recommended page exclusions (Auto ads → Page exclusions): `/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`. Optionally add `/blog`.

## Dashboard settings to enable manually

1. **Sites**: add the production domain. Verify it with the auto-generated `/ads.txt` (needs `NEXT_PUBLIC_ADSENSE_CLIENT`) and wait for approval.
2. **Ads → By ad unit**: create the responsive display units and copy their slot IDs into the env vars above.
3. **Ads → By site → Auto ads**: apply the recommendations from the table above.
4. **Privacy & messaging**:
   - publish a **GDPR (European regulations) consent message**, which uses a Google-certified CMP and is required for EEA/UK/Switzerland traffic;
   - publish the **US state regulations** message if you have US traffic.
5. **Blocking controls**: review the sensitive categories, for example gambling or dating, to suit your audience.
6. **Ad review centre**: optional manual review at the start.

## Revenue and UX recommendations

- Revenue on a tool site comes mostly from tool pages, which make up 40 of the 56 pages. The strongest units are probably `toolContent` (seen while a task runs) and `toolBottom`/`toolArticle` (seen by readers). Track per-placement RPM with separate unit IDs before adding anything.
- Don't add units **inside** the workspace, in the result area, or between a file and its download button. The short-term CTR gain risks invalid-click penalties and account limits.
- Grow the content, not the ad count: longer, genuinely useful guides add higher-value article units. The `/blog` index can take one unit after the card grid once it has more entries.
- Keep Core Web Vitals healthy:
  - the loader is `afterInteractive`;
  - units reserve height (no CLS);
  - units hidden at a width never request an ad.
- Re-run the QA below after enabling Auto ads. Google may add units you didn't plan for.

## QA performed

Measured in development, at 375px and 1366px widths, with the dashed placeholders standing in for ads. These are the distances from each visible placeholder to the nearest button, input, select, label or download link in the main content:

| Page | 375px | 1366px |
|---|---|---|
| `/` | homeTop 644px, homeMid, homeBottom far below | homeTop 356px |
| `/image-compressor` | toolContent 239px, toolArticle 3000px+, toolBottom | toolTop 114px, toolContent 235px, toolSidebar, toolBottom |
| `/image-resizer` | toolContent 237px | toolTop 106px, toolContent 227px |
| `/merge-pdf` | toolContent 239px | toolTop 114px, toolContent 235px |
| `/jpg-to-png` | toolContent 239px | toolTop 74px (above the tool card), toolContent 235px |
| `/tools`, guides | no form controls nearby | no form controls nearby |
| `/blog`, `/about`, `/contact`, legal pages, 404 | no units | no units |

Horizontal overflow: none at either width on any audited page.

## Remaining issues

- **Ads are not live:** the publisher and slot IDs are missing, and the site has not been approved.
- After enabling the Anchor format, check on a real phone that it doesn't overlap the bottom toast or notification card.
- If Google's Side rail format is enabled, disable the custom homepage rails (`NEXT_PUBLIC_AD_DISABLED=sidebar`).
