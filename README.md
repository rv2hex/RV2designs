# RV2 Designs — portfolio

A hand-built portfolio for **RV2 Designs** — Rishi Vijay Vishwakarma (design, build and search) and Rinu Vishwakarma (senior developer) — Mumbai. The site presents **Web design, SEO & AEO**, with four builds: two live client projects (both still labelled “Under construction”) and two self-initiated concept studies.

No framework, no build step, no analytics, no trackers, no cookie banner. Every page works from a static host and from `file://`.

## Pages and routes

| Route | Purpose | Indexable |
| --- | --- | --- |
| `/` (`index.html`) | Main portfolio: four builds, standard, themes, process, pricing + FAQ, studio, contact form | Yes |
| `/services/` | Services hub: five service tracks, includes list, process, stack, starting prices | Yes |
| `/services/web-design-mumbai/` | Web design in Mumbai service page: scope by tier, local process, FAQ, `Service` + `Offer` schema | Yes |
| `/guides/` | Guides hub | Yes |
| `/guides/website-cost-mumbai/` | Guide: what a website costs in Mumbai (tiers, add-ons, exclusions, FAQ) | Yes |
| `/guides/seo-vs-aeo/` | Guide: SEO vs AEO — overlap, differences, what Google says | Yes |
| `/guides/custom-coded-vs-template-website/` | Guide: custom code vs templates with dated Lighthouse snapshots | Yes |
| `/case-study/pk-kadka-interiors/` | P.S. Kadka Interior case study — five pages, calculator, Google Translate toggle, measured snapshots | Yes |
| `/case-study/thryd/` | THRYD. — Third Eye case study | Yes |
| `/website-audit/` | Website Health Check: six-question scorecard, fixes and lead form | Yes |
| `/work/hotel-pinewake/` | Fictional Hotel Pinewake concept | No (`noindex, nofollow`) |
| `/work/slow-beam-coffee/` | Slow Beam Coffee concept | No (`noindex, nofollow`) |
| `/404.html` | Not-found page; links back to the home page and health check | Not indexable |

`robots.txt` and `sitemap.xml` list the ten indexable pages only; `noindex` concept pages and `404.html` stay out of both. `robots.txt` works on a custom domain; GitHub Pages project sites do not serve a project-level `robots.txt` at the host root, but the Workers canonical host serves it at the root. The sitemap remains valid at its project URL and can be submitted in Search Console.

## Deployment

- **Repository:** `https://github.com/rv2hex/RV2designs` (branch `main`).
- **Canonical host:** `https://rv2designs.rv2hex.workers.dev/` — Cloudflare Workers static assets (`wrangler.jsonc`, `_redirects`, `.assetsignore`). `wrangler deploy` from the repo root publishes it. `robots.txt`, `sitemap.xml`, `llms.txt` and the Google/Bing verification files are served at the root here.
- **Mirror:** `https://rv2hex.github.io/RV2designs/` — GitHub Pages from the same `main` branch; canonicals point to the Workers host.
- **One base for everything:** canonical links, Open Graph/Twitter URLs and images, JSON-LD (`@id`, `url`, `image`, `logo`), `robots.txt`, `sitemap.xml`, `llms.txt`, social previews and the `404.html` links all use the Workers base. Client project links (`PK_kadka_interiors`, `THRYD`) stay separate.
- **Print assets:** the `pamphlet/` folder still links to the GitHub Pages base for QR codes; those URLs keep working.

### Redeploy

1. Cloudflare + Bing/IndexNow: `./scripts/deploy.sh` — runs `wrangler deploy`, then `python3 scripts/indexnow.py` submits every `<loc>` in `sitemap.xml` to IndexNow (key file `5d6d07b3df903d828fa41d40546e9a11.txt` is served at the root).
2. GitHub Pages mirror: push `main` to `origin`.
3. Confirm all ten indexable pages return 200 (`/`, `/services/`, `/services/web-design-mumbai/`, `/guides/`, `/guides/website-cost-mumbai/`, `/guides/seo-vs-aeo/`, `/guides/custom-coded-vs-template-website/`, `/case-study/pk-kadka-interiors/`, `/case-study/thryd/`, `/website-audit/`); check that each folder path without the trailing slash 301s to its trailing-slash canonical, that `/pamphlet/` returns 200, and that an unknown path returns the custom 404.
4. **Custom domain (later, recommended):** add the domain to the Cloudflare Worker (`Workers & Pages → rv2designs → Settings → Domains & Routes`), then replace the exact base string everywhere in the project:

   `https://rv2designs.rv2hex.workers.dev/` → `https://your-domain.example/` (keep the trailing slash).

   That one find-and-replace updates canonical URLs, `og:url`, `og:image`, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt` and the 404 links. Then resubmit `https://your-domain.example/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Client names and links are unaffected.
