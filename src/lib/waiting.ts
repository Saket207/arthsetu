/**
 * The waiting clock: how much money a company loses by not changing anything after it has
 * seen its report. Pure functions, so the report, the share texts and the email always agree.
 */
import { formatUsd } from "./format";

const DAY_MS = 86_400_000;
/** The same month length that the form uses to turn "per day" into "per month". */
const DAYS_IN_MONTH = 30;

/** Times in milliseconds. `fixedAt` is null while the clock is still running. */
export type ClockTimes = { startedAt: number; fixedAt: number | null };

export const costPerDay = (monthlySavings: number): number => monthlySavings / DAYS_IN_MONTH;

/** A visitor's computer clock can be a little wrong, so time never goes below zero. */
const daysBetween = (from: number, to: number) => Math.max(0, to - from) / DAY_MS;

export type Waiting = { lost: number; daysLost: number; kept: number };

export function waitingAt(monthlySavings: number, { startedAt, fixedAt }: ClockTimes, now: number): Waiting {
  const perDay = costPerDay(monthlySavings);
  const daysLost = daysBetween(startedAt, fixedAt ?? now);
  return { lost: perDay * daysLost, daysLost, kept: fixedAt === null ? 0 : perDay * daysBetween(fixedAt, now) };
}

export function formatDays(days: number): string {
  const whole = Math.floor(days);
  return whole < 1 ? "less than a day" : `${whole} ${whole === 1 ? "day" : "days"}`;
}

/** One line for posts and messages, or null while there is nothing worth saying. */
export function waitingLine(monthlySavings: number, times: ClockTimes, now: number): string | null {
  const { lost, daysLost } = waitingAt(monthlySavings, times, now);
  if (times.fixedAt !== null) return `We fixed it in ${formatDays(daysLost)}`;
  return lost < 1 ? null : `Waiting has already cost us ${formatUsd(lost)}`;
}
