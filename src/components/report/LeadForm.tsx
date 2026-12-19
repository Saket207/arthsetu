"use client";

import { useId, useState } from "react";
import { InfoButton } from "@/components/ui/InfoButton";
import type { Verdict } from "@/lib/engine";
import { SPEND_BAND_LABELS } from "@/lib/labels";
import { SPEND_BANDS } from "@/lib/schemas";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; emailSent: boolean } | { kind: "error"; message: string };

const HEADINGS: Record<Verdict, { title: string; body: string; button: string }> = {
  high: {
    title: "Get this report by email",
    body: "We will send you the link. Tick the box below if you want a call with Meterline.",
    button: "Email me the report",
  },
  medium: {
    title: "Get this report by email",
    body: "We will send you the link, so you can open it again or share it with your team.",
    button: "Email me the report",
  },
  low: {
    title: "Tell me when AI prices drop",
    body: "We will send you this report now, and write again if a new price can save you money.",
    button: "Keep me updated",
  },
};

export function LeadForm({ reportId, verdict }: { reportId: string; verdict: Verdict }) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const copy = HEADINGS[verdict];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => {
      const v = form.get(name);
      return typeof v === "string" && v.trim() ? v.trim() : undefined;
    };
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          email: text("email"),
          company: text("company"),
          role: text("role"),
          spendBand: text("spendBand"),
          wantsCall: form.get("wantsCall") === "on",
          wantsPriceAlerts: form.get("wantsPriceAlerts") === "on",
          website: text("extra-note"),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const body: unknown = await res.json().catch(() => null);
      if (res.ok) {
        const emailSent = typeof body === "object" && body !== null && "emailSent" in body && body.emailSent === true;
        setStatus({ kind: "done", emailSent });
        return;
      }
      const message =
        typeof body === "object" && body !== null && "message" in body && typeof body.message === "string"
          ? body.message
          : "Something went wrong. Please try again.";
      setStatus({ kind: "error", message });
    } catch {
      setStatus({ kind: "error", message: "We could not connect. Please check your internet and try again." });
    }
  }

  return (
    <section id="save-report" aria-labelledby={`${id}-title`} className="scroll-mt-6 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <h2 id={`${id}-title`} className="flex items-center gap-1.5 text-lg font-semibold">{copy.title} <InfoButton topic="emailReport" /></h2>
      <p className="mt-1 text-sm text-muted">{copy.body}</p>

      {status.kind === "done" ? (
        <p role="status" className="mt-4 rounded-lg bg-save-soft p-4 text-save-strong">
          {status.emailSent
            ? "Done! Please check your inbox. If you can't see our email, look in the spam folder."
            : "We saved your details, but the email could not be sent. Please copy the link of this page to keep your report."}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Work email" htmlFor={`${id}-email`} className="sm:col-span-2">
            <input id={`${id}-email`} name="email" type="email" required autoComplete="email" maxLength={254} className={INPUT} />
          </Field>
          <Field label="Company (optional)" htmlFor={`${id}-company`}>
            <input id={`${id}-company`} name="company" autoComplete="organization" maxLength={100} className={INPUT} />
          </Field>
          <Field label="Your job title (optional)" htmlFor={`${id}-role`}>
            <input id={`${id}-role`} name="role" autoComplete="organization-title" maxLength={100} className={INPUT} />
          </Field>
          <Field label="What do you spend on AI? (optional)" htmlFor={`${id}-spend`} className="sm:col-span-2">
            <select id={`${id}-spend`} name="spendBand" defaultValue="" className={INPUT}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((b) => (
                <option key={b} value={b}>{SPEND_BAND_LABELS[b]}</option>
              ))}
            </select>
          </Field>

          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="sr-only">What should we send you?</legend>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="wantsCall" defaultChecked={verdict === "high"} className="mt-1 size-4 accent-meterline" />
              <span>I want a call with Meterline about these savings</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="wantsPriceAlerts" defaultChecked={verdict === "low"} className="mt-1 size-4 accent-save" />
              <span>Email me when prices change for the AI models I use</span>
            </label>
          </fieldset>

          {/* Honeypot: hidden from people and screen readers, tempting to bots. The name avoids
              words like "website" that browsers autofill, which would silently drop real people. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${id}-extra`}>Leave this empty</label>
            <input id={`${id}-extra`} name="extra-note" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={status.kind === "sending"}
              className="btn btn-small"
            >
              {status.kind === "sending" ? "Sending…" : copy.button}
            </button>
            <p className="text-xs text-muted">Other people who open this report can&apos;t see your email or company.</p>
          </div>
          <p role="status" aria-live="polite" className="text-sm text-danger sm:col-span-2">
            {status.kind === "error" ? status.message : ""}
          </p>
        </form>
      )}
    </section>
  );
}

const INPUT =
  "mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted focus:border-meterline";

function Field({ label, htmlFor, className = "", children }: { label: string; htmlFor: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}
