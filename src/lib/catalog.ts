/**
 * The price catalog: the single source of truth for every price, cache rule and quality
 * score the engine uses. Every number traces to an official page listed in
 * PRICING_SOURCES.md. All prices are USD per 1 million tokens, standard (non-priority) tier.
 *
 * Prices are the ones in force for January 2027, because a report is a monthly forecast.
 * Where a provider has announced a change before then, the note on the model says so.
 */
import type { TaskType } from "./schemas";

export const CATALOG_VERSION = "2026-12-18";

export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export type Provider = (typeof PROVIDERS)[number];

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

/**
 * Providers that cache repeated prompts by default, with no code change (per their docs).
 * Their customers already get this discount, so it belongs in today's bill, not in the
 * savings. Anthropic and Mistral only cache when the developer asks for it.
 */
export const AUTO_CACHING_PROVIDERS: ReadonlySet<Provider> = new Set(["openai", "google", "deepseek", "groq"]);

export type Rates = {
  input: number;
  output: number;
  /** Price of a cache hit. null means the model has no prompt caching. */
  cacheRead: number | null;
  /** Price of writing the cache. null means writes cost the normal input price. */
  cacheWrite: number | null;
};

export type Model = {
  id: string;
  provider: Provider;
  name: string;
  /** Position in the provider's own line-up, for the model picker and the brief's coverage rule. */
  size: "flagship" | "mid" | "small";
  /** Older models: you can pick them as "current", but we never recommend them. */
  legacy: boolean;
  rates: Rates;
  /** Higher rates for long prompts. Applies when average input tokens exceed `aboveInputTokens`. */
  longContext: (Rates & { aboveInputTokens: number }) | null;
  /** Prompts shorter than this are never cached by the provider. */
  minCacheTokens: number;
  /** Batch API discount as a fraction (0.5 = 50% off). 0 means no batch API. */
  batchDiscount: number;
  /** Whether the batch discount also applies to cached tokens. */
  batchStacksWithCache: boolean;
  /**
   * Artificial Analysis Intelligence Index (higher is better), the basis for quality tiers.
   * null = not scored; tiers then fall back to the rule in tierFor().
   */
  qualityScore: number | null;
  pricingUrl: string;
  note?: string;
};

const OPENAI_PRICING = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_PRICING = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE_PRICING = "https://aistudio.google.com/docs/pricing";
const MISTRAL_PRICING = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_PRICING = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_PRICING = "https://console.groq.com/docs/models";

type ModelInput = Omit<Model, "legacy" | "longContext" | "batchDiscount" | "batchStacksWithCache"> &
  Partial<Pick<Model, "legacy" | "longContext" | "batchDiscount" | "batchStacksWithCache">>;

/** Most providers offer 50% off for batch and let it stack with caching; models override when not. */
function model(m: ModelInput): Model {
  return { legacy: false, longContext: null, batchDiscount: 0.5, batchStacksWithCache: true, ...m };
}

