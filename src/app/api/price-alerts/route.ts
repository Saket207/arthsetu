import { timingSafeEqual } from "node:crypto";
import { computeReport } from "@/lib/engine";
import { savingsChanged } from "@/lib/price-alert";
import { getReportsWithOldPrices, updateReportNumbers } from "@/lib/server/db";
import { sendPriceAlert } from "@/lib/server/email";
import { env, siteUrl } from "@/lib/server/env";
import { jsonError } from "@/lib/server/http";
import { stopAlertsUrl } from "@/lib/server/stop-alerts";

/**
 * Vercel calls this once a week (vercel.json). It takes the reports that were saved with an
 * older price list, works them out again, and emails the people whose savings changed.
 */
export async function GET(request: Request): Promise<Response> {
  const { CRON_SECRET } = env();
  if (!CRON_SECRET || !isEqual(request.headers.get("authorization") ?? "", `Bearer ${CRON_SECRET}`)) {
    return jsonError(401, "Not allowed.");
  }

  try {
    const site = siteUrl();
    const saved = await getReportsWithOldPrices();
    let emailed = 0;
    for (const { id, workload, before, people } of saved) {
      // Null: the report uses a model that is no longer in our list.
      const report = workload && computeReport(workload);
      if (report && savingsChanged(before, report)) {
        for (const person of people) {
          const sent = await sendPriceAlert({ to: person.email, before, report, reportUrl: `${site}/r/${id}`, stopUrl: stopAlertsUrl(site, person.id) });
          if (sent) emailed++;
        }
      }
      // Written last. If this run stops in the middle, the next one goes on from here.
      await updateReportNumbers(id, report);
    }
    return Response.json({ ok: true, checked: saved.length, emailed });
  } catch (err) {
    console.error("GET /api/price-alerts failed", err);
    return jsonError(503, "The price check did not finish.");
  }
}

function isEqual(a: string, b: string): boolean {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}
