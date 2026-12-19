"use client";

import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

type Props = { chapters: { id: string; title: string }[]; saving: number; changed: boolean; onReset: () => void };

/** Stays at the top while you read: where you are in the story, and the saving so far. */
export function ChapterBar({ chapters, saving, changed, onReset }: Props) {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    // A chapter is "open" while it crosses a thin line one third down the screen.
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: "-33% 0px -66% 0px" });
    for (const { id } of chapters) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <nav className="chapters" aria-label="Parts of this report">
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={current === c.id ? "true" : undefined}><span>{i + 1}</span> {c.title}</a>
          </li>
        ))}
      </ol>
      {changed ? (
        <button type="button" onClick={onReset}>Trying other numbers. Use mine again</button>
      ) : (
        <p>You save <b><AnimatedNumber value={saving} whole /></b> a month</p>
      )}
    </nav>
  );
}
