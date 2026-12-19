import type { ReactNode } from "react";
import type { Lever } from "@/lib/engine";
import { EXAMPLE_REPORT } from "@/lib/example";
import { formatCount, formatRate, formatWholeUsd } from "@/lib/format";
import { billSteps } from "@/lib/insights";
import { LEVER_EXPLAINED, LEVER_LABELS } from "@/lib/labels";
import { Steps } from "./Steps";

const SHORT: Record<Lever, string> = { downgrade: "Cheaper model", routing: "Easy work", caching: "Repeated text", batch: "Run later" };

const DRAWINGS: Record<Lever, () => ReactNode> = { downgrade: CheaperModel, routing: EasyWork, caching: RepeatedText, batch: RunLater };

export function HowItWorks() {
  const steps = billSteps(EXAMPLE_REPORT).map((s) => {
    const Drawing = DRAWINGS[s.lever];
    return {
      name: SHORT[s.lever],
      panel: (
        <article className="step">
          <div className="step-text">
            <h3 className="display">{LEVER_LABELS[s.lever]}</h3>
            <p>{LEVER_EXPLAINED[s.lever]}</p>
            <div className="step-bill">
              <small>Bill after this change</small>
              <p>
                <b className="display">{formatWholeUsd(s.after)}</b>
                <mark>−{formatWholeUsd(s.saving)}</mark>
              </p>
              <div className="step-track">
                <i style={{ transform: `scaleX(${s.after / EXAMPLE_REPORT.currentMonthly})` }} />
              </div>
            </div>
          </div>
          <Drawing />
        </article>
      ),
    };
  });
  return (
    <section id="method" aria-labelledby="method-title">
      <Steps
        steps={steps}
        title={
          <header className="head-center">
            <h2 id="method-title" className="display">Four changes, <em>one smaller bill.</em></h2>
            <p>Each step counts only the money left after the step before, so we never count the same saving twice.</p>
          </header>
        }
      />
    </section>
  );
}

// --- the drawings. Every number in them comes from the example report. ---

const [chat, tagging, coding, summaries] = EXAMPLE_REPORT.lines;

function Drawing({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="drawing" viewBox="0 0 700 440" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function CheaperModel() {
  if (!chat) return null;
  const before = chat.current.rates.input;
  const after = chat.recommended.rates.input;
  return (
    <Drawing label={`${chat.current.name} costs ${formatRate(before)} for 1 million tokens. ${chat.recommended.name} costs ${formatRate(after)}.`}>
      <text x="40" y="56" className="d-small">Price to send 1 million tokens</text>
      <text x="40" y="128" className="d-name">{chat.current.name}</text>
      <text x="660" y="128" className="d-big" textAnchor="end">{formatRate(before)}</text>
      <rect className="d-grow" x="40" y="148" width="620" height="60" rx="8" fill="#f08c76" />
      <text x="40" y="292" className="d-name">{chat.recommended.name}</text>
      <rect className="d-grow" x="40" y="312" width={Math.max(8, (620 * after) / before)} height="60" rx="6" fill="#ffcf6b" />
      <text x={Math.max(8, (620 * after) / before) + 62} y="357" className="d-big">{formatRate(after)}</text>
    </Drawing>
  );
}

function EasyWork() {
  if (!coding?.routedTo) return null;
  const easy = Math.round(coding.routingShare * 100);
  return (
    <Drawing label={`${100 - easy}% of the work stays with ${coding.recommended.name}. ${easy}% goes to ${coding.routedTo.name}.`}>
      <path d="M210 140C350 140 330 92 450 92L450 200C330 200 350 248 210 248Z" fill="#a9bde8" />
      <path d="M210 248C350 248 330 332 450 332L450 344C330 344 350 260 210 260Z" fill="#ffcf6b" />
      <circle className="d-ball" r="7" fill="#fff" style={{ offsetPath: 'path("M210 194C340 194 340 146 450 146")' }} />
      <circle className="d-ball d-ball-late" r="6" fill="#e2a11b" style={{ offsetPath: 'path("M210 254C350 254 330 338 450 338")' }} />
      <rect x="30" y="140" width="180" height="120" rx="14" fill="#fffcf5" />
      <text x="52" y="190" className="d-name d-dark">{coding.line.name}</text>
      <text x="52" y="222" className="d-note d-dark">{formatCount(coding.line.requestsPerMonth)} a month</text>
      <text x="472" y="132" className="d-big">{100 - easy}%</text>
      <text x="472" y="162" className="d-label">Hard work</text>
      <text x="472" y="188" className="d-small">{coding.recommended.name}</text>
      <text x="472" y="332" className="d-big">{easy}%</text>
      <text x="472" y="362" className="d-label">Easy work</text>
      <text x="472" y="388" className="d-small">{coding.routedTo.name}</text>
    </Drawing>
  );
}

const LINE_WIDTHS = [150, 138, 150, 118, 146, 150, 126, 150, 140, 92];

function RepeatedText() {
  if (!summaries) return null;
  const rates = summaries.current.rates;
  const repeated = rates.cacheRead ?? rates.input;
  const page = (x: number, y: number, fill: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="190" height="250" rx="12" fill={fill} stroke="#fff" strokeWidth="1.6" />
      {LINE_WIDTHS.map((w, i) => (
        <rect key={i} className={i < 5 ? "d-shine" : undefined} x="20" y={22 + i * 21.5} width={w} height="10" rx="3" fill={i < 5 ? "#e2a11b" : "#8fa3d6"} />
      ))}
    </g>
  );
  return (
    <Drawing label={`Text that repeats costs ${formatRate(repeated)} for 1 million tokens. New text costs ${formatRate(rates.input)}.`}>
      {page(96, 78, "#172e6b")}
      {page(66, 95, "#1f3c88")}
      <path d="M276 160H366M276 290H366" stroke="#fff" strokeDasharray="3 6" strokeWidth="1.6" />
      <text x="384" y="152" className="d-big">{formatRate(repeated)}</text>
      <text x="384" y="182" className="d-label">The same text again</text>
      <text x="384" y="284" className="d-big">{formatRate(rates.input)}</text>
      <text x="384" y="314" className="d-label">New text</text>
      <text x="384" y="372" className="d-small">Price for 1 million tokens</text>
    </Drawing>
  );
}

function RunLater() {
  if (!tagging) return null;
  const later = tagging.optimisedMonthly;
  const now = later + tagging.levers.batch;
  return (
    <Drawing label={`${tagging.line.name} costs ${formatWholeUsd(now)} a month with answers now, or ${formatWholeUsd(later)} with answers within a day.`}>
      <path d="M190 98A122 122 0 0 0 190 342Z" fill="#172e6b" />
      <circle cx="190" cy="220" r="122" fill="none" stroke="#fff" strokeWidth="1.6" />
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d={`M190 ${i % 6 ? 108 : 116}V98`} stroke="#fff" strokeWidth="1.6" transform={`rotate(${i * 15} 190 220)`} />
      ))}
      <path className="d-hand d-hand-slow" d="M190 220V158" stroke="#ffcf6b" strokeWidth="5" strokeLinecap="round" />
      <path className="d-hand" d="M190 220V132" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="190" cy="220" r="7" fill="#ffcf6b" />
      <text x="384" y="140" className="d-big">{formatWholeUsd(now)}</text>
      <text x="384" y="170" className="d-label">Answer now</text>
      <text x="384" y="272" className="d-big">{formatWholeUsd(later)}</text>
      <text x="384" y="302" className="d-label">Answer within a day</text>
      <text x="384" y="366" className="d-small">{tagging.line.name}, one month</text>
    </Drawing>
  );
}
