# Pricing sources

Every price the cost engine uses, with the official page it came from. The engine reads these numbers from one file, [`src/lib/catalog.ts`](src/lib/catalog.ts); this list is generated from that file, so the two always match.

**How to read this**

- All prices are USD per 1 million tokens, standard tier (not priority, flex or regional processing).
- Prices are the ones **in force for January 2027**, because a report is a monthly forecast. Two announced changes are already applied:
  - Gemini 3.8 Flash goes from $0.75 / $3.75 to $1.50 / $7.50 on 2027-01-01.
  - Gemini 4 models start charging cache writes at 1.25x input on 2027-01-12.
- DeepSeek prices are **peak-hour** rates; off-peak is 50% lower. We use peak so we never overstate savings.
- Caching is **automatic** on OpenAI, Google, DeepSeek and Groq, so it is part of today's bill. Anthropic and Mistral only cache when the developer asks for it. Sources: the caching pages linked below, https://api-docs.deepseek.com/guides/kv_cache and https://console.groq.com/docs/prompt-caching.
- "Write" is the price of putting a prefix into the cache. Where a provider charges no write surcharge, a write costs the normal input price.
- Where a provider does not publish a number (minimum cacheable length for DeepSeek and Groq; whether Mistral batch stacks with caching), we picked the conservative option and say so in the line's note.
- Groq's pricing page did not render its table when we first collected prices, so Groq prices come from Groq's official models page, which lists price per model.

> Prices were first collected on 2026-12-18. On 2026-12-21 the prices on this list were compared with the official pages again, and none had changed.

## OpenAI

- GPT-6.3 Astra (`gpt-6.3-astra`): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.3 Astra prompt caching: write $10 / read $0.4 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-6.3 Astra batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.3 Astra long context (over 272,000 input tokens): input $16 / output $60; cache write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol prompt caching: write $2.5 / read $0.1 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-6.2 Sol batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol long context (over 272,000 input tokens): input $4 / output $15; cache write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.1 Terra prompt caching: write $1.25 / read $0.05 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-6.1 Terra batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.1 Terra long context (over 272,000 input tokens): input $2 / output $7.5; cache write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6 Luna (`gpt-6-luna`): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6 Luna prompt caching: write $0.125 / read $0.01 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-6 Luna batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6 Luna long context (over 272,000 input tokens): input $0.2 / output $0.75; cache write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.5 (`gpt-5.5`, legacy: selectable as current, never recommended): input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.5 prompt caching: write $5 (no write surcharge) / read $0.5 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-5.5 batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.5 long context (over 272,000 input tokens): input $10 / output $45; cache read $1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
  - Note: Long-context (>272K) rates are not modelled for this legacy model.
- GPT-5.4 (`gpt-5.4`, legacy: selectable as current, never recommended): input $2.5 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.4 prompt caching: write $2.5 (no write surcharge) / read $0.25 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-5.4 batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.4 long context (over 272,000 input tokens): input $5 / output $22.5; cache read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.4 mini (`gpt-5.4-mini`, legacy: selectable as current, never recommended): input $0.75 / output $4.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-5.4 mini prompt caching: write $0.75 (no write surcharge) / read $0.075 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-5.4 mini batch: 50% off input and output, stacks with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4.1 (`gpt-4.1`, legacy: selectable as current, never recommended): input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4.1 prompt caching: write $2 (no write surcharge) / read $0.5 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-4.1 batch: 50% off input and output, does not stack with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4o (`gpt-4o`, legacy: selectable as current, never recommended): input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4o prompt caching: write $2.5 (no write surcharge) / read $1.25 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-4o batch: 50% off input and output, does not stack with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4o mini (`gpt-4o-mini`, legacy: selectable as current, never recommended): input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-4o mini prompt caching: write $0.15 (no write surcharge) / read $0.075 per 1M tokens; minimum 1,024 tokens — https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-21
- GPT-4o mini batch: 50% off input and output, does not stack with caching — https://developers.openai.com/api/docs/pricing — checked 2026-12-21

## Anthropic

