"use client";

/** Shown when the report can't be loaded (for example, the database is down). */
export default function ReportError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div role="alert" className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h1 className="text-2xl font-semibold">We can&apos;t open this report right now</h1>
        <p className="mt-2 text-muted">This is our problem, not yours. Please try again in a minute.</p>
        <button type="button" onClick={() => retry()} className="mt-5 rounded-lg bg-save px-5 py-2.5 font-medium text-white hover:bg-save-strong">
          Try again
        </button>
      </div>
    </div>
  );
}
