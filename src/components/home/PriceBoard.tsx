"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { wantsLessMotion } from "@/components/ui/motion";
import { MODELS, type Model, PROVIDER_LABELS, PROVIDERS, type Provider, tierFor } from "@/lib/catalog";
import { listCost } from "@/lib/engine";
import { EXAMPLE_WORKLOAD } from "@/lib/example";
import { formatRate, formatUsd } from "@/lib/format";
import { TIER_LABELS } from "@/lib/labels";

/** The same four jobs as the example company, each done 1,000 times. */
const TIMES = 1000;
const JOB_NAMES = ["Answer 1,000 chats", "Sort 1,000 emails", "Write code 1,000 times", "Shorten 1,000 reports"];

const CURRENT = MODELS.filter((m) => !m.legacy);
const FIRST_PICK = "claude-haiku-5-5";

/** How far a row moves when the pointer is on it, and how many rows around it move too. */
const WAVE_PX = 14;
const WAVE_ROWS = 2.2;

const shortName = (m: Model) => m.name.replace(" (Groq)", "");

/** A board like the ones in old train stations. Choose a job and the models line up, cheapest first. */
export function PriceBoard() {
  const [jobIndex, setJobIndex] = useState(0);
  const [company, setCompany] = useState<Provider | null>(null);
  const [pickedId, setPickedId] = useState(FIRST_PICK);

  const job = EXAMPLE_WORKLOAD[jobIndex] ?? EXAMPLE_WORKLOAD[0];
  if (!job) throw new Error("the example company has no jobs");
  const costs = CURRENT.map((m) => ({ model: m, cost: listCost(m, TIMES, job.inputTokens, job.outputTokens) }));
  const ranked = [...costs].sort((a, b) => a.cost - b.cost);
  const cheapest = ranked[0]?.cost ?? 0;
  const dearest = ranked.at(-1)?.cost ?? 1;
  const picked = costs.find((c) => c.model.id === pickedId) ?? costs[0];

  // Rows near the pointer come forward, like a wave. The smooth part is a CSS transition.
  function wave(e: PointerEvent<HTMLOListElement>) {
    if (e.pointerType !== "mouse" || wantsLessMotion()) return;
    const top = e.currentTarget.getBoundingClientRect().top;
    const rowHeight = e.currentTarget.offsetHeight / CURRENT.length;
    const pointerRow = (e.clientY - top) / rowHeight - 0.5;
    for (const row of e.currentTarget.querySelectorAll<HTMLElement>(".board-row")) {
      const away = (Number(row.dataset.rank) - pointerRow) / WAVE_ROWS;
      row.style.transform = `translateX(${(WAVE_PX * Math.exp(-away * away)).toFixed(1)}px)`;
    }
  }
  function calm(e: PointerEvent<HTMLOListElement>) {
    for (const row of e.currentTarget.querySelectorAll<HTMLElement>(".board-row")) row.style.transform = "";
  }

  return (
    <div className="board-layout">
      <div className="board">
        <fieldset className="board-jobs">
          <legend>What should the AI do?</legend>
          {JOB_NAMES.map((name, i) => (
            <button key={name} type="button" aria-pressed={i === jobIndex} onClick={() => setJobIndex(i)}>{name}</button>
          ))}
        </fieldset>

        <div className="board-screen">
          <ol onPointerMove={wave} onPointerLeave={calm} className="board-rows" style={{ "--rows": CURRENT.length } as React.CSSProperties} aria-label={`${CURRENT.length} AI models and what this job costs with each`}>
            {costs.map(({ model, cost }) => {
              const rank = ranked.findIndex((r) => r.model.id === model.id);
              return (
                <li key={model.id} style={{ transform: `translateY(${rank * 100}%)` }} data-dim={company !== null && company !== model.provider}>
                  <button
                    type="button"
                    className="board-row"
                    data-rank={rank}
                    aria-pressed={model.id === pickedId}
                    onClick={() => setPickedId(model.id)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setPickedId(model.id)}
                  >
                    <span className="board-rank" aria-hidden="true">{rank + 1}</span>
                    <ProviderLogo provider={model.provider} />
                    <span className="board-name">{shortName(model)}</span>
                    <span className="board-bar" aria-hidden="true">
                      <i style={{ transform: `scaleX(${Math.max(0.008, cost / dearest)})` }} />
                    </span>
                    <Flaps text={formatUsd(cost)} />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="board-total" aria-live="polite">
          Same job, but the top price is <b>{Math.round(dearest / cheapest)} times</b> the lowest price.
        </p>
      </div>

      <div className="board-side">
        {picked && <PriceTag model={picked.model} cost={picked.cost} jobName={JOB_NAMES[jobIndex] ?? ""} tier={TIER_LABELS[tierFor(picked.model, job.taskType)]} />}
        <div className="board-companies" role="group" aria-label="Show one company">
          {PROVIDERS.map((p) => (
            <button key={p} type="button" aria-pressed={company === p} aria-label={`Show only ${PROVIDER_LABELS[p]}`} title={PROVIDER_LABELS[p]} onClick={() => setCompany(company === p ? null : p)}>
              <ProviderLogo provider={p} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** How many letters the price column has, so every price ends at the same place. */
const FLAPS = 6;

/** A price on flaps. Only the letters that change turn over. */
function Flaps({ text }: { text: string }) {
  return (
    <span className="flaps">
      <span className="sr-only">{text}</span>
      {[...text.padStart(FLAPS)].map((letter, i) => (
        <span key={i} className="flap" aria-hidden="true">
          <span key={letter} style={{ animationDelay: `${i * 25}ms` }}>{letter}</span>
        </span>
      ))}
    </span>
  );
}

/** The pendulum: how strongly the tag is pulled back, and how quickly it comes to rest. */
const PULL = 90;
const REST = 2.6;

/** A paper price tag on a string. It swings when you choose a model or push it with the pointer. */
function PriceTag({ model, cost, jobName, tier }: { model: Model; cost: number; jobName: string; tier: string }) {
  const tag = useRef<HTMLDivElement>(null);
  const push = useRef<(force: number) => void>(() => {});

  useEffect(() => {
    if (wantsLessMotion()) return;
    let angle = 0;
    let speed = 0;
    let last = 0;
    let frame = 0;
    const step = (time: number) => {
      const s = Math.min(time - last, 32) / 1000;
      last = time;
      speed += (-PULL * angle - REST * speed) * s;
      angle += speed * s;
      if (tag.current) tag.current.style.transform = `rotate(${angle}deg)`;
      frame = Math.abs(angle) + Math.abs(speed) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    push.current = (force) => {
      speed = Math.max(-110, Math.min(110, speed + force));
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => push.current(38), [model.id]);

  return (
    <div className="tag-hook" onPointerMove={(e) => push.current(e.movementX * 1.4)}>
      <div ref={tag} className="tag-swing">
        <span className="tag-string" aria-hidden="true" />
        <div className="tag">
          <div key={model.id} className="tag-logo"><ProviderLogo provider={model.provider} /></div>
          <p className="tag-name display">{shortName(model)}</p>
          <p className="tag-company">{PROVIDER_LABELS[model.provider]}</p>
          <p className="tag-cost"><b className="display">{formatUsd(cost)}</b>{jobName}</p>
          <dl>
            <div><dt>1M tokens you send</dt><dd>{formatRate(model.rates.input)}</dd></div>
            <div><dt>1M tokens AI writes</dt><dd>{formatRate(model.rates.output)}</dd></div>
            <div><dt>Quality for this job</dt><dd>{tier}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
