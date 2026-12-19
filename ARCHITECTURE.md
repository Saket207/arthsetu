# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor's browser] -->|static page + form| N[Next.js on Vercel]
  U -->|"POST /api/intake (description)"| I[Intake route]
  I -->|rate limit + reserve budget| DB[(Supabase Postgres)]
  I -->|JSON schema, 20s, up to 3 retries if overloaded| G[Gemini API]
  I -->|validated lines or fallback| U
  U -->|"POST /api/reports (workload)"| R[Reports route]
  R -->|cost engine: pure TypeScript| E[engine.ts + catalog.ts]
  R -->|save workload + headline numbers| DB
  U -->|"GET /r/:id"| P[Report page]
  P -->|cached read| DB
  P --> E
  S[X / LinkedIn / Slack crawler] -->|"GET /r/:id/opengraph-image"| O[OG image route]
  U -->|"POST /api/leads"| L[Leads route]
  L --> DB
  L -->|report link| M[Resend email API]
  C[Vercel Cron, weekly] -->|"GET /api/price-alerts"| A[Price check]
  A --> DB
  A -->|savings changed| M
  B[Another website] -->|"widget.js adds an iframe"| W["/embed"]
```

## Data flow: from a sentence to a shared report

1. **Landing page (static).** `/` is prerendered at build time. The estimator form, the hero calculator and the small moving parts are client components; the rest is plain HTML. The form state (description and lines) lives in `localStorage`, read through `useSyncExternalStore` and validated with Zod, so it survives a reload and a stale or hand-edited value can't crash the page.
2. **Plain-English intake (the only LLM call).** The browser sends the description to `POST /api/intake`. The route checks the per-IP rate limit, then `extractWorkload()` checks the kill switch, reserves the call's worst-case cost against the daily cap in Postgres, and calls Gemini with a JSON response schema. The LLM only reports facts it read; the answer goes through `JSON.parse` and Zod, and then our code fills the gaps with fixed defaults and works out monthly volume. Unknown model ids become `null`. Any failure returns `{ ok: false, message }`.
   **Or a usage file.** [`usage-csv.ts`](src/lib/usage-csv.ts) reads the CSV from the OpenAI or Anthropic console in the browser. It finds each column under several possible names, adds up the rows for each model, and turns the days in the file into 30 days. We found no public list of the exact columns, so a file it can't read gets a clear message instead of a guess.
3. **Review.** The extracted lines replace the form. Every value we had to assume carries an "Our guess" badge, set by code rather than by the LLM, and editing a field clears it. Nothing is calculated until the user presses "Show my savings". If the intake failed, the message says so and the manual form is focused. The tool works fully with AI off.
4. **Calculate.** The form validates each line against the `WorkloadLine` schema (the same schema the server uses) and posts the workload to `POST /api/reports`. The server validates it again, runs `computeReport()`, saves the workload plus the headline numbers, and returns an 11-character random id. The browser navigates to `/r/<id>`.
5. **Report page.** `/r/[id]` prerenders a shell (header and skeleton) and streams the report inside `<Suspense>`. The saved workload is read through a `'use cache'` function, because a saved workload never changes. The browser gets only the workload and **prices it with the current catalog**, using the same engine. The page shows models, volumes and savings, never email or company: those live in a separate `leads` table that this page never reads.
6. **Share.** `opengraph-image.tsx` and `twitter-image.tsx` draw a 1200×630 card with the savings figure and two 3D columns using `next/og`. [`share.ts`](src/lib/share.ts) writes the texts for LinkedIn, X, WhatsApp, email and Slack. LinkedIn accepts only a link, so the button also copies the text for the user to paste. Report pages are `noindex`: public by link, kept out of search.
7. **Lead.** `POST /api/leads` validates the form, checks the honeypot, stores the lead against the report, and sends the report through Resend's REST API. [`email-template.ts`](src/lib/server/email-template.ts) builds the email from the same report: headline, bars, to-do list, each job and a link. It uses tables and inline styles because email apps support little else. The animated logo is a GIF attached to the email, so it shows without loading anything from the web. If email fails, the lead is still saved.
8. **Price-change emails.** Vercel calls `GET /api/price-alerts` once a week with a secret. The route takes up to 40 reports that were saved with an older price list and where someone asked for emails, works each one out again, and sends an email if the saving moved by at least $1 and 2% ([`price-alert.ts`](src/lib/price-alert.ts)). Then it stores the new numbers, so nobody gets the same email twice. The "stop" link is signed, and it opens a page with a button, because some email apps open every link by themselves.
9. **Waiting clock.** [`waiting.ts`](src/lib/waiting.ts) multiplies the monthly saving by the time since the report was made, with 30 days in a month. The browser works this out, so a running clock needs no requests. Only "We fixed it" is saved: `POST /api/reports/[id]/fixed` sets or clears `reports.fixed_at`. That date is read on every visit and is not cached, so the clock stops for everyone at once. The report does not wait for it: the page sends it later, as a promise. There are no accounts, so anyone with the secret link can press the button, and anyone can undo it; it can't change the numbers. The link picture shows the cost per day, because social networks keep the picture and a running total would soon be wrong.
10. **Widget.** [`public/widget.js`](public/widget.js) adds an iframe with `/embed`, so it can't read or change the host page. `/embed` tells the script its height, and the script checks where that message came from.

If saving the report fails, the browser runs the same pure engine locally and shows the results on the page without a share link. The report components are loaded only at that moment, so they don't slow down the landing page. A database outage doesn't stop anyone seeing their numbers.

## The cost engine

[`src/lib/engine.ts`](src/lib/engine.ts) is pure: no React, no `fetch`, no environment. It takes a workload and a catalog (tests pass a fake one) and applies four levers **in a fixed order, each on the cost left after the one before**:

**Today's bill** is list price, minus the caching discount when the current provider gives it automatically (OpenAI, Google, DeepSeek and Groq do; Anthropic and Mistral need it switched on). That discount carries over to every model we compare, so we never sell users a saving they already have.

1. **Downgrade**: the cheapest model whose tier meets the bar (ties go to the current provider). First, because every later lever is priced on the chosen model.
2. **Routing**: a share of "easy" requests goes to the chosen provider's smallest model that can do the task. Shares per task are named constants with the reasoning in a comment.
3. **Caching**: the repeated prefix is priced with the **new** model's cache rates, at an assumed 90% hit rate, only if the prefix meets the provider's minimum length. It is $0 when today's bill already includes caching.
4. **Batch**: the share that can wait gets the batch discount, on top of caching only where the provider allows both.
5. **Meterline**: 20% off list, reported separately and never mixed into "optimised".

Because each lever's saving is the difference between two consecutive stages, the four savings add up exactly to current minus optimised. A test checks this.

## The report page

The report is for people who have never worked with AI, so it is told as a story in six chapters: the story (film and three numbers), the problem and the fix (dashboard), the next 12 months, every job side by side, your plan, and share.

[`ReportView`](src/components/report/ReportView.tsx) runs the engine in the browser. When the reader moves a "what if" slider, the workload changes and **every number, chart and text on the page is worked out again** from it. Nothing is faked for the animation and no request is made.

| Folder or file | What is in it |
|---|---|
| [`src/lib/labels.ts`](src/lib/labels.ts) | Every name a visitor sees (jobs, quality levels, ways to save), in one place |
| [`src/lib/help.ts`](src/lib/help.ts) | The text behind every "i" button: what it is, why it matters, an example |
| [`src/lib/insights.ts`](src/lib/insights.ts) | Pure functions that turn a report into chart numbers. Tested |
| [`src/lib/story.ts`](src/lib/story.ts) | The dashboard as data: each view has its rows, the problem, the fix and the next step. Tested |
| [`src/lib/story-video.ts`](src/lib/story-video.ts) | Draws one frame of the film for a given second |
| `src/components/ui/` | Small shared parts: info button, logo, moving numbers and text |
| `src/components/report/` | The chapters of the report, the email form and the share section |
| `src/components/form/` | The form on the landing page |

**One chart, many views.** [`LiveChart`](src/components/report/LiveChart.tsx) draws steps, a ring or bars. Its rows are keyed by position, so when the reader opens another view the same blocks move to their new size.

**The film** is drawn on a canvas from the reader's own numbers. "Save as video" records that canvas with the browser's `MediaRecorder`, so there is no video server and no cost.

**3D without wrong numbers.** The front face of every block has the exact size of its number. The top and side have a fixed depth and are only decoration. The number is always written next to the block.

**Speed.** Charts, lights and bars change only `transform` and `opacity`, which the graphics chip does alone. The exception is the ring, which changes its stroke and is small. Mouse positions are written straight to the element, without a React render.

**"i" buttons** use the browser's own [popover](https://developer.mozilla.org/docs/Web/API/Popover_API). They open on click, tap or Enter, close on Escape, and need no JavaScript. We don't use hover for these, because phones have no hover.

**Colours** mean the same thing everywhere: brick red is today's bill, blue is the new bill, gold is money you keep. No chart depends on colour alone: every row has its name and number.

## Why this stack

- **Next.js (App Router) + TypeScript strict.** One project serves the static landing page, the API routes and the dynamically generated report pages and OG images. Cache Components lets the report page ship a static shell and stream the data.
- **Tailwind CSS.** Utility classes keep styling next to the markup with no runtime cost. No component library: the UI is small enough that native elements (`<select>`, `<details>`, `<table>`) are faster and more accessible.
- **Zod.** One schema per shape gives runtime validation at every boundary (form, API, LLM output, database read) and the TypeScript type through `z.infer`. It also generates the JSON schema we send to Gemini.
- **Supabase (Postgres).** A real relational database with atomic SQL functions, which the rate limiter and the budget cap depend on. Called only from the server with the service role key; RLS is on with no policies, so the public key can do nothing.
- **Gemini Flash via `@google/genai`.** Cheap, fast and supports JSON schema output. The model id is an env var, and its price must be in the catalog or the call is refused, so cost is always bounded.
- **Resend over plain `fetch`.** Sending one email is one HTTP call; an SDK would add weight for nothing.
- **No chart, animation or 3D library.** Charts are HTML, CSS and a little SVG. A 3D library such as three.js would add hundreds of kilobytes for something CSS can do. The calculator on the home page is a picture we rendered from a 3D model. Animations stop for people who ask their device for less motion.
- **Vercel.** First-class Next.js hosting with no setup, and HTTPS and the forwarded client IP come from the platform.

## Keeping LLM cost and latency bounded

- **Cost:** one call per intake, at most 2,048 output tokens, up to three retries, only when Gemini is overloaded (a 503 is not billed work), a 2,000-character input cap, per-IP rate limits (4/min, 25/day), and an atomic daily budget in Postgres (`LLM_DAILY_BUDGET_USD`, clamped to $5). The worst case is reserved *before* the call and the unused part released after. At about $0.007 worst case per call, the $4 default allows about 560 calls a day even if every call hits the cap. Defence in depth: also set a budget alert on the Google Cloud billing account.
- **Latency:** low thinking level, a 20-second server timeout, a 25-second client timeout, and a fallback to the manual form on any failure. The calculation itself makes no LLM call, so it is instant.

## What I'd change for 10,000 reports a day

10,000 reports a day is about 7 a minute on average, perhaps 50 a minute at peak. The database and Vercel handle that as is. The pressure points are elsewhere:

1. **The LLM budget.** A typical intake call costs about $0.001. If 30% of visitors use it, that's 3,000 calls a day, about $3, which is close to the $4 daily cap. Raise the cap deliberately, and cache intake results by a hash of the normalised description, since many people paste the same example.
2. **Rate limiting off the primary database.** Every API call writes a rate-limit row. Move counters to Redis (Upstash) or Vercel's firewall rate limiting so Postgres only does real work.
3. **OG image caching.** Crawlers fetch the image for every share. Store the rendered PNG per report (or set long CDN cache headers keyed to the catalog version) so it is drawn once.
4. **Snapshot vs re-price.** Today a report is re-priced on view. At scale, store the computed result per catalog version and recompute only when the catalog changes. The weekly price check, which now does 40 reports per run, would also move to a queue.
5. **Email through a queue.** Send email from a background job with retries instead of inside the request.
6. **Observability.** Structured logs and alerts on intake failure rate, budget usage and email failures, so a broken provider shows up before users notice.
