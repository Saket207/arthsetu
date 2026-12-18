import { describe, expect, it } from "vitest";
import { ACCEPTED_TIERS, MODELS, PROVIDERS, type Model, tierFor } from "./catalog";
import {
  CACHE_HIT_RATE,
  ROUTING_SHARE,
  computeLine,
  computeReport,
  listCost,
  verdictFor,
} from "./engine";
import { QUALITY_LEVELS, TASK_TYPES, type WorkloadLine } from "./schemas";

/** A fake model with round prices. qualityScore 60 = frontier for every task. */
function fake(overrides: Partial<Model> & Pick<Model, "id">): Model {
  return {
    provider: "anthropic", // caching is opt-in there, so today's bill is plain list price
    name: overrides.id,
    size: "mid",
    legacy: false,
    rates: { input: 1, output: 1, cacheRead: null, cacheWrite: null },
    longContext: null,
    minCacheTokens: 0,
    batchDiscount: 0,
    batchStacksWithCache: true,
    qualityScore: 60,
    pricingUrl: "https://example.com/pricing",
    ...overrides,
  };
}

const BIG = fake({ id: "big", rates: { input: 10, output: 30, cacheRead: 1, cacheWrite: 12.5 } });
const MID = fake({
  id: "mid",
  rates: { input: 2, output: 6, cacheRead: 0.2, cacheWrite: 2.5 },
  batchDiscount: 0.5,
});
// Score 30: "adequate" for chat, so it can take routed traffic but never be recommended for "good enough".
const SMALL = fake({ id: "small", rates: { input: 0.5, output: 1, cacheRead: null, cacheWrite: null }, qualityScore: 30 });
const CATALOG = [BIG, MID, SMALL];

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    name: "test",
    modelId: "big",
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 500,
    taskType: "chat",
    quality: "good_enough",
    cachedPrefixPercent: 0,
    batchPercent: 0,
    ...overrides,
  };
}

