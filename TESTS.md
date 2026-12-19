# Tests

49 automated tests, run with [Vitest](https://vitest.dev). None of them call a real API or need any environment variable: most cost engine tests pass in a small fake catalog with round prices, so every expected number can be checked by hand.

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

## Chart numbers: [`src/lib/insights.test.ts`](src/lib/insights.test.ts) (6 tests)

| Test | What it proves |
|---|---|
| walks from today's bill to the new bill with no gaps | In the step chart, each step starts where the one before ended, and the last one ends on the new bill. |
| splits the bill so the parts always add up to the whole | The pieces per job, and the reading and writing parts, add up to today's bill. |
| puts the biggest saving first in the to-do list | "Your plan" is sorted by money saved. |
| keeps the report the same when the sliders are untouched, and scales the saving with use | The "what if" sliders start on the visitor's own numbers and change the saving as expected. |
| says when one model is too weak, and puts the cheapest complete model first | The "Model by model" view never praises a model that can't do every job. |
| adds up one company's bill from its cheapest good-enough models, and never hides a missing job | The company view uses only models that are good enough, and says when a company can't do a job. |

## Report story: [`src/lib/story.test.ts`](src/lib/story.test.ts) (4 tests)

| Test | What it proves |
|---|---|
| explains every view: a problem, a fix and a next step, with no broken numbers | No view is missing its story, and no text shows "NaN" or "undefined". |
| shows exactly 12 months of every amount when the reader switches to a year | "One year" is 12 times "One month" everywhere. |
| stacks the saving blocks from the new bill up to today's bill | The blocks stand at the right height and add up. |
| does not talk about savings when there are none | A good setup gets an honest story, not an invented problem. |

## Waiting clock: [`src/lib/waiting.test.ts`](src/lib/waiting.test.ts) (4 tests)

| Test | What it proves |
|---|---|
| loses one month of savings in 30 days, and grows evenly | The clock agrees with the monthly saving in the report. |
| stops the loss when the team fixed it, and then counts the money they keep | After "We fixed it", the lost amount never changes again. |
| never goes below zero when the visitor's clock is wrong | A computer with the wrong time shows $0, not a minus number. |
| writes a line for posts only when there is something to say | A new report adds no "waiting cost us $0" to a post. |

## Usage file: [`src/lib/usage-csv.test.ts`](src/lib/usage-csv.test.ts) (5 tests)

| Test | What it proves |
|---|---|
| keeps commas, quotes and line breaks that are inside a value | The CSV reader follows the normal CSV rules. |
| accepts dated names and the longest name, but not other products | `gpt-4o-mini-2024-07-18` is GPT-4o mini, and `gpt-4o-audio-preview` is not GPT-4o. |
| adds up an OpenAI file and turns 10 days into a month | The sums, the averages per request and the 30-day scale are right. |
| adds the parts of an Anthropic file and marks the request count as a guess | The four input columns are added, and a value the file doesn't have is marked "Our guess". |
| says no to a file it can't read | A cost file or an empty file gives a message, not wrong numbers. |

## Price-change emails: [`src/lib/price-alert.test.ts`](src/lib/price-alert.test.ts) (2 tests)

| Test | What it proves |
|---|---|
| tells the company when the saving goes up or down enough | Both directions count. |
| stays quiet for small changes | A change below $1 or 2% sends no email. |

## Home page calculator: [`src/lib/calculator.test.ts`](src/lib/calculator.test.ts) (4 tests)

| Test | What it proves |
|---|---|
| works out the example bill | The sum on the display is right. |
| carries a result into the next sum, and lets you change the operator | It works like a real desk calculator. |
| handles decimals, percent, float noise and dividing by zero | 0.1 + 0.2 shows 0.3, and dividing by zero shows an error, not "Infinity". |
| adds commas | Large numbers are easy to read. |

## Share posts: [`src/lib/share.test.ts`](src/lib/share.test.ts) (1 test)

| Test | What it proves |
|---|---|
| always fits on X, even with a huge bill | The ready-made post plus the link stays under 280 characters, also with the line from the waiting clock. |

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
