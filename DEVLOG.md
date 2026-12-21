# Dev log

Short technical notes for each day: what was pushed and what changed in the code. The daily diary with hours is in [BUILD_LOG.md](BUILD_LOG.md).

## 2026-12-18: backend

**Commits:** `c43f3e0` to `9234774` (8)

- Set up Next.js with strict TypeScript, ESLint and Vitest.
- Price catalog and quality tiers for six providers, and a cost engine that applies the four ways to save in a fixed order.
- Supabase tables with RLS. Only the server can read them.
- APIs for reports, leads and AI intake, with limits per IP and a daily AI budget.
- **Fix:** the AI no longer multiplies. It returns the count, the period and the unit, and the code does the maths.
- **Fix:** automatic caching discounts are now part of today's bill and not a saving.
- **Change:** intake model moved from Gemini 3.8 Flash to 3.5 Flash-Lite because of 503 errors.

## 2026-12-19: frontend

**Commits:** `07b03a5` to `605469e` (9)

- Home page, form, report page with charts, share texts and preview pictures.
- Usage CSV import, price change emails, embeddable widget and the Waiting Clock.
- **Fix:** AI timeout raised from 8 to 20 seconds, with retries when Google is busy.
- **Fix:** the error message is now visible when the AI fails.

## 2026-12-20: deploy

**Commits:** `69f0c02` (1)

- Site deployed on Vercel. README rewritten.
- **Fix:** links in the report email opened localhost in emails sent from my computer. On the live site they use the live address.

## 2026-12-21: documents and checks

**Commits:** `e38b6ca` to the commit that adds this file

- Business documents, outreach log, demo video, license, build log and retro.
- Every price compared with the official pages again. None had changed.
- Mobile Lighthouse: home page 85 to 90 for speed, report page 78 to 79.

## CI status

[GitHub Actions](https://github.com/Saket207/arthsetu/actions/workflows/ci.yml) runs lint, type check and all 49 tests on every push to `main`.
