import { computeReport } from "@/lib/engine";
import { Workload } from "@/lib/schemas";
import { saveReport } from "@/lib/server/db";
import { jsonError, rateLimit, readJson } from "@/lib/server/http";

const MAX_BODY_BYTES = 16_000;

/** Validates a workload, computes the report on the server and saves it. Returns its id. */
export async function POST(request: Request): Promise<Response> {
  try {
    const limited = await rateLimit(request, [
      { name: "reports-min", max: 10, windowSeconds: 60 },
      { name: "reports-day", max: 200, windowSeconds: 86_400 },
    ]);
    if (limited) return limited;

    const body = await readJson(request, Workload, MAX_BODY_BYTES);
    if ("response" in body) return body.response;

    // Computed on the server, so the saved headline numbers can't be forged by the client.
    const report = computeReport(body.data);
    const id = await saveReport(body.data, report);
    return Response.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports failed", err);
    return jsonError(503, "We could not save your report right now.");
  }
}
