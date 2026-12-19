/**
 * Turns a report into the numbers behind each chart. Pure functions, no React, so the
 * dashboard only draws and every number can be tested.
 */
import { type Model, PROVIDERS } from "./catalog";
import { type Lever, LEVERS, type LineResult, type Report, ratesFor } from "./engine";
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

/** How much more or less AI is used, and how long the answers are. 1 means the visitor's own numbers. */
export type WhatIf = { use: number; answers: number };

/** The same jobs with other numbers, for the sliders on the report. */
export function changeWorkload(lines: WorkloadLine[], { use, answers }: WhatIf): WorkloadLine[] {
  return lines.map((l) => ({
    ...l,
    requestsPerMonth: Math.max(1, Math.round(l.requestsPerMonth * use)),
    outputTokens: Math.max(1, Math.round(l.outputTokens * answers)),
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

// --- one model for everything --------------------------------------------------------------

export type ModelTotal = { model: Model; monthly: number; /** Jobs this model is too weak for. */ missing: number };

/** The whole bill if one model did every job. Models that are good enough for all jobs come first. */
export function modelTotals(report: Report): ModelTotal[] {
  const models = report.lines[0]?.comparison.map((c) => c.model) ?? [];
  return models
    .map((model) => {
      const jobs = report.lines.flatMap((l) => l.comparison.filter((c) => c.model.id === model.id));
      return { model, monthly: jobs.reduce((sum, c) => sum + c.monthlyCost, 0), missing: jobs.filter((c) => !c.meetsBar).length };
    })
    .sort((a, b) => a.missing - b.missing || a.monthly - b.monthly);
}
