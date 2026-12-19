"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { InfoButton } from "@/components/ui/InfoButton";
import { followPointer } from "@/components/ui/motion";
import { StreamText } from "@/components/ui/StreamText";
import type { Topic } from "@/lib/story";
import { LiveChart } from "./LiveChart";

/** Which topic is open, and which view inside it. */
export type Place = { topic: number; view: number };

type Props = { topics: Topic[]; place: Place; onPlace: (place: Place) => void };

/** The live dashboard: choose a topic, and the number, the story and the chart all change together. */
export function Dashboard({ topics, place, onPlace }: Props) {
  const id = useId();
  const card = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  // A soft light follows the mouse over the card.
  useEffect(() => {
    const area = card.current;
    if (!area) return;
    return followPointer(area, ({ x, y }) => {
      if (light.current) light.current.style.transform = `translate(${((x + 1) / 2) * area.clientWidth}px, ${((y + 1) / 2) * area.clientHeight}px)`;
    });
  }, []);

  const topic = topics[place.topic] ?? topics[0];
  const view = topic?.views[place.view] ?? topic?.views[0];
  if (!topic || !view) return null;

  const all = topics.flatMap((t, i) => t.views.map((v, j) => ({ topic: i, view: j, title: v.title })));
  const position = all.findIndex((p) => p.topic === place.topic && p.view === place.view);
  const row = active === null ? undefined : view.rows[active];
  const tabs: CSSProperties & { "--open": number; "--count": number } = { "--open": place.topic, "--count": topics.length };

  function go(next: Place | undefined) {
    if (!next) return;
    setActive(null);
    onPlace({ topic: next.topic, view: next.view });
  }

  return (
    <div ref={card} className="dash">
      <div ref={light} className="dash-light" aria-hidden="true" />

      <div role="tablist" aria-label="Topics" className="dash-tabs" style={tabs} onKeyDown={moveWithArrows}>
        {topics.map((t, i) => (
          <button
            key={t.title}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === place.topic}
            aria-controls={`${id}-panel`}
            tabIndex={i === place.topic ? 0 : -1}
            onClick={() => go({ topic: i, view: 0 })}
          >
            <b>{t.title}</b>
            <small>{t.question}</small>
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${place.topic}`} className="dash-panel">
        <div className="dash-views" role="group" aria-label={topic.question}>
          {topic.views.map((v, j) => (
            <button key={j} type="button" aria-pressed={j === place.view} onClick={() => go({ topic: place.topic, view: j })}>{v.title}</button>
          ))}
        </div>

        <div className="dash-body">
          <div className="dash-story">
            <p className="dash-label">{row ? row.label : view.label}</p>
            <p className="dash-number display"><AnimatedNumber value={row?.value ?? view.total} /></p>
            <dl key={`${topic.title}-${view.title}`}>
              <div className="dash-problem"><dt>The problem</dt><dd><StreamText text={view.problem} /></dd></div>
              <div className="dash-fix"><dt>The fix</dt><dd><StreamText text={view.fix} /></dd></div>
              <div className="dash-next"><dt>Do this next</dt><dd><StreamText text={view.next} /></dd></div>
            </dl>
          </div>

          <div className="dash-chart">
            <h3>{view.title} <InfoButton topic={view.help} /></h3>
            <LiveChart view={view} active={active} onActive={setActive} />
            <p className="dash-note" aria-live="polite">{row ? row.note : "Point at a block, or tap it, to read about it."}</p>
          </div>
        </div>
      </div>

      <div className="dash-walk">
        <button type="button" disabled={position <= 0} onClick={() => go(all[position - 1])}>← Back</button>
        <span>{position + 1} of {all.length}</span>
        <button type="button" disabled={position >= all.length - 1} onClick={() => go(all[position + 1])}>Next: {all[position + 1]?.title ?? "the end"} →</button>
      </div>
    </div>
  );
}

/** Arrow keys move between tabs, as screen reader users expect. */
function moveWithArrows(e: KeyboardEvent<HTMLDivElement>) {
  const tabs = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")];
  const now = tabs.findIndex((t) => t === document.activeElement);
  const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!move || now < 0) return;
  e.preventDefault();
  const target = tabs[(now + move + tabs.length) % tabs.length];
  target?.focus();
  target?.click();
}
