"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { followPointer } from "./motion";

type Props = { children: ReactNode; className?: string; /** The most it leans, in degrees. */ max?: number };

/** A card that leans toward the pointer. It only changes `transform`, so the graphics chip does the work. */
export function Tilt({ children, className = "", max = 7 }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!area.current) return;
    return followPointer(area.current, ({ x, y }) => {
      if (card.current) card.current.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
    });
  }, [max]);

  return (
    <div ref={area} className={className}>
      <div ref={card} className="h-full">
        {children}
      </div>
    </div>
  );
}
