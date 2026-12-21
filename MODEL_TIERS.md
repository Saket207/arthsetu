# Model tiers

The cost engine only recommends a model whose quality tier, **for that task type**, meets the user's bar. This file explains where every tier comes from. The code is `tierFor()` and `TIER_THRESHOLDS` in [`src/lib/catalog.ts`](src/lib/catalog.ts); the table below is generated from it.

## Method

1. **One public score per model.** We use the [Artificial Analysis Intelligence Index](https://artificialanalysis.ai/leaderboards/models) (checked 2026-12-18), which combines many public evaluations into one number. It is the only leaderboard that scores all six providers' current models on the same scale. We cross-check against the [Arena Text](https://arena.ai/leaderboard/text) and [Arena WebDev](https://arena.ai/leaderboard/webdev) leaderboards (data dated 2026-12-15).
2. **Different bars per task.** A score gap matters less for narrow tasks. Tagging a ticket doesn't need the model that tops a reasoning benchmark; a multi-step agent does. So each task type has its own cut-offs:

| Task | Frontier at | Strong at | Adequate at | Below that |
|---|---|---|---|---|
| Chat | 55 | 35 | 10 | Not suitable |
| Classification / extraction | 45 | 20 | 0 | Not suitable |
| Summarisation | 50 | 25 | 0 | Not suitable |
| Code generation | 55 | 40 | 20 | Not suitable |
| RAG / Q&A | 55 | 35 | 10 | Not suitable |
| Agentic / multi-step | 55 | 45 | 30 | Not suitable |

3. **Quality bars map to tiers.** "Must stay frontier" accepts Frontier only. "Good enough is fine" accepts Frontier and Strong. "Cheapest that works" accepts anything except Not suitable.

## Tiers

| Model | Score | Chat | Classification / extraction | Summarisation | Code generation | RAG / Q&A | Agentic / multi-step |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 64 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| GPT-6.2 Sol | 57 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| GPT-6.1 Terra | 51 | Strong | Frontier | Frontier | Strong | Strong | Strong |
| GPT-6 Luna | 28 | Adequate | Strong | Strong | Adequate | Adequate | Not suitable |
| Claude Fable 5.2 | 65 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Opus 5.5 | 59 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Sonnet 5.5 | 55 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Claude Haiku 5.5 | 37 | Strong | Strong | Strong | Adequate | Strong | Adequate |
| Gemini 4 Carbon | 60 | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier |
| Gemini 4 Hydrogen | 54 | Strong | Frontier | Frontier | Strong | Strong | Strong |
| Gemini 3.8 Flash | 54 | Strong | Frontier | Frontier | Strong | Strong | Strong |
| Gemini 3.5 Flash-Lite | 12 | Adequate | Adequate | Adequate | Not suitable | Adequate | Not suitable |
| Mistral Large 4 | 26 | Adequate | Strong | Strong | Adequate | Adequate | Not suitable |
| Mistral Small 4 | 4 | Not suitable | Adequate | Adequate | Not suitable | Not suitable | Not suitable |
| Ministral 3 8B | not scored | Not suitable | Adequate | Adequate | Not suitable | Not suitable | Not suitable |
| DeepSeek V4 Pro | 23 | Adequate | Strong | Adequate | Adequate | Adequate | Not suitable |
| DeepSeek V4.1 Flash | 41 | Strong | Strong | Strong | Strong | Strong | Adequate |
| gpt-oss-120b (Groq) | 4 | Not suitable | Adequate | Adequate | Not suitable | Not suitable | Not suitable |
| gpt-oss-20b (Groq) | not scored | Not suitable | Adequate | Adequate | Not suitable | Not suitable | Not suitable |

Legacy models (GPT-5.5, GPT-5.4, GPT-5.4 mini, GPT-4.1, GPT-4o, GPT-4o mini, Claude Opus 5, Claude Sonnet 5) are not tiered. You can pick them as the model you use today, but the engine never recommends them. If nothing that meets your bar is cheaper, it keeps your current model and says so.

## Evidence per model

Scores are the Artificial Analysis Intelligence Index at the model's highest listed reasoning setting, unless noted. Leaderboard top score on the check date: 65.

| Model | Intelligence Index | Arena Text | Arena WebDev |
|---|---|---|---|
| GPT-6.3 Astra | 64 | 1,549 (rank 1) | 1,949 (rank 1) |
| GPT-6.2 Sol | 57 | not in top 15 | 1,755 (rank 9) |
| GPT-6.1 Terra | 51 | not in top 15 | not in top 15 |
| GPT-6 Luna | 28 | not in top 15 | not in top 15 |
| Claude Fable 5.2 | 65 | 1,507 (rank 6) | 1,817 (rank 3) |
| Claude Opus 5.5 | 59 | 1,504 (rank 7) | 1,818 (rank 2) |
| Claude Sonnet 5.5 | 55 | not in top 15 | 1,771 (rank 5) |
| Claude Haiku 5.5 | 37 | not in top 15 | not in top 15 |
| Gemini 4 Carbon | 60 | 1,528 (rank 2) | 1,758 (rank 7) |
| Gemini 4 Hydrogen | 54 | 1,495 (rank 15) | not in top 15 |
| Gemini 3.8 Flash | not scored | 1,496 (rank 14) | not in top 15 |
| Gemini 3.5 Flash-Lite | 12 | not in top 15 | not in top 15 |
| Mistral Large 4 | 26 | not in top 15 | not in top 15 |
| Mistral Small 4 | 4 | not in top 15 | not in top 15 |
| Ministral 3 8B | listed, no score | not in top 15 | not in top 15 |
| DeepSeek V4 Pro | 23 | not in top 15 | not in top 15 |
| DeepSeek V4.1 Flash | 41 | not in top 15 | 1,710 (frontier subset) |
| gpt-oss-120b | 4 | not in top 15 | not in top 15 |
| gpt-oss-20b | listed, no score | not in top 15 | not in top 15 |

## Where we used judgment

- **The cut-offs themselves.** No benchmark says "45 is enough for classification". We set lower bars for narrow tasks and the highest "adequate" bar for agentic work, because a weak agent fails in ways that cost more than the tokens it saves. These numbers are the main assumption in the whole engine, which is why they live in one table in the code.
- **Gemini 3.8 Flash has no Intelligence Index score.** Its Arena Text rating (1,496) is one point from Gemini 4 Hydrogen's (1,495), so we gave it Hydrogen's score of 54.
- **Unscored small models** (Ministral 3 8B, gpt-oss-20b) are rated Adequate for classification and summarisation only, the jobs their providers position them for, and Not suitable for everything else. We would rather miss a saving than recommend a model we can't back.
- **Older open-weight models score very low** (gpt-oss-120b and Mistral Small 4 both at 4). The index has added harder evaluations over time, so older models sink. We still follow the score rather than our impression of the model, which means they only qualify for the simplest tasks.
- **DeepSeek V4 Pro scores below V4.1 Flash** (23 vs 41). V4.1 Flash is newer. Following the data, the engine never recommends V4 Pro, since Flash is cheaper and scores higher.
- **One score per model hides task differences.** A model can be better at code than its overall score suggests. Arena WebDev is our cross-check for code, and on the check date it did not contradict any Frontier placement for code.

**The index moved after we read it.** The scores above are from 2026-12-18. On 2026-12-21 the Intelligence Index showed lower numbers for the models we could compare, by 2 to 5 points (for example, GPT-6.3 Astra went from 64 to 61, and Claude Sonnet 5.5 from 55 to 52), and it no longer showed a score for some small models. The order of the models stayed the same, except that Gemini 4 Carbon and Claude Opus 5.5 are now equal. We kept the 18 December scores, because our cut-offs were set for that scale. Mixing old cut-offs with new scores would push good models down a tier for no real reason. The next update should change both together. The two Arena boards could not be opened by our script on 21 December, so they were not re-checked.