export const MODELS: readonly Model[] = [
  // OpenAI. Cache writes on GPT-6 cost 1.25x input (30-minute lifetime); older models have no write charge.
  model({
    id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship",
    rates: { input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 },
    longContext: { aboveInputTokens: 272_000, input: 16, output: 60, cacheRead: 0.8, cacheWrite: 20 },
    minCacheTokens: 1024, qualityScore: 64, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid",
    rates: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
    longContext: { aboveInputTokens: 272_000, input: 4, output: 15, cacheRead: 0.2, cacheWrite: 5 },
    minCacheTokens: 1024, qualityScore: 57, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid",
    rates: { input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 },
    longContext: { aboveInputTokens: 272_000, input: 2, output: 7.5, cacheRead: 0.1, cacheWrite: 2.5 },
    minCacheTokens: 1024, qualityScore: 51, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small",
    rates: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
    longContext: { aboveInputTokens: 272_000, input: 0.2, output: 0.75, cacheRead: 0.02, cacheWrite: 0.25 },
    minCacheTokens: 1024, qualityScore: 28, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-5.5", provider: "openai", name: "GPT-5.5", size: "flagship", legacy: true,
    rates: { input: 5, output: 30, cacheRead: 0.5, cacheWrite: null },
    longContext: { aboveInputTokens: 272_000, input: 10, output: 45, cacheRead: 1, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-5.4", provider: "openai", name: "GPT-5.4", size: "flagship", legacy: true,
    rates: { input: 2.5, output: 15, cacheRead: 0.25, cacheWrite: null },
    longContext: { aboveInputTokens: 272_000, input: 5, output: 22.5, cacheRead: 0.5, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING,
  }),
  model({
    id: "gpt-5.4-mini", provider: "openai", name: "GPT-5.4 mini", size: "small", legacy: true,
    rates: { input: 0.75, output: 4.5, cacheRead: 0.075, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING,
  }),
  // GPT-4.x batch prices list no cached rate, so batch and caching don't combine there.
  model({
    id: "gpt-4.1", provider: "openai", name: "GPT-4.1", size: "flagship", legacy: true,
    rates: { input: 2, output: 8, cacheRead: 0.5, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING, batchStacksWithCache: false,
  }),
  model({
    id: "gpt-4o", provider: "openai", name: "GPT-4o", size: "flagship", legacy: true,
    rates: { input: 2.5, output: 10, cacheRead: 1.25, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING, batchStacksWithCache: false,
  }),
  model({
    id: "gpt-4o-mini", provider: "openai", name: "GPT-4o mini", size: "small", legacy: true,
    rates: { input: 0.15, output: 0.6, cacheRead: 0.075, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: OPENAI_PRICING, batchStacksWithCache: false,
  }),

  // Anthropic. Cache writes are the 5-minute rate (1.25x input). Batch stacks with caching.
  model({
    id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", size: "flagship",
    rates: { input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10 },
    minCacheTokens: 512, qualityScore: 65, pricingUrl: ANTHROPIC_PRICING,
  }),
  model({
    id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship",
    rates: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
    minCacheTokens: 512, qualityScore: 59, pricingUrl: ANTHROPIC_PRICING,
  }),
  model({
    id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid",
    rates: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
    minCacheTokens: 512, qualityScore: 55, pricingUrl: ANTHROPIC_PRICING,
  }),
  model({
    id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small",
    rates: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
    longContext: { aboveInputTokens: 100_000, input: 0.5, output: 2.5, cacheRead: 0.05, cacheWrite: 0.625 },
    minCacheTokens: 512, qualityScore: 37, pricingUrl: ANTHROPIC_PRICING,
  }),
  model({
    id: "claude-opus-5", provider: "anthropic", name: "Claude Opus 5", size: "flagship", legacy: true,
    rates: { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
    minCacheTokens: 512, qualityScore: null, pricingUrl: ANTHROPIC_PRICING,
    note: "Cache prices derived from the page's stated multipliers (0.1x read, 1.25x write).",
  }),
  model({
    id: "claude-sonnet-5", provider: "anthropic", name: "Claude Sonnet 5", size: "mid", legacy: true,
    rates: { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: ANTHROPIC_PRICING,
    note: "Cache prices derived from the page's stated multipliers (0.1x read, 1.25x write).",
  }),

  // Google. Gemini 4 uses implicit caching; writes cost 1.25x input from 2027-01-12.
  model({
    id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", size: "flagship",
    rates: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
    minCacheTokens: 4096, qualityScore: 60, pricingUrl: GOOGLE_PRICING,
    note: "Cache write charge (1.25x input) starts 2027-01-12.",
  }),
  model({
    id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", size: "mid",
    rates: { input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: 1.875 },
    minCacheTokens: 4096, qualityScore: 54, pricingUrl: GOOGLE_PRICING,
    note: "Cache write charge (1.25x input) starts 2027-01-12.",
  }),
  model({
    id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", size: "mid",
    rates: { input: 1.5, output: 7.5, cacheRead: 0.15, cacheWrite: null },
    minCacheTokens: 4096,
    // Not scored by Artificial Analysis. Its Arena Text rating (1,496) is level with
    // Gemini 4 Hydrogen (1,495), so we give it Hydrogen's score. Judgment call.
    qualityScore: 54,
    pricingUrl: GOOGLE_PRICING,
    note: "Price from 2027-01-01. Until 2026-12-31 it is $0.75 in / $3.75 out.",
  }),
  model({
    id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", size: "small",
    rates: { input: 0.3, output: 2.5, cacheRead: 0.03, cacheWrite: null },
    minCacheTokens: 4096, qualityScore: 12, pricingUrl: GOOGLE_PRICING,
  }),

  // Mistral. The docs don't say batch and caching combine, so we assume they don't.
  model({
    id: "mistral-large-4-0", provider: "mistral", name: "Mistral Large 4", size: "flagship",
    rates: { input: 0.7, output: 2.1, cacheRead: 0.07, cacheWrite: null },
    minCacheTokens: 64, qualityScore: 26, pricingUrl: MISTRAL_PRICING, batchStacksWithCache: false,
  }),
  model({
    id: "mistral-small-2603", provider: "mistral", name: "Mistral Small 4", size: "mid",
    rates: { input: 0.15, output: 0.6, cacheRead: null, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: 4, pricingUrl: MISTRAL_PRICING, batchStacksWithCache: false,
  }),
  model({
    id: "ministral-8b-2512", provider: "mistral", name: "Ministral 3 8B", size: "small",
    rates: { input: 0.15, output: 0.15, cacheRead: null, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: MISTRAL_PRICING, batchStacksWithCache: false,
  }),

  // DeepSeek. Peak-hour prices (off-peak is half). No batch API. Caching is automatic.
  model({
    id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship",
    rates: { input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: 23, pricingUrl: DEEPSEEK_PRICING, batchDiscount: 0,
    note: "Peak-hour price; off-peak is 50% lower. Minimum cacheable length not published; 1,024 assumed.",
  }),
  model({
    id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", size: "small",
    rates: { input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: 41, pricingUrl: DEEPSEEK_PRICING, batchDiscount: 0,
    note: "Peak-hour price; off-peak is 50% lower. Minimum cacheable length not published; 1,024 assumed.",
  }),

  // Groq, serving OpenAI's open-weight gpt-oss models. Cached input is 50% off;
  // Groq's docs say the batch discount does not stack with caching.
  model({
    id: "openai/gpt-oss-120b", provider: "groq", name: "gpt-oss-120b (Groq)", size: "flagship",
    rates: { input: 0.33, output: 0.71, cacheRead: 0.165, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: 4, pricingUrl: GROQ_PRICING, batchStacksWithCache: false,
    note: "Minimum cacheable length not published; 1,024 assumed.",
  }),
  model({
    id: "openai/gpt-oss-20b", provider: "groq", name: "gpt-oss-20b (Groq)", size: "small",
    rates: { input: 0.17, output: 0.36, cacheRead: 0.085, cacheWrite: null },
    minCacheTokens: 1024, qualityScore: null, pricingUrl: GROQ_PRICING, batchStacksWithCache: false,
    note: "Minimum cacheable length not published; 1,024 assumed.",
  }),
];

const MODELS_BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function isKnownModelId(id: string): boolean {
  return MODELS_BY_ID.has(id);
}

export function getModel(id: string): Model | undefined {
  return MODELS_BY_ID.get(id);
}

// ---------------------------------------------------------------------------
// Quality tiers
// ---------------------------------------------------------------------------

/** Public sources behind every quality score above (checked 2026-12-18). */
export const QUALITY_SOURCES = {
  intelligenceIndex: "https://artificialanalysis.ai/leaderboards/models",
  arenaText: "https://arena.ai/leaderboard/text",
  arenaWebDev: "https://arena.ai/leaderboard/webdev",
} as const;

export const TIERS = ["frontier", "strong", "adequate", "unsuitable"] as const;
export type Tier = (typeof TIERS)[number];

/**
 * Minimum Intelligence Index score for each tier, per task type. Easier tasks
 * (classification, summarisation) have lower bars because a score gap matters less
 * when the task is narrow; agentic work has the highest bar for "adequate" because
 * weak models fail multi-step tasks in ways that cost more than they save.
 * These cut-offs are our judgment, documented in MODEL_TIERS.md.
 */
export const TIER_THRESHOLDS: Record<TaskType, { frontier: number; strong: number; adequate: number }> = {
  chat: { frontier: 55, strong: 35, adequate: 10 },
  classification: { frontier: 45, strong: 20, adequate: 0 },
  summarisation: { frontier: 50, strong: 25, adequate: 0 },
  code: { frontier: 55, strong: 40, adequate: 20 },
  rag: { frontier: 55, strong: 35, adequate: 10 },
  agentic: { frontier: 55, strong: 45, adequate: 30 },
};

/** Tasks a small, unscored model can still do: the provider positions these models for them. */
const UNSCORED_ADEQUATE_TASKS: ReadonlySet<TaskType> = new Set(["classification", "summarisation"]);

export function tierFor(m: Model, task: TaskType): Tier {
  if (m.qualityScore === null) {
    return UNSCORED_ADEQUATE_TASKS.has(task) ? "adequate" : "unsuitable";
  }
  const t = TIER_THRESHOLDS[task];
  if (m.qualityScore >= t.frontier) return "frontier";
  if (m.qualityScore >= t.strong) return "strong";
  if (m.qualityScore >= t.adequate) return "adequate";
  return "unsuitable";
}

/** Which tiers satisfy each quality requirement. */
export const ACCEPTED_TIERS: Record<"frontier" | "good_enough" | "cheapest", readonly Tier[]> = {
  frontier: ["frontier"],
  good_enough: ["frontier", "strong"],
  cheapest: ["frontier", "strong", "adequate"],
};
