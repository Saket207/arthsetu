"use client";

import Image from "next/image";
import { useState } from "react";
import { InfoButton } from "@/components/ui/InfoButton";
import { Logo } from "@/components/ui/Logo";
import { useNow } from "@/components/ui/useNow";
import type { Report } from "@/lib/engine";
import { shareChannels } from "@/lib/share";
import { type ClockTimes, waitingLine } from "@/lib/waiting";

type Props = { report: Report; times: ClockTimes | null; url: string; /** The picture people see when the link is posted. */ cardSrc: string };

/** Everything needed to share the report: choose a place, change the text, see how it will look, and post it. */
export function ShareKit({ report, times, url, cardSrc }: Props) {
  const now = useNow(60_000);
  const waiting = report.verdict === "low" || now === null || !times ? null : waitingLine(report.monthlySavings, times, now);
  const channels = shareChannels(report, url, waiting);
  const [open, setOpen] = useState(0);
  const [edited, setEdited] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");
  const channel = channels[open];
  if (!channel) return null;
  const text = edited[open] ?? channel.text;
  const site = new URL(url);
  const widget = `<script src="${site.origin}/widget.js" async></script>`;

  async function copy(value: string, done: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(done);
    } catch {
      setMessage("Your browser did not let us copy. Please select the text and copy it yourself.");
    }
  }

  return (
    <div className="share">
      <div className="share-places" role="group" aria-label="Where do you want to share it?">
        {channels.map((c, i) => (
          <button key={c.name} type="button" aria-pressed={i === open} onClick={() => { setOpen(i); setMessage(""); }}>{c.name}</button>
        ))}
      </div>

      <div className="share-body">
        <div className="share-write">
          <label htmlFor="share-text">Your text for {channel.name}. You can change it.</label>
          <textarea id="share-text" rows={12} value={text} onChange={(e) => setEdited({ ...edited, [open]: e.target.value })} />
          <p>{channel.hint}</p>
          <div className="share-buttons">
            {channel.open && (
              <a className="btn btn-small" href={channel.open(text)} target="_blank" rel="noopener noreferrer" onClick={() => void copy(text, `Text copied. ${channel.hint}`)}>
                Open {channel.name}
              </a>
            )}
            <button type="button" className={channel.open ? "btn btn-small btn-light" : "btn btn-small"} onClick={() => void copy(text, "Text copied.")}>Copy text</button>
          </div>
        </div>

        {/* How the post will look. The card is the real picture that LinkedIn, X and WhatsApp load from the link. */}
        <div className="share-look" key={open}>
          <p className="share-look-title">How it will look <InfoButton topic="shareReport" /></p>
          <article>
            <header><span aria-hidden="true">You</span><p><b>Your name</b><small>{channel.name} · now</small></p></header>
            <p className="share-look-text">{text}</p>
            {/* Already a finished 1200x630 picture, so the image optimiser has nothing to add. */}
            <Image src={cardSrc} alt="Card with the savings in this report" width={1200} height={630} unoptimized />
            <footer>{site.host}</footer>
          </article>
        </div>
      </div>

      <ul className="share-more">
        <li><button type="button" onClick={() => void copy(url, "Link copied.")}><b>Copy the link</b><span>Anyone with the link can open the report. It never shows your email or company.</span></button></li>
        <li><a href={cardSrc} download="ai-savings.png"><b>Save the picture</b><span>A ready card with your saving, for slides and posts.</span></a></li>
        <li><a href="#story"><b>Save the video</b><span>The short story at the top of this page, as a video file.</span></a></li>
        <li><button type="button" onClick={() => window.print()}><b>Print or save as PDF</b><span>For a meeting, or for people who like paper.</span></button></li>
      </ul>

      <details className="share-widget">
        <summary><Logo size={34} /> Do you write a blog? Put the calculator in your post</summary>
        <p>Paste this line where the calculator should appear. Your readers can check their own AI bill there.</p>
        <code>{widget}</code>
        <button type="button" className="btn btn-small btn-light" onClick={() => void copy(widget, "Code copied. Paste it into your post.")}>Copy the code</button>
      </details>

      <p role="status" aria-live="polite" className="share-message">{message}</p>
    </div>
  );
}
