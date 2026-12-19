"use client";

import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { wantsLessMotion, watchVisible } from "@/components/ui/motion";
import { getModel } from "@/lib/catalog";
import { formatRate } from "@/lib/format";

/**
 * A ring of curved cards that turns around the calculator. The browser cannot bend a card, so
 * each one is cut into thin strips and the strips stand next to each other on a circle.
 */
const RADIUS = 408;
const CARD_HEIGHT = 78;
const STRIP_DEGREES = 4;
const RAD = Math.PI / 180;

/** Degrees per second when nobody touches it, and how fast a push fades away. */
const IDLE_SPEED = -8;
const SLOW_DOWN_MS = 700;

type Card = { at: number; width: number; y: number; look: string; content: ReactNode };

const saving = (title: string, amount: string) => (
  <span>
    <b>{title}</b>
    <small>saves {amount}</small>
  </span>
);

function modelCard(at: number, width: number, y: number, id: string): Card {
  const m = getModel(id);
  return {
    at,
    width,
    y,
    look: "",
    content: m && (
      <>
        <ProviderLogo provider={m.provider} />
        <span>
          <b>{m.name}</b>
          <small>{formatRate(m.rates.input)} for 1M tokens</small>
        </span>
      </>
    ),
  };
}

export type RingSavings = { model: string; easy: string; repeated: string };

const cardsFor = (s: RingSavings): Card[] => [
  { at: -24, width: 30, y: 6, look: "ring-blue", content: saving("Cheaper model", s.model) },
  modelCard(14, 33, 26, "claude-haiku-5-5"),
  modelCard(52, 29, -12, "gpt-6-luna"),
  modelCard(90, 31, 22, "gemini-3.8-flash"),
  { at: 126, width: 25, y: -14, look: "ring-gold", content: saving("Easy work", s.easy) },
  modelCard(160, 32, 18, "mistral-large-4-0"),
  modelCard(197, 32, -16, "deepseek-v4-pro"),
  { at: 232, width: 27, y: 20, look: "ring-brick", content: saving("Repeated text", s.repeated) },
  modelCard(267, 33, -10, "claude-sonnet-5-5"),
  modelCard(302, 29, 26, "gpt-6.2-sol"),
];

/** `stage` is the area where dragging turns the ring. */
export default function CardRing({ savings, stage }: { savings: RingSavings; stage: RefObject<HTMLElement | null> }) {
  const ring = useRef<HTMLDivElement>(null);
  const cards = cardsFor(savings);

  useEffect(() => {
    const el = ring.current;
    const area = stage.current;
    if (!el || !area) return;
    const items = [...el.querySelectorAll<HTMLElement>(".ring-card")].map((card) => ({ card, at: Number(card.dataset.at) }));
    let angle = 0;
    let speed = IDLE_SPEED;
    let last = 0;
    let frame = 0;
    let dragX: number | null = null;

    const draw = () => {
      el.style.transform = `rotateY(${angle}deg)`;
      for (const { card, at } of items) {
        const facing = Math.cos((at + angle) * RAD);
        // Near the side the words would be too squeezed to read, so the card hides them.
        const side = facing > 0.7 ? "front" : facing > 0 ? "edge" : "back";
        if (card.dataset.side !== side) card.dataset.side = side;
      }
    };
    const step = (time: number) => {
      const passed = Math.min(time - last, 50);
      last = time;
      if (dragX === null) {
        speed += (IDLE_SPEED - speed) * (1 - Math.exp(-passed / SLOW_DOWN_MS));
        angle += (speed * passed) / 1000;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const onDown = (e: PointerEvent) => {
      dragX = e.clientX;
      speed = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (dragX === null) return;
      const turned = (e.clientX - dragX) * 0.22;
      dragX = e.clientX;
      angle += turned;
      speed = speed * 0.6 + turned * 60 * 0.4; // a short average, so letting go feels natural
    };
    const onUp = () => (dragX = null);
    const onScroll = () => {
      speed = Math.max(-90, speed - 3); // scrolling gives the ring a small push
    };

    draw();
    if (wantsLessMotion()) return;
    const stopWatching = watchVisible(area, (visible) => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    });
    area.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      stopWatching();
      area.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, [stage]);

  return (
    <div ref={ring} className="ring" aria-hidden="true">
      {cards.map((card) => (
        <CurvedCard key={card.at} card={card} />
      ))}
    </div>
  );
}

function CurvedCard({ card }: { card: Card }) {
  const count = Math.ceil(card.width / STRIP_DEGREES);
  const degrees = card.width / count;
  const cardWidth = RADIUS * card.width * RAD;
  const stripWidth = 2 * RADIUS * Math.sin((degrees * RAD) / 2) + 1.2; // a little overlap hides the cuts
  return (
    <div className={`ring-card ${card.look}`} data-at={card.at}>
      {Array.from({ length: count }, (_, i) => {
        const turn = card.at - card.width / 2 + degrees * (i + 0.5);
        return (
          <div
            key={i}
            className="ring-strip"
            style={{
              width: stripWidth,
              height: CARD_HEIGHT,
              left: -stripWidth / 2,
              top: card.y - CARD_HEIGHT / 2,
              transform: `rotateY(${turn}deg) translateZ(${RADIUS}px)`,
            }}
          >
            <div className="ring-face" style={{ width: cardWidth, left: (-i * cardWidth) / count }}>
              <div className="ring-content">{card.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
