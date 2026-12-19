import { InfoButton } from "@/components/ui/InfoButton";
import { LOW_SAVINGS_USD, METERLINE_DISCOUNT, type Report } from "@/lib/engine";
import { formatUsd } from "@/lib/format";

const DISCOUNT = `${METERLINE_DISCOUNT * 100}%`;

/** What we suggest next: Meterline when savings are big, plain honesty when they are small. */
export function Verdict({ report }: { report: Report }) {
  if (report.verdict === "high") {
    return (
      <section
        aria-labelledby="meterline"
        className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-meterline p-5 text-white sm:p-6"
      >
        <div className="max-w-2xl">
          <h2 id="meterline" className="text-xl font-semibold">
            Save {formatUsd(report.meterlineExtraMonthly)} more every month with Meterline
          </h2>
          <p className="mt-1 text-white/85">
            Meterline sells AI use {DISCOUNT} below the normal price, and sends each request to the cheapest model that
            can do the job. Your bill would go from {formatUsd(report.optimisedMonthly)} to{" "}
            {formatUsd(report.withMeterlineMonthly)} a month.
          </p>
        </div>
        <a href="#save-report" className="rounded-full bg-white px-5 py-2.5 font-semibold text-meterline hover:bg-meterline-soft">
          Book a call with Meterline
        </a>
      </section>
    );
  }
  if (report.verdict === "low") {
    return (
      <section aria-labelledby="efficient" className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 id="efficient" className="text-lg font-semibold">You don&apos;t need to change much</h2>
        <p className="mt-1 max-w-2xl text-muted">
          We found only {formatUsd(report.monthlySavings)} a month to save. That is
          {report.monthlySavings < LOW_SAVINGS_USD ? ` less than $${LOW_SAVINGS_USD}` : " less than 5% of your bill"}, so
          switching is probably not worth the work. AI prices change often. We can email you when a cheaper choice appears.
        </p>
        <a href="#save-report" className="mt-4 inline-block rounded-full bg-save px-4 py-2 font-medium text-white hover:bg-save-strong">
          Tell me when prices drop
        </a>
      </section>
    );
  }
  return (
    <section aria-labelledby="meterline-small" className="rounded-3xl border border-meterline/20 bg-meterline-soft p-5 sm:p-6">
      <div className="flex items-center gap-1.5">
        <h2 id="meterline-small" className="text-lg font-semibold">
          With Meterline: {formatUsd(report.withMeterlineMonthly)} a month
        </h2>
        <InfoButton topic="meterline" />
      </div>
      <p className="mt-1 text-muted">
        Meterline sells AI use {DISCOUNT} below the normal price. That would save you{" "}
        {formatUsd(report.meterlineExtraMonthly)} more every month. We don&apos;t include this in the numbers above.
      </p>
    </section>
  );
}
