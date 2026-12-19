import type { Report } from "./engine";

export type BillNumbers = { currentMonthly: number; optimisedMonthly: number; monthlySavings: number };

/** Smaller changes are not worth an email. */
const MIN_DOLLARS = 1;
const MIN_PERCENT = 2;

/** True when new prices change what this company can save by enough to tell them. */
export function savingsChanged(before: BillNumbers, now: Pick<Report, "monthlySavings">): boolean {
  const change = Math.abs(now.monthlySavings - before.monthlySavings);
  return change >= MIN_DOLLARS && change >= (before.monthlySavings * MIN_PERCENT) / 100;
}
