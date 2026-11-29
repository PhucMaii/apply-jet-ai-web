# SEO Content Audit
## ApplyJet (codebase review: `ai-filler/`)
### Date: 2026-11-28

> Scope: static review of the source code (Vite + React SPA deployed on Vercel). No live URL was crawled, so Core Web Vitals, backlinks and real search data were **not measured**. Figures for those are estimates to confirm with PageSpeed Insights and Search Console.

---

## SEO Health Score: 45/100

| Area | Score | Notes |
|---|---|---|
| Content quality | 8/10 | Six real, opinionated blog posts by a named author with a byline |
| On-page basics (title/meta/headings) | 5/10 | Good on the blog. Every other page reuses the homepage meta |
| Technical crawlability | 2/10 | Client-side rendered only; no robots.txt, sitemap or canonical tags |
| Structured data | 0/10 | No JSON-LD anywhere |
| Social / share previews | 2/10 | No `og:image`; crawlers see only the homepage tags |
| Images / performance | 4/10 | Several large PNGs (0.6 to 1.5 MB); no WebP |
| Internal linking | 5/10 | Related posts and category nav exist; no links inside article text |

**Bottom line:** the *content* is better than most early-stage SaaS blogs, but the *delivery* hides it from search engines and social platforms. The highest-impact fixes are technical, and most are small changes.

---

## Update (2026-11-28): quick fixes applied
- Done: `public/robots.txt` and a build-time `dist/sitemap.xml` (`tools/generate-sitemap.ts`, runs as part of `npm run build`).
- Done: `useDocumentMeta` now sets the canonical, `og:url`, `og:type`, `og:image` and Twitter tags. Blog posts use their cover image as the share image.
- Done: default share image `public/og-default.jpg` (1200×630), plus static canonical/OG defaults in `index.html`.
- Done: `noindex` on `/login`, `/signup`, `/auth`, `/applications`, `/profile`, `/admin`, `/dashboard`, `/lp` (`useRobotsMeta`).
- Done: unique titles and descriptions for `/`, `/jobs`, `/support`, `/privacy`, `/terms`, `/login`, `/signup` (`src/lib/page-meta.ts`).
- **New finding:** with `FEATURES.pgwp = false`, `isVisibleBlogPost` hides every post that mentions Canada, Canadian or PGWP. **Only 1 of 6 posts is live** (the ATS scoring post). The other five, including the strongest content, redirect to `/blog`. Re-enable them, or rewrite them without the regional framing.
- Still open: pre-rendering (below) remains the biggest item. Until it's done, non-Google crawlers and link previews only see the `index.html` defaults.

---

## The #1 issue: everything is rendered client-side

`index.html` ships an empty `<div id="root">`. Titles and descriptions are swapped in by JavaScript at runtime ([src/lib/use-document-meta.ts](src/lib/use-document-meta.ts)), and every route is rewritten to `index.html` ([vercel.json](vercel.json)).

What that means in practice:
- **Google** can render JS, but it does so in a deferred second pass. New posts get indexed more slowly and less reliably.
- **Bing, DuckDuckGo, Perplexity, ChatGPT search and most AI crawlers** often don't execute JS. They see an empty page with the homepage title.
- **LinkedIn, Facebook, X, Slack, Discord and Reddit link previews** never run JS. Share any blog post and the preview shows *"ApplyJet — Find Jobs, Tailor Your Resume, Apply Faster"* with no image. For a product that markets on Reddit, this one matters a lot.

**Fix:** pre-render the public routes (`/`, `/blog`, `/blog/category/*`, `/blog/*`, `/privacy`, `/terms`, `/support`) to static HTML at build time. Options, from least to most effort:
1. `vite-react-ssg` or `vite-plugin-prerender`. The blog data is already static TypeScript, so every path can be listed at build time.
2. Move the marketing site and blog to Astro or Next.js, and keep the app as an SPA under `/applications`, `/profile` and so on.

The authenticated app does not need SEO. Only the marketing site and blog do.

---

## On-Page SEO Checklist

