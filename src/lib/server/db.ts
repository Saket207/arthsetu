import "server-only";
import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { CATALOG_VERSION } from "../catalog";
import type { Report } from "../engine";
import { Workload, type LeadRequest } from "../schemas";
import { env } from "./env";

let client: SupabaseClient | undefined;

/** Server-only client with the service role key. Throws if the database isn't configured. */
function db(): SupabaseClient {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = env();
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Database is not configured");
  client ??= createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** True if the caller is still under `limit` hits in the current window. */
export async function hitRateLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await db().rpc("hit_rate_limit", {
    p_bucket: bucket,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error(`rate limit check failed: ${error.message}`);
  return z.boolean().parse(data);
}

/** Atomically reserves `amountUsd` of today's LLM budget. False when the daily cap is hit. */
export async function reserveLlmBudget(amountUsd: number, capUsd: number): Promise<boolean> {
  const { data, error } = await db().rpc("reserve_llm_budget", { p_amount: amountUsd, p_cap: capUsd });
  if (error) throw new Error(`budget reservation failed: ${error.message}`);
  return z.boolean().parse(data);
}

/** Gives back the unused part of a reservation once the real cost is known. */
export async function releaseLlmBudget(amountUsd: number): Promise<void> {
  if (amountUsd <= 0) return;
  const { error } = await db().rpc("release_llm_budget", { p_amount: amountUsd });
  if (error) throw new Error(`budget release failed: ${error.message}`);
}

/** Short, unguessable, URL-safe id (64 random bits). */
function newReportId(): string {
  return randomBytes(8).toString("base64url");
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export async function saveReport(workload: Workload, report: Report): Promise<string> {
  const id = newReportId();
  const { error } = await db().from("reports").insert({
    id,
    catalog_version: CATALOG_VERSION,
    input: workload,
    current_monthly_usd: round2(report.currentMonthly),
    optimised_monthly_usd: round2(report.optimisedMonthly),
    monthly_savings_usd: round2(report.monthlySavings),
  });
  if (error) throw new Error(`saving report failed: ${error.message}`);
  return id;
}

const ReportRow = z.object({ input: Workload, created_at: z.string() });

/**
 * A saved workload, or null if there is no such report. Reports never change after they
 * are written, so the result is cached; the page recomputes costs with the current catalog.
 */
export async function getReportInput(id: string): Promise<{ workload: Workload; createdAt: string } | null> {
  "use cache";
  cacheLife("days");
  const { data, error } = await db().from("reports").select("input, created_at").eq("id", id).maybeSingle();
  if (error) throw new Error(`loading report failed: ${error.message}`);
  if (!data) return null;
  // Validate on the way out too: a report saved under an older catalog may name a model
  // we have since removed, and the page should say so rather than crash.
  const row = ReportRow.safeParse(data);
  return row.success ? { workload: row.data.input, createdAt: row.data.created_at } : null;
}

export async function saveLead(lead: LeadRequest): Promise<number> {
  const { data, error } = await db()
    .from("leads")
    .insert({
      report_id: lead.reportId,
      email: lead.email,
      company: lead.company || null,
      role: lead.role || null,
      spend_band: lead.spendBand ?? null,
      wants_call: lead.wantsCall,
      wants_price_alerts: lead.wantsPriceAlerts,
    })
    .select("id")
    .single();
  if (error) throw new Error(`saving lead failed: ${error.message}`);
  return z.object({ id: z.number() }).parse(data).id;
}

export async function markLeadEmailed(id: number): Promise<void> {
  const { error } = await db().from("leads").update({ email_sent: true }).eq("id", id);
  if (error) throw new Error(`updating lead failed: ${error.message}`);
}