5. Check `/website-audit/` after deployment with `?site=` traffic or a manual run; the optional PageSpeed key uses the visitor's browser to call Google.

## What changed in this pass

### 1. Crawlability and metadata

- Hero and meta headline rephrased from the awkward “Web design, SEO & AEO that earns the first call” to **“Web design, SEO & AEO built to earn the first call.”**; `og.jpg` regenerated with the same wording and the rupee glyph fixed.
- Added `robots.txt`, `sitemap.xml` and `404.html`; noindex concept pages stay out of both.
- Canonicals, `og:url`, `og:image`, `twitter:image` and structured data use the new `/RV2designs/` base.
- JSON-LD on the home page is a `@graph` with `WebSite` and `ProfessionalService` (with `image`, `logo`, `@id`, sameAs and no invalid worldwide `areaServed`). The THRYD. case study carries an `Article`/`CreativeWork` schema with its own `image`, publisher `logo`, `isPartOf` WebSite, author, about and mentions.
- Self-hosted Latin-subset WOFF2 fonts with `font-display: swap`; Google Fonts links and preconnects removed. HTTP(S) pages preload the active display font via a small head script; `file://` skips preloading because Chrome blocks CORS font preloads there. Fraunces keeps only the weights in use (400 / 600 / 700 and italic 400) and the axes the CSS uses (`opsz`, `SOFT`, `WONK`).
- `assets/fonts/OFL-NOTICE.md` records the font copyrights and SIL OFL 1.1 licence.

### 2. Honesty and naming

- **Hotel Odisej is gone.** The third build is **Hotel Pinewake**, an openly fictional hotel concept. It uses `.example` email addresses, demo booking copy, no real phone numbers or live booking/social links, placeholder Unsplash photography with credits, and a “Not affiliated with Hotel Odisej or any real hotel” footer. Credits are in `work/hotel-pinewake/PHOTO-CREDITS.md`.
- The comparison table is framed as “In my experience — not a survey” with a caveat rather than unsourced market ranges.
- The client work keeps its real status: P.S. Kadka Interior and THRYD. are both live and still labelled “Under construction”. No testimonial or finished-client claim is invented.
- The GitHub repo was renamed to **`rv2hex/THRYD`** and the lowercase local asset, theme and CSS identifiers use `thryd`. The client checkout remote now points at `https://github.com/rv2hex/THRYD.git`. GitHub redirects the old repository URL, but the old Pages URL (`…github.io/THYRD.777/`) now returns 404; the storefront is live at `https://rv2hex.github.io/THRYD/`. Portfolio links and the case study schema use the new URL. All THRYD.-repo URLs (canonical, OG, JSON-LD, sitemap, robots, admin repo name, docs) were repointed on 19 Dec 2026; any external links still pointing at `/THYRD.777/` need updating.
- Real measured results replace filler proof for the two live clients (mobile Lighthouse): P.S. Kadka Interior was first recorded at **99 / 100 / 100 / 100** (18 Dec 2026); fresh 23 Dec 2026 runs in Pass 6 supersede that snapshot with **Home median 93 / 100 / 100 / 100** (range 91–98) and **Projects median 100 / 100 / 100 / 100** (range 94–100), Lighthouse 12.8.2. THRYD. stays at **91 / 100 / 100 / 100** (median of three live runs, 19 Dec 2026; up from 67 / 96 / 100 / 100). The THRYD. case study states the current scores and the remaining LCP/main-thread targets.

### 3. Assets, video and themes

