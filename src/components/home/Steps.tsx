"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

type Step = { name: string; panel: ReactNode };

/** Below this width the panels are simply stacked, see .steps in home.css. */
const PINNED = "(min-width: 861px)";

/**
 * Four panels that change while you scroll. The section is taller than the screen and its
 * content sticks, so the scroll position decides which panel you see.
 */
export function Steps({ steps, title }: { steps: Step[]; title: ReactNode }) {
  const section = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!section.current || !window.matchMedia(PINNED).matches) return;
      const r = section.current.getBoundingClientRect();
      const done = -r.top / (r.height - window.innerHeight);
      setActive(Math.max(0, Math.min(steps.length - 1, Math.floor(done * steps.length))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [steps.length]);

  function goTo(i: number) {
    if (!section.current) return;
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / steps.length) * (section.current.offsetHeight - window.innerHeight) });
  }

  return (
    <div ref={section} className="steps" style={{ "--steps": steps.length } as React.CSSProperties}>
      <div className="steps-pin">
        <div className="wrap">
          {title}
          <div className="steps-bar">
            {steps.map((s, i) => (
              <button key={s.name} type="button" aria-current={i === active ? "step" : undefined} onClick={() => goTo(i)}>
                <i>{i + 1}</i>
                <span>{s.name}</span>
              </button>
            ))}
          </div>
          <ol className="steps-panels">
            {steps.map((s, i) => (
              <li key={s.name} data-active={i === active}>{s.panel}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
