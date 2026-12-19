import "server-only";
import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { CATALOG_VERSION } from "../catalog";
import type { Report } from "../engine";
import type { BillNumbers } from "../price-alert";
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

const numberColumns = (r: BillNumbers) => ({
  current_monthly_usd: round2(r.currentMonthly),
  optimised_monthly_usd: round2(r.optimisedMonthly),
  monthly_savings_usd: round2(r.monthlySavings),
});

export async function saveReport(workload: Workload, report: Report): Promise<string> {
  const id = newReportId();
  const { error } = await db().from("reports").insert({
    id,
    catalog_version: CATALOG_VERSION,
    input: workload,
    ...numberColumns(report),
  });
  if (error) throw new Error(`saving report failed: ${error.message}`);
  return id;
}

const ReportRow = z.object({ input: Workload, created_at: z.string() });

/**
 * A saved workload, or null if there is no such report. The workload never changes after it
 * is written, so the result is cached; the page recomputes costs with the current catalog.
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

const FixedRow = z.object({ fixed_at: z.string().nullable() });

/**
 * When the team said "we fixed it", or null. Not cached like the workload, because everyone
 * who opens the link must see the clock stop at once.
 */
export async function getReportFixed(id: string): Promise<{ fixedAt: string | null } | null> {
  const { data, error } = await db().from("reports").select("fixed_at").eq("id", id).maybeSingle();
  if (error) throw new Error(`loading the waiting clock failed: ${error.message}`);
  return data ? { fixedAt: FixedRow.parse(data).fixed_at } : null;
}

/** Stops or restarts the clock. Null if there is no such report. A second "fixed" keeps the first date. */
export async function setReportFixed(id: string, fixed: boolean): Promise<{ fixedAt: string | null } | null> {
  const update = db().from("reports").update({ fixed_at: fixed ? new Date().toISOString() : null }).eq("id", id);
  const { error } = await (fixed ? update.is("fixed_at", null) : update);
  if (error) throw new Error(`saving the waiting clock failed: ${error.message}`);
  return getReportFixed(id);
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

/** Enough for one weekly run, and below the daily limit of the free email plan. */
const REPORTS_PER_RUN = 40;

const AlertRow = z.object({
  id: z.string(),
  input: z.unknown(),
  current_monthly_usd: z.coerce.number(),
  optimised_monthly_usd: z.coerce.number(),
  monthly_savings_usd: z.coerce.number(),
  leads: z.array(z.object({ id: z.number(), email: z.string() })),
});

export type ReportToCheck = {
  id: string;
  workload: Workload | null;
  before: BillNumbers;
  people: { id: number; email: string }[];
};

/** Reports saved with an older price list, where somebody asked for price emails. */
export async function getReportsWithOldPrices(): Promise<ReportToCheck[]> {
  const { data, error } = await db()
    .from("reports")
    .select("id, input, current_monthly_usd, optimised_monthly_usd, monthly_savings_usd, leads!inner(id, email)")
    .eq("leads.wants_price_alerts", true)
    .neq("catalog_version", CATALOG_VERSION)
    .order("created_at")
    .limit(REPORTS_PER_RUN);
  if (error) throw new Error(`loading reports for price alerts failed: ${error.message}`);
  return z.array(AlertRow).parse(data).map((row) => ({
    id: row.id,
    workload: Workload.safeParse(row.input).data ?? null,
    before: { currentMonthly: row.current_monthly_usd, optimisedMonthly: row.optimised_monthly_usd, monthlySavings: row.monthly_savings_usd },
    // One person can save the same report twice. They get one email.
    people: [...new Map(row.leads.map((l) => [l.email.toLowerCase(), l])).values()],
  }));
}

/** Marks a report as checked with today's price list, and keeps the new numbers for the next check. */
export async function updateReportNumbers(id: string, numbers: BillNumbers | null): Promise<void> {
  const { error } = await db().from("reports").update({ catalog_version: CATALOG_VERSION, ...(numbers && numberColumns(numbers)) }).eq("id", id);
  if (error) throw new Error(`updating report failed: ${error.message}`);
}

/** Stops the price emails for this person on every report they saved. */
export async function stopPriceAlerts(leadId: number): Promise<void> {
  const { data, error } = await db().from("leads").select("email").eq("id", leadId).maybeSingle();
  if (error) throw new Error(`loading lead failed: ${error.message}`);
  if (!data) return;
  const { email } = z.object({ email: z.string() }).parse(data);
  const update = await db().from("leads").update({ wants_price_alerts: false }).eq("email", email);
  if (update.error) throw new Error(`stopping price alerts failed: ${update.error.message}`);
}
