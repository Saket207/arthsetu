/**
 * The cost engine. Pure and deterministic: same workload + same catalog = same report.
 * No LLM, no network, no environment. Tests pass in a fake catalog.
 *
 * Levers are applied in a fixed order, and each one only works on the cost left after
 * the one before it. So the four lever savings always add up exactly to
 * (current cost - optimised cost), and nothing is counted twice.
 *
 * Today's bill already includes caching when the current provider does it automatically.
 * That discount then carries over to every model we compare, so it is never sold back to
 * the user as a "saving":
 *
 *   1. Downgrade  - pick the cheapest model whose tier meets the quality requirement.
 *                   First, because every later lever is priced on the model we pick.
 *   2. Routing    - send an "easy" share of requests to that provider's smallest model.
 *                   Before caching/batch, because it decides which model serves which request.
 *   3. Caching    - cache the repeated prefix, priced with the NEW model's cache rates.
 *   4. Batch      - discount the share that can wait 24h, on top of the cached cost
 *                   only where the provider lets batch and caching stack.
 *   5. Meterline  - 20% off list on the optimised bill. Reported separately, never mixed in.
 */
import {
  ACCEPTED_TIERS,
  AUTO_CACHING_PROVIDERS,
  MODELS,
  type Model,
  PROVIDER_LABELS,
  type Rates,
  type Tier,
  tierFor,
} from "./catalog";
import { QUALITY_LABELS, TASK_IN_SENTENCE, TIER_LABELS } from "./labels";
import type { Quality, TaskType, Workload, WorkloadLine } from "./schemas";

/**
 * Share of requests that are "easy" enough for a small model, per task type.
 * These are assumptions, shown to the user:
 * - classification: most items are unambiguous; only edge cases need a big model.
 * - chat / RAG: greetings, FAQ-style questions and lookups whose answer is in the context.
 * - summarisation: short, simple documents.
 * - code: only trivial completions; a wrong answer costs a developer's time.
 * - agentic: only simple single-tool steps; planning needs the strong model.
 */
export const ROUTING_SHARE: Record<TaskType, number> = {
  classification: 0.5,
  chat: 0.3,
  rag: 0.3,
  summarisation: 0.3,
  code: 0.15,
  agentic: 0.1,
};

/**
 * Share of requests that hit a warm cache. The rest pay the cache-write price
 * (first request, and after the cache expires during quiet periods).
 */
export const CACHE_HIT_RATE = 0.9;

/** Meterline committed-capacity discount: a flat 20% off list price (assumption from the brief). */
export const METERLINE_DISCOUNT = 0.2;

export const HIGH_SAVINGS_USD = 1000;
export const LOW_SAVINGS_USD = 50;
/** Below this share of the current bill, we call the setup "already efficient". */
export const EFFICIENT_SHARE = 0.05;

export const LEVERS = ["downgrade", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];
export type LeverSavings = Record<Lever, number>;

export type ModelComparison = {
  model: Model;
  tier: Tier;
  /** Is it good enough for the quality the user asked for? */
  meetsBar: boolean;
  /** Monthly cost on the same basis as today's bill (see monthlyCostToday). */
  monthlyCost: number;
};

export type ModelOption = ModelComparison & { tradeoff: string };

export type LineResult = {
  line: WorkloadLine;
  current: Model;
  /** null for legacy models, which we don't rate. */
  currentTier: Tier | null;
  recommended: Model;
  /** The small model that takes the easy share, or null when routing doesn't help. */
  routedTo: Model | null;
  routingShare: number;
  currentMonthly: number;
  /** True when today's bill already includes the provider's automatic caching discount. */
  alreadyCaching: boolean;
  optimisedMonthly: number;
  levers: LeverSavings;
  reason: string;
  notes: string[];
  /** The three cheapest models that meet the bar. */
  options: ModelOption[];
  /** Every current model priced for this line, in catalog order. Feeds the charts. */
  comparison: ModelComparison[];
};

export type Verdict = "high" | "medium" | "low";

