# Tests

32 automated tests, run with [Vitest](https://vitest.dev). None of them call a real API or need any environment variable: most cost engine tests pass in a small fake catalog with round prices, so every expected number can be checked by hand.

## How to run

```bash
npm install
npm test            # all tests, once
npx vitest          # watch mode while you work
```

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs `npm run lint`, `npm run typecheck` and `npm test` on every push to `main` and on every pull request.

## Cost engine: [`src/lib/engine.test.ts`](src/lib/engine.test.ts) (13 tests)

| Test | What it proves |
|---|---|
| prices a line from per-million-token rates | 100k requests × (2,000 in × $10 + 500 out × $30) / 1M = $3,500. The base formula is right. |
| downgrades to the cheapest model that meets the quality bar, and never upgrades | A cheaper model that is only "adequate" is skipped for "good enough"; a user already on the cheapest model is never moved to a pricier one. |
| **does not double-count: lever savings add up exactly to current minus optimised** | With every lever active at once (downgrade, routing, caching, batch), the four lever savings sum to `current − optimised` for each line and for the whole report, and none is negative. |
| **prices caching with the recommended model's cache rates, not the current model's** | After a downgrade, caching savings equal the new model's cache maths exactly, and are far below what the old model's rates would give. Caching savings on a model you're replacing are not real savings. |
| **puts automatic caching in today's bill instead of selling it back as a saving** | If the provider already caches automatically, today's cost is lower, the caching lever is $0, and the optimised bill is unchanged. |
| **holds its promises for every model, task and quality in the real catalog** | 2,430 combinations, from 1 request to 1 billion: levers are never negative and add up exactly, the new bill is never higher than the old one, and every recommended model meets the quality bar. |
| **invents no savings for an already-efficient setup** | A workload already on the cheapest qualifying model, with no cacheable prefix and nothing to batch, gets exactly $0 in savings, verdict "low", and an honest reason. |
| uses the better of batch or cache when a provider does not let them stack | For providers like Groq, a batched request gets batch *or* cache pricing, whichever is cheaper, never both. |
| skips caching when the prefix is shorter than the provider's minimum | A 1,000-token prefix on a model with a 4,096-token minimum saves nothing and adds a note explaining why. |
| routes only to a small model that can do the task | Easy requests are never routed to a model rated "Not suitable" for the task. |
| sets the verdict from the savings thresholds | Over $1,000/month is "high"; under $50/month, or under 5% of the bill, is "low". |
| covers six providers, each with at least two current models | Guards the brief's coverage rule against a future catalog edit. |
| has unique ids, sane prices and an https source for every model | Every model has a pricing URL, positive prices, and a cache price below its input price. |

## Chart numbers: [`src/lib/insights.test.ts`](src/lib/insights.test.ts) (8 tests)

| Test | What it proves |
|---|---|
| walks from today's bill to the new bill with no gaps | In the step chart, each step starts where the one before ended, and the last one ends on the new bill. |
| ends the year chart on the yearly saving shown at the top of the report | The chart and the headline can never show two different numbers. |
| splits the bill so the parts always add up to the whole | The pieces per job, and the reading and writing parts, add up to today's bill. |
| puts the biggest saving first in the to-do list | "What to do first" is sorted by money saved. |
| starts the what-if chart with the report's own saving, and scales with use | The first bar equals the headline saving, and half or double the use changes it as expected. |
| draws the "good enough" line exactly where the engine draws it | The dashed line in the quality chart agrees with the engine's own decision. |
| adds up one company's bill from its cheapest good-enough models, and never hides a missing job | The company chart uses only models that are good enough, and says when a company can't do a job. |
| picks round numbers for the axes | Axis labels are easy to read. |

## Share posts: [`src/lib/share.test.ts`](src/lib/share.test.ts) (1 test)

| Test | What it proves |
|---|---|
| always fits on X, even with a huge bill | The ready-made post plus the link stays under 280 characters. |

## LLM output validation: [`src/lib/intake.test.ts`](src/lib/intake.test.ts) (10 tests)

| Test | What it proves |
|---|---|
| fills the gaps with fixed defaults and marks every one as an estimate | Values the user didn't give come from our constants, never from the LLM, and each one gets the "Our guess" badge. |
| keeps stated values exactly and does not mark them as estimates | Numbers the user gave reach the form unchanged. |
| works out monthly calls in code, for every way of stating volume | Per second, day, working day, week and year, per person, per chat and per agent task all convert correctly. |
| leaves the volume empty instead of inventing one | With no volume in the text, the user is asked for it. |
| turns an unknown model id into null and marks it inferred | An id we don't list (e.g. `llama-3-70b`) doesn't fail the whole answer; the user is asked to pick a model. |
| rejects text that is not JSON | Chatty or truncated output, or an empty response, returns `ok: false` (the UI then falls back to the manual form). |
| rejects values outside the allowed ranges | A 150% repeated share, a negative volume, or 2 million input tokens fail validation. |
| rejects missing fields, unknown enums and empty or oversized line lists | A missing task type, an invented quality level, zero lines or 11 lines all fail. |
| stops user text from closing the delimiter early | Prompt-injection guard: the user can't end the `<workload_description>` block and add instructions. |
| sends Gemini a JSON schema generated from the Zod schema | The schema comes from the same Zod schema used to validate, without the limits Gemini rejects. |
