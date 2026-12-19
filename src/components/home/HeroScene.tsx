"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { followPointer } from "@/components/ui/motion";
import type { CalculatorKey } from "@/lib/calculator";
import { type BillLine, Calculator } from "./Calculator";
import type { RingSavings } from "./CardRing";

// The ring is decoration, so it loads after the page is ready and never slows the first view.
const CardRing = dynamic(() => import("./CardRing"), { ssr: false });

type Props = {
  bill: BillLine[];
  demo: CalculatorKey[];
  savings: RingSavings;
  today: string;
  after: string;
  percentLess: number;
};

/** The calculator, the ring of cards and the notes. Everything leans toward the pointer, or with the phone. */
export function HeroScene({ bill, demo, savings, today, after, percentLess }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const notes = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!stage.current) return;
    return followPointer(
      stage.current,
      ({ x, y }) => {
        if (world.current) world.current.style.transform = `rotateX(${-y * 5}deg) rotateY(${x * 9}deg)`;
        // The notes are closer to you than the calculator, so they move more.
        if (notes.current) notes.current.style.transform = `translate3d(${x * 22}px, ${y * 14}px, 0)`;
      },
      { phoneTilt: true },
    );
  }, []);

  return (
    <div ref={stage} className="hero-stage">
      <div className="hero-canvas">
        <svg className="hero-arches" viewBox="0 0 1440 720" aria-hidden="true">
          <path d="M150 720a570 570 0 0 1 1140 0" />
          <path d="M190 720a530 530 0 0 1 1060 0" />
          <path d="M230 720a490 490 0 0 1 980 0" />
          <path d="M270 720a450 450 0 0 1 900 0" />
        </svg>
        <div className="hero-scene">
          <div ref={world} className="hero-world">
            <i className="hero-shadow" />
            <div className="hero-calc">
              <Calculator bill={bill} demo={demo} onFirstPress={() => setTouched(true)} />
            </div>
            <div className="hero-orbit">
              <CardRing savings={savings} stage={stage} />
            </div>
          </div>
        </div>
        <div ref={notes} className="hero-notes">
          <aside className="note note-left">
            <p>You pay today</p>
            <b>{today}</b>
            <small>a month, example company</small>
          </aside>
          <aside className="note note-right">
            <p>After four changes</p>
            <b>{after}</b>
            <small>a month, {percentLess}% less</small>
          </aside>
          <div className="hero-badge" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <path id="badge-circle" fill="none" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
              <text>
                <textPath href="#badge-circle" textLength="234">FREE CHECK • NO LOGIN • ONE MINUTE • </textPath>
              </text>
            </svg>
            <span>$0</span>
          </div>
          <p className={`hero-hint ${touched ? "hero-hint-off" : ""}`}>It works. Press the keys!</p>
        </div>
      </div>
    </div>
  );
}
