import { CATALOG_VERSION } from "@/lib/catalog";
import { CACHE_HIT_RATE, LEVERS, METERLINE_DISCOUNT, ROUTING_SHARE, type Lever } from "@/lib/engine";
import { LEVER_LABELS, TASK_IN_SENTENCE } from "@/lib/labels";
import { TASK_TYPES } from "@/lib/schemas";

const EASY_SHARES = TASK_TYPES.map((t) => `${TASK_IN_SENTENCE[t]} ${ROUTING_SHARE[t] * 100}%`).join(", ");

const STEPS: Record<Lever, string> = {
  downgrade:
    "We pick the cheapest AI model that reaches the quality you asked for. The quality scores come from public tests. We never suggest a model that costs more than yours.",
  routing: `Some requests are easy, so a small and cheap model can answer them. We assume this share is easy: ${EASY_SHARES}.`,
  caching: `AI companies charge less for text that repeats. We assume ${CACHE_HIT_RATE * 100}% of requests get this discount. Very short text gets no discount. Engineers call this prompt caching.`,
  batch: "Work that can wait up to 24 hours is cheaper at most AI companies. Engineers call this batch processing.",
};

/** Every assumption behind the numbers, in plain words. */
export function Method() {
  return (
    <details className="mt-12 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <summary className="cursor-pointer font-semibold">How we worked this out</summary>
      <div className="mt-3 max-w-3xl space-y-3 text-muted">
        <p>
          All prices come from the official price pages of each AI company (price list: {CATALOG_VERSION}). When a price
          changes in January 2027, we use the new one. Normal computer code does the maths, not AI. The same numbers always
          give the same report.
        </p>
        <p>
          <strong className="text-ink">Today&apos;s bill.</strong> OpenAI, Google, DeepSeek and Groq give a discount on
          repeated text by themselves, so we take that off first. We assume you don&apos;t have any other discount. If you
          do, your real bill and your savings are both lower.
        </p>
        <p>Then we look for savings in this order. Each step counts only the money left after the step before.</p>
        <ol className="list-decimal space-y-2 pl-5">
          {LEVERS.map((k) => (
            <li key={k}>
              <strong className="text-ink">{LEVER_LABELS[k]}.</strong> {STEPS[k]}
            </li>
          ))}
        </ol>
        <p>
          <strong className="text-ink">Meterline.</strong> Takes {METERLINE_DISCOUNT * 100}% off the new bill. We always show
          it separately.
        </p>
      </div>
    </details>
  );
}
