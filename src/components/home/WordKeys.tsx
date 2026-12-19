"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Tilt } from "@/components/ui/Tilt";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { watchVisible } from "@/components/ui/motion";
import { PROVIDERS } from "@/lib/catalog";
import { HELP, type HelpText } from "@/lib/help";

const WORDS: { help: HelpText; picture: ReactNode; look: string }[] = [
  { help: HELP.model, picture: <ModelPicture />, look: "word-blue" },
  { help: HELP.provider, picture: <ProviderPicture />, look: "word-brick" },
  { help: HELP.request, picture: <RequestPicture />, look: "word-cream" },
  { help: HELP.token, picture: <TokenPicture />, look: "word-gold" },
];

/** Four words as big calculator keys. Each key goes down when you press it and plays a small picture story. */
export function WordKeys() {
  return (
    <ul className="words">
      {WORDS.map((w) => (
        <li key={w.help.title}>
          <WordKey {...w} />
        </li>
      ))}
    </ul>
  );
}

function WordKey({ help, picture, look }: (typeof WORDS)[number]) {
  const el = useRef<HTMLButtonElement>(null);
  const [plays, setPlays] = useState(0);
  const playAgain = () => setPlays((n) => n + 1);

  // Plays once when it comes on screen, so people on phones see it too.
  useEffect(() => {
    if (!el.current) return;
    const stopWatching = watchVisible(el.current, (visible) => {
      if (!visible) return;
      stopWatching();
      playAgain();
    }, 0.6);
    return stopWatching;
  }, []);

  return (
    <Tilt className="h-full" max={9}>
      <button ref={el} type="button" className={`word ${look}`} onClick={playAgain} onPointerEnter={(e) => e.pointerType === "mouse" && playAgain()}>
        {/* A new key restarts the story. */}
        <span key={plays} className="word-picture" data-playing={plays > 0} aria-hidden="true">{picture}</span>
        <span className="word-title display">{help.title}</span>
        <span className="word-what">{help.what}</span>
        <span className="word-why">{help.example ?? help.why}</span>
      </button>
    </Tilt>
  );
}

/** Words go into the brain, an answer comes out. */
function ModelPicture() {
  return (
    <svg viewBox="0 0 240 110">
      <g className="w-in" fill="#a9bde8">
        <rect x="6" y="36" width="44" height="8" rx="4" />
        <rect x="6" y="52" width="30" height="8" rx="4" />
        <rect x="6" y="68" width="38" height="8" rx="4" />
      </g>
      <g className="w-brain">
        <rect x="84" y="20" width="72" height="72" rx="18" fill="#e2a11b" />
        <circle cx="106" cy="50" r="6" fill="#1a1a1d" />
        <circle cx="134" cy="50" r="6" fill="#1a1a1d" />
        <path d="M106 70q14 10 28 0" stroke="#1a1a1d" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M120 20V8" stroke="#e2a11b" strokeWidth="4" />
        <circle cx="120" cy="7" r="5" fill="#e07a35" />
      </g>
      <g className="w-out" fill="#fffcf5">
        <rect x="186" y="42" width="48" height="10" rx="5" />
        <rect x="186" y="60" width="34" height="10" rx="5" />
      </g>
    </svg>
  );
}

/** The six companies, like tickets in a machine. */
function ProviderPicture() {
  return (
    <span className="w-companies">
      {PROVIDERS.map((p, i) => (
        <span key={p} style={{ animationDelay: `${i * 70}ms` }}><ProviderLogo provider={p} /></span>
      ))}
    </span>
  );
}

/** One question, one answer. */
function RequestPicture() {
  return (
    <svg viewBox="0 0 240 110">
      <g className="w-question">
        <path d="M14 14h104a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H40l-16 12V56H14A10 10 0 0 1 4 46V24a10 10 0 0 1 10-10z" fill="#1f3c88" />
        <text x="22" y="41" fill="#fff" fontSize="17" fontWeight="600">My order?</text>
      </g>
      <g className="w-answer">
        <path d="M126 52h100a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10v10l-14-10h-86a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10z" fill="#e07a35" />
        <text x="134" y="79" fill="#1a1a1d" fontSize="17" fontWeight="600">On its way</text>
      </g>
    </svg>
  );
}

/** A sentence breaks into pieces. */
function TokenPicture() {
  return (
    <span className="w-tokens">
      {["Where", "is", "my", "order", "?"].map((piece, i) => (
        <span key={piece} style={{ "--i": i } as React.CSSProperties}>{piece}</span>
      ))}
      <b>5 tokens</b>
    </span>
  );
}
