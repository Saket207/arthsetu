import { z } from "zod";
import { isKnownModelId } from "./catalog";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export const TaskType = z.enum(TASK_TYPES);
export type TaskType = z.infer<typeof TaskType>;

export const QUALITY_LEVELS = ["frontier", "good_enough", "cheapest"] as const;
export const Quality = z.enum(QUALITY_LEVELS);
export type Quality = z.infer<typeof Quality>;

export const MAX_LINES = 10;

/** One line of a workload, fully specified. This is what the cost engine accepts. */
export const WorkloadLine = z.object({
  name: z.string().trim().max(60),
  modelId: z.string().refine(isKnownModelId, "Unknown model"),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  inputTokens: z.number().int().min(1).max(1_000_000),
  outputTokens: z.number().int().min(1).max(200_000),
  taskType: TaskType,
  quality: Quality,
  /** Share of input tokens that is a repeated prefix (system prompt, shared context), 0–100. */
  cachedPrefixPercent: z.number().int().min(0).max(100),
  /** Share of requests that can wait up to 24 hours, 0–100. */
  batchPercent: z.number().int().min(0).max(100),
});
export type WorkloadLine = z.infer<typeof WorkloadLine>;

export const Workload = z.object({
  lines: z.array(WorkloadLine).min(1).max(MAX_LINES),
});
export type Workload = z.infer<typeof Workload>;

/** Fields the intake LLM can fill in, so the form can mark them as inferred. */
export const LINE_FIELDS = [
  "name",
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "cachedPrefixPercent",
  "batchPercent",
] as const;
export const LineField = z.enum(LINE_FIELDS);
export type LineField = z.infer<typeof LineField>;

/**
 * A line as it sits in the form: numbers may be empty while the user types, and the
 * model may be unknown after intake. It becomes a WorkloadLine only after validation.
 */
export const DraftLine = z.object({
  key: z.string().min(1).max(40),
  name: z.string().max(60),
  modelId: z.string().nullable(),
  requestsPerMonth: z.number().nullable(),
  inputTokens: z.number().nullable(),
  outputTokens: z.number().nullable(),
  taskType: TaskType,
  quality: Quality,
  cachedPrefixPercent: z.number().nullable(),
  batchPercent: z.number().nullable(),
  inferred: z.array(LineField),
});
export type DraftLine = z.infer<typeof DraftLine>;

export const StoredDraft = z.object({
  version: z.literal(1),
  description: z.string().max(2000),
  lines: z.array(DraftLine).min(1).max(MAX_LINES),
});
export type StoredDraft = z.infer<typeof StoredDraft>;

export const VOLUME_PERIODS = ["second", "minute", "hour", "day", "weekday", "week", "month", "year"] as const;
export const VOLUME_UNITS = ["call", "conversation", "agent_task"] as const;
export const SYSTEM_PROMPT_SIZES = ["long", "short", "not_mentioned"] as const;
export const DOCUMENT_TYPES = ["short_message", "email", "web_page", "long_document", "not_mentioned"] as const;

/**
 * What the intake LLM must return: only facts it read in the text, with null for anything
 * the user didn't say. It never estimates or calculates. Our code fills the gaps with
 * fixed defaults and does all the maths (see intake.ts), so the same facts always give
 * the same form. modelId is a free string: an id we don't know becomes null instead of
 * failing the whole answer.
 */
export const IntakeModelOutput = z.object({
  lines: z
    .array(
      z.object({
        name: z.string().max(60),
        modelId: z.string().max(80),
        modelIsApproximate: z.boolean(),
        taskType: TaskType,
        quality: Quality.nullable(),
        volume: z.number().min(0).max(1_000_000_000).nullable(),
        volumePeriod: z.enum(VOLUME_PERIODS),
        volumeUnit: z.enum(VOLUME_UNITS),
        volumeMultiplier: z.number().min(0).max(10_000_000).nullable(),
        callsPerUnit: z.number().min(0).max(1_000).nullable(),
        inputTokens: z.number().min(0).max(1_000_000).nullable(),
        outputTokens: z.number().min(0).max(200_000).nullable(),
        systemPromptTokens: z.number().min(0).max(1_000_000).nullable(),
        systemPromptSize: z.enum(SYSTEM_PROMPT_SIZES),
        documentType: z.enum(DOCUMENT_TYPES),
        repeatedPercent: z.number().min(0).max(100).nullable(),
        batchPercent: z.number().min(0).max(100).nullable(),
      }),
    )
    .min(1)
    .max(MAX_LINES),
});
export type IntakeModelLine = z.infer<typeof IntakeModelOutput>["lines"][number];

export const IntakeRequest = z.object({
  description: z.string().trim().min(10).max(2000),
});

/** Response of POST /api/intake. The client parses it with this schema too. */
export const IntakeResponse = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), lines: z.array(DraftLine) }),
  z.object({ ok: z.literal(false), message: z.string() }),
]);
export type IntakeResponse = z.infer<typeof IntakeResponse>;

export const SPEND_BANDS = [
  "under_1k",
  "1k_10k",
  "10k_50k",
  "50k_plus",
] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

/** Report ids are 11 URL-safe characters (64 random bits); accept a little slack. */
export const ReportId = z.string().regex(/^[A-Za-z0-9_-]{8,16}$/);

export const LeadRequest = z.object({
  reportId: ReportId,
  email: z.email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean(),
  wantsPriceAlerts: z.boolean(),
  /** Honeypot: hidden from real users. If a bot fills it, the API pretends to succeed. */
  website: z.string().max(200).optional(),
});
export type LeadRequest = z.infer<typeof LeadRequest>;

/** Body and answer of POST /api/reports/[id]/fixed, which stops or restarts the waiting clock. */
export const FixedRequest = z.object({ fixed: z.boolean() });
export const FixedResponse = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), fixedAt: z.string().nullable() }),
  z.object({ ok: z.literal(false), message: z.string() }),
]);
