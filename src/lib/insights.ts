/**
 * Turns a report into the numbers behind each chart. Pure functions, no React, so the
 * charts only draw and every number can be tested.
 */
import { ACCEPTED_TIERS, type Model, PROVIDERS, TIER_THRESHOLDS } from "./catalog";
import { type Lever, LEVERS, type LineResult, type Report, computeReport, ratesFor } from "./engine";
import type { WorkloadLine } from "./schemas";

export const jobName = (l: LineResult, index: number): string => l.line.name || `Job ${index + 1}`;

export const percentOf = (part: number, whole: number): number => (whole > 0 ? (part / whole) * 100 : 0);

/** Below this, a saving is not worth showing or acting on. */
const CENT = 0.005;

// --- how the bill gets smaller ---------------------------------------------------------

export type BillStep = { lever: Lever; saving: number; before: number; after: number };

/** Today's bill, one lever at a time, down to the new bill. */
export function billSteps(report: Report): BillStep[] {
  let left = report.currentMonthly;
  return LEVERS.map((lever) => {
    const before = left;
    const saving = Math.max(0, report.levers[lever]);
    left = Math.max(0, before - saving);
    return { lever, saving, before, after: left };
  });
}

// --- the next 12 months ------------------------------------------------------------------

export type MonthTotal = { month: number; today: number; optimised: number };

/** Total spent after 0 to 12 months, if usage stays the same. */
export function yearAhead(report: Report): MonthTotal[] {
  return Array.from({ length: 13 }, (_, month) => ({
    month,
    today: report.currentMonthly * month,
    optimised: report.optimisedMonthly * month,
  }));
}

// --- where the money goes ----------------------------------------------------------------

export type Share = { name: string; monthly: number; percent: number };

/** Today's bill split by job, biggest first. Anything past `maxParts` is grouped as "Other jobs". */
export function spendShares(report: Report, maxParts = 5): Share[] {
  const jobs = report.lines
    .map((l, i) => ({ name: jobName(l, i), monthly: l.currentMonthly }))
    .sort((a, b) => b.monthly - a.monthly);
  const shown = jobs.length > maxParts ? jobs.slice(0, maxParts - 1) : jobs;
  const rest = jobs.slice(shown.length);
  const parts = rest.length > 0 ? [...shown, { name: "Other jobs", monthly: rest.reduce((s, j) => s + j.monthly, 0) }] : shown;
  return parts.map((p) => ({ ...p, percent: percentOf(p.monthly, report.currentMonthly) }));
}

/** Today's cost of one job, split into text the AI reads and text it writes. */
export function readWriteSplit(l: LineResult): { reading: number; writing: number } {
  const { requestsPerMonth, inputTokens, outputTokens } = l.line;
  const writing = (requestsPerMonth * outputTokens * ratesFor(l.current, inputTokens).output) / 1_000_000;
  return { reading: Math.max(0, l.currentMonthly - writing), writing };
}

// --- what to do first --------------------------------------------------------------------

export type Action = { job: string; saving: number; line: LineResult };

/** Jobs worth changing, biggest saving first. */
export function topActions(report: Report, max = 3): Action[] {
  return report.lines
    .map((line, i) => ({ job: jobName(line, i), saving: line.currentMonthly - line.optimisedMonthly, line }))
    .filter((a) => a.saving > CENT)
    .sort((a, b) => b.saving - a.saving)
    .slice(0, max);
}

/** The change for a job, in one short sentence. */
export function changeFor(l: LineResult): string {
  if (l.recommended.id !== l.current.id) return `Change from ${l.current.name} to ${l.recommended.name}`;
  if (l.routedTo && l.levers.routing > 0) return `Keep ${l.current.name}, and send easy requests to ${l.routedTo.name}`;
  if (l.levers.batch > l.levers.caching) return `Keep ${l.current.name}, and run work that can wait at a lower price`;
  return `Keep ${l.current.name}, and turn on the discount for repeated text`;
}

// --- what if the numbers change ------------------------------------------------------------

export type Scenario = { label: string; saving: number };

const WHAT_IF: { label: string; change: (l: WorkloadLine) => Partial<WorkloadLine> }[] = [
  { label: "Your numbers", change: () => ({}) },
  { label: "You use AI half as much", change: (l) => ({ requestsPerMonth: l.requestsPerMonth / 2 }) },
  { label: "You use AI twice as much", change: (l) => ({ requestsPerMonth: l.requestsPerMonth * 2 }) },
  { label: "Answers are twice as long", change: (l) => ({ outputTokens: l.outputTokens * 2 }) },
  { label: "No text is repeated", change: () => ({ cachedPrefixPercent: 0 }) },
  { label: "Every job needs top quality", change: () => ({ quality: "frontier" }) },
];

/** The monthly saving if one of the user's numbers were different. The first row is the report itself. */
export function whatIf(report: Report, catalog?: readonly Model[]): Scenario[] {
  return WHAT_IF.map(({ label, change }) => ({
    label,
    saving: computeReport({ lines: report.lines.map((l) => ({ ...l.line, ...change(l.line) })) }, catalog).monthlySavings,
  }));
}

// --- one company for everything ------------------------------------------------------------

export type ProviderTotal = {
  provider: Model["provider"];
  /** The whole bill if this company did every job it can do. */
  monthly: number;
  models: string[];
  /** Jobs for which this company has no model that is good enough. */
  missing: number;
};

/** Each company's cheapest good-enough model for every job, added up. Companies that can do it all come first. */
export function providerTotals(report: Report): ProviderTotal[] {
  return PROVIDERS.map((provider) => {
    const picks = report.lines.map((l) =>
      l.comparison
        .filter((c) => c.model.provider === provider && c.meetsBar)
        .reduce<LineResult["comparison"][number] | null>((a, b) => (a && a.monthlyCost <= b.monthlyCost ? a : b), null),
    );
    const found = picks.filter((p) => p !== null);
    return {
      provider,
      monthly: found.reduce((sum, p) => sum + p.monthlyCost, 0),
      models: [...new Set(found.map((p) => p.model.name))],
      missing: picks.length - found.length,
    };
  }).sort((a, b) => a.missing - b.missing || a.monthly - b.monthly);
}

// --- quality ---------------------------------------------------------------------------------

/** The lowest quality score that is good enough for this job. */
export function neededScore(line: WorkloadLine): number {
  return Math.min(
    ...ACCEPTED_TIERS[line.quality].map((tier) => (tier === "unsuitable" ? Infinity : TIER_THRESHOLDS[line.taskType][tier])),
  );
}

// --- axes ------------------------------------------------------------------------------------

/** Round axis steps (1, 2 or 5 x a power of ten) from 0 to just above `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

/** Axis steps for a scale that grows 1, 10, 100. Adds 3, 30, 300 when there would be too few. */
export function logTicks(min: number, max: number): number[] {
  const within = (n: number) => n >= min && n <= max;
  const powers = Array.from({ length: 24 }, (_, i) => 10 ** (i - 8));
  const coarse = powers.filter(within);
  return coarse.length >= 3 ? coarse : powers.flatMap((p) => [p, 3 * p]).filter(within);
}
