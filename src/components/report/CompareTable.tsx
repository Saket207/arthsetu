"use client";

import { Fragment, useId, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { InfoButton } from "@/components/ui/InfoButton";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { PROVIDER_LABELS } from "@/lib/catalog";
import { LEVERS, type LineResult, type Report } from "@/lib/engine";
import { formatCount, formatUsd } from "@/lib/format";
import { jobName } from "@/lib/insights";
import { LEVER_SHORT_LABELS, QUALITY_LABELS, TASK_LABELS, TIER_LABELS } from "@/lib/labels";

/** Every job on one line: today, the better choice, and the money saved. Open a line for the reason and the other models. */
export function CompareTable({ report }: { report: Report }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  const most = Math.max(...report.lines.map((l) => l.currentMonthly - l.optimisedMonthly), 1e-9);
  return (
    <table className="compare">
      <caption className="sr-only">Each job: the AI model you use today, the better choice, and the money you save in a month</caption>
      <thead>
        <tr>
          <th scope="col">Your job</th>
          <th scope="col">Today</th>
          <th scope="col">Better choice</th>
          <th scope="col">You save, a month</th>
          <th scope="col"><span className="sr-only">Details</span></th>
        </tr>
      </thead>
      <tbody>
        {report.lines.map((l, i) => {
          const saving = Math.max(0, l.currentMonthly - l.optimisedMonthly);
          const shown = open === i;
          return (
            <Fragment key={i}>
              <tr className="compare-row" data-open={shown}>
                <th scope="row">{jobName(l, i)} <small>{TASK_LABELS[l.line.taskType]}, {formatCount(l.line.requestsPerMonth)} times a month</small></th>
                <td data-label="Today"><ModelCost provider={l.current.provider} name={l.current.name} cost={l.currentMonthly} /></td>
                <td data-label="Better choice"><ModelCost provider={l.recommended.provider} name={l.recommended.id === l.current.id ? `Keep ${l.recommended.name}` : l.recommended.name} cost={l.optimisedMonthly} /></td>
                <td data-label="You save">
                  <b className="compare-saving"><AnimatedNumber value={saving} /></b>
                  <span className="compare-bar" aria-hidden="true"><i style={{ transform: `scaleX(${saving / most})` }} /></span>
                </td>
                <td>
                  <button type="button" aria-expanded={shown} aria-controls={`${id}-${i}`} onClick={() => setOpen(shown ? -1 : i)}>
                    Why?<span className="sr-only"> {jobName(l, i)}</span>
                  </button>
                </td>
              </tr>
              <tr id={`${id}-${i}`} className={shown ? "compare-more" : "compare-more hidden print:table-row"}>
                <td colSpan={5}><Why line={l} /></td>
              </tr>
            </Fragment>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">All jobs</th>
          <td data-label="Today"><AnimatedNumber value={report.currentMonthly} /></td>
          <td data-label="After the changes"><AnimatedNumber value={report.optimisedMonthly} /></td>
          <td data-label="You save"><AnimatedNumber value={report.monthlySavings} /></td>
          <td />
        </tr>
      </tfoot>
    </table>
  );
}

function ModelCost({ provider, name, cost }: { provider: LineResult["current"]["provider"]; name: string; cost: number }) {
  return (
    <span className="compare-model">
      <ProviderLogo provider={provider} />
      <span><b><AnimatedNumber value={cost} /></b><small>{name}</small></span>
    </span>
  );
}

function Why({ line: l }: { line: LineResult }) {
  const levers = LEVERS.filter((k) => l.levers[k] > 0.005);
  return (
    <div className="why">
      <div>
        <h3>Why this is the better choice</h3>
        <p>{l.reason}</p>
        {l.routedTo && l.levers.routing > 0.005 && <p>{Math.round(l.routingShare * 100)}% of this work is easy, so it goes to {l.routedTo.name}.</p>}
        {levers.length > 0 && (
          <ul className="why-levers">
            {levers.map((k) => <li key={k}>{LEVER_SHORT_LABELS[k]} <b>−{formatUsd(l.levers[k])}</b></li>)}
          </ul>
        )}
        {l.alreadyCaching && <p className="why-note">{PROVIDER_LABELS[l.current.provider]} already gives you a discount for repeated text. It is included in today&apos;s price.</p>}
        {l.notes.map((n) => <p key={n} className="why-note">{n}</p>)}
      </div>
      {l.options.length > 0 && (
        <div>
          <h3>The cheapest models that fit “{QUALITY_LABELS[l.line.quality]}” <InfoButton topic="beforeYouSwitch" /></h3>
          <ol className="why-options">
            {l.options.map((o) => (
              <li key={o.model.id}>
                <ProviderLogo provider={o.model.provider} />
                <span><b>{o.model.name}</b> <small>{TIER_LABELS[o.tier]} quality</small></span>
                <b>{formatUsd(o.monthlyCost)}</b>
                <p>{o.tradeoff}</p>
              </li>
            ))}
          </ol>
          <p className="why-note">These prices are for changing only the model. The other ways to save come on top.</p>
        </div>
      )}
    </div>
  );
}