- Removed unused files: `assets/img/thyrd/*`, unused THRYD gallery exports (`thryd-collection.webp`, `thryd-contact.webp`, `thryd-lookbook.webp`) and `touch-purple.png`.
- SVGs optimised with SVGO (multipass, precision 1): logos are about 5.8 KB each and favicons about 1.1 KB each.
- Hotel page no longer embeds base64 fonts; it reuses the shared self-hosted WOFF2 files.
- Tall screenshots stay lazy-loaded below the fold. All images carry `decoding="async"`; only the first main cover (`pk-top.webp`) has `fetchpriority="high"`.
- `coffee-crop.mp4` is H.264 720p (1136×720, CRF 28, faststart, about 2.0 MB, down from about 6.2 MB). Mobile / Save-Data / 2G gets `coffee-crop-480.mp4` (CRF 30, about 0.9 MB) chosen in JS so phones never fetch the 720p file. Both sit behind `preload="metadata"`.
- Gallery and Dusk assets: the active favicon and `touch-*` links are switched in `main.js` only when a theme is chosen; proof-card previews are separate lazy-loaded thumbnail images. No Gallery/Dusk theme asset is preloaded up front.

### 4. Conversion path

- A short contact brief on the main page collects **name, business, budget range and what they sell**; it routes to WhatsApp (or email) with the brief prefilled.
- “Free audit” is now **Website Health Check**; `/website-audit/` keeps its route for continuity. The six answers and computed score are passed into the lead form and into the fallback message/email; the result region is `role="status"` with `aria-live="polite"` and receives keyboard focus after scoring.
- Main page navigation includes **Process** on both desktop and mobile (five-step sequence with section numbering 01–08); the health-check page links back and across.
- Optional form endpoints are intentionally empty constants until an owner provides them:
  - `CONTACT_ENDPOINT` in `assets/js/main.js`
  - `LEAD_ENDPOINT` in `assets/js/audit.js`
  - `PAGESPEED_KEY` in `assets/js/audit.js` (optional PageSpeed Insights API key)
  With endpoints empty, both forms use the tested WhatsApp/email handoff and store nothing. Paste a Formspree-compatible URL into either constant to enable server-side delivery; test one real submission before announcing it. The PageSpeed line stays silent on a missing key or failed request.

### 5. Accessibility and QA

- Contrast tokens were strengthened across all three themes. Automated contrast checks pass across Archive, Gallery and Dusk default states plus the contact-status and health-check result/lead states (including `.fine`, `.cover-tag--soft`, `.stat` and the case-study stat band `#fff` on `#e4002b`); Slow Beam and all non-overlay hotel text also pass, and the hotel header over its darkened hero image was checked against rendered pixels.
- Health-check results announce and focus correctly; both forms have live status text, native validation and visible focus styles.
- All screenshot alts are descriptive and matched to the regenerated captures. The Hotel Pinewake top, tall and mobile screenshots and the `og.jpg` card were regenerated for this pass.
- `404.html` uses the site's Archive styling and needs no server-side routing.

### Known owner actions and limits

- **Deploy:** `main` is pushed and GitHub Pages is built at `https://rv2hex.github.io/RV2designs/`; every push to `main` redeploys. (Earlier note “not done yet” was from before the Pages build.)
- **Forms:** no real Formspree/Netlify credentials are included; fallback works from the browser, server-side delivery needs an endpoint.
- **Client sign-off:** a real THRYD./PK quote or finished-launch claim needs the client's approval; until then both stay “Under construction”. The measured Lighthouse scores are dated snapshots, not guarantees.
- **Custom domain + Search Console:** still optional for a branded domain, but search verification is now the priority: verify the Workers host in Google Search Console, Bing Webmaster Tools and Brave, submit `sitemap.xml`, and request indexing for the seven new URLs.
- **THRYD. rename:** completed on GitHub and Pages is built at `https://rv2hex.github.io/THRYD/`; update external links/business profiles that still point at `/THYRD.777/`.
- **Pending owner decisions:** scope of the one-off ₹35,000 quote (not a public tier); whether Google Business Profile setup/optimisation is offered and at what price; ownership/source-file policy wording beyond the current 50/50 + source-after-final-payment terms; real form endpoints.
- **Stale off-site drafts:** `/home/rv2/projects/rv2designs-seo-assets/` and `/home/rv2/projects/rv2-instagram/assets/post-price.html` still carry old pricing/domain copy and are not part of the deployed site; align or retire them before publishing.