### Title Tag
- **Status (homepage): Needs Work**
- Current: `ApplyJet — Find Jobs, Tailor Your Resume, Apply Faster` (54 chars, a good length)
- Recommended: `AI Resume Tailoring & Job Search | ApplyJet` or `Tailor Your Resume to Any Job with AI | ApplyJet`
- Issues:
  - The title leads with the brand and generic verbs instead of a keyword people search for ("AI resume builder", "tailor resume to job description").
  - **Duplicate titles:** `/login`, `/signup`, `/support`, `/privacy`, `/terms` and `/jobs` never set their own title, so they all inherit the homepage title.
  - The brand name is inconsistent: `APP_NAME = "ApplyJet AI"` in [src/lib/constants.ts](src/lib/constants.ts) but "ApplyJet" in titles. Pick one.
- **Blog posts: Pass.** Each post has its own `seoTitle`, for example *"How ATS Scoring Works in 2026 (and How to Beat It) | ApplyJet"*.

### Meta Description
- **Status (homepage): Needs Work**
- Current: `Browse jobs, build an ATS-friendly resume, score it against each posting, and tailor with AI before you apply.` (~110 chars, short)
- Recommended: `Paste any job description and ApplyJet scores your resume, rewrites your real experience to match, and helps you apply faster. Free to start, no credit card.` (~155 chars)
- **Blog posts: Pass.** Each post has a unique `seoDescription` that includes its keyword.
- The `<meta name="keywords">` tag is ignored by Google. It does no harm, but it does no good either.

