import { describe, expect, it } from "vitest";
import { validateDraftLine } from "./draft";
import { findModelId, parseCsv, readUsageFile } from "./usage-csv";

const OPENAI = `start_time,start_time_iso,num_model_requests,model,batch,input_tokens,output_tokens,input_cached_tokens
1764547200,2025-12-01T00:00:00+00:00,1000,gpt-4o-2024-08-06,false,2000000,300000,500000
1765324800,2025-12-10T00:00:00+00:00,1000,gpt-4o-2024-08-06,true,2000000,300000,500000
1765324800,2025-12-10T00:00:00+00:00,50,my-private-model,false,5000,100,0`;

const ANTHROPIC = `usage_date_utc,model_version,usage_type,usage_input_tokens_no_cache,usage_input_tokens_cache_write_5m,usage_input_tokens_cache_write_1h,usage_input_tokens_cache_read,usage_output_tokens
2026-11-01,claude-haiku-5-5,standard,600000,100000,0,800000,50000
2026-11-30,claude-haiku-5-5,standard,600000,100000,0,800000,50000`;

describe("parseCsv", () => {
  it("keeps commas, quotes and line breaks that are inside a value", () => {
    expect(parseCsv('a,b\r\n"1,5","say ""hi""\nnow"\n')).toEqual([["a", "b"], ["1,5", 'say "hi"\nnow']]);
  });
});

describe("findModelId", () => {
  it("accepts dated names and the longest name, but not other products", () => {
    expect(findModelId("gpt-4o-mini-2024-07-18")).toBe("gpt-4o-mini");
    expect(findModelId("gpt-4o")).toBe("gpt-4o");
    expect(findModelId("gpt-4o-audio-preview")).toBeNull();
  });
});

describe("readUsageFile", () => {
  it("adds up an OpenAI file and turns 10 days into a month", () => {
    const file = readUsageFile(OPENAI);
    if (!file.ok) throw new Error(file.message);
    expect(file.days).toBe(10);
    expect(file.hasDiscounts).toBe(true); // one row already used batch
    expect(file.lines[0]).toMatchObject({ modelId: "gpt-4o", requestsPerMonth: 6000, inputTokens: 2000, outputTokens: 300, cachedPrefixPercent: 25 });
    expect(file.lines[1]).toMatchObject({ modelId: null, name: "my-private-model work" });
    expect(file.lines[0] && validateDraftLine(file.lines[0]).ok).toBe(true);
  });

  it("adds the parts of an Anthropic file and marks the request count as a guess", () => {
    const file = readUsageFile(ANTHROPIC);
    if (!file.ok) throw new Error(file.message);
    const line = file.lines[0];
    expect(line).toMatchObject({ modelId: "claude-haiku-5-5", requestsPerMonth: 2000, inputTokens: 1500, outputTokens: 50, cachedPrefixPercent: 53 });
    expect(line?.inferred).toContain("requestsPerMonth");
  });

  it("says no to a file it can't read", () => {
    expect(readUsageFile("date,cost\n2026-11-01,20").ok).toBe(false);
    expect(readUsageFile("").ok).toBe(false);
  });
});
