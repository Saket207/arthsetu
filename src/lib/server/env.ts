import "server-only";
import { z } from "zod";

/**
 * Server environment, read lazily so a missing optional service (email, AI) degrades one
 * feature instead of crashing the build. Secrets never use the NEXT_PUBLIC_ prefix, so
 * Next.js never puts them in the client bundle.
 */
const Env = z.object({
  SUPABASE_URL: z.url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_MODEL: z.string().min(1).default("gemini-3.5-flash-lite"),
  AI_INTAKE_ENABLED: z.enum(["true", "false"]).default("true"),
  // Hard ceiling of $5/day from the brief: anything higher is clamped down.
  LLM_DAILY_BUDGET_USD: z.coerce.number().positive().default(4).transform((v) => Math.min(v, 5)),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).default("Arthsetu <onboarding@resend.dev>"),
  RATE_LIMIT_SALT: z.string().min(16).optional(),
  CRON_SECRET: z.string().min(16).optional(),
  SITE_URL: z.url().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().optional(),
});
export type Env = z.infer<typeof Env>;

let cached: Env | undefined;

export function env(): Env {
  // Empty strings from .env files mean "not set".
  const raw = Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== ""));
  cached ??= Env.parse(raw);
  return cached;
}

/** Absolute site URL, for links in emails and Open Graph tags. */
export function siteUrl(): string {
  const e = env();
  if (e.SITE_URL) return e.SITE_URL.replace(/\/$/, "");
  if (e.VERCEL_PROJECT_PRODUCTION_URL) return `https://${e.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
