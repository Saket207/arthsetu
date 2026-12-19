import { describe, expect, it } from "vitest";
import { savingsChanged } from "./price-alert";

const before = { currentMonthly: 1000, optimisedMonthly: 400, monthlySavings: 600 };

describe("savingsChanged", () => {
  it("tells the company when the saving goes up or down enough", () => {
    expect(savingsChanged(before, { monthlySavings: 650 })).toBe(true);
    expect(savingsChanged(before, { monthlySavings: 500 })).toBe(true);
  });
  it("stays quiet for small changes", () => {
    expect(savingsChanged(before, { monthlySavings: 605 })).toBe(false);
    expect(savingsChanged({ ...before, monthlySavings: 2 }, { monthlySavings: 2.5 })).toBe(false);
  });
});
