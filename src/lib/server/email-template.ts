import "server-only";
import { BILL_COLORS, LEVER_COLORS } from "../colors";
import { LEVERS, METERLINE_DISCOUNT, type Report } from "../engine";
import { formatUsd } from "../format";
import type { BillNumbers } from "../price-alert";
import { changeFor, jobName, percentOf, topActions } from "../insights";
import { LEVER_EXPLAINED, LEVER_LABELS } from "../labels";
import { costPerDay } from "../waiting";
import { linkedInShareUrl, xShareUrl } from "../share";

export type ReportEmailContent = {
  report: Report;
  reportUrl: string;
  wantsCall: boolean;
  wantsPriceAlerts: boolean;
};

/** The logo travels inside the email, so it shows even where web images are blocked. */
export const LOGO_CID = "arthsetu-logo";

const INK = "#1a1a1d";
const MUTED = "#655f53";
const LINE = "#e0d7c4";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const CENT = 0.005;

/** Job names are typed by visitors, so every value that goes into the HTML is escaped. */
const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const usd = (n: number) => esc(formatUsd(Math.max(0, n)));

export function emailSubject(r: Report): string {
  return r.verdict === "low" ? "Your AI cost report: you already pay a fair price" : `You could save ${formatUsd(r.monthlySavings)} a month on AI`;
}

function nextSteps(c: ReportEmailContent): string[] {
  return [
    c.wantsCall ? "You asked for a call with Meterline. They will write to this email address to find a time." : "",
    c.wantsPriceAlerts ? "We will email you when prices change for the AI models you use." : "",
  ].filter(Boolean);
}

/** The plain version, for email apps that don't show HTML. */
export function emailText(c: ReportEmailContent): string {
  const r = c.report;
  return [
    emailSubject(r),
    "",
    `You pay today: ${formatUsd(r.currentMonthly)} a month`,
    `You could pay: ${formatUsd(r.optimisedMonthly)} a month`,
    `You save: ${formatUsd(r.monthlySavings)} a month, ${formatUsd(r.annualSavings)} a year`,
    ...(r.verdict === "low" ? [] : [`Every day of waiting costs about ${formatUsd(costPerDay(r.monthlySavings))}`]),
    "",
    ...(r.verdict === "low" ? [] : ["What to do first:", ...topActions(r).map((a, i) => `${i + 1}. ${a.job}: ${changeFor(a.line)}. Saves ${formatUsd(a.saving)} a month.`), ""]),
    `Open your full report: ${c.reportUrl}`,
    "",
    ...nextSteps(c),
    "These are estimates. They use official prices and the numbers you gave.",
    "Arthsetu, a free tool from Meterline. You got this email because you asked for your report.",
  ].join("\n");
}

/**
 * The designed version. Email apps understand only old HTML: tables for layout, styles on
 * each element, no scripts and no SVG. The bars are table cells with a darker edge, so they
 * look solid in every app. The <style> part only adds extras: phone layout and animation.
 */
export function emailHtml(c: ReportEmailContent): string {
  const r = c.report;
  const low = r.verdict === "low";
  const url = esc(c.reportUrl);
  const percentLess = Math.round(percentOf(r.monthlySavings, r.currentMonthly));
  const rows = `${header(r, percentLess)}
<tr><td class="pad" style="padding:28px 32px 4px">${tiles(r)}${low ? "" : waitingNote(r, url)}</td></tr>
${section("Today and after", "Your AI bill for one month", bar("Today", r.currentMonthly, r.currentMonthly, BILL_COLORS.today) + bar("After the changes", r.optimisedMonthly, r.currentMonthly, BILL_COLORS.optimised))}
${low ? "" : section("What to do first", "The biggest savings come first", actions(r))}
${low ? "" : section("Where the savings come from", "Each change takes a piece off the bill", levers(r))}
${section("Each job", "What you pay now and what you could pay", jobs(r))}
<tr><td class="pad" align="center" style="padding:30px 32px 6px">${button(url, "Open my full report", "#1f3c88", "#172e6b")}
<p style="margin:14px 0 0;font-size:14px;color:${MUTED}">A short video of your bill, the next 12 months, and a plan you can change</p></td></tr>
${low ? "" : meterline(r, url)}
${steps(c)}
<tr><td class="pad" align="center" style="padding:28px 32px 30px">
<p style="margin:0 0 12px;font-size:15px;font-weight:600">Share it with your team</p>
${smallButton(esc(linkedInShareUrl(c.reportUrl)), "LinkedIn", "#0a66c2")} ${smallButton(esc(xShareUrl(r, c.reportUrl)), "Post on X", "#000000")}
</td></tr>`;
  return shell(
    emailSubject(r),
    `From ${usd(r.currentMonthly)} to ${usd(r.optimisedMonthly)} a month. See what to change first.`,
    rows,
    `You got this email because you asked for your report.<br>
These are estimates. They use official prices and the numbers you gave. Anyone with the report link can open it, but they can't see your email or company.`,
  );
}

