"use client";

import { type CSSProperties, type PointerEvent, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { InfoButton } from "@/components/ui/InfoButton";
import type { WhatIf } from "@/lib/insights";

type Props = { today: number; after: number; whatIf: WhatIf; onWhatIf: (next: WhatIf) => void };

const MONTHS = 12;
const times = (n: number) => (n === 1 ? "same as now" : `${n}× as now`);

/** Twelve months of spending. Move over the chart to choose a month, or move a slider to try other numbers. */
export function YearAhead({ today, after, whatIf, onWhatIf }: Props) {
  const [month, setMonth] = useState(MONTHS);
  const part = today > 0 ? Math.min(1, after / today) : 0;
  const chart: CSSProperties & { "--after": number; "--month": number } = { "--after": part, "--month": month / MONTHS };

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setMonth(Math.max(1, Math.min(MONTHS, Math.round(((e.clientX - r.left) / r.width) * MONTHS))));
  }

  return (
    <div className="year">
      <div className="year-card">
        <div className="year-top">
          <div>
            <p>In {month} {month === 1 ? "month" : "months"} you keep <InfoButton topic="chartYear" /></p>
            <b className="display"><AnimatedNumber value={(today - after) * month} whole /></b>
          </div>
          <dl>
            <div><dt><i className="bg-today" /> Change nothing</dt><dd><AnimatedNumber value={today * month} whole /></dd></div>
            <div><dt><i className="bg-bar" /> Make the changes</dt><dd><AnimatedNumber value={after * month} whole /></dd></div>
          </dl>
        </div>
        {/* Spending grows in a straight line, so the chart is two triangles. Only their scale changes. */}
        <div className="year-chart" style={chart} onPointerMove={onPointerMove} onPointerDown={onPointerMove}>
          <svg viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true">
            <path className="year-keep" d="M0 50 120 2V50Z" />
            <path className="year-after" d="M0 50 120 2V50Z" />
            <path className="year-today" d="M0 50 120 2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="year-line" aria-hidden="true"><i /><i /></span>
        </div>
        <label className="year-months">
          <span className="sr-only">Month</span>
          <input type="range" min={1} max={MONTHS} value={month} onChange={(e) => setMonth(Number(e.target.value))} aria-valuetext={`Month ${month}`} />
          <span aria-hidden="true"><span>Month 1</span><span>Month 6</span><span>Month 12</span></span>
        </label>
      </div>

      <div className="year-try">
        <h3>What if your numbers change? <InfoButton topic="chartWhatIf" /></h3>
        <p>Move a slider. The whole report changes with it.</p>
        <Slider label="How much you use AI" text={times(whatIf.use)} value={whatIf.use} min={0.25} max={3} onChange={(use) => onWhatIf({ ...whatIf, use })} />
        <Slider label="How long the answers are" text={times(whatIf.answers)} value={whatIf.answers} min={0.5} max={3} onChange={(answers) => onWhatIf({ ...whatIf, answers })} />
        <p className="year-still">You {today - after > 0.005 ? "save" : "can't save"} <b className="display"><AnimatedNumber value={Math.max(0, today - after)} whole /></b> a month with these numbers.</p>
      </div>
    </div>
  );
}

type SliderProps = { label: string; text: string; value: number; min: number; max: number; onChange: (n: number) => void };

function Slider({ label, text, value, min, max, onChange }: SliderProps) {
  return (
    <label className="year-slider">
      <span>{label} <b>{text}</b></span>
      <input type="range" min={min} max={max} step={0.25} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
