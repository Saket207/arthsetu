"use client";

import Image from "next/image";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { wantsLessMotion, watchVisible } from "@/components/ui/motion";
import { CALCULATOR_KEYS, CALCULATOR_START, type CalculatorKey, pressKey, withCommas } from "@/lib/calculator";
import body from "@/images/calculator.webp";
import pressedKeys from "@/images/calculator-keys.webp";
import paper from "@/images/paper.webp";

/**
 * A working calculator. The body, the paper and every pressed key are pictures drawn from one
 * 3D model by the same camera, so they line up exactly and the page needs no 3D library.
 * The display and the words on the paper are real text.
 */

/** Where each key is on the 640 px picture: left, top, width, height. Same order as CALCULATOR_KEYS. */
const KEY_BOXES = [
  [155.7, 368.5, 90.7, 74.1], [211.2, 376.5, 89.6, 74.7], [267.2, 384.5, 89.6, 75.7], [324.8, 392.5, 89.6, 76.3], [383.5, 401.1, 89.1, 76.8],
  [134.9, 393.6, 91.7, 75.7], [190.9, 402.1, 91.7, 76.3], [248.5, 410.7, 91.2, 76.8], [306.7, 419.2, 91.7, 77.9], [366.9, 427.7, 90.7, 78.9],
  [113.1, 419.7, 93.3, 77.9], [170.1, 428.8, 93.3, 78.4], [228.8, 437.9, 93.3, 78.9], [288.5, 446.9, 92.8, 79.5], [331.2, 456.0, 110.9, 112.5],
  [90.1, 447.5, 95.5, 79.5], [148.3, 456.5, 95.5, 80.0], [208.0, 466.1, 94.9, 81.1], [268.8, 475.7, 94.9, 81.6],
] as const;

/** The pressed keys are in one picture, five in a row. This is the size of one cell on the page. */
const CELL = { width: 113.07, height: 114.13, perRow: 5 };

const KEY_NAMES: Partial<Record<CalculatorKey, string>> = { C: "Clear", "÷": "Divide", "×": "Times", "−": "Minus", "+": "Plus", "%": "Percent", "=": "Equals", ".": "Point", "00": "Double zero" };

const FROM_KEYBOARD: Record<string, CalculatorKey> = { "/": "÷", "*": "×", x: "×", "-": "−", Enter: "=", Escape: "C", Backspace: "C", Delete: "C", c: "C", ",": "." };

/** How long a key stays down, so a quick tap is still visible. */
const KEY_DOWN_MS = 110;
const DEMO_KEY_MS = 120;
const MAX_PRINTED = 3;
const COINS = [-64, -38, -12, 14, 40, 66];

export type BillLine = { label: string; amount: string; kind: "total" | "saving" | "result" };

type Props = {
  /** The example bill on the paper. */
  bill: BillLine[];
  /** The keys it presses by itself when the page opens, as a hint that it works. */
  demo: CalculatorKey[];
  onFirstPress: () => void;
};

