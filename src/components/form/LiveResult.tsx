"use client";

import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Arrow } from "@/components/ui/Arrow";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { validateDraftLine } from "@/lib/draft";
import { computeReport } from "@/lib/engine";
import { formatUsd } from "@/lib/format";
import type { DraftLine } from "@/lib/schemas";

type Props = { lines: DraftLine[]; activeKey: string; submitting: boolean };

/** The new bill while you type. It counts the jobs that are complete and says how many are not. */
export function LiveResult({ lines, activeKey, submitting }: Props) {
  const complete = lines.flatMap((l) => {
    const r = validateDraftLine(l);
    return r.ok ? [{ key: l.key, line: r.line }] : [];
  });
  const report = complete.length > 0 ? computeReport({ lines: complete.map((c) => c.line) }) : null;
  const active = report?.lines[complete.findIndex((c) => c.key === activeKey)];
  const missing = lines.length - complete.length;
  const today = report?.currentMonthly ?? 0;
  const after = report?.optimisedMonthly ?? 0;

  return (
    <div className="result">
      <div className="result-display">
        <span>New bill, a month</span>
        <b><AnimatedNumber value={after} /></b>
      </div>

      <div className="result-bars">
        <p>You pay today <b><AnimatedNumber value={today} /></b></p>
        <i className="result-today" style={{ transform: `scaleX(${today > 0 ? 1 : 0.01})` }} />
        <p>You could pay <b><AnimatedNumber value={after} /></b></p>
        <i className="result-after" style={{ transform: `scaleX(${today > 0 ? Math.max(0.01, after / today) : 0.01})` }} />
      </div>

      {missing > 0 && (
        <p className="rounded-xl bg-white/10 px-4 py-3 text-sm">
          {missing === 1 ? "1 job is" : `${missing} jobs are`} not counted yet. Fill in the empty boxes to add {missing === 1 ? "it" : "them"}.
        </p>
      )}

      <div className="result-best">
        {active && (
          <>
            <p>Best choices for “{active.line.name || "this job"}”</p>
            <ul>
              {active.options.map((o) => (
                <li key={o.model.id}>
                  <ProviderLogo provider={o.model.provider} />
                  <span>{o.model.name}</span>
                  <b>{formatUsd(o.monthlyCost)}</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {report && report.annualSavings > 1 && (
        <p className="result-year">
          You could keep <b className="display"><AnimatedNumber value={report.annualSavings} whole /></b> in a year
        </p>
      )}

      <button type="submit" disabled={submitting} className="btn btn-gold w-full">
        {submitting ? "Working it out…" : <>Show my full report <Arrow /></>}
      </button>
      <p className="text-center text-sm">Free. You don&apos;t need to give your email.</p>
    </div>
  );
}
