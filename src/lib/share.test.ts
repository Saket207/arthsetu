import { describe, expect, it } from "vitest";
import { computeReport } from "./engine";
import { xPost } from "./share";

describe("share posts", () => {
  it("always fits on X, even with a huge bill", () => {
    const report = computeReport({
      lines: [{ name: "Huge", modelId: "gpt-5.5", requestsPerMonth: 1_000_000_000, inputTokens: 9_000, outputTokens: 2_000, taskType: "chat", quality: "good_enough", cachedPrefixPercent: 0, batchPercent: 0 }],
    });
    // X counts an emoji as 2 characters and any link as 23, plus the space before it.
    expect(xPost(report).length + 24).toBeLessThanOrEqual(280);
  });
});