## Pass 2 — AEO and crawl polish (19 Dec 2026)

- Added **`llms.txt`** at the repo root: key pages, services, pricing, studio facts, live client builds and concept pages. Linked from the home `<head>` as `rel="alternate" type="text/plain"`.
- **`robots.txt`** now states an explicit AI crawler policy: search and citability bots allowed (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`, `Applebot`), model-training crawlers disallowed (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`). The GitHub Pages project-site limitation is unchanged and still documented in the file.
- `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">` added to the three indexable pages; noindex concepts and `404.html` stay `noindex, follow`.
- `<html lang="en-IN">` site-wide (matches JSON-LD `inLanguage`), and `og:locale` = `en_IN` on the three indexable pages.
- Home meta description (plus `og:description` and `twitter:description`) refreshed to 151 characters; THRYD. case study description trimmed from 184 to 133 characters.
- **Website Health Check:** added a visible six-question FAQ (`details`/`summary`, styled with the page tokens and G2 easing) and a matching `FAQPage` JSON-LD; the page JSON-LD is now a `@graph` of `WebSite`, `ProfessionalService`, `WebPage` and `FAQPage`. Question and answer text is identical between the page and the schema.
- All JSON-LD blocks were re-parsed as valid JSON after the edits.

## Pass 3 — THRYD. storefront performance and truth pass (19 Dec 2026)

- **THRYD. storefront (commit `5089fff` on `rv2hex/THRYD`):** product images converted to WebP q80 (6.77 MB → ~626 KB across 12 views; original PNGs kept beside them); Archivo Black, Cormorant Garamond, Instrument Serif and Inter self-hosted in `assets/fonts/` with `OFL-NOTICE.md` (Google Fonts links removed); above-the-fold font preloads, centre-rack side image preloaded with `fetchpriority=high`, rack images decoded async; stat/steps label contrast raised to AA; `bagBtn` and RV2 credit accessible names aligned with visible text; about logo and lookbook images given dimensions; `min-height` reserved on the rail; canonical, OG, JSON-LD, sitemap, robots, admin repo config and docs repointed from `/THYRD.777/` to `/THRYD/`; footer credit link updated to this portfolio.
- **Measured live (GitHub Pages, Lighthouse 13.9.1, mobile preset, median of three runs):** **91 Performance · 100 Accessibility · 100 Best Practices · 100 SEO** (18 Dec: 67 / 96 / 100 / 100). LCP median 3.15 s, CLS 0, TBT median 110 ms, transfer 881 KiB on live (local baseline before the pass: 7,278 KiB). Remaining diagnostic items: LCP and main-thread work; responsive image variants for below-fold imagery.
- **Case study truth pass:** brief, direction, lookbook caption, outcome and alts now describe the live Drop 01 (The Double, The Soft Riot, The Oath, The Worn Signal, The Blank) instead of the earlier Victorian-coat lineup. Replaced the five stale case-study captures (`thryd-hero`, `thryd-lookbook-crop`, `thryd-product`, `thryd-mobile-hero`, `thryd-mobile-product`) with fresh captures of the live storefront, replaced the three old garment plates with current cutouts (`garment-double`, `garment-riot`, `garment-worn-signal`), and deleted the three old garment files. Homepage result line and case-study status note updated to the new measured scores.

## Mobile Lighthouse QA (19 Dec 2026)

Local static server (`http://127.0.0.1:8765`), Lighthouse 13.9.0 mobile preset with simulated throttling. Scores out of 100.

| Route | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 72 → **95** | 100 → **100** | 100 → **100** | 100 → **100** |
| `/case-study/thryd/` | 99 → **99** | 96 → **100** | 100 → **100** | 100 → **100** |
| `/website-audit/` | 99 → **98** (3-run median; range 95–99) | 100 → **100** | 100 → **100** | 100 → **100** |

After metrics: home FCP 1.9 s, LCP 1.9 s, TBT 200 ms, CLS 0, 850 KiB; case study FCP/LCP 1.7 s, TBT 0 ms, CLS 0.013, 507 KiB; health check FCP/LCP 1.7 s, TBT 100 ms on the latest run (0–230 ms range), CLS 0, 184 KiB. Audit-page TBT varies between local runs; no audit code path changed in the last pass. No external requests were recorded on any of the three pages.

