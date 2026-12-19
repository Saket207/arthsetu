import "server-only";
import { type Report, computeReport } from "../engine";
import { formatUsd } from "../format";
import { ReportId, type Workload } from "../schemas";
import { getReportInput } from "./db";

/**
 * Loads a saved workload and prices it with the current catalog.
 * Null when the id is malformed, unknown, or uses a model we no longer list.
 */
export async function loadReport(id: string): Promise<{ workload: Workload; report: Report; createdAt: string } | null> {
  if (!ReportId.safeParse(id).success) return null;
  const saved = await getReportInput(id);
  return saved ? { ...saved, report: computeReport(saved.workload) } : null;
}

/** The one-line summary used in page titles, share text and link previews. */
export function reportHeadline(r: Report): string {
  return r.verdict === "low"
    ? "This company already pays a fair price for AI"
    : `Save ${formatUsd(r.monthlySavings)} a month on AI`;
}