- Claude Fable 5.2 (`claude-fable-5-2`): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Fable 5.2 prompt caching: write $10 / read $0.2 per 1M tokens; minimum 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Fable 5.2 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Opus 5.5 (`claude-opus-5-5`): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Opus 5.5 prompt caching: write $5 / read $0.2 per 1M tokens; minimum 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Opus 5.5 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Sonnet 5.5 prompt caching: write $2.5 / read $0.1 per 1M tokens; minimum 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Sonnet 5.5 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Haiku 5.5 prompt caching: write $0.125 / read $0.01 per 1M tokens; minimum 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Haiku 5.5 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Haiku 5.5 long context (over 100,000 input tokens): input $0.5 / output $2.5; cache write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Opus 5 (`claude-opus-5`, legacy: selectable as current, never recommended): input $5 / output $25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Opus 5 prompt caching: write $6.25 / read $0.5 per 1M tokens; minimum 512 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Opus 5 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
  - Note: Cache prices derived from the page's stated multipliers (0.1x read, 1.25x write).
- Claude Sonnet 5 (`claude-sonnet-5`, legacy: selectable as current, never recommended): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Sonnet 5 prompt caching: write $2.5 / read $0.2 per 1M tokens; minimum 1,024 tokens — https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-21
- Claude Sonnet 5 batch: 50% off input and output, stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
  - Note: Cache prices derived from the page's stated multipliers (0.1x read, 1.25x write).

## Google Gemini

- Gemini 4 Carbon (`gemini-4-carbon`): input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-21
- Gemini 4 Carbon prompt caching: write $5 / read $0.2 per 1M tokens; minimum 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-21
- Gemini 4 Carbon batch: 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-21
  - Note: Cache write charge (1.25x input) starts 2027-01-12.
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-21
- Gemini 4 Hydrogen prompt caching: write $1.875 / read $0.075 per 1M tokens; minimum 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-21
- Gemini 4 Hydrogen batch: 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-21
  - Note: Cache write charge (1.25x input) starts 2027-01-12.
- Gemini 3.8 Flash (`gemini-3.8-flash`): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-21
- Gemini 3.8 Flash prompt caching: write $1.5 (no write surcharge) / read $0.15 per 1M tokens; minimum 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-21
- Gemini 3.8 Flash batch: 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-21
  - Note: Price from 2027-01-01. Until 2026-12-31 it is $0.75 in / $3.75 out.
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-21
- Gemini 3.5 Flash-Lite prompt caching: write $0.3 (no write surcharge) / read $0.03 per 1M tokens; minimum 4,096 tokens — https://aistudio.google.com/docs/caching — checked 2026-12-21
- Gemini 3.5 Flash-Lite batch: 50% off input and output, stacks with caching — https://aistudio.google.com/docs/pricing — checked 2026-12-21

## Mistral

- Mistral Large 4 (`mistral-large-4-0`): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral Large 4 prompt caching: write $0.7 (no write surcharge) / read $0.07 per 1M tokens; minimum 64 tokens — https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-21
- Mistral Large 4 batch: 50% off input and output, does not stack with caching — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-21
- Mistral Small 4 (`mistral-small-2603`): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral Small 4 prompt caching: not offered — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Mistral Small 4 batch: 50% off input and output, does not stack with caching — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-21
- Ministral 3 8B (`ministral-8b-2512`): input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Ministral 3 8B prompt caching: not offered — https://docs.mistral.ai/inference/pricing — checked 2026-12-21
- Ministral 3 8B batch: 50% off input and output, does not stack with caching — https://docs.mistral.ai/capabilities/batch/ — checked 2026-12-21

## DeepSeek

- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek V4 Pro prompt caching: write $1.32 (no write surcharge) / read $0.044 per 1M tokens; minimum 1,024 tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek V4 Pro batch: no batch API — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
  - Note: Peak-hour price; off-peak is 50% lower. Minimum cacheable length not published; 1,024 assumed.
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek V4.1 Flash prompt caching: write $0.3 (no write surcharge) / read $0.006 per 1M tokens; minimum 1,024 tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
- DeepSeek V4.1 Flash batch: no batch API — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-21
  - Note: Peak-hour price; off-peak is 50% lower. Minimum cacheable length not published; 1,024 assumed.

## Groq (open-weight)

- gpt-oss-120b (Groq) (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-21
- gpt-oss-120b (Groq) prompt caching: write $0.33 (no write surcharge) / read $0.165 per 1M tokens; minimum 1,024 tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-21
- gpt-oss-120b (Groq) batch: 50% off input and output, does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-21
  - Note: Minimum cacheable length not published; 1,024 assumed.
- gpt-oss-20b (Groq) (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-21
- gpt-oss-20b (Groq) prompt caching: write $0.17 (no write surcharge) / read $0.085 per 1M tokens; minimum 1,024 tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-21
- gpt-oss-20b (Groq) batch: 50% off input and output, does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-21
  - Note: Minimum cacheable length not published; 1,024 assumed.