## Pass 4 — pricing scope ladder (20 Dec 2026)

- Pricing cards now state the search scope up front: **Starter ₹25,000 — build only, no SEO or AEO**; **Standard ₹50,000** (was ₹55,000) — **SEO only, technical + on-page, no AEO**; **Premium ₹1,00,000** — **SEO + AEO** (answer-ready copy, FAQ blocks, consistent entity details, baseline on agreed buyer questions). The old cards listed “SEO & AEO foundations” on Starter and Standard but left Premium to imply it via “Everything in Standard”.
- `index.html`: pricing cards, pricing intro, build-standard section, process steps, fine-print “Search & AEO” term, compare row, contact price line and budget options, meta/OG/Twitter descriptions and `makesOffer` JSON-LD (Standard `price` 50000) all aligned to the ladder.
- `llms.txt`: tiers, per-tier SEO/AEO scope and facts updated; hosting + domain ₹2,000 is labelled infrastructure only (no SEO/AEO).
- `assets/css/style.css`: `.rate-list li.rate-scope` highlights the scope line on each card.
- No other price claims changed; website-audit copy (“From ₹25,000”, “tune-up from ₹20,000”) stays accurate.

## Pass 5 — pricing FAQ (21 Dec 2026)

- Added an 11-question **Pricing FAQ** inside `#pricing` on the homepage (before the closing pricing CTA), using the same `<details>`/`<summary>` pattern as the Website Health Check FAQ, with a matching `FAQPage` node in the homepage JSON-LD `@graph` (visible answers mirror the schema text).
- Covers: ecommerce vs product catalogue (THRYD-style catalogue + WhatsApp ordering; full checkout/payment gateway is a separate custom scope), product sizes/colours/prices, WhatsApp ordering, Mumbai targeting by tier, SEO/AEO scope by tier, Google Business Profile (separate scope), exact package inclusions, domain/hosting/maintenance costs, ownership and admin access, portfolio proof (two live client builds under construction + two concepts — no invented third client site), and after-delivery costs.
- The ₹35,000 figure was a one-off client quote, not a public tier, so it is not published; the FAQ uses the current ₹25,000 / ₹50,000 / ₹1,00,000 ladder.
- `assets/css/style.css`: `.pricing-faq` block and `.faq-item` styles, collapsing to one column under 760px.
- `llms.txt`: added the pricing FAQ topics.

## Pass 6 — guides, services, P.S. Kadka case study (23 Dec 2026)