export type Report = {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  levers: LeverSavings;
  /** Optimised bill after Meterline's 20% committed-capacity discount. */
  withMeterlineMonthly: number;
  meterlineExtraMonthly: number;
  verdict: Verdict;
};

const TOKENS_PER_PRICE_UNIT = 1_000_000;

/** Long prompts can switch a model to higher rates. */
export function ratesFor(m: Model, inputTokens: number): Rates {
  return m.longContext && inputTokens > m.longContext.aboveInputTokens ? m.longContext : m.rates;
}

/** Monthly cost at list price: no caching, no batch. */
export function listCost(m: Model, requests: number, inputTokens: number, outputTokens: number): number {
  const r = ratesFor(m, inputTokens);
  return (requests * (inputTokens * r.input + outputTokens * r.output)) / TOKENS_PER_PRICE_UNIT;
}

/** What caching the repeated prefix saves for `requests` calls on model `m`. */
export function cachingSavings(m: Model, requests: number, line: WorkloadLine): number {
  const r = ratesFor(m, line.inputTokens);
  const prefixTokens = (line.inputTokens * line.cachedPrefixPercent) / 100;
  if (r.cacheRead === null || prefixTokens < m.minCacheTokens) return 0;
  const writePrice = r.cacheWrite ?? r.input;
  const cachedPrice = CACHE_HIT_RATE * r.cacheRead + (1 - CACHE_HIT_RATE) * writePrice;
  const perRequest = (prefixTokens * (r.input - cachedPrice)) / TOKENS_PER_PRICE_UNIT;
  // A cache that costs more than it saves (e.g. expensive writes) would simply not be used.
  return Math.max(0, requests * perRequest);
}

/**
 * What batching the deferrable share saves, given the cost after caching.
 * If batch and caching don't stack, a batched request gets whichever is cheaper.
 */
export function batchSavings(m: Model, costAfterCache: number, costAtList: number, batchPercent: number): number {
  if (m.batchDiscount === 0 || batchPercent === 0) return 0;
  const share = batchPercent / 100;
  const batchedCost = m.batchStacksWithCache
    ? costAfterCache * (1 - m.batchDiscount)
    : Math.min(costAfterCache, costAtList * (1 - m.batchDiscount));
  return share * (costAfterCache - batchedCost);
}

/** Does the user already get a caching discount today, without having done anything? */
function isAlreadyCaching(current: Model, line: WorkloadLine): boolean {
  return AUTO_CACHING_PROVIDERS.has(current.provider) && cachingSavings(current, line.requestsPerMonth, line) > 0;
}

/**
 * What `requests` calls would cost on model `m` with today's setup: list price, minus
 * caching only if the user already has it. Used to compare models like for like.
 */
function monthlyCostToday(m: Model, requests: number, line: WorkloadLine, alreadyCaching: boolean): number {
  const atList = listCost(m, requests, line.inputTokens, line.outputTokens);
  return alreadyCaching ? atList - cachingSavings(m, requests, line) : atList;
}

type CostOf = (m: Model) => number;

function meetsRequirement(m: Model, task: TaskType, quality: Quality): boolean {
  return !m.legacy && ACCEPTED_TIERS[quality].includes(tierFor(m, task));
}

/** Cheapest first; on a tie prefer the current provider (less migration work), then id for stability. */
function byCostThenProvider(costOf: CostOf, current: Model) {
  return (a: Model, b: Model) => {
    const diff = costOf(a) - costOf(b);
    if (Math.abs(diff) > 1e-9) return diff;
    const aSame = a.provider === current.provider ? 0 : 1;
    const bSame = b.provider === current.provider ? 0 : 1;
    return aSame - bSame || a.id.localeCompare(b.id);
  };
}

function qualifyingModels(line: WorkloadLine, current: Model, catalog: readonly Model[], costOf: CostOf): Model[] {
  return catalog
    .filter((m) => meetsRequirement(m, line.taskType, line.quality))
    .sort(byCostThenProvider(costOf, current));
}

