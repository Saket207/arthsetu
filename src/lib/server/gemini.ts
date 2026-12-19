import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { getModel } from "../catalog";
import {
  INTAKE_MAX_OUTPUT_TOKENS,
  INTAKE_SYSTEM_PROMPT,
  buildUserPrompt,
  intakeJsonSchema,
  parseIntakeOutput,
} from "../intake";
import type { IntakeResponse } from "../schemas";
import { releaseLlmBudget, reserveLlmBudget } from "./db";
import { env } from "./env";

// A long description takes Gemini about 10 seconds on a busy day.
const TIMEOUT_MS = 20_000;
/** How long to wait before each new try when Gemini is overloaded. */
const RETRY_DELAYS_MS = [500, 1_500, 3_000];

const FALLBACK = {
  off: "Our AI helper is switched off right now. Please fill in the form below yourself. It takes about a minute.",
  budget: "Our AI helper has done all its work for today. Please fill in the form below yourself. Everything else still works.",
  timeout: "Our AI helper took too long to answer. Your text is safe. Please try again, or fill in the form below yourself.",
  busy: "Our AI helper is busy right now. Your text is safe. Please try again in a minute, or fill in the form below yourself.",
  invalid: "Our AI helper could not read your text. Please fill in the form below yourself.",
} as const;

/**
 * Upper bound on one call's cost, reserved before calling. Input is bounded by our prompt
 * plus at most 2,000 characters from the user; we count one token per character, which
 * over-estimates (real text is about 4 characters per token). Output is capped by
 * maxOutputTokens, which on Gemini includes thinking tokens.
 */
function worstCaseUsd(input: number, output: number, descriptionChars: number): number {
  const maxInputTokens = INTAKE_SYSTEM_PROMPT.length + descriptionChars + 200;
  return (maxInputTokens * input + INTAKE_MAX_OUTPUT_TOKENS * output) / 1_000_000;
}

/**
 * Turns a description into form lines. Never throws: every failure becomes
 * { ok: false, message } so the UI can drop back to the manual form.
 */
export async function extractWorkload(description: string): Promise<IntakeResponse> {
  const e = env();
  const price = getModel(e.GEMINI_MODEL)?.rates;
  // No key, switched off, or a model we can't price (so can't bound the cost): don't call.
  if (e.AI_INTAKE_ENABLED !== "true" || !e.GEMINI_API_KEY || !price) {
    return { ok: false, message: FALLBACK.off };
  }

  const reserved = worstCaseUsd(price.input, price.output, description.length);
  let allowed: boolean;
  try {
    allowed = await reserveLlmBudget(reserved, e.LLM_DAILY_BUDGET_USD);
  } catch (err) {
    // If we can't check the budget, we don't spend: fail closed.
    console.error("intake: budget check failed", err);
    return { ok: false, message: FALLBACK.off };
  }
  if (!allowed) return { ok: false, message: FALLBACK.budget };

  const ai = new GoogleGenAI({
    apiKey: e.GEMINI_API_KEY,
    // No SDK retries: it tries 5 times by default, which could cost more than we reserved.
    // We retry ourselves, and only for "overloaded" errors (see below).
    httpOptions: { retryOptions: { attempts: 1 } },
  });

  // One deadline for everything, including the retries. We stop waiting ourselves: the SDK's
  // `timeout` option is also sent to Google, which rejects any deadline under 10 seconds.
  const deadline = AbortSignal.timeout(TIMEOUT_MS);
  const callGemini = () =>
    ai.models.generateContent({
      model: e.GEMINI_MODEL,
      contents: buildUserPrompt(description),
      config: {
        systemInstruction: INTAKE_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: intakeJsonSchema(),
        maxOutputTokens: INTAKE_MAX_OUTPUT_TOKENS,
        // Extraction needs little reasoning; low thinking keeps latency and cost down.
        // No temperature: Google's docs say Flash 3.5+ models ignore it.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: deadline,
      },
    });

  const callWithRetry = async (tries = 0): ReturnType<typeof callGemini> => {
    try {
      return await callGemini();
    } catch (err) {
      // 503 = overloaded: Google did no work, so trying again can't exceed the reservation.
      const delay = RETRY_DELAYS_MS[tries];
      if (!(err instanceof ApiError && err.status === 503) || delay === undefined) throw err;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return callWithRetry(tries + 1);
    }
  };

  let text: string | undefined;
  try {
    const res = await callWithRetry();
    text = res.text;
    const usage = res.usageMetadata;
    if (usage) {
      const actual =
        ((usage.promptTokenCount ?? 0) * price.input +
          ((usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0)) * price.output) /
        1_000_000;
      await releaseLlmBudget(Math.max(0, reserved - actual)).catch((err: unknown) =>
        console.error("intake: budget release failed", err),
      );
    }
  } catch (err) {
    // On timeout we keep the whole reservation: Google may still bill the request.
    console.error("intake: Gemini call failed", err);
    // 503 = the model is overloaded, 429 = we hit Google's rate limit.
    const busy = err instanceof ApiError && (err.status === 503 || err.status === 429);
    return { ok: false, message: busy ? FALLBACK.busy : FALLBACK.timeout };
  }

  const parsed = parseIntakeOutput(text);
  if (!parsed.ok) {
    console.error("intake: invalid model output:", parsed.reason);
    return { ok: false, message: FALLBACK.invalid };
  }
  return parsed;
}