- **Seven new indexable pages, generated from shared chrome and committed as plain static HTML** (no runtime build step): `/guides/`, three guides (`website-cost-mumbai`, `seo-vs-aeo`, `custom-coded-vs-template-website`), `/services/`, `/services/web-design-mumbai/` and `/case-study/pk-kadka-interiors/`. Each has a unique title, description, H1 and canonical on the Workers host; `BreadcrumbList` and `WebSite` links; page-appropriate `CollectionPage`/`Article`/`Service`/`Offer`/`FAQPage` JSON-LD; and direct answers above the fold.
- **New editorial layer:** `assets/css/editorial.css` sits on top of Archive tokens for hubs, guides and service pages; the PK case study uses `html.kadka` tokens (cream, walnut, Fraunces display, Karla working sans). Footer expanded to 10 links; mobile menu gained an "Explore" column (Services, Guides, P.S. Kadka case study); homepage, health check and THRYD case study footers/menus updated; homepage gained a "Read next" strip and a link from the P.S. Kadka work card to the case study.
- **PK case study facts (all checked against the live site/repo):** 5 static pages; 8 selected works; 22-photo archive; 9 service areas; four ranged calculator services (kitchen from ₹13,600/running ft, wardrobe from ₹2,250/sq ft, office interiors from ₹1,770/sq ft, complete home from ₹1,165/carpet sq ft) plus five custom-quote categories; 18% GST; optional 7.5% buffer ticked by default; PDF/print and WhatsApp summary; founder Pramod Vishwakarma and 25-year experience including Girnar Chaha; co-founder Vinod Vishwakarma and architect Jayesh Seth. Hindi is an **English/हिंदी toggle powered by Google Translate**, not hand-written Hindi; the homepage claim was corrected to match.
- **Fresh measured snapshots (live GitHub Pages site, Lighthouse 12.8.2, mobile preset, 3 runs each, 23 Dec 2026):** Home median **93 / 100 / 100 / 100** (performance range 91–98; LCP 2.1 s, CLS 0, TBT 290 ms, 875 KiB); Projects median **100 / 100 / 100 / 100** (range 94–100; LCP 1.3 s, CLS 0, TBT 80 ms, 761 KiB). Homepage PK snapshot line and case-study Outcome updated to these numbers; the old 99/100/100/100 home-card claim was removed.
- **Web-designer audit fixes applied before launch:**
  - Added missing `.ed-factrow`, `.ed-split`, `.ed-split-card` and `.ed-split-note` styles; removed dead `.ed` wrapper class; replaced the six-card "includes" grid with a spec list (`.ed-includes`) so the services hub does not repeat an identical card grid.
  - Added `.ed-cta :focus-visible` override using the on-ink accent (previously the accent outline fell under 3:1 on dark ink); scoped `.ed-card` hover rules to anchors; moved both inline `style=""` attributes to CSS.
  - Removed faux bold/italic by setting `font-synthesis: none` (Space Grotesk is self-hosted at 400 only); emphasis is accent colour, roman.
  - Raised microtype to a 12px floor across `editorial.css`, the case-study layer and `style.css` (including `.fine`, labels, table headers, captions, footer/menu text; microtype previously reached 8px on the homepage).
  - Wrapped all hover rules in `@media (hover: hover) and (pointer: fine)` in both `style.css` and `editorial.css`, after splitting mixed selectors such as `.nav a[aria-current]` so active state still works on touch; only the reduced-motion rule `.cs-next:hover` remains outside the block. Softened the theme-proof hover lift to a border change.
  - Shortened `.js .reveal` from 0.8 s to 0.4 s and `.cs-next-media img` from 0.6 s to 0.35 s; added `.btn:active { transform: scale(0.97) }` press feedback, disabled under reduced motion; extended reduced motion to the case-study hover zoom.
  - Enlarged tap targets: breadcrumb links, byline author link, case-study TOC links (44px min-height), caption links, `.tlink` hit area and `.btn-header` (44px min-height); mobile menu/footer links already passed 44px.
  - Moved `.reading-strip` styles into `style.css` so the homepage can use the strip; added PK case-study swatch classes with no inline styles.
- **Crawl files:** `sitemap.xml` now lists 10 URLs (lastmod 2026-12-23); `_redirects` adds 301s for the seven new folder paths; `llms.txt` lists the new pages, pricing/Fact corrections and fresh PK snapshot; `robots.txt` unchanged (search/citation bots allowed, training bots disallowed).
- **Known audit items deliberately left:** CSS remains desktop-first with `max-width` breakpoints; inline head/bottom scripts (theme, font preload, JSON-LD, clock, fallback) are the existing site pattern; `.cs-toc` keeps a light `backdrop-filter` blur; long-form guides still use em dashes for rhythm. These are noted, not blockers.

## Design direction

- Editorial/print-catalogue structure, not a SaaS landing page.
- **Archive (default):** Space Grotesk display, Karla working sans, sage paper, forest ink, pine accent.
- **Gallery:** Fraunces display and italic emphasis, Karla working sans, chalk paper, near-black ink, vermilion accent.
- **Dusk:** Playfair Display display, Karla working sans, near-black paper, warm bone, brass accent.
- **Editorial layer (guides, services):** Archive tokens with a narrower reading measure, sticky contents, answer boxes, rate/step lists and spec-table includes. Space Grotesk headings use roman accent colour (no synthetic italics/bold); body Karla.
- **P.S. Kadka Interior case study:** cream paper, walnut accent and Fraunces display with Karla working sans (`html.kadka` tokens); real Fraunces italic emphasis, stat band, sticky section TOC and measured-score table.
- **THRYD. case study:** Archivo Black, Cormorant Garamond and Inter on bone, ink and signal red.
- **Hotel Pinewake concept:** Fraunces and Karla on cream, olive, navy and sand.
- **Slow Beam Coffee concept:** Fraunces and Archivo on stone/cream, coffee brown and green.
- Sharp corners, hairline rules, generous white space, real screenshots rather than device mockups, restrained motion (reveals, moving plate, mobile menu, radial palette wipe). Snapshot mode (`?snapshot`) disables entrance states for visual review; reduced motion is respected.

