import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type PriceAlertContent, type ReportEmailContent, LOGO_CID, alertHtml, alertSubject, alertText, emailHtml, emailSubject, emailText } from "./email-template";
import { env } from "./env";

/** The animated logo, sent inside the email. Without it the email still works and shows the name. */
async function logoAttachment() {
  try {
    const gif = await readFile(join(process.cwd(), "assets/email-logo.gif"));
    return [{ filename: "arthsetu.gif", content: gif.toString("base64"), content_type: "image/gif", content_id: LOGO_CID }];
  } catch (err) {
    console.error("email: logo not found", err);
    return [];
  }
}

type Email = { to: string; subject: string; html: string; text: string };

/**
 * Sends one email through Resend's REST API (plain fetch: one endpoint doesn't need an SDK).
 * Returns false instead of throwing, so a mail outage never loses the lead.
 */
async function send({ to, ...email }: Email): Promise<boolean> {
  const { RESEND_API_KEY, EMAIL_FROM } = env();
  if (!RESEND_API_KEY) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: EMAIL_FROM, to: [to], ...email, attachments: await logoAttachment() }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) console.error("email: Resend returned", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("email: send failed", err);
    return false;
  }
}

export function sendReportEmail({ to, ...content }: ReportEmailContent & { to: string }): Promise<boolean> {
  return send({ to, subject: emailSubject(content.report), html: emailHtml(content), text: emailText(content) });
}

export function sendPriceAlert({ to, ...content }: PriceAlertContent & { to: string }): Promise<boolean> {
  return send({ to, subject: alertSubject(content), html: alertHtml(content), text: alertText(content) });
}
