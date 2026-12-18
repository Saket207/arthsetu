/** Ready-made posts and links for sharing a report. Plain URLs: no third-party scripts. */
import { MODELS, PROVIDERS } from "./catalog";
import type { Report } from "./engine";
import { formatUsd, lowerFirst } from "./format";
import { changeFor, percentOf, topActions } from "./insights";

const percentLess = (r: Report) => Math.round(percentOf(r.monthlySavings, r.currentMonthly));

/** Short enough for X (280 characters, and a link counts as 23). */
export function xPost(r: Report): string {
  if (r.verdict === "low") return "We checked our AI bill with Arthsetu. Good news: we already pay a fair price. ✅\n\nCheck yours for free 👇";
  return [
    `We could cut our AI bill by ${percentLess(r)}%. 🤯`,
    "",
    `💸 Today: ${formatUsd(r.currentMonthly)} a month`,
    `✅ After: ${formatUsd(r.optimisedMonthly)} a month`,
    `💰 That is ${formatUsd(r.annualSavings)} a year`,
    "",
    "Check yours for free 👇",
  ].join("\n");
}

export function linkedInPost(r: Report, url: string): string {
  const models = MODELS.filter((m) => !m.legacy).length;
  const about = `Arthsetu compared ${models} AI models from ${PROVIDERS.length} providers, using official prices. These are estimates, and the check is free.`;
  if (r.verdict === "low") {
    return ["We checked what our company pays for AI.", "", "✅ Good news: we already pay a fair price.", "", about, "", `👉 See the report: ${url}`, "", "#AI #CostSavings"].join("\n");
  }
  return [
    `We checked what our company pays for AI. We could pay ${percentLess(r)}% less.`,
    "",
    `💸 Today: ${formatUsd(r.currentMonthly)} a month`,
    `✅ After the changes: ${formatUsd(r.optimisedMonthly)} a month`,
    `💰 Saved: ${formatUsd(r.annualSavings)} a year`,
    "",
    "What we would change first:",
    ...topActions(r).map((a, i) => `${i + 1}. ${a.job}: ${lowerFirst(changeFor(a.line))} (saves ${formatUsd(a.saving)} a month)`),
    "",
    about,
    "",
    `👉 See the full report: ${url}`,
    "",
    "#AI #CostSavings #Startups",
  ].join("\n");
}

export const xShareUrl = (r: Report, url: string) =>
  `https://x.com/intent/post?text=${encodeURIComponent(xPost(r))}&url=${encodeURIComponent(url)}`;

/** LinkedIn takes only a link and builds the card from the page. The text has to be pasted. */
export const linkedInShareUrl = (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

export const whatsAppShareUrl = (r: Report, url: string) => `https://wa.me/?text=${encodeURIComponent(`${xPost(r)}\n${url}`)}`;
