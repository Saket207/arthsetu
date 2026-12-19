import type { TaskType } from "./schemas";

/**
 * Typical tokens per call. `fixed` is the part that repeats on every call (system prompt,
 * instructions, tool definitions) and can be cached; `variable` changes each time (the
 * user's message, retrieved passages, the document).
 */
export const TYPICAL_TOKENS: Record<TaskType, { fixed: number; variable: number; output: number }> = {
  chat: { fixed: 800, variable: 600, output: 250 },
  classification: { fixed: 400, variable: 300, output: 20 },
  summarisation: { fixed: 200, variable: 1_500, output: 225 },
  rag: { fixed: 500, variable: 2_500, output: 300 },
  code: { fixed: 600, variable: 2_400, output: 600 },
  agentic: { fixed: 4_000, variable: 4_000, output: 500 },
};