export function Calculator({ bill, demo, onFirstPress }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [calc, setCalc] = useState(CALCULATOR_START);
  const [printed, setPrinted] = useState<string[]>([]);
  const [paperNumber, setPaperNumber] = useState(0);
  const demoRunning = useRef(false);

  function press(key: CalculatorKey) {
    demoRunning.current = false;
    onFirstPress();
    showPress(root.current, key);
    const next = pressKey(calc, key);
    setCalc(next.state);
    const line = next.printed;
    if (line) setPrinted((lines) => [...lines, line].slice(-MAX_PRINTED));
    if (key === "C" && printed.length > 0) tearPaper();
  }

  /** The used paper flies away and a fresh bill prints. */
  function tearPaper() {
    const refill = () => {
      setPrinted([]);
      setPaperNumber((n) => n + 1); // a new key makes React print the sheet again
    };
    if (!sheet.current || wantsLessMotion()) return refill();
    const fly = sheet.current.animate([{ transform: "none", opacity: 1 }, { transform: "translate(70px, -190px) rotate(16deg)", opacity: 0 }], { duration: 320, easing: "ease-in", fill: "forwards" });
    fly.onfinish = refill;
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = FROM_KEYBOARD[e.key] ?? CALCULATOR_KEYS.find((k) => k === e.key);
    if (!key) return;
    e.preventDefault();
    press(key);
  }

  // The first time it is on screen, the calculator types the example sum by itself.
  useEffect(() => {
    if (!root.current || wantsLessMotion()) return;
    let timer: ReturnType<typeof setTimeout>;
    let state = CALCULATOR_START;
    const run = (i: number) => {
      const key = demo[i];
      if (!key || !demoRunning.current) return;
      showPress(root.current, key);
      state = pressKey(state, key).state;
      setCalc(state);
      timer = setTimeout(run, DEMO_KEY_MS, i + 1);
    };
    const stopWatching = watchVisible(root.current, (visible) => {
      if (!visible) return;
      stopWatching();
      demoRunning.current = true;
      timer = setTimeout(run, 700, 0);
    }, 0.3);
    return () => {
      stopWatching();
      clearTimeout(timer);
    };
  }, [demo]);

  return (
    <div ref={root} role="group" tabIndex={0} aria-label="A working calculator. Type numbers on your keyboard and press Enter." onKeyDown={onKeyDown} className="calc">
      <Image src={body} alt="" preload fetchPriority="high" sizes="(min-width: 1080px) 640px, 420px" className="calc-body" />

      <div className="calc-slot" aria-hidden="true">
        <div key={paperNumber} ref={sheet} className="calc-sheet">
          <Image src={paper} alt="" loading="eager" sizes="210px" className="calc-paper" />
          <div className="calc-print">
            <div className="calc-print-title">Your AI bill, one month</div>
            {bill.map((line) => (
              <div key={line.label} className={`calc-print-${line.kind}`}>
                <span>{line.label}</span>
                <span>{line.amount}</span>
              </div>
            ))}
            {printed.map((line, i) => (
              <div key={`${i}-${line}`} className="calc-print-sum">{line}</div>
            ))}
          </div>
        </div>
      </div>

      <output className="calc-display">
        <span aria-hidden="true">{calc.operator ?? "$"}</span>
        {withCommas(calc.shown)}
      </output>

      {CALCULATOR_KEYS.map((key, i) => {
        const [left, top, width, height] = KEY_BOXES[i] ?? [0, 0, 0, 0];
        const x = (i % CELL.perRow) * CELL.width;
        const y = Math.floor(i / CELL.perRow) * CELL.height;
        return (
          <button
            key={key}
            type="button"
            tabIndex={-1} // the whole calculator is one tab stop, and it listens to the keyboard
            data-key={key}
            aria-label={KEY_NAMES[key] ?? key}
            className="calc-key"
            style={{ left, top, width, height }}
            onPointerDown={(e) => {
              e.stopPropagation(); // a key press must not turn the ring
              if (e.pointerType === "touch") navigator.vibrate?.(8);
              press(key);
            }}
            onClick={(e) => e.detail === 0 && press(key)} // a click from a screen reader
          >
            <span style={{ backgroundImage: `url(${pressedKeys.src})`, backgroundPosition: `${-x}px ${-y}px` }} />
          </button>
        );
      })}

      {COINS.map((x) => (
        <i key={x} className="calc-coin" aria-hidden="true" />
      ))}
    </div>
  );
}

/** Only the look: the key goes down, the machine dips, and "=" throws coins. */
function showPress(el: HTMLElement | null, key: CalculatorKey) {
  const button = el?.querySelector<HTMLElement>(`[data-key="${key}"]`);
  if (!el || !button) return;
  button.dataset.down = "";
  setTimeout(() => delete button.dataset.down, KEY_DOWN_MS);
  if (wantsLessMotion()) return;
  el.animate([{ transform: "translateY(4px) scale(0.995)" }, { transform: "none" }], { duration: 220, easing: "ease-out" });
  if (key !== "=") return;
  el.querySelectorAll(".calc-coin").forEach((coin, i) => {
    const x = COINS[i] ?? 0;
    coin.animate(
      [
        { opacity: 1, transform: "translate(0, 0) rotateY(0deg)" },
        { opacity: 1, transform: `translate(${x * 1.4}px, ${-130 - (i % 3) * 34}px) rotateY(360deg)`, easing: "ease-in", offset: 0.45 },
        { opacity: 0, transform: `translate(${x * 2.2}px, 60px) rotateY(900deg)` },
      ],
      { duration: 900, delay: i * 25, easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" },
    );
  });
}
