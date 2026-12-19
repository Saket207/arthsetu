"use client";

import { useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import type { LineResult, Report } from "@/lib/engine";
import { changeFor, topActions } from "@/lib/insights";

const WHEN = ["This week", "Next week", "In two weeks"];

/** How much work the change is, in words a manager can use. */
function effort(l: LineResult): string {
  if (l.recommended.id === l.current.id) return "Small work: the model stays the same";
  if (l.recommended.provider === l.current.provider) return "Small work: same company, change the model name and test";
  return "Some work: open an account at the new company, then test";
}

/** A to-do list. Tick what you decide to do and watch the new bill. */
export function Plan({ report }: { report: Report }) {
  const actions = topActions(report, report.lines.length);
  // Everything starts ticked, so the list first shows the whole plan. The reader takes things out.
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  const saved = actions.reduce((sum, a, i) => (skipped.has(`${i}`) ? sum : sum + a.saving), 0);
  const part = report.currentMonthly > 0 ? (report.currentMonthly - saved) / report.currentMonthly : 1;

  function toggle(key: string) {
    setSkipped((old) => {
      const next = new Set(old);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  return (
    <div className="plan">
      <ol>
        {actions.map((a, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={!skipped.has(`${i}`)} onChange={() => toggle(`${i}`)} />
              <span className="plan-text">
                <small>{WHEN[i] ?? "Later"}</small>
                <b>{a.job}</b>
                <span>{changeFor(a.line)}.</span>
                <span className="plan-effort">{effort(a.line)}</span>
              </span>
              <span className="plan-saving"><b><AnimatedNumber value={a.saving} /></b> a month</span>
            </label>
          </li>
        ))}
      </ol>
      <div className="plan-result" aria-live="polite">
        <p>Your new bill with this plan</p>
        <b className="display"><AnimatedNumber value={report.currentMonthly - saved} /></b>
        <span className="plan-meter" aria-hidden="true"><i style={{ transform: `scaleX(${part})` }} /></span>
        <p>You save <b><AnimatedNumber value={saved} /></b> a month, or <b><AnimatedNumber value={saved * 12} whole /></b> a year.</p>
        <p className="plan-tip">Not sure? Take one job, test the new model on your own work for a week, and then decide about the others.</p>
      </div>
    </div>
  );
}