describe("cost engine", () => {
  it("prices a line from per-million-token rates", () => {
    // 100k requests x (2,000 x $10 + 500 x $30) / 1M = $3,500
    expect(listCost(BIG, 100_000, 2_000, 500)).toBeCloseTo(3_500, 6);
    expect(computeLine(line(), CATALOG).currentMonthly).toBeCloseTo(3_500, 6);
  });

  it("downgrades to the cheapest model that meets the quality bar, and never upgrades", () => {
    const r = computeLine(line({ quality: "good_enough" }), CATALOG);
    // SMALL is cheaper but only "adequate" for chat, so MID wins.
    expect(r.recommended.id).toBe("mid");
    expect(r.levers.downgrade).toBeCloseTo(3_500 - 700, 6);

    const alreadyCheap = computeLine(line({ modelId: "small", quality: "frontier" }), CATALOG);
    expect(alreadyCheap.recommended.id).toBe("small");
    expect(alreadyCheap.levers.downgrade).toBe(0);
  });

  it("does not double-count: lever savings add up exactly to current minus optimised", () => {
    const workload = {
      lines: [
        line({ cachedPrefixPercent: 80, batchPercent: 40 }),
        line({ modelId: "mid", taskType: "classification", quality: "cheapest", cachedPrefixPercent: 50, batchPercent: 100 }),
      ],
    };
    const report = computeReport(workload, CATALOG);
    for (const l of report.lines) {
      const leverTotal = l.levers.downgrade + l.levers.routing + l.levers.caching + l.levers.batch;
      expect(leverTotal).toBeCloseTo(l.currentMonthly - l.optimisedMonthly, 9);
      Object.values(l.levers).forEach((v) => expect(v).toBeGreaterThanOrEqual(-1e-9));
    }
    const total = report.levers.downgrade + report.levers.routing + report.levers.caching + report.levers.batch;
    expect(total).toBeCloseTo(report.monthlySavings, 9);
    // Every lever fired, so the test really exercises the interaction.
    expect(report.levers.routing).toBeGreaterThan(0);
    expect(report.levers.caching).toBeGreaterThan(0);
    expect(report.levers.batch).toBeGreaterThan(0);
  });

  it("prices caching with the recommended model's cache rates, not the current model's", () => {
    const r = computeLine(line({ cachedPrefixPercent: 50 }), CATALOG);
    expect(r.recommended.id).toBe("mid");
    expect(r.routedTo?.id).toBe("small"); // SMALL has no caching, so only MID's stream saves.
    const midRequests = 100_000 * (1 - ROUTING_SHARE.chat);
    const cachedPrice = CACHE_HIT_RATE * 0.2 + (1 - CACHE_HIT_RATE) * 2.5;
    const expected = (midRequests * 1_000 * (2 - cachedPrice)) / 1_000_000;
    expect(r.levers.caching).toBeCloseTo(expected, 9);
    // Had we used BIG's rates, caching would look about 5x bigger. Make sure it doesn't.
    const withOldRates = (100_000 * 1_000 * (10 - (CACHE_HIT_RATE * 1 + (1 - CACHE_HIT_RATE) * 12.5))) / 1_000_000;
    expect(r.levers.caching).toBeLessThan(withOldRates / 3);
  });

  it("puts automatic caching in today's bill instead of selling it back as a saving", () => {
    const auto = CATALOG.map((m) => ({ ...m, provider: "openai" as const }));
    const r = computeLine(line({ cachedPrefixPercent: 50 }), auto);
    // BIG today: $3,500 at list, minus 1,000 cached tokens x 100k calls x ($10 - $2.15).
    const cachedPrice = CACHE_HIT_RATE * 1 + (1 - CACHE_HIT_RATE) * 12.5;
    expect(r.alreadyCaching).toBe(true);
    expect(r.currentMonthly).toBeCloseTo(3_500 - (100_000 * 1_000 * (10 - cachedPrice)) / 1_000_000, 6);
    expect(r.levers.caching).toBeCloseTo(0, 9);
    // The optimised bill is the same either way; only the claimed saving gets smaller.
    expect(r.optimisedMonthly).toBeCloseTo(computeLine(line({ cachedPrefixPercent: 50 }), CATALOG).optimisedMonthly, 9);
  });

  it("holds its promises for every model, task and quality in the real catalog", () => {
    const shapes = [
      { requestsPerMonth: 1, inputTokens: 1, outputTokens: 1, cachedPrefixPercent: 0, batchPercent: 0 },
      { requestsPerMonth: 160_000, inputTokens: 2_600, outputTokens: 250, cachedPrefixPercent: 77, batchPercent: 0 },
      { requestsPerMonth: 6_000_000, inputTokens: 700, outputTokens: 20, cachedPrefixPercent: 57, batchPercent: 100 },
      { requestsPerMonth: 50_000, inputTokens: 8_000, outputTokens: 800, cachedPrefixPercent: 100, batchPercent: 35 },
      { requestsPerMonth: 1_000_000_000, inputTokens: 1_000_000, outputTokens: 200_000, cachedPrefixPercent: 90, batchPercent: 50 },
    ];
    for (const m of MODELS) for (const taskType of TASK_TYPES) for (const quality of QUALITY_LEVELS) for (const s of shapes) {
      const r = computeLine({ name: "", modelId: m.id, taskType, quality, ...s });
      const tolerance = r.currentMonthly * 1e-9 + 1e-9;
      const levers = Object.values(r.levers);
      expect(levers.every((v) => Number.isFinite(v) && v >= -tolerance)).toBe(true);
      expect(Math.abs(levers.reduce((a, b) => a + b, 0) - (r.currentMonthly - r.optimisedMonthly))).toBeLessThanOrEqual(tolerance);
      expect(r.optimisedMonthly).toBeGreaterThan(0);
      expect(r.optimisedMonthly).toBeLessThanOrEqual(r.currentMonthly + tolerance);
      if (r.recommended.id !== m.id) expect(ACCEPTED_TIERS[quality]).toContain(tierFor(r.recommended, taskType));
    }
  });

  it("invents no savings for an already-efficient setup", () => {
    const report = computeReport({ lines: [line({ modelId: "small", quality: "cheapest" })] }, CATALOG);
    expect(report.monthlySavings).toBe(0);
    expect(report.optimisedMonthly).toBe(report.currentMonthly);
    expect(report.verdict).toBe("low");
    expect(report.lines[0]?.reason).toMatch(/already the cheapest/);
  });

  it("uses the better of batch or cache when a provider does not let them stack", () => {
    const noStack = fake({
      id: "nostack",
      rates: { input: 2, output: 6, cacheRead: 0.2, cacheWrite: null },
      batchDiscount: 0.5,
      batchStacksWithCache: false,
    });
    const r = computeLine(
      line({ modelId: "nostack", quality: "frontier", cachedPrefixPercent: 90, batchPercent: 100 }),
      [noStack],
    );
    const atList = listCost(noStack, 100_000, 2_000, 500); // $700
    const afterCache = atList - r.levers.caching;
    // 50% off list ($350) beats the cached cost here, so batch saves the difference, not 50% of it.
    expect(r.levers.batch).toBeCloseTo(afterCache - atList * 0.5, 9);
    expect(r.optimisedMonthly).toBeCloseTo(atList * 0.5, 9);
  });

  it("skips caching when the prefix is shorter than the provider's minimum", () => {
    const strict = fake({ id: "strict", rates: { input: 2, output: 6, cacheRead: 0.2, cacheWrite: 2.5 }, minCacheTokens: 4_096 });
    const r = computeLine(line({ modelId: "strict", quality: "frontier", cachedPrefixPercent: 50 }), [strict]);
    expect(r.levers.caching).toBe(0);
    expect(r.notes.join(" ")).toMatch(/needs at least 4,096/);
  });

  it("routes only to a small model that can do the task", () => {
    // Agentic needs a score of 30 for "adequate": SMALL (30) qualifies; drop it to 20 and it must not.
    const weak = { ...SMALL, qualityScore: 20 };
    const r = computeLine(line({ taskType: "agentic", quality: "frontier" }), [BIG, weak]);
    expect(r.routedTo).toBeNull();
    expect(r.levers.routing).toBe(0);
  });

  it("sets the verdict from the savings thresholds", () => {
    expect(verdictFor(10_000, 2_000)).toBe("high");
    expect(verdictFor(2_000, 400)).toBe("medium");
    expect(verdictFor(500, 40)).toBe("low"); // under $50
    expect(verdictFor(100_000, 2_000)).toBe("low"); // only 2% of the bill: already efficient
  });
});

describe("price catalog", () => {
  it("covers six providers, each with at least two current models", () => {
    for (const p of PROVIDERS) {
      expect(MODELS.filter((m) => m.provider === p && !m.legacy).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("has unique ids, sane prices and an https source for every model", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.pricingUrl).toMatch(/^https:\/\//);
      expect(m.rates.input).toBeGreaterThan(0);
      expect(m.rates.output).toBeGreaterThan(0);
      if (m.rates.cacheRead !== null) expect(m.rates.cacheRead).toBeLessThan(m.rates.input);
    }
  });
});
