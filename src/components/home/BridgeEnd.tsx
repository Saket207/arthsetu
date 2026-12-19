"use client";

import { type PointerEvent, useEffect, useRef, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Arrow } from "@/components/ui/Arrow";
import { wantsLessMotion, watchVisible } from "@/components/ui/motion";
import { formatWholeUsd } from "@/lib/format";

export type BridgeStep = { name: string; saving: number; after: number };

/** The coin starts and stops a little above the ground, in degrees from the top of the bridge. */
const EDGE = 78;
const CATCH_UP_MS = 110;
const CROSS_MS = 2600;

/**
 * The logo, but alive: move the coin over the bridge and the bill gets smaller. The coin sits
 * on an arm that turns around the middle of the bridge, so one `rotate` moves it along the arch.
 */
export function BridgeEnd({ today, steps, yearly }: { today: number; steps: BridgeStep[]; yearly: number }) {
  const bridge = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLDivElement>(null);
  const coin = useRef<HTMLDivElement>(null);
  /** Where the coin is and where it should go: 0 is the start, 1 the far side. */
  const now = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const crossing = useRef(0);
  const [passed, setPassed] = useState(0);

  const last = steps[passed - 1];
  const bill = last ? last.after : today;

  function draw(at: number) {
    now.current = at;
    const angle = -EDGE + at * EDGE * 2;
    if (arm.current) arm.current.style.transform = `rotate(${angle}deg)`;
    if (coin.current) coin.current.style.transform = `rotate(${angle * 5}deg)`; // it rolls
    // The pillars divide the way into equal parts, and the last one is before the end.
    setPassed(Math.min(steps.length, Math.floor(at * (steps.length + 0.6) + 0.001)));
  }

  function moveTo(at: number) {
    cancelAnimationFrame(crossing.current);
    target.current = Math.max(0, Math.min(1, at));
    if (wantsLessMotion()) return draw(target.current);
    if (frame.current) return;
    let time = performance.now();
    frame.current = requestAnimationFrame(function step(t) {
      const k = 1 - Math.exp(-Math.min(t - time, 50) / CATCH_UP_MS);
      time = t;
      draw(now.current + (target.current - now.current) * k);
      frame.current = Math.abs(target.current - now.current) > 0.001 ? requestAnimationFrame(step) : 0;
    });
  }

  /** The coin stays right above or below the pointer, so the bridge feels like a slider. */
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const fromMiddle = Math.max(-1, Math.min(1, (e.clientX - r.left) / (r.width / 2) - 1));
    const degrees = (Math.asin(fromMiddle) * 180) / Math.PI;
    moveTo((degrees + EDGE) / (EDGE * 2));
  }

  // The first time you see it, the coin crosses the bridge by itself.
  useEffect(() => {
    if (!bridge.current) return;
    const stopWatching = watchVisible(bridge.current, (visible) => {
      if (!visible) return;
      stopWatching();
      if (wantsLessMotion()) return draw(1);
      const start = performance.now();
      crossing.current = requestAnimationFrame(function step(t) {
        const done = Math.min(1, (t - start) / CROSS_MS);
        draw(done < 0.5 ? 2 * done * done : 1 - (-2 * done + 2) ** 2 / 2);
        if (done < 1) crossing.current = requestAnimationFrame(step);
      });
    }, 0.45);
    return () => {
      stopWatching();
      cancelAnimationFrame(crossing.current);
      cancelAnimationFrame(frame.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once; the numbers never change on this page
  }, []);

  return (
    <div ref={bridge} className="bridge" onPointerMove={onPointerMove} onPointerDown={onPointerMove}>
      <svg className="bridge-arches" viewBox="0 0 1000 500" aria-hidden="true">
        <path d="M26 500a474 474 0 0 1 948 0" stroke="#b8402a" />
        <path d="M54 500a446 446 0 0 1 892 0" stroke="#e07a35" />
        <path d="M82 500a418 418 0 0 1 836 0" stroke="#e2a11b" />
        <path d="M110 500a390 390 0 0 1 780 0" stroke="#f3dfb4" />
      </svg>
      {steps.map((s, i) => {
        const angle = -EDGE + ((i + 1) / (steps.length + 0.6)) * EDGE * 2;
        return (
          <span key={s.name} className="bridge-post" data-passed={i < passed} style={{ transform: `rotate(${angle}deg)` }} aria-hidden="true">
            <i style={{ rotate: `${-angle}deg` }}>{i + 1}</i>
          </span>
        );
      })}
      <div ref={arm} className="bridge-arm" style={{ transform: `rotate(${-EDGE}deg)` }} aria-hidden="true">
        <div ref={coin} className="bridge-coin">$</div>
      </div>

      <div className="bridge-inside">
        <label htmlFor="bridge-range" className="bridge-label">{last ? `${last.name}: saves ${formatWholeUsd(last.saving)}` : "The example company pays"}</label>
        <p className="bridge-bill display"><AnimatedNumber value={bill} whole /></p>
        <p className="bridge-year">{passed === steps.length ? `a month. That keeps ${formatWholeUsd(yearly)} in a year.` : "a month"}</p>
        {/* For the keyboard and screen readers. With a mouse or a finger you move the coin itself. */}
        <input
          id="bridge-range"
          type="range"
          className="sr-only"
          min={0}
          max={steps.length}
          value={passed}
          aria-valuetext={`${passed} of ${steps.length} changes, ${formatWholeUsd(bill)} a month`}
          onChange={(e) => moveTo(Number(e.target.value) / steps.length)}
        />
        <a className="btn btn-gold" href="#estimate">Find my savings <Arrow /></a>
      </div>
    </div>
  );
}
