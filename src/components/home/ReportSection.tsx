import Image from "next/image";
import { Arrow } from "@/components/ui/Arrow";
import type { LineResult } from "@/lib/engine";
import { EXAMPLE_REPORT } from "@/lib/example";
import team from "@/images/team.jpg";
import { ExampleReport, type ReportJob } from "./ExampleReport";

/** One plain sentence about everything that changes besides the model. */
function noteFor(l: LineResult): string {
  const extra = [
    l.routedTo && `${Math.round(l.routingShare * 100)}% of the work is easy and goes to ${l.routedTo.name}`,
    l.levers.caching > 1 && "repeated text gets a lower price",
    l.levers.batch > 1 && "work that can wait runs at about half price",
  ].filter(Boolean);
  return extra.length > 0 ? `Also: ${extra.join(", and ")}.` : "It is still good enough for this job in public tests.";
}

export function ReportSection() {
  const r = EXAMPLE_REPORT;
  const jobs: ReportJob[] = r.lines.map((l) => ({
    name: l.line.name,
    today: l.currentMonthly,
    after: l.optimisedMonthly,
    from: { name: l.current.name, provider: l.current.provider },
    to: { name: l.recommended.name, provider: l.recommended.provider },
    note: noteFor(l),
  }));
  return (
    <section id="report" className="wrap section" aria-labelledby="report-title">
      <header className="head">
        <h2 id="report-title" className="display">A report your boss <em>can read.</em></h2>
        <p>Clear charts, plain words, and one link you can share. Switch between today and after, and watch the bill change.</p>
      </header>
      <div className="report-photo">
        <Image src={team} alt="Four colleagues looking at a laptop together" placeholder="blur" sizes="(min-width: 1290px) 1240px, 100vw" />
        <span className="report-stamp" aria-hidden="true">Example report</span>
      </div>
      <ExampleReport jobs={jobs} today={r.currentMonthly} after={r.optimisedMonthly} yearly={r.annualSavings} />
      <p className="report-more">
        <span className="fine">Made by our own calculator, with official prices. Amounts are rounded.</span>
        <a href="#estimate" className="btn btn-small">Make my own report <Arrow /></a>
      </p>
    </section>
  );
}
