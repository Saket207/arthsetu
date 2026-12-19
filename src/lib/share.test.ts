import { describe, expect, it } from "vitest";
import { computeReport } from "./engine";
import { xPost } from "./share";
import { waitingLine } from "./waiting";

describe("share posts", () => {
  it("always fits on X, even with a huge bill", () => {
    const report = computeReport({
      lines: [{ name: "Huge", modelId: "gpt-5.5", requestsPerMonth: 1_000_000_000, inputTokens: 9_000, outputTokens: 2_000, taskType: "chat", quality: "good_enough", cachedPrefixPercent: 0, batchPercent: 0 }],
    });
    // X counts an emoji as 2 characters and any link as 23, plus the space before it.
    const waiting = waitingLine(report.monthlySavings, { startedAt: 0, fixedAt: null }, 365 * 86_400_000);
    expect(xPost(report, waiting)).toContain("Waiting has already cost us");
    expect(xPost(report, waiting).length + 24).toBeLessThanOrEqual(280);
  });
});
