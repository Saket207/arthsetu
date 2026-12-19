# Arthsetu

**Arthsetu** ("bridge to value") is a free web app that tells engineering teams how much they're overspending on LLM APIs. Describe your workload in plain English or fill in a short form, and it prices your current setup across six providers, recommends cheaper models that still meet your quality bar, adds up the pricing levers you're missing (routing, prompt caching, batch), and gives you a shareable report that tells the story in plain English: the problem, the fix and what to do next, with live charts and an "i" button that explains every part. It is built for engineers and founders paying a growing LLM bill they haven't revisited since launch, and as a lead-generation tool for Meterline (a fictional company).

**Live:** TODO (Saket): add the Vercel URL after deploying
**Demo video:** TODO (Saket): add the link

## Screenshots

> TODO (Saket): add at least 3 screenshots to `docs/screenshots/` and link them here, for example the landing page with the intake box, a high-savings report, and the mobile view.

## What it can do

- **Plain-English intake.** Write how you use AI, and the form fills itself in.
- **Usage file import.** Or add the usage CSV from the OpenAI or Anthropic console. The browser reads it; the file is never uploaded.
- **A report in story form.** A short film of your own bill (you can save it as a video), a live dashboard, the next 12 months with "what if" sliders, every job side by side, and a plan you can tick off.
- **The waiting clock.** From the moment a report is made, a counter shows how much money waiting has cost. When the team presses "We fixed it", it stops and counts the money they keep. Everyone with the link sees the same clock.
- **Sharing.** Ready texts for LinkedIn, X, WhatsApp, email and Slack, with a preview, a picture and the video.
- **Price-change emails.** Once a week, reports saved with an older price list are worked out again. People who asked for it get an email if their savings changed.
- **A widget for other websites.** One line of code puts a small calculator in a blog post: `<script src="https://YOUR-SITE/widget.js" async></script>`.

## Quick start

Requirements: Node.js 22+ and npm.

```bash
git clone https://github.com/Saket207/arthsetu.git
cd arthsetu
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

The app runs with **no environment variables at all**: the form and the calculation work, the AI helper reports that it is off, and saving a report falls back to showing results on the page. Add the services below to turn on each feature.

Other scripts: `npm test` (Vitest), `npm run lint`, `npm run typecheck`, `npm run build`.

### Services

1. **Supabase** (reports, leads, rate limits, LLM budget). Create a project, open the SQL editor and run [`0001_init.sql`](supabase/migrations/0001_init.sql), then [`0002_waiting_clock.sql`](supabase/migrations/0002_waiting_clock.sql). Copy the project URL and the **service role** key.
2. **Gemini** (plain-English intake). Create an API key in Google AI Studio. Also set a budget alert on the billing account as a second safety net.
3. **Resend** (report email). Create an API key. To email anyone but yourself, verify a sending domain and set `EMAIL_FROM` to an address on it.

### Environment variables

| Variable | Required | What it does |
|---|---|---|
| `SUPABASE_URL` | for saving reports | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | for saving reports | Server-only key; bypasses RLS, never sent to the browser |
| `GEMINI_API_KEY` | for the AI intake | Google AI Studio key |
| `GEMINI_MODEL` | no (default `gemini-3.5-flash-lite`) | Must exist in the price catalog so its cost can be bounded |
| `AI_INTAKE_ENABLED` | no (default `true`) | Kill switch for the AI intake |
| `LLM_DAILY_BUDGET_USD` | no (default `4`) | Hard daily cap; values above 5 are clamped to 5 |
| `RESEND_API_KEY` | for email | Resend key; without it leads are saved but not emailed |
| `EMAIL_FROM` | no | Sender, e.g. `Arthsetu <reports@yourdomain.com>` |
| `RATE_LIMIT_SALT` | in production | Random string (16+ chars) used to hash IPs |
| `CRON_SECRET` | for price-change emails | Random string (16+ chars). Vercel sends it with the weekly check; it also signs the "stop these emails" links |
| `SITE_URL` | no | Public URL for email links and Open Graph tags; on Vercel it falls back to the production URL |

### Deploy to Vercel

1. Push to GitHub and import the repo in Vercel (framework preset: Next.js).
2. Add the environment variables above in **Project Settings > Environment Variables**.
3. Deploy. [`vercel.json`](vercel.json) also sets up the weekly price check. CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs lint, type-check and tests on every push to `main`.

## Decisions

1. **The LLM only fills in the form; plain code does all the maths.** A model could "estimate savings" directly, but nobody managing a budget would trust a number that changes each time you ask. The engine is pure TypeScript with tests, and the intake output is shown for review, with guesses marked, before anything is calculated. Cost: the AI can't answer "what if" questions; the sliders in the report do that with the same engine.
2. **Levers applied in a fixed order, each on the remaining cost.** Downgrade → routing → caching → batch. It is less flattering than adding each lever's best case, but the savings add up exactly to current minus optimised, and caching is priced on the model you'd actually use. The order is fixed rather than optimised per workload, which can leave a little money on the table in rare cases (for example when the cheapest model has no caching but a slightly pricier one does).
3. **Prices for January 2027, and peak-hour DeepSeek prices.** A report is a monthly forecast, so Gemini's announced January price changes are already applied, and DeepSeek uses its higher peak rate. Caching that a provider applies automatically is counted in today's bill, not as a saving. All three make savings look smaller than they might be. Overstating savings would cost more trust than understating them.
4. **Tiers from one public index with per-task cut-offs.** The Artificial Analysis Intelligence Index is the only leaderboard that scores all six providers' models on one scale, so it's the basis, cross-checked with Arena. The cut-offs per task are our judgment and are documented in [MODEL_TIERS.md](MODEL_TIERS.md). A per-task benchmark for every model would be better but doesn't exist publicly for all of them.
5. **Re-price saved reports on view instead of storing the result.** A report stores the workload, and the page prices it with the current catalog, so a shared link never shows stale prices and the price-change emails are a simple comparison. The trade-off: a screenshot and the live link can drift apart after a price change, so the page shows the catalog date. The headline numbers are also stored, so the weekly check can see what changed.

Other choices are in [ARCHITECTURE.md](ARCHITECTURE.md): Postgres functions for an atomic daily LLM budget, failing closed when the budget can't be checked, and showing results without the database if saving fails.

## What we left out, and why

**Live spot-check** (running sample prompts on the current and the cheaper model). With a free Gemini key, the stronger models refused calls because of their limits or needed up to 50 seconds. A feature that fails for most visitors costs more trust than it earns, so the report asks people to test a new model on their own work first.

## Credits

Photos on the home page are from [Pexels](https://www.pexels.com/license/). They are not our customers.

## Project docs

[ARCHITECTURE](ARCHITECTURE.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [TESTS](TESTS.md) · [LANDING_COPY](LANDING_COPY.md) · [LAUNCH_POST](LAUNCH_POST.md)
