# Google Search Console setup

The site is ready to be crawled: it has a sitemap, robots.txt, canonical URLs and structured data. It has **not** been submitted to Google. Google decides on its own whether and when to index pages and how to rank them, and nothing here guarantees either.

Replace `https://www.your-domain.com` below with your real domain, the same value as `NEXT_PUBLIC_SITE_URL`.

## 0. Before you start

1. Set `NEXT_PUBLIC_SITE_URL` in your hosting environment to the final production URL. Use one form (for example `https://www.your-domain.com`) and redirect the others to it: http → https, and the bare domain → www, or the other way round.
2. Deploy, then open these and check that they show your domain, not `localhost` or `example.com`:
   - `https://www.your-domain.com/robots.txt` should end with `Sitemap: https://www.your-domain.com/sitemap.xml`.
   - `https://www.your-domain.com/sitemap.xml` should list 56 URLs.
   - On any page, View Source should show `<link rel="canonical" href="https://www.your-domain.com/...">`.

## 1. Add and verify the domain

1. Go to <https://search.google.com/search-console> and sign in with the Google account that should own the property.
2. Click **Add property** and choose **Domain**. Enter `your-domain.com`, with no `https://` and no `www`. A Domain property covers every subdomain and both http and https.
3. Google shows a `TXT` record such as `google-site-verification=…`. Add it to the domain's DNS at your registrar or DNS host, then click **Verify**. DNS changes can take from a few minutes to a day to appear.
4. If you can't edit DNS, add a **URL prefix** property for `https://www.your-domain.com/` instead. Verify it in one of these ways:
   - With an **HTML tag**: add it in `app/layout.tsx` under `metadata.verification = { google: "<code>" }`, then deploy.
   - With an **HTML file**: put the downloaded file in `public/`, then deploy.

## 2. Submit the sitemap

1. In the property, open **Indexing → Sitemaps**.
2. Enter `sitemap.xml` (the full URL is `https://www.your-domain.com/sitemap.xml`) and click **Submit**.
3. The status should change to **Success**, and "Discovered pages" should show 56. "Couldn't fetch" usually means the domain variable was wrong at build time, or the URL was typed incorrectly.

You only need to submit once. Google re-reads the sitemap on its own. Guide `lastmod` dates come from the `updated` field in `data/guides-*.ts`, so update that field when you change a guide.

## 3. Inspect important URLs

Use the search bar at the top of Search Console (**URL inspection**) for a few key pages:

- the homepage;
- `/tools`;
- popular tools such as `/image-resizer`, `/image-compressor`, `/jpg-to-png`, `/merge-pdf` and `/compress-pdf`;
- one guide, such as `/blog/jpg-vs-png-vs-webp-guide`.

For each one, click **Test live URL** and check these:
- **Page availability**: "Page can be indexed".
- **Indexing allowed?** Yes.
- **User-declared canonical**: the same URL.
- **View tested page → Screenshot**: shows the page, which confirms Google can load the CSS and JS.

## 4. Request indexing for new or updated pages

After publishing a new tool or guide, or making a significant change, inspect the URL, click **Test live URL**, then **Request indexing**. There is a daily quota, so use it for important pages rather than every small edit. The sitemap covers the rest.

## 5. Monitor indexing and performance

- **Indexing → Pages** shows indexed and not-indexed URLs with reasons.
  - "Crawled – currently not indexed" and "Discovered – currently not indexed" are Google's choice, and are common for new sites.
  - "Duplicate without user-selected canonical", "Blocked by robots.txt", or 404s on listed URLs point to a real problem worth fixing.
- **Experience → Core Web Vitals** shows real-user speed data once there is enough traffic.
- **Enhancements** lists structured data Google found, such as Breadcrumbs, with any errors.
- **Performance → Search results** shows queries, clicks, impressions and positions. It fills in over the first weeks.
- Turn on email alerts under **Settings → Users and permissions / Email preferences** so new issues reach you.

## External checks worth running after launch

- **Rich Results Test** (<https://search.google.com/test/rich-results>): test a tool page (WebApplication, FAQPage, BreadcrumbList) and a guide (Article, BreadcrumbList). Notes:
  - Google shows FAQ rich results only for a small set of authoritative government and health sites, so the FAQ markup on these pages will validate but won't produce FAQ snippets.
  - Software rich results need ratings or reviews. The site has none and doesn't invent any, so WebApplication markup won't produce a rich result.
- **Schema Markup Validator** (<https://validator.schema.org>): checks the JSON-LD against Schema.org as a whole.
- **PageSpeed Insights** (<https://pagespeed.web.dev>): checks mobile performance on the live domain.
