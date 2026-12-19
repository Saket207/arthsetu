import { describe, expect, it } from "vitest";
import { formatDays, waitingAt, waitingLine } from "./waiting";

const DAY = 86_400_000;
const START = Date.UTC(2026, 11, 19);

describe("waiting clock", () => {
  it("loses one month of savings in 30 days, and grows evenly", () => {
    const running = { startedAt: START, fixedAt: null };
    expect(waitingAt(3000, running, START + 30 * DAY).lost).toBeCloseTo(3000);
    expect(waitingAt(3000, running, START + DAY / 2).lost).toBeCloseTo(50);
    expect(waitingAt(3000, running, START + DAY).kept).toBe(0);
  });

  it("stops the loss when the team fixed it, and then counts the money they keep", () => {
    const at = waitingAt(3000, { startedAt: START, fixedAt: START + 2 * DAY }, START + 5 * DAY);
    expect(at.lost).toBeCloseTo(200);
    expect(at.kept).toBeCloseTo(300);
  });

  it("never goes below zero when the visitor's clock is wrong", () => {
    expect(waitingAt(3000, { startedAt: START, fixedAt: null }, START - DAY).lost).toBe(0);
  });

  it("writes a line for posts only when there is something to say", () => {
    const running = { startedAt: START, fixedAt: null };
    expect(waitingLine(3000, running, START + 1000)).toBeNull();
    expect(waitingLine(3000, running, START + 7 * DAY)).toBe("Waiting has already cost us $700");
    expect(waitingLine(3000, { startedAt: START, fixedAt: START + DAY }, START + 7 * DAY)).toBe("We fixed it in 1 day");
    expect(formatDays(0.4)).toBe("less than a day");
  });
});
