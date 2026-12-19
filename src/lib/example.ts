/**
 * One example company, used everywhere: the hero, the example report and the form's first
 * values. The results come from the engine, so they can never disagree with the calculator.
 */
import { computeReport } from "./engine";
import type { WorkloadLine } from "./schemas";

export const EXAMPLE_WORKLOAD: WorkloadLine[] = [
  {
    name: "Support bot",
    modelId: "gpt-4o",
    requestsPerMonth: 160_000,
    inputTokens: 2_600,
    outputTokens: 250,
    taskType: "chat",
    quality: "good_enough",
    cachedPrefixPercent: 75,
    batchPercent: 0,
  },
  {
    name: "Email tagging",
    modelId: "gpt-4o",
    requestsPerMonth: 900_000,
    inputTokens: 700,
    outputTokens: 20,
    taskType: "classification",
    quality: "cheapest",
    cachedPrefixPercent: 55,
    batchPercent: 100,
  },
  {
    name: "Code helper",
    modelId: "claude-opus-5-5",
    requestsPerMonth: 42_000,
    inputTokens: 3_000,
    outputTokens: 900,
    taskType: "agentic",
    quality: "frontier",
    cachedPrefixPercent: 50,
    batchPercent: 0,
  },
  {
    name: "Report summaries",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 30_000,
    inputTokens: 6_000,
    outputTokens: 500,
    taskType: "summarisation",
    quality: "good_enough",
    cachedPrefixPercent: 20,
    batchPercent: 80,
  },
];

export const EXAMPLE_REPORT = computeReport({ lines: EXAMPLE_WORKLOAD });
