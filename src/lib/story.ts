/**
 * Turns a report into a story: topics, the views inside them, and for each view the numbers
 * to draw plus three short sentences (the problem, the fix, what to do next).
 * Pure functions, no React, so the dashboard only draws and every sentence can be tested.
 */
import { PROVIDER_LABELS, type Provider } from "./catalog";
import { BILL_COLORS, JOB_COLORS, LEVER_COLORS, OTHER_JOBS_COLOR } from "./colors";
import type { LineResult, Report } from "./engine";
import { formatCount, formatUsd, lowerFirst } from "./format";
import type { HelpTopic } from "./help";
import { billSteps, changeFor, jobName, modelTotals, percentOf, providerTotals, readWriteSplit, spendShares, topActions } from "./insights";
import { LEVER_EXPLAINED, LEVER_LABELS, LEVER_SHORT_LABELS, TIER_LABELS } from "./labels";

export type Period = "month" | "year";

export type Row = {
  label: string;
  /** A few words next to the name. */
  detail?: string;
  provider?: Provider;
  value: number;
  /** Where the block starts, for charts whose blocks float. 0 when left out. */
  base?: number;
  /** An older value to show behind this one. */
  before?: number;
  color: string;
  /** One sentence, shown while the reader points at this row. */
  note: string;
};

export type View = {
  title: string;
  shape: "steps" | "ring" | "bars";
  /** The big number, and what it means. */
  label: string;
  total: number;
  rows: Row[];
  problem: string;
  fix: string;
  next: string;
  help: HelpTopic;
};

export type Topic = { title: string; question: string; views: View[] };

const CENT = 0.005;
const WEAK_COLOR = "#a39a88";
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (names: string[]) => names.join(names.length > 2 ? ", " : " and ");

