/**
 * Reads a usage file (CSV) from the OpenAI or Anthropic console and turns it into form jobs.
 * It runs in the browser, so the file never leaves the visitor's computer.
 *
 * The companies rename their columns from time to time, so each number is looked up under
 * several names. A file we can't read gives a clear message, never a wrong number.
 */
import { MODELS } from "./catalog";
import { type DraftLine, type LineField, MAX_LINES } from "./schemas";

const COLUMNS = {
  model: ["model", "model_version", "model_name", "model_id"],
  date: ["usage_date_utc", "start_time_iso", "start_time", "date", "usage_date", "timestamp"],
  requests: ["num_model_requests", "requests", "num_requests", "request_count"],
  output: ["output_tokens", "usage_output_tokens"],
  // OpenAI gives the whole input in one column. Anthropic splits it into parts.
  inputAll: ["input_tokens"],
  inputNew: ["usage_input_tokens_no_cache", "uncached_input_tokens", "input_tokens_no_cache"],
  cacheWrites: ["usage_input_tokens_cache_write_5m", "usage_input_tokens_cache_write_1h", "cache_creation_input_tokens"],
  cacheReads: ["usage_input_tokens_cache_read", "cache_read_input_tokens", "input_cached_tokens"],
} as const;

const DAYS_IN_MONTH = 30;
/** Anthropic's file has no request count. This guess splits the tokens; the total cost stays right. */
const TOKENS_PER_REQUEST = 1_500;

export type UsageFile =
  | { ok: true; lines: DraftLine[]; days: number; skipped: number; hasDiscounts: boolean }
  | { ok: false; message: string };

type Total = { requests: number; input: number; cached: number; output: number };

/** Splits CSV text into rows. Values in quotes may contain commas and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quoted) {
      if (c !== '"') value += c;
      else if (text.charAt(i + 1) === '"') value += text.charAt(i++);
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(value);
      value = "";
    } else if (c === "\n") {
      rows.push([...row, value]);
      row = [];
      value = "";
    } else if (c !== "\r") value += c;
  }
  if (value || row.length > 0) rows.push([...row, value]);
  return rows.filter((r) => r.some((v) => v.trim()));
}

/** "gpt-4o-2024-08-06" is GPT-4o. Other endings, such as "-audio", are different products with other prices. */
export function findModelId(name: string): string | null {
  const id = name.trim().toLowerCase();
  const match = MODELS.find((m) => id === m.id || (id.startsWith(`${m.id}-`) && /^-(\d{8}|\d{4}-\d{2}-\d{2}|latest)$/.test(id.slice(m.id.length))));
  return match?.id ?? null;
}

function dayOf(value: string): number | null {
  // OpenAI can write the time as seconds since 1970.
  const ms = /^\d{9,10}$/.test(value) ? Number(value) * 1000 : Date.parse(value);
  return Number.isFinite(ms) ? Math.floor(ms / 86_400_000) : null;
}

export function readUsageFile(text: string): UsageFile {
  const [head, ...rows] = parseCsv(text.replace(/^\uFEFF/, ""));
  const header = (head ?? []).map((h) => h.trim().toLowerCase());
  const columns = (names: readonly string[]) => names.map((n) => header.indexOf(n)).filter((i) => i >= 0);
  const at = {
    model: columns(COLUMNS.model)[0],
    date: columns(COLUMNS.date)[0],
    requests: columns(COLUMNS.requests).slice(0, 1),
    output: columns(COLUMNS.output).slice(0, 1),
    inputAll: columns(COLUMNS.inputAll),
    inputParts: columns([...COLUMNS.inputNew, ...COLUMNS.cacheWrites, ...COLUMNS.cacheReads]),
    cacheReads: columns(COLUMNS.cacheReads),
    batch: header.indexOf("batch"),
  };
  const input = at.inputAll.length > 0 ? at.inputAll : at.inputParts;
  if (at.model === undefined || at.output.length === 0 || input.length === 0) {
    return { ok: false, message: "We can't read this file. Please export the usage file (tokens, not cost) as CSV, grouped by model." };
  }

  const totals = new Map<string, Total>();
  const days: number[] = [];
  let hasDiscounts = false;
  for (const row of rows) {
    const cell = (i: number | undefined) => (i === undefined ? "" : (row[i] ?? "").trim());
    const sum = (list: number[]) => list.reduce((s, i) => s + Math.max(0, Number(cell(i).replaceAll(",", "")) || 0), 0);
    const day = dayOf(cell(at.date));
    if (day !== null) days.push(day);
    const name = cell(at.model);
    const add = { requests: sum(at.requests), input: sum(input), cached: sum(at.cacheReads), output: sum(at.output) };
    if (!name || add.input + add.output === 0) continue;
    const known = findModelId(name);
    const t = totals.get(known ?? name) ?? { requests: 0, input: 0, cached: 0, output: 0 };
    totals.set(known ?? name, { requests: t.requests + add.requests, input: t.input + add.input, cached: t.cached + add.cached, output: t.output + add.output });
    // Our "today" price has no batch discount, and no caching for Claude. The page tells the visitor.
    hasDiscounts ||= /^(true|batch)$/i.test(cell(at.batch)) || (add.cached > 0 && known !== null && known.startsWith("claude"));
  }
  if (totals.size === 0) {
    return { ok: false, message: "We found no AI models with tokens in this file. Please group the export by model and try again." };
  }

  const span = days.reduce((r, d) => ({ from: Math.min(r.from, d), to: Math.max(r.to, d) }), { from: Infinity, to: -Infinity });
  const length = days.length > 0 ? span.to - span.from + 1 : DAYS_IN_MONTH;
  const biggest = [...totals].sort(([, a], [, b]) => b.input + b.output - (a.input + a.output));
  return {
    ok: true,
    lines: biggest.slice(0, MAX_LINES).map(([name, t], i) => toLine(name, t, DAYS_IN_MONTH / length, i)),
    days: length,
    skipped: Math.max(0, biggest.length - MAX_LINES),
    hasDiscounts,
  };
}

function toLine(name: string, t: Total, toMonth: number, index: number): DraftLine {
  const model = MODELS.find((m) => m.id === name);
  const counted = t.requests > 0;
  const requests = counted ? t.requests : Math.max(1, Math.round(t.input / TOKENS_PER_REQUEST));
  // The file says how much, but not what the work is. The visitor checks these.
  const guessed: LineField[] = ["taskType", "quality"];
  if (!model) guessed.push("modelId");
  if (!counted) guessed.push("requestsPerMonth", "inputTokens", "outputTokens");
  return {
    key: `usage-${index + 1}-${Date.now()}`,
    name: `${model?.name ?? name} work`.slice(0, 60),
    modelId: model?.id ?? null,
    requestsPerMonth: Math.max(1, Math.round(requests * toMonth)),
    inputTokens: Math.max(1, Math.round(t.input / requests)),
    outputTokens: Math.max(1, Math.round(t.output / requests)),
    taskType: "chat",
    quality: "good_enough",
    cachedPrefixPercent: t.input > 0 ? Math.min(100, Math.round((t.cached / t.input) * 100)) : 0,
    batchPercent: 0,
    inferred: guessed,
  };
}
