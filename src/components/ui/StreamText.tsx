import type { CSSProperties } from "react";

/**
 * Text that appears word by word, like an AI is writing it. Give it a `key` that changes
 * with the topic and it plays again. The delay per word lives in CSS (see .stream in report.css),
 * so nothing runs in JavaScript. Screen readers get the sentence in one piece.
 */
export function StreamText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="stream">
        {text.split(" ").map((word, i) => {
          const order: CSSProperties & { "--i": number } = { "--i": i };
          return <span key={i} style={order}>{word} </span>;
        })}
      </span>
    </>
  );
}