/** Step 1. Never recommends a model that costs more than today's. */
function chooseModel(current: Model, qualifying: Model[], costOf: CostOf): Model {
  const cheapest = qualifying[0];
  if (!cheapest) return current;
  return costOf(cheapest) < costOf(current) ? cheapest : current;
}

/** Step 2. The provider's cheapest model for this workload, if it can do the task and saves money. */
function chooseRoutingTarget(line: WorkloadLine, model: Model, catalog: readonly Model[], costOf: CostOf): Model | null {
  const candidates = catalog
    .filter((m) => m.provider === model.provider && !m.legacy && m.id !== model.id)
    .filter((m) => tierFor(m, line.taskType) !== "unsuitable")
    .filter((m) => costOf(m) < costOf(model))
    .sort((a, b) => costOf(a) - costOf(b));
  return candidates[0] ?? null;
}

function tradeoffFor(m: Model, current: Model): string {
  const parts = [
    m.id === current.id
      ? "You already use this. Nothing to change"
      : m.provider === current.provider
        ? "Easy change: same provider, change the model name and test"
        : "New provider: open an account, then test",
  ];
  if (m.rates.cacheRead === null) parts.push("No discount for repeated text");
  if (m.batchDiscount === 0) parts.push("No half price for work that can wait");
  if (m.provider === "deepseek") parts.push("Ask your legal team about data rules first");
  return `${parts.join(". ")}.`;
}

function percentCheaper(newCost: number, oldCost: number): number {
  return oldCost > 0 ? Math.round((1 - newCost / oldCost) * 100) : 0;
}

function reasonFor(line: WorkloadLine, current: Model, recommended: Model, currentCost: number, newCost: number): string {
  const task = TASK_IN_SENTENCE[line.taskType];
  const bar = QUALITY_LABELS[line.quality];
  if (recommended.id !== current.id) {
    const tier = TIER_LABELS[tierFor(recommended, line.taskType)];
    return `${recommended.name} costs ${percentCheaper(newCost, currentCost)}% less than ${current.name}. Its quality for ${task} is "${tier}", which is enough for "${bar}".`;
  }
  if (!meetsRequirement(current, line.taskType, line.quality)) {
    return `No cheaper model reaches "${bar}" for ${task}. Keep ${current.name} and use the other ways to save.`;
  }
  return `${current.name} is already the cheapest model that reaches "${bar}" for ${task}. Keep it and use the other ways to save.`;
}

