import { describe, expect, it } from "vitest";
import { MODELS, tierFor } from "./catalog";
import { computeReport } from "./engine";
import { billSteps, logTicks, neededScore, niceTicks, providerTotals, readWriteSplit, spendShares, topActions, whatIf, yearAhead } from "./insights";
import { QUALITY_LEVELS, TASK_TYPES, type WorkloadLine } from "./schemas";

const job = (name: string, overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  name,
  modelId: "gpt-5.5",
  requestsPerMonth: 100_000,
  inputTokens: 3_000,
  outputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixPercent: 50,
  batchPercent: 20,
  ...overrides,
});
const report = computeReport({ lines: [job("Small", { requestsPerMonth: 1_000 }), job("Big"), job("Tags", { taskType: "classification" })] });

describe("chart numbers", () => {
  it("walks from today's bill to the new bill with no gaps", () => {
    const steps = billSteps(report);
    expect(steps[0]?.before).toBe(report.currentMonthly);
    expect(steps.at(-1)?.after).toBeCloseTo(report.optimisedMonthly, 6);
    steps.slice(1).forEach((s, i) => expect(s.before).toBe(steps[i]?.after));
  });

  it("ends the year chart on the yearly saving shown at the top of the report", () => {
    const last = yearAhead(report).at(-1);
    expect((last?.today ?? 0) - (last?.optimised ?? 0)).toBeCloseTo(report.annualSavings, 6);
  });

  it("splits the bill so the parts always add up to the whole", () => {
    const many = computeReport({ lines: Array.from({ length: 9 }, (_, i) => job(`Job ${i}`, { requestsPerMonth: 1_000 * (i + 1) })) });
    const shares = spendShares(many);
    expect(shares).toHaveLength(5);
    expect(shares.at(-1)?.name).toBe("Other jobs");
    expect(shares.reduce((s, p) => s + p.percent, 0)).toBeCloseTo(100, 6);
    for (const l of report.lines) {
      const { reading, writing } = readWriteSplit(l);
      expect(reading + writing).toBeCloseTo(l.currentMonthly, 6);
    }
  });

  it("puts the biggest saving first in the to-do list", () => {
    const actions = topActions(report);
    expect(actions[0]?.saving).toBe(Math.max(...actions.map((a) => a.saving)));
    expect(actions.at(-1)?.job).toBe("Small");
  });

  it("starts the what-if chart with the report's own saving, and scales with use", () => {
    const [own, half, double] = whatIf(report);
    expect(own?.saving).toBe(report.monthlySavings);
    expect(half?.saving).toBeCloseTo(report.monthlySavings / 2, 6);
    expect(double?.saving).toBeCloseTo(report.monthlySavings * 2, 6);
  });

  it("draws the 'good enough' line exactly where the engine draws it", () => {
    for (const taskType of TASK_TYPES) for (const quality of QUALITY_LEVELS) {
      const r = computeReport({ lines: [job("x", { taskType, quality })] }).lines[0];
      for (const c of r?.comparison ?? []) {
        const score = c.model.qualityScore;
        if (score !== null) expect(c.meetsBar).toBe(score >= neededScore(job("x", { taskType, quality })));
        expect(c.tier).toBe(tierFor(c.model, taskType));
      }
      expect(r?.comparison).toHaveLength(MODELS.filter((m) => !m.legacy).length);
    }
  });

  it("adds up one company's bill from its cheapest good-enough models, and never hides a missing job", () => {
    const totals = providerTotals(report);
    expect(totals).toHaveLength(6);
    for (const t of totals) {
      const costs = report.lines.map((l) =>
        Math.min(...l.comparison.filter((c) => c.model.provider === t.provider && c.meetsBar).map((c) => c.monthlyCost)),
      );
      expect(t.missing).toBe(costs.filter((c) => c === Infinity).length);
      expect(t.monthly).toBeCloseTo(costs.filter((c) => c !== Infinity).reduce((a, b) => a + b, 0), 6);
    }
    expect(totals.map((t) => t.missing)).toEqual(totals.map((t) => t.missing).toSorted((a, b) => a - b));
  });

  it("picks round numbers for the axes", () => {
    expect(niceTicks(71_052)).toEqual([0, 20_000, 40_000, 60_000, 80_000]);
    expect(niceTicks(0)).toEqual([0]);
    expect(logTicks(8, 1_500)).toEqual([10, 100, 1_000]);
    expect(logTicks(20, 150)).toEqual([30, 100]);
  });
});
