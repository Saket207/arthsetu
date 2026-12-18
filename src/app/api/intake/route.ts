import { IntakeRequest } from "@/lib/schemas";
import { extractWorkload } from "@/lib/server/gemini";
import { jsonError, rateLimit, readJson } from "@/lib/server/http";

const MAX_BODY_BYTES = 8_000; // 2,000 characters can be up to 8,000 bytes in UTF-8.

/** Plain-English description in, form lines out. Failures return ok:false with a message. */
export async function POST(request: Request): Promise<Response> {
  try {
    const limited = await rateLimit(request, [
      { name: "intake-min", max: 4, windowSeconds: 60 },
      { name: "intake-day", max: 25, windowSeconds: 86_400 },
    ]);
    if (limited) return limited;
  } catch (err) {
    console.error("POST /api/intake rate limit failed", err);
    return jsonError(503, "Our AI helper is not available right now. Please fill in the form below yourself.");
  }

  const body = await readJson(request, IntakeRequest, MAX_BODY_BYTES);
  if ("response" in body) return body.response;

  const result = await extractWorkload(body.data.description);
  return Response.json(result);
}