export function computeLine(line: WorkloadLine, catalog: readonly Model[] = MODELS): LineResult {
  const current = catalog.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const { requestsPerMonth: requests, inputTokens, outputTokens } = line;
  const alreadyCaching = isAlreadyCaching(current, line);
  const cost = (m: Model, n: number) => monthlyCostToday(m, n, line, alreadyCaching);
  const costOf: CostOf = (m) => cost(m, requests);
  const notes: string[] = [];

  // Step 0: today's bill.
  const currentMonthly = cost(current, requests);

  // Step 1: downgrade.
  const qualifying = qualifyingModels(line, current, catalog, costOf);
  const recommended = chooseModel(current, qualifying, costOf);
  const afterDowngrade = cost(recommended, requests);

  // Step 2: routing. Traffic splits into streams, each served by one model.
  const routedTo = chooseRoutingTarget(line, recommended, catalog, costOf);
  const routingShare = routedTo ? ROUTING_SHARE[line.taskType] : 0;
  const streams = routedTo
    ? [
        { model: recommended, requests: requests * (1 - routingShare) },
        { model: routedTo, requests: requests * routingShare },
      ]
    : [{ model: recommended, requests }];
  const afterRouting = streams.reduce((sum, s) => sum + cost(s.model, s.requests), 0);

  // Steps 3 and 4, per stream: caching first, then batch on what is left. If the user
  // already caches today, afterRouting includes it and the caching lever comes out as 0.
  let afterCaching = 0;
  let afterBatch = 0;
  for (const s of streams) {
    const atList = listCost(s.model, s.requests, inputTokens, outputTokens);
    const cached = atList - cachingSavings(s.model, s.requests, line);
    afterCaching += cached;
    afterBatch += cached - batchSavings(s.model, cached, atList, line.batchPercent);
  }

  const prefixTokens = Math.round((inputTokens * line.cachedPrefixPercent) / 100);
  for (const m of new Set(streams.map((s) => s.model))) {
    if (line.cachedPrefixPercent > 0 && ratesFor(m, inputTokens).cacheRead === null) {
      notes.push(`${m.name} gives no discount for repeated text.`);
    } else if (line.cachedPrefixPercent > 0 && prefixTokens < m.minCacheTokens) {
      notes.push(
        `Your repeated text is too short for a discount: ${prefixTokens.toLocaleString("en-US")} tokens, and ${m.name} needs at least ${m.minCacheTokens.toLocaleString("en-US")}.`,
      );
    }
    if (!AUTO_CACHING_PROVIDERS.has(m.provider) && m.id !== current.id && cachingSavings(m, requests, line) > 0) {
      notes.push(`To get this price, ask your engineers to turn on "prompt caching" for ${m.name}. ${PROVIDER_LABELS[m.provider]} does not turn it on by itself.`);
    }
    if (line.batchPercent > 0 && m.batchDiscount === 0) {
      notes.push(`${m.name} has no lower price for work that can wait.`);
    }
    if (ratesFor(m, inputTokens) !== m.rates) {
      notes.push(`Your texts are very long, so ${m.name} charges its higher price for long texts.`);
    }
  }
  if (current.legacy && recommended.id === current.id) {
    notes.push(`${current.name} is an older model with no quality score, so we compare its price only.`);
  }

  const compare = (m: Model): ModelComparison => ({
    model: m,
    tier: tierFor(m, line.taskType),
    meetsBar: meetsRequirement(m, line.taskType, line.quality),
    monthlyCost: costOf(m),
  });

  return {
    line,
    current,
    currentTier: current.legacy ? null : tierFor(current, line.taskType),
    recommended,
    routedTo,
    routingShare,
    currentMonthly,
    alreadyCaching,
    optimisedMonthly: afterBatch,
    levers: {
      downgrade: currentMonthly - afterDowngrade,
      routing: afterDowngrade - afterRouting,
      caching: afterRouting - afterCaching,
      batch: afterCaching - afterBatch,
    },
    reason: reasonFor(line, current, recommended, currentMonthly, afterDowngrade),
    notes,
    options: qualifying.slice(0, 3).map((m) => ({ ...compare(m), tradeoff: tradeoffFor(m, current) })),
    comparison: catalog.filter((m) => !m.legacy).map(compare),
  };
}

export function verdictFor(currentMonthly: number, monthlySavings: number): Verdict {
  if (monthlySavings < LOW_SAVINGS_USD || monthlySavings < currentMonthly * EFFICIENT_SHARE) return "low";
  if (monthlySavings > HIGH_SAVINGS_USD) return "high";
  return "medium";
}

export function computeReport(workload: Workload, catalog: readonly Model[] = MODELS): Report {
  const lines = workload.lines.map((l) => computeLine(l, catalog));
  const sum = (pick: (l: LineResult) => number) => lines.reduce((s, l) => s + pick(l), 0);

  const currentMonthly = sum((l) => l.currentMonthly);
  const optimisedMonthly = sum((l) => l.optimisedMonthly);
  const monthlySavings = currentMonthly - optimisedMonthly;
  const levers: LeverSavings = {
    downgrade: sum((l) => l.levers.downgrade),
    routing: sum((l) => l.levers.routing),
    caching: sum((l) => l.levers.caching),
    batch: sum((l) => l.levers.batch),
  };

  return {
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    levers,
    withMeterlineMonthly: optimisedMonthly * (1 - METERLINE_DISCOUNT),
    meterlineExtraMonthly: optimisedMonthly * METERLINE_DISCOUNT,
    verdict: verdictFor(currentMonthly, monthlySavings),
  };
}
