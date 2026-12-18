import "server-only";
import { createHash } from "node:crypto";
import type { z } from "zod";
import { hitRateLimit } from "./db";
import { env } from "./env";

export function jsonError(status: number, message: string, headers?: HeadersInit): Response {
  return Response.json({ ok: false, message }, { status, headers });
}

/**
 * The caller's IP as a salted hash: enough to rate-limit, useless if the table leaks.
 * On Vercel, x-forwarded-for is set by the platform, so the first entry is the client.
 */
function ipHash(request: Request): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const salt = env().RATE_LIMIT_SALT;
  if (!salt && process.env.NODE_ENV === "production") throw new Error("RATE_LIMIT_SALT is not set");
  return createHash("sha256").update(`${salt ?? "local-dev"}:${ip}`).digest("base64url").slice(0, 22);
}

export type Limit = { name: string; max: number; windowSeconds: number };

/** Applies each limit in order. Returns a 429 response if any is exceeded, else null. */
export async function rateLimit(request: Request, limits: Limit[]): Promise<Response | null> {
  const who = ipHash(request);
  for (const l of limits) {
    const allowed = await hitRateLimit(`${l.name}:${who}`, l.max, l.windowSeconds);
    if (!allowed) {
      return jsonError(429, "Too many requests. Please wait a little and try again.", {
        "Retry-After": String(l.windowSeconds),
      });
    }
  }
  return null;
}

/**
 * Reads a JSON body with a hard size limit, then validates it.
 * Returns the parsed data, or a ready-made 4xx response.
 */
export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T,
  maxBytes: number,
): Promise<{ data: z.infer<T> } | { response: Response }> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) return { response: jsonError(413, "Request is too large.") };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { response: jsonError(413, "Request is too large.") };
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return { response: jsonError(400, "Request body must be JSON.") };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return { response: jsonError(400, "Some fields are missing or invalid.") };
  return { data: parsed.data };
}