/** The page around every email: the cream ground, the white card and the small print. */
function shell(title: string, preview: string, rows: string, smallPrint: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<style>
@media (max-width:600px){.tile{display:block!important;width:auto!important;margin-bottom:10px}.pad{padding-left:20px!important;padding-right:20px!important}.hero{font-size:44px!important}}
@media (prefers-reduced-motion:no-preference){
@keyframes grow{from{transform:scaleX(0)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
.grow{animation:grow 1.1s cubic-bezier(.2,.8,.2,1) both;transform-origin:0 50%}
.rise{animation:rise .8s ease-out both}}
</style>
</head>
<body style="margin:0;padding:0;background:#ede5d4;font-family:${FONT};color:${INK}">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ede5d4"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden">
${rows}
<tr><td class="pad" bgcolor="#f6f1e6" style="padding:22px 32px;font-size:13px;line-height:1.55;color:${MUTED}">
<strong style="color:${INK}">Arthsetu</strong>, a free tool from Meterline. ${smallPrint}
</td></tr>
</table></td></tr></table>
</body></html>`;
}

function header(r: Report, percentLess: number): string {
  return r.verdict === "low"
    ? banner("Your AI cost report", "Good news", "You already pay a fair price", `We found only ${usd(r.monthlySavings)} a month to save.`, 34)
    : banner("Your AI cost report", "You could save", usd(r.monthlySavings), `every month on AI. That is <strong style="color:#ffffff">${percentLess}% less</strong>.`, 58);
}

function banner(kind: string, lead: string, big: string, note: string, size: number): string {
  return `<tr><td class="pad" align="center" bgcolor="${INK}" style="padding:30px 32px 36px;background:${INK};color:#ffffff">
<img src="cid:${LOGO_CID}" width="96" height="96" alt="Arthsetu" style="display:block;border:0;color:#ffffff;font-size:18px;font-weight:700">
<p style="margin:6px 0 0;font-size:14px;letter-spacing:.04em;color:#d8d2c5">Arthsetu · ${kind}</p>
<div class="rise">
<p style="margin:22px 0 0;font-size:18px;color:#efe9dc">${lead}</p>
<p class="hero" style="margin:4px 0 0;font-size:${size}px;line-height:1.1;font-weight:800;color:#ffc24d">${big}</p>
<p style="margin:8px 0 0;font-size:18px;color:#efe9dc">${note}</p>
</div></td></tr>
<tr><td style="font-size:0;line-height:0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${[BILL_COLORS.today, ...LEVERS.map((l) => LEVER_COLORS[l]), BILL_COLORS.keep, BILL_COLORS.optimised].map((c) => `<td height="6" bgcolor="${c}"></td>`).join("")}</tr></table></td></tr>`;
}

function waitingNote(r: Report, url: string): string {
  return `<p style="margin:16px 0 0;padding:14px 16px;border-radius:14px;background:${INK};color:#ffffff;font-size:15px;line-height:1.5">Every day of waiting costs about <strong style="color:#ffc24d">${usd(costPerDay(r.monthlySavings))}</strong>. <a href="${url}#waiting" style="color:#ffc24d">See your waiting clock</a></p>`;
}

function tiles(r: Report): string {
  const tile = (label: string, value: string, note: string, color: string, soft: string) =>
    `<td class="tile" width="33%" valign="top" bgcolor="${soft}" style="padding:14px;border-radius:14px;border-bottom:5px solid ${color}">
<div style="font-size:13px;color:${MUTED}">${label}</div><div style="margin:3px 0;font-size:22px;font-weight:800">${value}</div><div style="font-size:12px;color:${MUTED}">${note}</div></td>`;
  const gap = `<td class="tile" width="10" style="font-size:0;line-height:0">&nbsp;</td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${[
    tile("You pay today", usd(r.currentMonthly), "every month", BILL_COLORS.today, "#f8e4de"),
    tile("You could pay", usd(r.optimisedMonthly), "every month", BILL_COLORS.optimised, "#e4e8f2"),
    tile("You save", usd(r.annualSavings), "every year", BILL_COLORS.keep, "#fdf0d2"),
  ].join(gap)}</tr></table>`;
}

function section(title: string, note: string, body: string): string {
  return `<tr><td class="pad" style="padding:26px 32px 0"><h2 style="margin:0;font-size:20px;line-height:1.3">${title}</h2>
<p style="margin:2px 0 14px;font-size:14px;color:${MUTED}">${note}</p>${body}</td></tr>`;
}

/** One bar. The front has the true length; the darker edge makes it look solid. */
function bar(label: string, value: number, longest: number, color: string): string {
  const width = value > CENT ? Math.max(1, Math.round(percentOf(value, longest))) : 0;
  const rest = width < 100 ? `<td width="${100 - width}%" style="font-size:0">&nbsp;</td>` : "";
  const filled = width > 0 ? `<td width="${width}%"><div class="grow" style="height:20px;background:${color};border-right:5px solid rgba(0,0,0,.3);border-bottom:5px solid rgba(0,0,0,.2);border-radius:3px;font-size:0">&nbsp;</div></td>` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px"><tr>
<td style="padding-bottom:5px;font-size:15px">${label}</td><td align="right" style="padding-bottom:5px;font-size:15px;font-weight:700">${usd(value)}</td></tr>
<tr><td colspan="2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${filled}${rest}</tr></table></td></tr></table>`;
}

function actions(r: Report): string {
  return topActions(r)
    .map(
      (a, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;border:1px solid ${LINE};border-radius:14px"><tr>
<td width="34" valign="top" style="padding:14px 0 14px 14px"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:${BILL_COLORS.today};color:#ffffff;text-align:center;font-weight:700;font-size:15px">${i + 1}</div></td>
<td style="padding:14px 12px"><div style="font-size:16px;font-weight:700">${esc(a.job)}</div><div style="margin-top:2px;font-size:14px;line-height:1.45;color:${MUTED}">${esc(changeFor(a.line))}</div></td>
<td align="right" valign="top" style="padding:14px 14px 14px 0;white-space:nowrap"><div style="font-size:16px;font-weight:800;color:#1f3c88">${usd(a.saving)}</div><div style="font-size:12px;color:${MUTED}">saved a month</div></td></tr></table>`,
    )
    .join("");
}

function levers(r: Report): string {
  return LEVERS.filter((l) => r.levers[l] > CENT)
    .map((l) => `${bar(LEVER_LABELS[l], r.levers[l], r.monthlySavings, LEVER_COLORS[l])}<p style="margin:-6px 0 18px;font-size:13px;line-height:1.5;color:${MUTED}">${LEVER_EXPLAINED[l]}</p>`)
    .join("");
}

function jobs(r: Report): string {
  const cell = `padding:11px 6px;border-bottom:1px solid ${LINE};font-size:14px`;
  const rows = r.lines.map(
    (l, i) => `<tr><td style="${cell};padding-left:0"><strong>${esc(jobName(l, i))}</strong><br><span style="font-size:13px;color:${MUTED}">${esc(l.current.name)}${l.recommended.id === l.current.id ? "" : ` → ${esc(l.recommended.name)}`}</span></td>
<td align="right" style="${cell};color:${MUTED}">${usd(l.currentMonthly)}</td><td align="right" style="${cell};padding-right:0;font-weight:800;color:#1f3c88">${usd(l.optimisedMonthly)}</td></tr>`,
  );
  const head = `padding:0 6px 6px;font-size:13px;font-weight:400;color:${MUTED}`;
  return `<table width="100%" cellpadding="0" cellspacing="0"><tr><th align="left" style="${head};padding-left:0">Job</th><th align="right" style="${head}">Today</th><th align="right" style="${head};padding-right:0">After</th></tr>${rows.join("")}</table>`;
}

function meterline(r: Report, url: string): string {
  return `<tr><td class="pad" style="padding:26px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#6d2f4f" style="background:#6d2f4f;border-radius:16px"><tr><td style="padding:22px;color:#ffffff">
<div style="font-size:18px;font-weight:700">Save ${usd(r.meterlineExtraMonthly)} more every month with Meterline</div>
<p style="margin:6px 0 16px;font-size:14px;line-height:1.5;color:#f7ebee">Meterline sells AI use ${METERLINE_DISCOUNT * 100}% below the normal price. Your bill would go down to ${usd(r.withMeterlineMonthly)} a month. This is not included in the numbers above.</p>
<a href="${url}#save-report" style="display:inline-block;background:#ffffff;color:#6d2f4f;padding:10px 18px;border-radius:9px;font-size:14px;font-weight:700;text-decoration:none">Book a call with Meterline</a></td></tr></table></td></tr>`;
}

function steps(c: ReportEmailContent): string {
  const items = nextSteps(c);
  if (items.length === 0) return "";
  return `<tr><td class="pad" style="padding:22px 32px 0"><div style="padding:14px 16px;border-left:5px solid ${BILL_COLORS.optimised};background:#e4e8f2;border-radius:8px;font-size:14px;line-height:1.5"><strong>What happens next</strong><br>${items.join("<br>")}</div></td></tr>`;
}

const button = (href: string, label: string, color: string, edge: string) =>
  `<a href="${href}" style="display:inline-block;background:${color};color:#ffffff;padding:15px 34px;border-radius:12px;border-bottom:5px solid ${edge};font-size:18px;font-weight:700;text-decoration:none">${label}</a>`;

const smallButton = (href: string, label: string, color: string) =>
  `<a href="${href}" style="display:inline-block;margin:3px;background:${color};color:#ffffff;padding:10px 20px;border-radius:9px;font-size:14px;font-weight:700;text-decoration:none">${label}</a>`;

// --- price-change email ----------------------------------------------------------------

export type PriceAlertContent = { before: BillNumbers; report: Report; reportUrl: string; stopUrl: string };

const goesUp = (c: PriceAlertContent) => c.report.monthlySavings > c.before.monthlySavings;

export function alertSubject(c: PriceAlertContent): string {
  return `AI prices changed: you could now save ${formatUsd(c.report.monthlySavings)} a month`;
}

export function alertText(c: PriceAlertContent): string {
  return [
    alertSubject(c),
    "",
    `Saving before: ${formatUsd(c.before.monthlySavings)} a month`,
    `Saving now: ${formatUsd(c.report.monthlySavings)} a month`,
    `Your bill after the changes: ${formatUsd(c.report.optimisedMonthly)} a month`,
    "",
    `Open your report with the new prices: ${c.reportUrl}`,
    "",
    `Stop these emails: ${c.stopUrl}`,
  ].join("\n");
}

export function alertHtml(c: PriceAlertContent): string {
  const longest = Math.max(c.before.monthlySavings, c.report.monthlySavings);
  const difference = usd(Math.abs(c.report.monthlySavings - c.before.monthlySavings));
  const rows = `${banner("AI prices changed", "You could now save", usd(c.report.monthlySavings), `every month. That is ${difference} ${goesUp(c) ? "more" : "less"} than before.`, 58)}
${section("Your saving, before and now", "For one month, with the same jobs", bar("Before", c.before.monthlySavings, longest, BILL_COLORS.today) + bar("Now", c.report.monthlySavings, longest, BILL_COLORS.optimised))}
${c.report.verdict === "low" ? "" : section("What to do first", "The biggest savings come first", actions(c.report))}
<tr><td class="pad" align="center" style="padding:30px 32px 30px">${button(esc(c.reportUrl), "Open my report", "#1f3c88", "#172e6b")}</td></tr>`;
  return shell(
    alertSubject(c),
    `Before: ${usd(c.before.monthlySavings)} a month. Now: ${usd(c.report.monthlySavings)} a month.`,
    rows,
    `You got this email because you asked us to tell you when prices change. <a href="${esc(c.stopUrl)}" style="color:${MUTED}">Stop these emails</a>.`,
  );
}
