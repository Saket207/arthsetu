"use client";

import { InfoButton } from "@/components/ui/InfoButton";
import { MODELS, PROVIDER_LABELS, PROVIDERS } from "@/lib/catalog";
import type { LineErrors } from "@/lib/draft";
import type { HelpTopic } from "@/lib/help";
import { QUALITY_LABELS, TASK_LABELS } from "@/lib/labels";
import { type DraftLine, type LineField, QUALITY_LEVELS, Quality, TASK_TYPES, TaskType } from "@/lib/schemas";

type Props = {
  line: DraftLine;
  index: number;
  errors: LineErrors;
  canRemove: boolean;
  onChange: (next: DraftLine) => void;
  onRemove: () => void;
};

type NumberField = "requestsPerMonth" | "inputTokens" | "outputTokens" | "cachedPrefixPercent" | "batchPercent";

/** `from` and `to` are the ends of the slider. You can type a smaller or bigger number in the box. */
const NUMBER_FIELDS: { field: NumberField; label: string; hint: string; topic: HelpTopic; from: number; to: number }[] = [
  { field: "requestsPerMonth", label: "Times used in a month", hint: "One question and one answer is 1 time.", topic: "requestsPerMonth", from: 100, to: 10_000_000 },
  { field: "inputTokens", label: "Text you send (tokens)", hint: "Each time. 100 tokens is about 75 words.", topic: "inputTokens", from: 10, to: 100_000 },
  { field: "outputTokens", label: "Text AI writes (tokens)", hint: "Each time. A short reply is about 250.", topic: "outputTokens", from: 5, to: 20_000 },
  { field: "cachedPrefixPercent", label: "Text that repeats (%)", hint: "The same part each time. 0 if none.", topic: "repeatedText", from: 0, to: 100 },
  { field: "batchPercent", label: "Work that can wait (%)", hint: "0 if people wait for every answer.", topic: "canWait", from: 0, to: 100 },
];

/**
 * Counts go from tens to millions, so their slider is logarithmic: each step multiplies.
 * Percentages use a normal slider. Both run from 0 to 100.
 */
function toSlider(value: number | null, from: number, to: number): number {
  if (value === null) return 0;
  const at = from === 0 ? value : (Math.log(Math.max(value, from) / from) / Math.log(to / from)) * 100;
  return Math.max(0, Math.min(100, at));
}

function fromSlider(at: number, from: number, to: number): number {
  if (from === 0) return at;
  const exact = from * (to / from) ** (at / 100);
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(exact)) - 1); // two digits that count: 43,127 -> 43,000
  return Math.round(exact / unit) * unit;
}

/** One job. Editing a field that we filled in clears its "Our guess" badge. */
export function LineEditor({ line, index, errors, canRemove, onChange, onRemove }: Props) {
  const base = `line-${line.key}`;

  function set<K extends LineField>(field: K, value: DraftLine[K]) {
    onChange({ ...line, [field]: value, inferred: line.inferred.filter((f) => f !== field) });
  }

  const label = (field: LineField, text: string, topic: HelpTopic) => (
    <div className="min-h-6 text-[0.9375rem]">
      <label htmlFor={`${base}-${field}`} className="font-medium">{text}</label>{" "}
      <InfoButton topic={topic} />{" "}
      {line.inferred.includes(field) && (
        <span className="whitespace-nowrap rounded-full bg-inferred-soft px-2 py-0.5 text-xs font-semibold text-inferred">
          {line[field] === null ? "Please fill in" : "Our guess"}
        </span>
      )}
    </div>
  );
  const error = (field: LineField) =>
    errors[field] ? (
      <p id={`${base}-${field}-error`} className="col-span-full mt-1 text-sm text-danger">{errors[field]}</p>
    ) : null;
  const input = (field: LineField) => ({
    id: `${base}-${field}`,
    className: "field",
    "data-guess": line.inferred.includes(field) || undefined,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${base}-${field}-error` : undefined,
  });

  return (
    <fieldset className="job">
      <legend className="sr-only">Job {index + 1}</legend>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          {label("name", `Job ${index + 1}: what does the AI do?`, "jobName")}
          <input {...input("name")} value={line.name} maxLength={60} placeholder="For example: Support chatbot" onChange={(e) => set("name", e.target.value)} />
        </div>
        {canRemove && (
          <button type="button" onClick={onRemove} className="min-h-12 rounded-xl px-3 text-sm text-muted hover:bg-paper hover:text-danger">
            Remove<span className="sr-only"> job {index + 1}</span>
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          {label("modelId", "AI model you use", "currentModel")}
          <select {...input("modelId")} value={line.modelId ?? ""} onChange={(e) => set("modelId", e.target.value || null)}>
            <option value="">Choose one…</option>
            {PROVIDERS.map((p) => (
              <optgroup key={p} label={PROVIDER_LABELS[p]}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                    {m.legacy ? " (older)" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {error("modelId")}
        </div>
        <div>
          {label("taskType", "Type of work", "taskType")}
          <select
            {...input("taskType")}
            value={line.taskType}
            onChange={(e) => {
              const t = TaskType.safeParse(e.target.value);
              if (t.success) set("taskType", t.data);
            }}
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>{TASK_LABELS[t]}</option>
            ))}
          </select>
        </div>
        <div>
          {label("quality", "Quality you need", "quality")}
          <select
            {...input("quality")}
            value={line.quality}
            onChange={(e) => {
              const q = Quality.safeParse(e.target.value);
              if (q.success) set("quality", q.data);
            }}
          >
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>{QUALITY_LABELS[q]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3">
        {NUMBER_FIELDS.map(({ field, label: text, hint, topic, from, to }) => {
          const at = toSlider(line[field], from, to);
          return (
            <div key={field} className="job-number">
              <div>
                {label(field, text, topic)}
                <p className="text-sm text-muted">{hint}</p>
              </div>
              <input
                type="range"
                className="slider"
                min={0}
                max={100}
                step={from === 0 ? 5 : 0.5}
                value={at}
                style={{ "--at": `${at}%` } as React.CSSProperties}
                aria-label={`${text}, slider`}
                aria-valuetext={String(line[field] ?? "empty")}
                onChange={(e) => set(field, fromSlider(Number(e.target.value), from, to))}
              />
              <input
                {...input(field)}
                type="number"
                inputMode="numeric"
                min={from === 0 ? 0 : 1}
                max={from === 0 ? 100 : undefined}
                step={1}
                value={line[field] ?? ""}
                onChange={(e) => set(field, e.target.value.trim() === "" ? null : Number(e.target.value))}
              />
              {error(field)}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
