"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { watchVisible } from "@/components/ui/motion";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import type { Provider } from "@/lib/catalog";
import { formatWholeUsd } from "@/lib/format";

type JobModel = { name: string; provider: Provider };
export type ReportJob = { name: string; today: number; after: number; from: JobModel; to: JobModel; note: string };

type Props = { jobs: ReportJob[]; today: number; after: number; yearly: number };

/** How long the visitor sees today's bill before the changes play by themselves. */
const AUTO_SWITCH_MS = 700;

/** The example report. Switch between today and after the changes, and see every bar move. */
export function ExampleReport({ jobs, today, after, yearly }: Props) {
  const sheet = useRef<HTMLDivElement>(null);
  const [changed, setChanged] = useState(false);
  const [open, setOpen] = useState(0);
  const shownJob = jobs[open];
  const longest = Math.max(...jobs.map((j) => j.today));

  useEffect(() => {
    if (!sheet.current) return;
    let timer: ReturnType<typeof setTimeout>;
    const stopWatching = watchVisible(sheet.current, (visible) => {
      if (!visible) return;
      stopWatching();
      timer = setTimeout(setChanged, AUTO_SWITCH_MS, true);
    }, 0.45);
    return () => {
      stopWatching();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={sheet} className="sheet" data-changed={changed}>
      <div className="sheet-top">
        <div>
          <p>{changed ? "After the changes, a month" : "You pay today, a month"}</p>
          <b className="display"><AnimatedNumber value={changed ? after : today} whole /></b>
        </div>
        <div className="sheet-switch" role="group" aria-label="Show the bill">
          <button type="button" aria-pressed={!changed} onClick={() => setChanged(false)}>Today</button>
          <button type="button" aria-pressed={changed} onClick={() => setChanged(true)}>After</button>
        </div>
        <div className="sheet-year">
          <p>You keep in a year</p>
          <b className="display"><AnimatedNumber value={changed ? yearly : 0} whole /></b>
        </div>
      </div>

      <div className="sheet-body">
        <ul className="sheet-jobs" aria-label="Cost of each job">
          {jobs.map((job, i) => (
            <li key={job.name}>
              <button type="button" aria-pressed={open === i} onClick={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}>
                <span className="sheet-name">{job.name}</span>
                <span className="sheet-cost"><AnimatedNumber value={changed ? job.after : job.today} whole /></span>
                <span className="sheet-bar" aria-hidden="true">
                  <i className="sheet-bar-old" style={{ transform: `scaleX(${job.today / longest})` }} />
                  <i style={{ transform: `scaleX(${(changed ? job.after : job.today) / longest})` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>

        {shownJob && (
          <div className="sheet-change" aria-live="polite">
            <p>What to change in “{shownJob.name}”</p>
            <div key={shownJob.name} className="sheet-swap">
              <ModelTile model={shownJob.from} label="Today" />
              <svg viewBox="0 0 40 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path pathLength="1" d="M2 7h34M30 2l6 5-6 5" />
              </svg>
              <ModelTile model={shownJob.to} label="Better choice" />
            </div>
            <p className="sheet-saves">
              Saves <b className="display">{formatWholeUsd(shownJob.today - shownJob.after)}</b> a month
            </p>
            <p className="sheet-note">{shownJob.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ModelTile({ model, label }: { model: JobModel; label: string }) {
  return (
    <div className="sheet-tile">
      <ProviderLogo provider={model.provider} />
      <small>{label}</small>
      <b>{model.name}</b>
    </div>
  );
}
