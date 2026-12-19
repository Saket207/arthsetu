import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

/** A signed key, so nobody can stop another person's emails by changing the number in the link. */
function keyFor(leadId: number): string {
  const { CRON_SECRET } = env();
  if (!CRON_SECRET) throw new Error("CRON_SECRET is not set");
  return createHmac("sha256", CRON_SECRET).update(`stop-alerts:${leadId}`).digest("base64url");
}

export function stopAlertsUrl(site: string, leadId: number): string {
  return `${site}/api/price-alerts/stop?lead=${leadId}&key=${keyFor(leadId)}`;
}

/** The lead number from a link we signed, or null. */
export function leadFromStopUrl(url: string): number | null {
  const query = new URL(url).searchParams;
  const leadId = Number(query.get("lead"));
  if (!Number.isSafeInteger(leadId) || leadId < 1) return null;
  const given = Buffer.from(query.get("key") ?? "");
  const expected = Buffer.from(keyFor(leadId));
  return given.length === expected.length && timingSafeEqual(given, expected) ? leadId : null;
}
