"use client";
/**
 * The form's state lives in localStorage so it survives a reload. It is read through
 * useSyncExternalStore (no setState-in-effect, no hydration mismatch) and checked with
 * Zod on the way in, so an old or hand-edited value can't crash the form.
 */
import { useMemo, useSyncExternalStore } from "react";
import { EXAMPLE_WORKLOAD } from "./example";
import { type DraftLine, LineField, StoredDraft, WorkloadLine } from "./schemas";

const KEY = "arthsetu:draft:v1";

const EMPTY_LINE: Omit<DraftLine, "key"> = {
  name: "",
  modelId: null,
  requestsPerMonth: null,
  inputTokens: null,
  outputTokens: null,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixPercent: 0,
  batchPercent: 0,
  inferred: [],
};

/**
 * The example company, so a new visitor sees the calculator working before typing anything.
 * The keys are fixed so the server render and the first client render match.
 */
export const EXAMPLE_LINES: DraftLine[] = EXAMPLE_WORKLOAD.map((line, i) => ({ ...line, key: `example-${i + 1}`, inferred: [] }));

/** True while the form still shows the example jobs, edited or not. */
export const isExample = (lines: DraftLine[]): boolean => lines.every((l) => l.key.startsWith("example-"));

const FIRST_DRAFT: StoredDraft = { version: 1, description: "", lines: EXAMPLE_LINES };

export function newDraftLine(): DraftLine {
  return { ...EMPTY_LINE, key: crypto.randomUUID() };
}

// --- the external store -----------------------------------------------------------

let memory: string | null | undefined; // undefined = not read yet
const listeners = new Set<() => void>();

function read(): string | null {
  if (memory === undefined) {
    try {
      memory = localStorage.getItem(KEY);
    } catch {
      memory = null; // storage blocked (private mode): keep working in memory
    }
  }
  return memory;
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    memory = undefined; // another tab changed it
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function saveDraft(draft: StoredDraft): void {
  memory = JSON.stringify(draft);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Quota or privacy mode: the in-memory copy still drives the form.
  }
  listeners.forEach((l) => l());
}

function parseDraft(raw: string | null): StoredDraft {
  if (!raw) return FIRST_DRAFT;
  try {
    const parsed = StoredDraft.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : FIRST_DRAFT;
  } catch {
    return FIRST_DRAFT;
  }
}

/**
 * Changes the draft based on its latest saved value, not a copy captured earlier.
 * This matters after an await: the user may have typed while the AI helper was working.
 */
export function updateDraft(change: (current: StoredDraft) => StoredDraft): void {
  saveDraft(change(parseDraft(read())));
}

export function useDraft(): StoredDraft {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parseDraft(raw), [raw]);
}

// --- validation ---------------------------------------------------------------------

export type LineErrors = Partial<Record<LineField, string>>;

const FIELD_MESSAGES: Partial<Record<LineField, string>> = {
  modelId: "Choose the AI model you use today.",
  requestsPerMonth: "Write a whole number from 1 to 1,000,000,000.",
  inputTokens: "Write a whole number from 1 to 1,000,000.",
  outputTokens: "Write a whole number from 1 to 200,000.",
  cachedPrefixPercent: "Write a whole number from 0 to 100.",
  batchPercent: "Write a whole number from 0 to 100.",
};

/** Turns a form line into an engine line, or says which fields are wrong. */
export function validateDraftLine(d: DraftLine): { ok: true; line: WorkloadLine } | { ok: false; errors: LineErrors } {
  const result = WorkloadLine.safeParse({
    name: d.name,
    modelId: d.modelId,
    requestsPerMonth: d.requestsPerMonth,
    inputTokens: d.inputTokens,
    outputTokens: d.outputTokens,
    taskType: d.taskType,
    quality: d.quality,
    cachedPrefixPercent: d.cachedPrefixPercent,
    batchPercent: d.batchPercent,
  });
  if (result.success) return { ok: true, line: result.data };
  const errors: LineErrors = {};
  for (const issue of result.error.issues) {
    const field = LineField.safeParse(issue.path[0]);
    if (field.success) errors[field.data] ??= FIELD_MESSAGES[field.data] ?? "Please check this value.";
  }
  return { ok: false, errors };
}
