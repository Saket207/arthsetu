import { LeadRequest } from "@/lib/schemas";
import { markLeadEmailed, saveLead } from "@/lib/server/db";
import { sendReportEmail } from "@/lib/server/email";
import { siteUrl } from "@/lib/server/env";
import { jsonError, rateLimit, readJson } from "@/lib/server/http";
import { loadReport } from "@/lib/server/reports";

const MAX_BODY_BYTES = 4_000;

/** Saves a lead against a report and emails the report. */
export async function POST(request: Request): Promise<Response> {
  try {
    const limited = await rateLimit(request, [
      { name: "leads-min", max: 3, windowSeconds: 60 },
      { name: "leads-day", max: 20, windowSeconds: 86_400 },
    ]);
    if (limited) return limited;

    const body = await readJson(request, LeadRequest, MAX_BODY_BYTES);
    if ("response" in body) return body.response;
    const lead = body.data;

    // Honeypot filled in: a bot. Pretend it worked so it doesn't learn to adapt.
    if (lead.website) return Response.json({ ok: true, emailSent: true });

    const saved = await loadReport(lead.reportId);
    if (!saved) return jsonError(404, "We can't find this report.");

    const leadId = await saveLead(lead);
    const emailSent = await sendReportEmail({
      to: lead.email,
      reportUrl: `${siteUrl()}/r/${lead.reportId}`,
      report: saved.report,
      wantsCall: lead.wantsCall,
      wantsPriceAlerts: lead.wantsPriceAlerts,
    });
    if (emailSent) await markLeadEmailed(leadId);

    return Response.json({ ok: true, emailSent }, { status: 201 });
  } catch (err) {
    console.error("POST /api/leads failed", err);
    return jsonError(503, "We could not save your details. Please try again in a minute.");
  }
}
