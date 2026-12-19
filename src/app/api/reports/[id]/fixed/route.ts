import { FixedRequest, ReportId } from "@/lib/schemas";
import { setReportFixed } from "@/lib/server/db";
import { jsonError, rateLimit, readJson } from "@/lib/server/http";

const MAX_BODY_BYTES = 200;

/**
 * Stops the waiting clock of a report, or starts it again.
 * Reports have no owner and no login, so anyone with the secret link may press the button,
 * and anyone may undo it. Only this one date can change: never the numbers.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/reports/[id]/fixed">): Promise<Response> {
  try {
    const limited = await rateLimit(request, [
      { name: "fixed-min", max: 6, windowSeconds: 60 },
      { name: "fixed-day", max: 60, windowSeconds: 86_400 },
    ]);
    if (limited) return limited;

    const body = await readJson(request, FixedRequest, MAX_BODY_BYTES);
    if ("response" in body) return body.response;

    const id = ReportId.safeParse((await params).id);
    const saved = id.success ? await setReportFixed(id.data, body.data.fixed) : null;
    if (!saved) return jsonError(404, "We can't find this report.");
    return Response.json({ ok: true, fixedAt: saved.fixedAt });
  } catch (err) {
    console.error("POST /api/reports/[id]/fixed failed", err);
    return jsonError(503, "We could not save this right now. Please try again.");
  }
}