## Files

```
index.html                          Main portfolio
assets/css/style.css                Main design system, themes, responsive rules, reading strip
assets/css/editorial.css            Editorial layer: guides, services, PK case study
assets/js/main.js                   Themes, nav, reveals, contact brief, clock
services/index.html                 Services hub
services/web-design-mumbai/index.html   Web design in Mumbai service page
guides/index.html                   Guides hub
guides/website-cost-mumbai/index.html   Website cost guide
guides/seo-vs-aeo/index.html        SEO vs AEO guide
guides/custom-coded-vs-template-website/index.html   Custom-coded vs template guide
website-audit/index.html            Website Health Check
assets/js/audit.js                  Scorecard, optional PageSpeed, lead handoff
case-study/pk-kadka-interiors/index.html   P.S. Kadka Interior case study
case-study/thryd/index.html         THRYD. case study
case-study/thryd/case.css           Case-study layout and type specimens
work/hotel-pinewake/                Fictional Hotel Pinewake concept (HTML/CSS/JS, images, credits)
work/slow-beam-coffee/              Slow Beam Coffee concept (film, demo bag)
assets/img/                         Logos, favicons, touch icons, screenshots, OG cards
assets/img/case/                    Case-study captures: pk-hero/work/founder/calculator/mobile/og, thryd-hero
assets/fonts/                       Self-hosted WOFF2 subsets, fonts.css, OFL-NOTICE.md
robots.txt, sitemap.xml, llms.txt, 404.html   Crawl, sitemap, AI index and not-found files
_redirects                          Cloudflare Workers 301s for folder routes
```

## Provenance and credits

- **Design and build:** Rishi Vijay Vishwakarma, RV2 Designs, Mumbai — [GitHub](https://github.com/rv2hex), [LinkedIn](https://www.linkedin.com/in/rv2----/).
- **Senior developer:** Rinu Vishwakarma, RV2 Designs — [GitHub](https://github.com/RinuVishwakarma), [LinkedIn](https://www.linkedin.com/in/rinu-vishwakarma-57120a19b).
- **Client work:** P.S. Kadka Interior (`PK_kadka_interiors`) and THRYD. — Third Eye (`THRYD`). THRYD. is a pro bono, full-scope engagement; orders are composed on the site and finished on WhatsApp, with no payment gateway.
- **Screenshots:** live captures for P.S. Kadka Interior and THRYD.; local concept captures for Hotel Pinewake and Slow Beam Coffee. The PK case-study figures (`assets/img/case/pk-hero.webp`, `pk-founder.webp`, `pk-work.webp`, `pk-calculator.webp`, `pk-mobile-hero.webp`, `pk-og.jpg`) are fresh captures of the live site from 23 Dec 2026; photography on that site is the studio's own project imagery, and RV2 does not claim authorship of it. THRYD. garment cutouts and the label mark were supplied by THRYD.; contact and lookbook crops are labelled in the case study.
- **Hotel Pinewake:** fictional concept; placeholder Unsplash photography, including the contributions of Unsplash photographers credited by URL in `work/hotel-pinewake/PHOTO-CREDITS.md`. Not commissioned by or affiliated with Hotel Odisej or any real hotel. The site is not a real booking service.
- **Slow Beam Coffee:** concept for a fictional Providence roaster; checkout is a demo that sends and charges nothing.
- **OG images:** `assets/img/og.jpg` (1200×630) composes the four current screenshots in the Archive palette; `assets/img/case/pk-og.jpg` is the P.S. Kadka case-study card; `assets/img/case/thryd-og.jpg` is the THRYD. card. The new guides/services pages reuse `og.jpg`.
- **Fonts:** Space Grotesk, Playfair Display, Karla, Fraunces, Archivo, Archivo Black, Cormorant Garamond and Inter, self-hosted as Latin subsets under SIL OFL 1.1; see `assets/fonts/OFL-NOTICE.md`.
- **Contact:** `rv2xx699@gmail.com`, WhatsApp `+91 99872 79570`, Mumbai (Kandivali West). Instagram [@rv2designs](https://www.instagram.com/rv2designs/), GitHub [rv2hex](https://github.com/rv2hex).
