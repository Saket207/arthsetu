import { describe, expect, it } from "vitest";
import { MODELS } from "./catalog";
import { computeReport } from "./engine";
import { billSteps, changeWorkload, modelTotals, providerTotals, readWriteSplit, spendShares, topActions } from "./insights";
import type { WorkloadLine } from "./schemas";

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

  it("keeps the report the same when the sliders are untouched, and scales the saving with use", () => {
    const lines = report.lines.map((l) => l.line);
    const saving = (use: number) => computeReport({ lines: changeWorkload(lines, { use, answers: 1 }) }).monthlySavings;
    expect(changeWorkload(lines, { use: 1, answers: 1 })).toEqual(lines);
    expect(saving(2)).toBeCloseTo(report.monthlySavings * 2, 6);
  });

  it("says when one model is too weak, and puts the cheapest complete model first", () => {
    const totals = modelTotals(report);
    expect(totals).toHaveLength(MODELS.filter((m) => !m.legacy).length);
    const complete = totals.filter((t) => t.missing === 0);
    expect(totals[0]).toBe(complete[0]);
    expect(complete[0]?.monthly).toBe(Math.min(...complete.map((t) => t.monthly)));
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
});