/** Every topic with all its views. Amounts are for one month or one year. */
export function dashboardTopics(report: Report, period: Period = "month"): Topic[] {
  const times = period === "year" ? 12 : 1;
  const per = `a ${period}`;
  /** Money for the chosen period, for use inside a sentence. */
  const usd = (monthly: number) => formatUsd(monthly * times);

  const savings: Topic = { title: "Savings", question: "How much less can you pay?", views: [stepsView(), bestJobsView()] };
  const spending: Topic = {
    title: "Spending",
    question: "Where does the money go?",
    // With one job the ring would be one single piece.
    views: [...(report.lines.length > 1 ? [shareView()] : []), beforeAfterView(), readWriteView()],
  };
  const models: Topic = { title: "AI models", question: "Which model or company is best?", views: [companyView(), modelView()] };
  const jobs: Topic = { title: "Your jobs", question: "What should change in each job?", views: report.lines.map(jobView) };
  return report.monthlySavings > CENT ? [savings, spending, models, jobs] : [spending, models, jobs];

  function stepsView(): View {
    const steps = billSteps(report).filter((s) => s.saving > CENT);
    const biggest = steps.toSorted((a, b) => b.saving - a.saving)[0];
    return {
      title: "Step by step",
      shape: "steps",
      label: `You can save, ${per}`,
      total: report.monthlySavings * times,
      rows: [
        { label: "Today", value: report.currentMonthly * times, color: BILL_COLORS.today, note: `This is your bill today: ${usd(report.currentMonthly)} ${per}.` },
        ...steps.map((s) => ({
          label: LEVER_SHORT_LABELS[s.lever],
          value: s.saving * times,
          base: s.after * times,
          color: LEVER_COLORS[s.lever],
          note: `${LEVER_LABELS[s.lever]}. ${LEVER_EXPLAINED[s.lever]}`,
        })),
        { label: "New bill", value: report.optimisedMonthly * times, color: BILL_COLORS.optimised, note: `This is what is left to pay: ${usd(report.optimisedMonthly)} ${per}.` },
      ],
      problem: `You pay ${usd(report.currentMonthly)} ${per}. You don't need to spend ${usd(report.monthlySavings)} of it.`,
      fix: `${plural(steps.length, "change")} ${steps.length === 1 ? "brings" : "bring"} the bill down to ${usd(report.optimisedMonthly)}.${biggest ? ` The biggest one is “${LEVER_LABELS[biggest.lever]}”. It saves ${usd(biggest.saving)}.` : ""}`,
      next: "Start with the tallest block in the middle. Each block counts only the money left after the one before, so nothing is counted twice.",
      help: "chartSteps",
    };
  }

  function bestJobsView(): View {
    const actions = topActions(report, report.lines.length);
    const first = actions[0];
    const firstThree = actions.slice(0, 3).reduce((s, a) => s + a.saving, 0);
    return {
      title: "Best jobs to fix",
      shape: "bars",
      label: `You can save, ${per}`,
      total: report.monthlySavings * times,
      rows: actions.map((a) => ({
        label: a.job,
        value: a.saving * times,
        color: BILL_COLORS.keep,
        note: `${changeFor(a.line)}. This saves ${usd(a.saving)} ${per}.`,
      })),
      problem: "Your engineers don't have time to change everything. Not every change is worth their work.",
      fix: first ? `“${first.job}” gives the most money back: ${usd(first.saving)} ${per}. ${changeFor(first.line)}.` : "Your jobs already use good prices.",
      next:
        actions.length > 3
          ? `Do the first three jobs. They give you ${Math.round(percentOf(firstThree, report.monthlySavings))}% of all the savings. The others can wait.`
          : "Do the job at the top first, then go down the list.",
      help: "chartBestJobs",
    };
  }

  function shareView(): View {
    const shares = spendShares(report);
    const top = shares[0];
    const line = report.lines.find((l, i) => jobName(l, i) === top?.name);
    return {
      title: "Cost of each job",
      shape: "ring",
      label: `You pay today, ${per}`,
      total: report.currentMonthly * times,
      rows: shares.map((s, i) => ({
        label: s.name,
        detail: `${Math.round(s.percent)}%`,
        value: s.monthly * times,
        color: s.name === "Other jobs" ? OTHER_JOBS_COLOR.fill : (JOB_COLORS[i]?.fill ?? OTHER_JOBS_COLOR.fill),
        note: `“${s.name}” costs ${usd(s.monthly)} ${per}. That is ${Math.round(s.percent)}% of your bill.`,
      })),
      problem: top ? `“${top.name}” takes ${Math.round(top.percent)}% of your bill. That is ${usd(top.monthly)} ${per}.` : "",
      fix: line && line.currentMonthly - line.optimisedMonthly > CENT ? `The same job can cost ${usd(line.optimisedMonthly)}. ${changeFor(line)}.` : "This job already has a good price, so look at the next biggest piece.",
      next: "Look at the biggest piece first. A small change there saves more than a big change in a small piece.",
      help: "chartShare",
    };
  }

  function beforeAfterView(): View {
    const best = topActions(report, 1)[0];
    return {
      title: "Today and after",
      shape: "bars",
      label: `You could pay, ${per}`,
      total: report.optimisedMonthly * times,
      rows: report.lines.map((l, i) => ({
        label: jobName(l, i),
        value: l.optimisedMonthly * times,
        before: l.currentMonthly * times,
        color: BILL_COLORS.optimised,
        note: `“${jobName(l, i)}”: ${usd(l.currentMonthly)} today, ${usd(l.optimisedMonthly)} after the changes.`,
      })),
      problem: `Together, your jobs cost ${usd(report.currentMonthly)} ${per}. The striped bars show today's price of each job.`,
      fix: `After the changes they cost ${usd(report.optimisedMonthly)}. The blue bars show the new price.`,
      next: best ? `Look for a long striped bar with a short blue bar. “${best.job}” is the best example.` : "The bars are the same length, so there is nothing important to change.",
      help: "chartBeforeAfter",
    };
  }

  function readWriteView(): View {
    const parts = report.lines.map(readWriteSplit);
    const reading = parts.reduce((s, p) => s + p.reading, 0);
    const writing = parts.reduce((s, p) => s + p.writing, 0);
    const mostlyReading = reading >= writing;
    const share = Math.round(percentOf(Math.max(reading, writing), report.currentMonthly));
    return {
      title: "Reading or writing",
      shape: "ring",
      label: `You pay today, ${per}`,
      total: report.currentMonthly * times,
      rows: [
        { label: "Text the AI reads", detail: `${Math.round(percentOf(reading, report.currentMonthly))}%`, value: reading * times, color: "#2f55b5", note: "This is everything you send: instructions, questions and documents." },
        { label: "Text the AI writes", detail: `${Math.round(percentOf(writing, report.currentMonthly))}%`, value: writing * times, color: "#e07a35", note: "These are the answers. One word the AI writes costs more than one word it reads." },
      ],
      problem: `AI companies charge for the text the AI reads and for the text it writes. ${share}% of your bill is for ${mostlyReading ? "reading" : "writing"}.`,
      fix: mostlyReading ? "Send less text. Long instructions and full documents cost money every time." : "Ask for shorter answers. One line in your instructions is enough.",
      next: mostlyReading ? "Ask your engineers which parts of the instructions are still needed." : "Ask your engineers to set a maximum length for the answers.",
      help: "chartReadWrite",
    };
  }

  function companyView(): View {
    const totals = providerTotals(report).filter((t) => t.models.length > 0);
    const complete = totals.filter((t) => t.missing === 0);
    const best = complete[0];
    const jobsCount = report.lines.length;
    return {
      title: "Company by company",
      shape: "bars",
      label: best ? `Cheapest single company, ${per}` : `You pay today, ${per}`,
      total: (best?.monthly ?? report.currentMonthly) * times,
      rows: [
        { label: "You today", value: report.currentMonthly * times, color: BILL_COLORS.today, note: `This is your bill today: ${usd(report.currentMonthly)} ${per}.` },
        ...totals.map((t) => ({
          label: PROVIDER_LABELS[t.provider],
          detail: t.missing > 0 ? `can do ${jobsCount - t.missing} of ${jobsCount} jobs` : undefined,
          provider: t.provider,
          value: t.monthly * times,
          color: t.missing > 0 ? WEAK_COLOR : BILL_COLORS.optimised,
          note: `Uses ${list(t.models)}.${t.missing > 0 ? ` No model is good enough for ${plural(t.missing, "job")}, so this price is not complete.` : ""}`,
        })),
      ],
      problem: "Many AI companies means many accounts and many bills. But one company is not always the cheapest.",
      fix: best ? `If you want only one company, ${PROVIDER_LABELS[best.provider]} is the cheapest for all your jobs: ${usd(best.monthly)} ${per}.` : "No single company has a good enough model for all your jobs.",
      next: "Compare the blue bars with the red bar. Grey bars are companies that can't do all your jobs. These prices are before the other three ways to save.",
      help: "chartProviders",
    };
  }

  function modelView(): View {
    const totals = modelTotals(report).slice(0, 8);
    const best = totals.find((t) => t.missing === 0);
    const jobsCount = report.lines.length;
    return {
      title: "Model by model",
      shape: "bars",
      label: best ? `Cheapest single model, ${per}` : `You pay today, ${per}`,
      total: (best?.monthly ?? report.currentMonthly) * times,
      rows: totals.map((t) => ({
        label: t.model.name,
        detail: t.missing > 0 ? `good for ${jobsCount - t.missing} of ${jobsCount} jobs` : undefined,
        provider: t.model.provider,
        value: t.monthly * times,
        color: t.missing > 0 ? WEAK_COLOR : BILL_COLORS.optimised,
        note: `${t.model.name} would cost ${usd(t.monthly)} ${per} for all your jobs.${t.missing > 0 ? ` It is too weak for ${plural(t.missing, "job")}.` : " It is good enough for all of them."}`,
      })),
      problem: "One strong model for every job is easy to manage, but you pay the high price for easy work too.",
      fix: best ? `One model for everything: ${best.model.name} is the cheapest that is good enough, at ${usd(best.monthly)} ${per}.` : "No single model is good enough for all your jobs.",
      next: `Use a different model for each job. That costs ${usd(report.optimisedMonthly)} ${per} with all our changes.`,
      help: "chartModels",
    };
  }

  function jobView(l: LineResult, index: number): View {
    const name = jobName(l, index);
    const saving = Math.max(0, l.currentMonthly - l.optimisedMonthly);
    const options = l.options.filter((o) => o.model.id !== l.current.id);
    const worthIt = saving > CENT;
    return {
      title: name,
      shape: "bars",
      label: worthIt ? `This job can save, ${per}` : `This job costs, ${per}`,
      total: (worthIt ? saving : l.currentMonthly) * times,
      rows: [
        { label: l.current.name, detail: "today", provider: l.current.provider, value: l.currentMonthly * times, color: BILL_COLORS.today, note: `You use ${l.current.name} today. It costs ${usd(l.currentMonthly)} ${per}.` },
        ...options.map((o) => ({
          label: o.model.name,
          detail: `${TIER_LABELS[o.tier].toLowerCase()} quality`,
          provider: o.model.provider,
          value: o.monthlyCost * times,
          color: o.model.id === l.recommended.id ? BILL_COLORS.keep : "#a9bde8",
          note: o.tradeoff,
        })),
        ...(worthIt ? [{ label: "With all our changes", value: l.optimisedMonthly * times, color: BILL_COLORS.optimised, note: `${changeFor(l)}${l.routedTo ? `, and ${Math.round(l.routingShare * 100)}% of the work goes to ${l.routedTo.name}` : ""}.` }] : []),
      ],
      problem: `“${name}” runs ${formatCount(l.line.requestsPerMonth)} times a month on ${l.current.name}. It costs ${usd(l.currentMonthly)} ${per}.`,
      fix: l.reason,
      next: l.notes[0] ?? (worthIt ? `Try the new model on your own work for one week, then ${lowerFirst(changeFor(l)).replace(/^change from .+ to /, "move this job to ")}.` : "You don't need to do anything for this job."),
      help: "ourPick",
    };
  }
}
