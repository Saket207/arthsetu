import { useId } from "react";
import { HELP, type HelpText, type HelpTopic } from "@/lib/help";

/**
 * The small "i" next to a title. Click, tap or press Enter to read a short explanation.
 * It uses the browser's own popover, so it needs no JavaScript: the browser opens it,
 * closes it on Escape or a click outside, and keeps it above everything else.
 * Only <span>s inside, so it can sit in a heading, a paragraph or a label row.
 */
export function InfoButton({ topic }: { topic: HelpTopic }) {
  const id = useId();
  const help: HelpText = HELP[topic];
  return (
    <span className="inline-flex shrink-0 align-middle font-normal">
      <button type="button" popoverTarget={id} aria-label={`What is this? ${help.title}`} className="info-button">
        <span aria-hidden="true">i</span>
      </button>
      <span id={id} popover="auto" className="info-popover">
        <span className="block text-base font-semibold text-ink">{help.title}</span>
        <span className="mt-2 block">{help.what}</span>
        <span className="mt-2 block">{help.why}</span>
        {help.example && (
          <span className="mt-3 block rounded-lg bg-paper p-3">
            <span className="font-medium text-ink">Example: </span>
            {help.example}
          </span>
        )}
      </span>
    </span>
  );
}
