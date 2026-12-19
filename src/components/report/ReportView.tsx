"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { ProviderLogoShapes } from "@/components/ui/ProviderLogo";
import { computeReport } from "@/lib/engine";
import { changeWorkload, percentOf, type WhatIf } from "@/lib/insights";
import type { Workload } from "@/lib/schemas";
import { dashboardTopics, type Period } from "@/lib/story";
import { ChapterBar } from "./ChapterBar";
import { CompareTable } from "./CompareTable";
import { Dashboard, type Place } from "./Dashboard";
import { LeadForm } from "./LeadForm";
import { Method } from "./Method";
import { Plan } from "./Plan";
import { ShareKit } from "./ShareKit";
import { StoryVideo } from "./StoryVideo";
import { Summary } from "./Summary";
import { Verdict } from "./Verdict";
import { WaitingClock } from "./WaitingClock";
import { YearAhead } from "./YearAhead";
import "./report.css";

type Props = {
  workload: Workload;
  /** Missing when the report could not be saved: then there is nothing to send or share. */
  saved?: { id: string; url: string; date: string; startedAt: number; /** Arrives a moment after the report. */ fixedAt: Promise<number | null> };
};

const OWN_NUMBERS: WhatIf = { use: 1, answers: 1 };

const CHAPTERS = [
  { id: "story", title: "The story" },
  { id: "numbers", title: "Problem and fix" },
  { id: "year", title: "Next 12 months" },
  { id: "compare", title: "Every job" },
  { id: "plan", title: "Your plan" },
];
const SHARE_CHAPTER = { id: "share", title: "Share" };
const ALL_CHAPTERS = [...CHAPTERS, SHARE_CHAPTER];

/**
 * The whole report, told as a story. The cost engine is plain code, so it also runs here in
 * the browser: when the reader changes a number, every part below is worked out again at once.
 */
export function ReportView({ workload, saved }: Props) {
  const [period, setPeriod] = useState<Period>("month");
  const [whatIf, setWhatIf] = useState(OWN_NUMBERS);
  const [fixedAt, setFixedAt] = useState<number | null | undefined>(); // undefined until the database has answered
  const [place, setPlace] = useState<Place>({ topic: 0, view: 0 });

  const answer = saved?.fixedAt;
  useEffect(() => {
    let open = true;
    void answer?.then((time) => open && setFixedAt(time));
    return () => {
      open = false;
    };
  }, [answer]);
  const times = saved && fixedAt !== undefined ? { startedAt: saved.startedAt, fixedAt } : null;

  const own = useMemo(() => computeReport(workload), [workload]);
  const report = useMemo(() => computeReport({ lines: changeWorkload(workload.lines, whatIf) }), [workload, whatIf]);
  const topics = useMemo(() => dashboardTopics(report, period), [report, period]);

  const low = own.verdict === "low";
  const percent = Math.round(percentOf(own.monthlySavings, own.currentMonthly));

  function explain(title: string, view: number) {
    const topic = topics.findIndex((t) => t.title === title);
    setPlace({ topic: Math.max(0, topic), view });
    document.getElementById("numbers")?.scrollIntoView();
  }

  return (
    <div className="report">
      <ProviderLogoShapes />

      <section id="story" className="report-top" aria-labelledby="headline">
        <div>
          <p className="report-date">AI cost report{saved && <> · {saved.date}</>}</p>
          <h1 id="headline" className="display">{low ? <>You already pay <em>a fair price.</em></> : <>You could pay <em>{percent}% less</em> for AI.</>}</h1>
          <p>{low ? "We looked at every job and found almost nothing to change. This page shows how we checked." : "This page tells the story of your AI bill: what is wrong, how to fix it, and what to do next. Press play, or scroll down."}</p>
          <a href="#numbers" className="btn">{low ? "See how we checked" : "Show me the problem"}</a>
        </div>
        <StoryVideo report={own} />
      </section>

      <Summary report={report} period={period} onPeriod={setPeriod} onExplain={explain} />
      <p className="report-estimate">These are estimates. They use official prices and the numbers you gave. If your real bill is lower than shown here, you will save less.</p>

      {saved && !low && (
        <WaitingClock reportId={saved.id} monthlySavings={own.monthlySavings} since={saved.date} times={times} onFixed={setFixedAt} />
      )}

      <ChapterBar chapters={saved ? ALL_CHAPTERS : CHAPTERS} saving={report.monthlySavings} changed={whatIf !== OWN_NUMBERS} onReset={() => setWhatIf(OWN_NUMBERS)} />

      <Chapter id="numbers" title={<>The problem, <em>and the fix</em></>} text="Choose a topic. The number, the story and the chart change together.">
        <Dashboard topics={topics} place={place} onPlace={setPlace} />
      </Chapter>

      <Chapter id="year" title={<>The next <em>12 months</em></>} text="See how the saving grows. Move your mouse or finger over the chart to choose a month.">
        <YearAhead today={report.currentMonthly} after={report.optimisedMonthly} whatIf={whatIf} onWhatIf={setWhatIf} />
      </Chapter>

      <Chapter id="compare" title={<>Every job, <em>side by side</em></>} text="What you use today, what is better, and why. Open a job to see the three cheapest models for it.">
        <CompareTable report={report} />
      </Chapter>

      <Chapter id="plan" title={low ? <>What to do: <em>almost nothing</em></> : <>Your plan: <em>what to do now</em></>} text={low ? "We tell you honestly when a change is not worth the work." : "Untick a job to leave it as it is. The new bill changes with your choice."}>
        {!low && <Plan report={report} />}
        <Verdict report={report} />
      </Chapter>

      {saved && (
        <Chapter id="share" title={<>Show it <em>to your team</em></>} text="Choose where to share it. The text is ready, and you can change every word.">
          <ShareKit report={own} times={times} url={saved.url} cardSrc={`/r/${saved.id}/opengraph-image`} />
          <LeadForm reportId={saved.id} verdict={own.verdict} />
        </Chapter>
      )}

      <Method />
    </div>
  );
}

function Chapter({ id, title, text, children }: { id: string; title: ReactNode; text: string; children: ReactNode }) {
  return (
    <section id={id} className="chapter" aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`} className="display">{title}</h2>
        <p>{text}</p>
      </header>
      {children}
    </section>
  );
}