### Heading Hierarchy
- **Homepage: Pass.** There is one H1 (*"Find jobs. Tailor your resume. Apply with confidence."*), sections use H2 through `LandingSectionHeading`, and FAQ items use H3.
- **Blog posts: Pass with a minor issue.** The H1 is the post title, and the body uses H2/H3 blocks. Under "Keep reading" (an H2), each related card title is *also* an H2 ([src/components/blog/blog-post-card.tsx:58](src/components/blog/blog-post-card.tsx#L58)). Make the card heading level a prop and use H3 there.
- **H1 keyword:** the homepage H1 contains no searchable phrase. Consider *"Tailor your resume to every job, with AI."*

### Image Optimization
| Check | Status | Detail |
|---|---|---|
| Alt text | Pass | Cover images have descriptive `coverImageAlt`; decorative images correctly use `alt=""` |
| File names | Pass | Descriptive names (`ats-scoring-2026.png`, `applications-kanban.png`) |
| File size | **Fail** | `hero-offer-celebration.png` 1.56 MB, `beaver-*.png` 630 to 790 KB each, `blog/bin-mai.png` 619 KB (a small author avatar) |
| Format | Needs Work | All PNG. WebP or AVIF would cut sizes by 60 to 80% |
| Lazy loading | Needs Work | Blog cards lazy-load, but the blog post cover has no `width`/`height` (a CLS risk) |
| Responsive images | Fail | No `srcset` anywhere |
| Duplicate images | Minor | `pgwp-guide.png` and `ats-keywords.png` are the same file (both 150,491 bytes) |

### Internal Linking
- **Present:** header and footer nav, blog category nav, a breadcrumb-style back link, "Keep reading" related posts (`relatedSlugs`), and a CTA box on every post.
- **Missing:** links *inside* article text. The `BlogBlock` type ([src/lib/blog/types.ts](src/lib/blog/types.ts)) has no way to express a link. Every paragraph is plain text, so a 1,000-word PGWP guide can't link to the ATS keywords post or to `/jobs`. Contextual in-body links are among the strongest internal-linking signals.
- **Fix:** support inline links in paragraph text, for example a minimal `[text](/blog/slug)` parser in `BlogArticleBody`, or a `segments` array.

### URL Structure
- **Pass.** URLs are lowercase, hyphenated, readable and keyword-rich (`/blog/how-ats-scoring-works-in-2026-and-how-to-beat-it`).
- Needs Work: one slug is long, `/blog/applyjet-vs-simplify-vs-tealhq-for-canadian-job-seekers` (~62 chars). It's acceptable, but avoid going longer.
- `/blog/category/:slug` and `/blog/:slug` share a prefix with no conflict. Fine.
- Unknown slugs redirect to `/blog` on the client, which creates a **soft 404**: the server returns 200, not 404.

---

## Content Quality (E-E-A-T)
| Dimension | Score | Evidence |
|---|---|---|
| Experience | Present | Conversational, first-hand tone ("You've sent fifty applications…"). It would be stronger with real screenshots of ApplyJet scoring a real resume |
| Expertise | Present | Specific coverage of ATS scoring mechanics, PGWP rules and the Canadian market. No external sources are cited (IRCC, StatCan, ATS vendor docs) |
| Authoritativeness | Weak | There is one author ([src/lib/blog/author.ts](src/lib/blog/author.ts)) with a LinkedIn link, but no author page, no About page and no press or backlinks visible |
| Trustworthiness | Present | Privacy, Terms and Support pages exist, plus a "no credit card" note and a privacy trust line. **Check:** the homepage shows a star rating and testimonials. If these aren't from real, verifiable reviews, remove them. Fabricated ratings break Google's review policies and erode trust |

**Positioning mismatch:** `FEATURES.pgwp = false` rewrites the homepage into a generic jobs pitch. But five of the six blog posts are Canada- or PGWP-focused. The topical authority the blog builds (Canada job seekers) doesn't match what the homepage now targets (generic job search). Pick one direction. Canada/PGWP is the more winnable niche.

---

## Keyword Analysis
- **Primary keyword (homepage), implied:** "tailor resume to job description" / "AI resume builder"
- **Search intent:** commercial/transactional. The homepage (product + pricing + FAQ) matches it.
- **Keyword placement (homepage):**
  - [ ] In title: no
  - [ ] In H1: no ("Tailor your resume" appears, but not as a target phrase)
  - [x] In meta description: partly ("ATS-friendly resume", "tailor with AI")
  - [x] In body: yes
  - [x] URL: n/a (root)
- **Secondary keywords to work in:** ATS resume checker, resume keyword scanner, resume match score, tailor resume with AI free, Canadian resume format, PGWP jobs, jobs for international students Canada, cover letter generator, job application tracker.
- **Blog posts:** well targeted. Each post has a clear keyword in its slug, title, H1 and description.

---

## Technical SEO
| Check | Status | Detail |
|---|---|---|
| robots.txt | **Fail** | Missing from `public/`. Because of the SPA rewrite, `/robots.txt` will return `index.html` |
| XML sitemap | **Fail** | Missing. Generate it at build time from `src/lib/blog/posts/index.ts` plus static routes |
| Canonical tags | **Fail** | None. `/lp/ads` duplicates the homepage and will compete with it |
| noindex on private routes | **Fail** | `/login`, `/signup`, `/auth/callback`, `/applications*`, `/profile`, `/admin/*` and `/lp/ads` are all indexable |
| `og:image` / `twitter:image` | **Fail** | Not set anywhere, so shares show no image |
| `og:url`, `og:site_name` | Missing | |
| Viewport meta | Pass | |
| `lang="en"` | Pass | Consider `en-CA` if you go back to Canada targeting |
| HTTP 404s | Fail | All unknown paths return 200 (soft 404s) |
| Duplicate hosting config | Minor | Both `vercel.json` and `public/_redirects` (Netlify) exist. Remove the one you don't use |
| Unused assets | Minor | `src/assets/react.svg` and `vite.svg` are Vite boilerplate leftovers |

**Suggested `public/robots.txt`:**
```
User-agent: *
Disallow: /applications
Disallow: /profile
Disallow: /admin
Disallow: /auth
Disallow: /lp/
Sitemap: https://<your-domain>/sitemap.xml
```

---

## Content Gap Analysis
| Missing Topic | Search Volume Potential | Competition | Content Type Needed | Priority |
|---|---|---|---|---|
| Free ATS resume checker (interactive) | High | High | Tool page (you already have the scoring engine: `atsScoring.ts`) | 1 |
| Canadian resume format / template | High | Med | Guide + downloadable template | 1 |
| Cover letter examples by role (Canada) | High | Med | Programmatic guide pages | 2 |
| Jobs for international students / PGWP holders | Med | Low | Landing page linked to `/jobs` filters | 2 |
| How to tailor a resume to a job description | High | High | Step-by-step guide (HowTo) | 2 |
| Resume keywords for [role] (software engineer, data analyst…) | Med each, high total | Med | Programmatic cluster | 3 |
| ApplyJet vs Jobscan / vs Rezi | Med | Low | Comparison pages | 3 |
| Express Entry and job offers / LMIA explained | Med | Med | Guide | 4 |

---

## Featured Snippet Opportunities
- **"How does ATS scoring work"**: add a 40 to 60 word direct answer right under the first H2 of the ATS scoring post.
- **"How long is a PGWP" / "can I extend my PGWP"**: phrase H2s as questions, with short answers that open the section.
- **"ATS resume keywords"**: an ordered list of steps under an H2 that contains the query.
- **Comparison post**: the ApplyJet vs Simplify vs Teal post (~230 words of paragraph text, the thinnest post) needs an HTML comparison **table** to win a table snippet. The current block types have no table, so add a `table` block type.
- **Homepage FAQ**: already uses question-style H3s, so it's ready for FAQ schema.

---

## Schema Markup
| Schema Type | Applicable To | Status | Action |
|---|---|---|---|
| Organization | Homepage | Missing | Add name, logo, url, `sameAs` (LinkedIn, Reddit) |
| WebSite | Homepage | Missing | Add |
| SoftwareApplication | Homepage / pricing | Missing | Add `offers` (free + Pro price). Only add `aggregateRating` if ratings are real and visible |
| Article / BlogPosting | Every post | Missing | `headline`, `datePublished`, `dateModified`, `author` (Person + LinkedIn), `image` |
| BreadcrumbList | Blog post / category | Missing | Blog > Category > Post (the nav already exists visually) |
| FAQPage | Homepage FAQ | Missing | Rich results are limited now, but it still helps AI answers |
| **JobPosting** | `/jobs/:jobId` | Missing | **Big opportunity**, see below |

**Google for Jobs:** `/jobs/:jobId` is public, and the data comes from Greenhouse, Lever, Ashby, Workable and SmartRecruiters. Pre-rendered pages with `JobPosting` JSON-LD (title, hiringOrganization, jobLocation, datePosted, validThrough, directApply: false) could appear in the Google Jobs panel. You would also need to:
1. Server-render the job pages, or at minimum serve the JSON-LD in the initial HTML.
2. Remove or `noindex` expired jobs quickly (`delete-old-jobs` already exists, so wire it to the sitemap).
3. Check that aggregating these postings is allowed by each ATS's terms. Many already syndicate to Google themselves, so you may compete with the original listing.

---

## Internal Linking Opportunities
1. **In-body contextual links** (needs the `BlogBlock` change above): link each post to 2 or 3 siblings and to one product page (`/jobs` or `/signup`).
2. **Hub page:** make `/blog/category/ats-resume` a real pillar page with an intro of 300 or more words that links to every ATS post.
3. **Homepage to blog:** add a "Guides" section or footer column linking to the top 3 posts. Homepage link equity currently barely reaches the blog.
4. **Jobs to blog:** on job detail pages, link to "How to tailor your resume for this role".
5. **Author page:** `/blog/author/bin-mai`, with a bio and all posts. This strengthens E-E-A-T.

---

## Core Web Vitals
Not measured (no live URL). Likely risks from the code:
| Risk | Metric | Cause | Fix |
|---|---|---|---|
| Large hero image | LCP | `hero-offer-celebration.png` is 1.56 MB | Convert to WebP/AVIF (~150 KB), `fetchpriority="high"`, preload |
| Heavy JS bundle | LCP / INP | `three`, `@react-three/fiber`, `drei`, `framer-motion` and `pdfjs-dist` on a single entry with no route-level code splitting | `React.lazy` the 3D hero canvas, PDF tools and app routes |
| Render-blocking fonts | FCP | Two Google font families with many weights | Trim the weights, or self-host with `font-display: swap` |
| Layout shift | CLS | The blog cover `<img>` has no width/height | Add `width`/`height` attributes |
| JS-only content | LCP | Nothing paints until JS boots | Pre-rendering (see above) fixes this too |

Moving LCP from ~4 s to under 2.5 s typically lowers bounce rate meaningfully on landing traffic, especially the paid Reddit traffic going to `/lp/ads`.

---

## Content Strategy Recommendations
- **Cadence:** 2 posts a month is sustainable for a solo founder. Refresh "2026" posts each January (update `updatedAt`, and surface it as `dateModified`).
- **Focus:** commit to the **Canada / international-student / PGWP** niche. It has less competition than generic "resume builder", it matches existing content, and it's a credible founder story.
- **Content types:** a free ATS checker tool page (link magnet), Canadian resume templates, and role-specific keyword pages.
- **Length:** 1,200 to 2,000 words for guides. Expand the comparison post (currently the thinnest).
- **Distribution:** you already run Reddit outreach (`admin/reddit`). Link to posts in genuinely helpful replies, which only pays off once share previews work (pre-rendering + `og:image`).

| Content Idea | Volume | Competition | Business Value | Priority |
|---|---|---|---|---|
| Free ATS resume checker page | High | High | High | 9 |
| Canadian resume format guide + template | High | Med | High | 9 |
| Resume keywords for software engineers (Canada) | Med | Low | High | 8 |
| Jobs for PGWP holders landing page | Med | Low | High | 8 |
| ApplyJet vs Jobscan | Med | Low | Med | 6 |

---

## Prioritized Recommendations

### Critical (Fix Immediately)
1. **Pre-render the marketing and blog routes to static HTML.** This unlocks indexing by every engine and AI crawler, plus correct social previews. Biggest single impact.
2. **Add `public/robots.txt` and a build-generated `sitemap.xml`.** About 30 minutes of work, and it gets new posts discovered quickly.
3. **Add `og:image` / `twitter:image`** (a default 1200×630 image plus each post's `coverImage`) and extend `useDocumentMeta` to set it along with `og:url` and the canonical. Every Reddit, LinkedIn or Slack share then gets a real card.
4. **Add `noindex`** on `/login`, `/signup`, `/auth/*`, `/applications*`, `/profile`, `/admin/*`, and set the canonical on `/lp/ads` to point at `/` (or noindex it).

### High Priority (This Month)
1. Add `Article`, `BreadcrumbList`, `Organization` and `SoftwareApplication` JSON-LD.
2. Give `/jobs`, `/support`, `/privacy`, `/terms`, `/login` and `/signup` unique titles and descriptions. Retire the one-off meta code in `ads-landing-page.tsx` in favour of `useDocumentMeta`.
3. Rewrite the homepage title, H1 and meta around one primary keyword.
4. Compress images to WebP and resize `bin-mai.png` to ~200 px. Expect 3 to 4 MB of savings.
5. Support inline links in blog paragraphs, then add 2 or 3 contextual links per post.

### Medium Priority (This Quarter)
1. Pre-render `/jobs/:jobId` with `JobPosting` schema (Google for Jobs), plus an expiry strategy.
2. Code-split the heavy bundles (three.js, pdf.js, the app routes).
3. Build the ATS-checker tool page and the Canadian resume format guide.
4. Add an author page and an About page, and cite sources (IRCC, StatCan) in the PGWP and job-market posts.
5. Decide on the Canada/PGWP vs generic positioning, and align the homepage and blog.

### Low Priority (When Resources Allow)
1. Fix the related-card heading level (H2 to H3) on post pages.
2. Remove the duplicate cover image, the `_redirects` file (if you're on Vercel) and the Vite boilerplate assets.
3. Make the brand name consistent ("ApplyJet" vs "ApplyJet AI").
4. Drop `<meta name="keywords">`.
5. Return real 404 status codes for unknown routes, which becomes possible after pre-rendering.
