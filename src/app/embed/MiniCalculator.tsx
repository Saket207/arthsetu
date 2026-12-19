"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Logo } from "@/components/ui/Logo";
import { MODELS, PROVIDER_LABELS, PROVIDERS } from "@/lib/catalog";
import { computeReport } from "@/lib/engine";
import { formatCount } from "@/lib/format";
import { TASK_LABELS } from "@/lib/labels";
import { TASK_TYPES, TaskType, type WorkloadLine } from "@/lib/schemas";
import { TYPICAL_TOKENS } from "@/lib/typical";

/** One job with the usual text sizes for this kind of work. The full calculator lets people change them. */
function usualJob(modelId: string, taskType: TaskType, requestsPerMonth: number): WorkloadLine {
  const { fixed, variable, output } = TYPICAL_TOKENS[taskType];
  const inputTokens = fixed + variable;
  return {
    name: "", modelId, taskType, requestsPerMonth, inputTokens, outputTokens: output,
    quality: "good_enough", cachedPrefixPercent: Math.round((fixed / inputTokens) * 100), batchPercent: 0,
  };
}

/** The slider moves in equal steps of "times ten", from 1,000 to 10 million. */
const fromSlider = (position: number) => Number((10 ** position).toPrecision(2));

export function MiniCalculator() {
  const [modelId, setModelId] = useState("gpt-4o");
  const [taskType, setTaskType] = useState<TaskType>("chat");
  const [position, setPosition] = useState(5);
  const root = useRef<HTMLDivElement>(null);
  const requestsPerMonth = fromSlider(position);

  const report = useMemo(() => computeReport({ lines: [usualJob(modelId, taskType, requestsPerMonth)] }), [modelId, taskType, requestsPerMonth]);
  const best = report.lines[0]?.recommended;

  // Tells widget.js how tall we are. The height is not a secret, so any page may hear it.
  useEffect(() => {
    const box = root.current;
    if (!box || window.parent === window) return;
    const observer = new ResizeObserver(() => window.parent.postMessage({ arthsetuHeight: box.offsetHeight }, "*"));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="embed">
      <h1>What could you save on AI?</h1>
      <div className="embed-form">
        <label>
          AI model you use
          <select value={modelId} onChange={(e) => setModelId(e.target.value)}>
            {PROVIDERS.map((p) => (
              <optgroup key={p} label={PROVIDER_LABELS[p]}>
                {MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          Type of work
          <select value={taskType} onChange={(e) => setTaskType(TaskType.catch("chat").parse(e.target.value))}>
            {TASK_TYPES.map((t) => <option key={t} value={t}>{TASK_LABELS[t]}</option>)}
          </select>
        </label>
        <label className="embed-wide">
          <span>Times used in a month <b>{formatCount(requestsPerMonth)}</b></span>
          <input type="range" min={3} max={7} step={0.05} value={position} aria-valuetext={formatCount(requestsPerMonth)} onChange={(e) => setPosition(Number(e.target.value))} />
        </label>
      </div>
      <div className="embed-result">
        <p>You pay today <b><AnimatedNumber value={report.currentMonthly} /></b></p>
        <p>You could pay <b><AnimatedNumber value={report.optimisedMonthly} /></b></p>
        <p className="embed-save">You save every month <b><AnimatedNumber value={report.monthlySavings} /></b></p>
        <p className="embed-best">{best && best.id !== modelId ? `Best choice for this work: ${best.name}.` : "You already use a good model for this work."}</p>
      </div>
      <div className="embed-foot">
        {/* The origin is this site, also when the page is inside an iframe. */}
        <a href="/#estimate" target="_blank" rel="noopener">Check my whole bill</a>
        <span><Logo size={30} /> Arthsetu. An estimate, with official prices.</span>
      </div>
    </div>
  );
}
