import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ReportView } from "@/components/report/ReportView";
import { Logo } from "@/components/ui/Logo";
import { formatUsd } from "@/lib/format";
import { getReportFixed } from "@/lib/server/db";
import { siteUrl } from "@/lib/server/env";
import { loadReport, reportHeadline } from "@/lib/server/reports";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const loaded = await loadReport(id);
  // Reports are public but unlisted: shareable by link, kept out of search results.
  const robots = { index: false, follow: false };
  if (!loaded) return { title: "Report not found", robots };
  const r = loaded.report;
  const title = reportHeadline(r);
  const description = `AI bill: from ${formatUsd(r.currentMonthly)} to ${formatUsd(r.optimisedMonthly)} a month for ${r.lines.length} ${r.lines.length === 1 ? "job" : "jobs"}. Official prices. Check your own bill for free.`;
  return {
    title,
    description,
    robots,
    alternates: { canonical: `/r/${id}` },
    openGraph: { title, description, url: `/r/${id}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function ReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <div className="wrap pb-16 pt-4">
      <Suspense fallback={<ReportSkeleton />}>
        <ReportContent params={params} />
      </Suspense>
    </div>
  );
}

async function ReportContent({ params }: Pick<PageProps<"/r/[id]">, "params">) {
  const { id } = await params;
  const loaded = await loadReport(id);
  if (!loaded) {
    return (
      <div className="rounded-3xl border border-line bg-surface p-8 text-center">
        <h1 className="text-2xl font-semibold">We can&apos;t find this report</h1>
        <p className="mt-2 text-muted">The link may have a typing mistake, or the report uses an AI model we no longer list.</p>
        <Link href="/#estimate" className="btn btn-small mt-5">
          Make a new report
        </Link>
      </div>
    );
  }
  const date = new Date(loaded.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const saved = {
    id,
    url: `${siteUrl()}/r/${id}`,
    date,
    startedAt: Date.parse(loaded.createdAt),
    fixedAt: readFixedAt(id), // not awaited: the report shows at once, and this answer follows
  };
  return <ReportView workload={loaded.workload} saved={saved} />;
}

/** When the team stopped the waiting clock. The clock is an extra: if this fails, it just runs. */
async function readFixedAt(id: string): Promise<number | null> {
  await connection(); // everyone must see the newest answer, so this is never prerendered
  try {
    const status = await getReportFixed(id);
    return status?.fixedAt ? Date.parse(status.fixedAt) : null;
  } catch (err) {
    console.error("report page: waiting clock", err);
    return null;
  }
}

/** At least as tall as the screen, so the footer does not jump when the report arrives. */
function ReportSkeleton() {
  return (
    <div role="status" className="grid min-h-dvh content-start justify-items-center gap-8 pt-24">
      <Logo size={96} loop />
      <p className="text-lg text-muted">Opening your report…</p>
    </div>
  );
}
