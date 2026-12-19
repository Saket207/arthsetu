import { describe, expect, it } from "vitest";
import { computeReport } from "./engine";
import { EXAMPLE_REPORT, EXAMPLE_WORKLOAD } from "./example";
import { dashboardTopics } from "./story";

const views = (period?: "month" | "year") => dashboardTopics(EXAMPLE_REPORT, period).flatMap((t) => t.views);

describe("report story", () => {
  it("explains every view: a problem, a fix and a next step, with no broken numbers", () => {
    for (const v of views()) {
      for (const text of [v.problem, v.fix, v.next, ...v.rows.map((r) => r.note)]) {
        expect(text.length).toBeGreaterThan(10);
        expect(text).not.toMatch(/NaN|undefined|Infinity|null/);
      }
      expect(v.rows.length).toBeGreaterThan(1);
    }
  });

  it("shows exactly 12 months of every amount when the reader switches to a year", () => {
    const yearly = views("year");
    views("month").forEach((v, i) => {
      expect(yearly[i]?.total).toBeCloseTo(v.total * 12, 4);
      v.rows.forEach((r, j) => expect(yearly[i]?.rows[j]?.value).toBeCloseTo(r.value * 12, 4));
    });
  });

  it("stacks the saving blocks from the new bill up to today's bill", () => {
    const rows = views()[0]?.rows ?? [];
    for (let i = 1; i < rows.length - 1; i++) {
      const above = rows[i - 1];
      const top = i === 1 ? (above?.value ?? 0) : (above?.base ?? 0);
      expect((rows[i]?.base ?? 0) + (rows[i]?.value ?? 0)).toBeCloseTo(top, 6);
    }
    expect(rows.at(-2)?.base).toBeCloseTo(rows.at(-1)?.value ?? 0, 6);
  });

  it("does not talk about savings when there are none", () => {
    const cheap = computeReport({ lines: [{ ...EXAMPLE_WORKLOAD[0]!, modelId: "gpt-6-luna", quality: "cheapest", cachedPrefixPercent: 0, requestsPerMonth: 10 }] });
    expect(cheap.monthlySavings).toBeCloseTo(0, 6);
    expect(dashboardTopics(cheap).map((t) => t.title)).not.toContain("Savings");
  });
});
