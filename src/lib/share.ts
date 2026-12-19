/** Ready-made posts and links for sharing a report. Plain URLs: no third-party scripts. */
import { MODELS, PROVIDERS } from "./catalog";
import type { Report } from "./engine";
import { formatUsd, lowerFirst } from "./format";
import { changeFor, percentOf, topActions } from "./insights";

const percentLess = (r: Report) => Math.round(percentOf(r.monthlySavings, r.currentMonthly));

/** Short enough for X (280 characters, and a link counts as 23). `waiting` is the line from the waiting clock. */
export function xPost(r: Report, waiting: string | null = null): string {
  if (r.verdict === "low") return "We checked our AI bill with Arthsetu. Good news: we already pay a fair price. ✅\n\nCheck yours for free 👇";
  return [
    `We could cut our AI bill by ${percentLess(r)}%. 🤯`,
    "",
    `💸 Today: ${formatUsd(r.currentMonthly)} a month`,
    `✅ After: ${formatUsd(r.optimisedMonthly)} a month`,
    `💰 That is ${formatUsd(r.annualSavings)} a year`,
    ...(waiting ? [`⏳ ${waiting}`] : []),
    "",
    "Check yours for free 👇",
  ].join("\n");
}

export function linkedInPost(r: Report, url: string, waiting: string | null = null): string {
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
    ...(waiting ? [`⏳ ${waiting}`] : []),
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

/** For a manager: the numbers first, then the decision we ask for. */
export function managerMessage(r: Report, url: string, waiting: string | null = null): string {
  if (r.verdict === "low") {
    return ["Hi,", "", `I checked what we pay for AI: ${formatUsd(r.currentMonthly)} a month. Good news: we already pay a fair price, so we don't need to change anything now.`, "", `The report: ${url}`].join("\n");
  }
  return [
    "Hi,",
    "",
    `I checked what we pay for AI. Today it is ${formatUsd(r.currentMonthly)} a month. We could pay ${formatUsd(r.optimisedMonthly)}, and keep ${formatUsd(r.annualSavings)} a year. This is an estimate, with official prices.`,
    ...(waiting ? [`${waiting}.`] : []),
    "",
    "What I suggest we change first:",
    ...topActions(r).map((a, i) => `${i + 1}. ${a.job}: ${lowerFirst(changeFor(a.line))}. Saves ${formatUsd(a.saving)} a month.`),
    "",
    "Can we test the first change for one week?",
    "",
    `The full report, with every number explained: ${url}`,
  ].join("\n");
}

export type ShareChannel = { name: string; hint: string; text: string; /** Opens the app with the text, when the app allows it. */ open?: (text: string) => string };

/** One ready text for each place people share a report. */
export function shareChannels(r: Report, url: string, waiting: string | null = null): ShareChannel[] {
  const subject = r.verdict === "low" ? "Our AI bill: we pay a fair price" : `We could save ${formatUsd(r.monthlySavings)} a month on AI`;
  return [
    { name: "LinkedIn", hint: "We copy your post. Paste it in the window that opens.", text: linkedInPost(r, url, waiting), open: () => linkedInShareUrl(url) },
    { name: "X", hint: "Opens X with your post ready.", text: xPost(r, waiting), open: (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { name: "WhatsApp", hint: "Opens WhatsApp. You choose who gets it.", text: `${xPost(r, waiting)}\n${url}`, open: (text) => `https://wa.me/?text=${encodeURIComponent(text)}` },
    { name: "Email", hint: "Opens your email app with a message for your manager.", text: managerMessage(r, url, waiting), open: (text) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` },
    { name: "Slack or Teams", hint: "Copy the message and paste it in your team's channel.", text: managerMessage(r, url, waiting) },
  ];
}
