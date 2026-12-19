import { CALCULATOR_KEYS, type CalculatorKey } from "@/lib/calculator";
import { Arrow } from "@/components/ui/Arrow";
import { MODELS } from "@/lib/catalog";
import { EXAMPLE_REPORT } from "@/lib/example";
import { formatWholeUsd } from "@/lib/format";
import { billSteps, percentOf } from "@/lib/insights";
import type { BillLine } from "./Calculator";
import { HeroScene } from "./HeroScene";

/** Short enough for the paper of the calculator. */
const PAPER_LABELS = { downgrade: "Cheaper model", routing: "Easy work", caching: "Repeated text", batch: "Run later" };

const isKey = (c: string): c is CalculatorKey => CALCULATOR_KEYS.some((k) => k === c);

export function Hero() {
  const r = EXAMPLE_REPORT;
  const today = Math.round(r.currentMonthly);
  const after = Math.round(r.optimisedMonthly);
  const bill: BillLine[] = [
    { label: "Today", amount: formatWholeUsd(today), kind: "total" },
    ...billSteps(r).map((s): BillLine => ({ label: PAPER_LABELS[s.lever], amount: `−${formatWholeUsd(s.saving).slice(1)}`, kind: "saving" })),
    { label: "New bill", amount: formatWholeUsd(after), kind: "result" },
  ];
  return (
    <section className="hero">
      <p className="hero-meaning">
        <span><b lang="sa">अर्थ</b> <i>arth</i> means money</span>
        <span aria-hidden="true">+</span>
        <span><b lang="sa">सेतु</b> <i>setu</i> means bridge</span>
      </p>
      <h1 className="display hero-title">
        <span>Stop paying</span> <em>too much for AI.</em>
      </h1>
      <p className="hero-sub">
        Arthsetu is your bridge to a smaller AI bill. We compare {MODELS.filter((m) => !m.legacy).length} AI models from six companies.
      </p>
      <div className="hero-buttons">
        <a href="#estimate" className="btn">Find my savings <Arrow /></a>
        <a href="#report" className="btn btn-light">See an example report</a>
      </div>
      <HeroScene
        bill={bill}
        demo={[...`${today}−${today - after}=`].filter(isKey)}
        savings={{ model: formatWholeUsd(r.levers.downgrade), easy: formatWholeUsd(r.levers.routing), repeated: formatWholeUsd(r.levers.caching) }}
        today={formatWholeUsd(today)}
        after={formatWholeUsd(after)}
        percentLess={Math.round(percentOf(r.monthlySavings, r.currentMonthly))}
      />
    </section>
  );
}
