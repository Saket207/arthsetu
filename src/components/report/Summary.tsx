"use client";

import type { CSSProperties } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { InfoButton } from "@/components/ui/InfoButton";
import { Tilt } from "@/components/ui/Tilt";
import type { Report } from "@/lib/engine";
import type { HelpTopic } from "@/lib/help";
import { percentOf } from "@/lib/insights";
import type { Period } from "@/lib/story";

type Props = {
  report: Report;
  period: Period;
  onPeriod: (p: Period) => void;
  /** Opens the part of the dashboard that explains a number. */
  onExplain: (topic: string, view: number) => void;
};

/** The numbers that matter most. Press one to see where it comes from. */
export function Summary({ report, period, onPeriod, onExplain }: Props) {
  const times = period === "year" ? 12 : 1;
  const left = percentOf(report.optimisedMonthly, report.currentMonthly);
  const other = report.lines.length > 1 ? 1 : 0; // with one job, the "Cost of each job" view is left out
  return (
    <section aria-label="The most important numbers">
      <div className="kpi-period" role="group" aria-label="Show the numbers for" data-year={period === "year"}>
        <button type="button" aria-pressed={period === "month"} onClick={() => onPeriod("month")}>One month</button>
        <button type="button" aria-pressed={period === "year"} onClick={() => onPeriod("year")}>One year</button>
      </div>
      <div className="kpis">
        <Kpi label="You pay today" help="todayBill" value={report.currentMonthly * times} part={100} color="var(--color-today)" onClick={() => onExplain("Spending", 0)}>
          for {report.lines.length} {report.lines.length === 1 ? "job" : "jobs"}, {period === "year" ? "in a year" : "every month"}
        </Kpi>
        <Kpi label="You could pay" help="newBill" value={report.optimisedMonthly * times} part={left} color="var(--color-bar)" onClick={() => onExplain("Spending", other)}>
          {Math.round(left)}% of today&apos;s bill
        </Kpi>
        <Kpi label="You save" help="savings" value={report.monthlySavings * times} part={100 - left} color="var(--color-keep)" onClick={() => onExplain("Savings", 0)}>
          {Math.round(100 - left)}% less, {period === "year" ? "in a year" : "every month"}
        </Kpi>
      </div>
    </section>
  );
}

type KpiProps = { label: string; help: HelpTopic; value: number; part: number; color: string; onClick: () => void; children: React.ReactNode };

function Kpi({ label, help, value, part, color, onClick, children }: KpiProps) {
  const style: CSSProperties & { "--c": string } = { "--c": color };
  return (
    <Tilt max={5}>
      <div className="kpi" style={style}>
        <p className="kpi-label">{label} <InfoButton topic={help} /></p>
        <p className="kpi-number display"><AnimatedNumber value={value} /></p>
        <span className="kpi-bar" aria-hidden="true"><i style={{ transform: `translateX(${Math.max(part, 1) - 100}%)` }} /></span>
        <p className="kpi-more">{children}</p>
        <button type="button" className="kpi-open" onClick={onClick}>See why<span className="sr-only">: {label}</span> →</button>
      </div>
    </Tilt>
  );
}
