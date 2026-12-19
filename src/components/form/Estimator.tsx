"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { InfoButton } from "@/components/ui/InfoButton";
import { EXAMPLE_LINES, isExample, type LineErrors, newDraftLine, updateDraft, useDraft, validateDraftLine } from "@/lib/draft";
import { type DraftLine, IntakeResponse, MAX_LINES, type Workload, type WorkloadLine } from "@/lib/schemas";
import { LineEditor } from "./LineEditor";
import { LiveResult } from "./LiveResult";
import { UsageUpload } from "./UsageUpload";

const MAX_DESCRIPTION = 2000;
const EXAMPLE_TEXT =
  "Our support chatbot uses GPT-4o. It handles about 40,000 chats a month and has long instructions. Every night, another tool tags 200,000 support tickets.";

type IntakeState = { kind: "idle" } | { kind: "loading" } | { kind: "filled"; note: string } | { kind: "fallback"; message: string };

export function Estimator() {
  const router = useRouter();
  const draft = useDraft();
  const [intake, setIntake] = useState<IntakeState>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, LineErrors>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [offlineReport, setOfflineReport] = useState<ReactNode>(null);
  const [activeKey, setActiveKey] = useState("");
  const linesRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // One job is open at a time. If the open one was removed, the first job opens.
  const active = draft.lines.find((l) => l.key === activeKey) ?? draft.lines[0];

  const setLines = (lines: DraftLine[]) => updateDraft((d) => ({ ...d, lines }));
  const setDescription = (description: string) => updateDraft((d) => ({ ...d, description }));

  // The box grows with the text. New browsers do this in CSS (field-sizing); this is for the others.
  useEffect(() => {
    const box = textRef.current;
    if (!box || CSS.supports("field-sizing", "content")) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
  }, [draft.description]);

  function focusLines() {
    linesRef.current?.scrollIntoView({ block: "start" });
    linesRef.current?.focus({ preventScroll: true });
  }

  function showLines(lines: DraftLine[]) {
    setLines(lines);
    setActiveKey(lines[0]?.key ?? "");
    setErrors({});
    setFormMessage("");
    setIntake({ kind: "idle" });
  }
  const startEmpty = () => showLines([newDraftLine()]);
  const showExample = () => showLines(EXAMPLE_LINES);

  function addJob() {
    const line = newDraftLine();
    setLines([...draft.lines, line]);
    setActiveKey(line.key);
  }

  /** New jobs from the AI helper or from a usage file. */
  function fillForm(lines: DraftLine[], note: string) {
    showLines(lines);
    setIntake({ kind: "filled", note });
    focusLines();
  }

  async function runIntake() {
    if (draft.description.trim().length < 10) {
      setIntake({ kind: "fallback", message: "Please write one or two sentences about how you use AI, then try again." });
      return;
    }
    setIntake({ kind: "loading" });
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: draft.description }),
        // The server gives up after 20s, retries included; allow for the network on top of that.
        signal: AbortSignal.timeout(25_000),
      });
      const parsed = IntakeResponse.safeParse(await res.json().catch(() => null));
      if (!parsed.success) throw new Error("unexpected response");
      if (!parsed.data.ok) {
        // Don't jump to the form here: that would push this message off the screen.
        setIntake({ kind: "fallback", message: parsed.data.message });
        return;
      }
      const count = parsed.data.lines.length;
      fillForm(parsed.data.lines, `Done! We found ${count} ${count === 1 ? "job" : "jobs"}. Please check the values marked “Our guess” and fill in any empty box.`);
    } catch {
      setIntake({ kind: "fallback", message: "Our AI helper is not available right now. Please try again, or fill in the form below yourself." });
    }
  }

  async function calculate(e: React.FormEvent) {
    e.preventDefault();
    setFormMessage("");
    const valid: WorkloadLine[] = [];
    const nextErrors: Record<string, LineErrors> = {};
    for (const l of draft.lines) {
      const r = validateDraftLine(l);
      if (r.ok) valid.push(r.line);
      else nextErrors[l.key] = r.errors;
    }
    setErrors(nextErrors);
    if (valid.length !== draft.lines.length) {
      setActiveKey(draft.lines.find((l) => nextErrors[l.key])?.key ?? "");
      setFormMessage("Some boxes are empty or wrong. They are marked in red.");
      linesRef.current?.scrollIntoView({ block: "start" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: valid }),
        signal: AbortSignal.timeout(10_000),
      });
      const body: unknown = await res.json().catch(() => null);
      if (res.ok && typeof body === "object" && body !== null && "id" in body && typeof body.id === "string") {
        router.push(`/r/${body.id}`);
        return;
      }
      throw new Error("save failed");
    } catch {
      // The engine is plain code, so we can still show results without the server.
      await showOfflineReport({ lines: valid });
      setSubmitting(false);
    }
  }

  /** Loads the dashboard only when it is needed, so the landing page stays small and fast. */
  async function showOfflineReport(workload: Workload) {
    try {
      const { ReportView } = await import("@/components/report/ReportView");
      setOfflineReport(<ReportView workload={workload} />);
    } catch {
      setFormMessage("We could not connect. Please check your internet and try again. Your numbers are still here.");
    }
  }

  if (offlineReport) {
    return (
      <div className="space-y-6">
        <p role="status" className="tool-warning">
          We could not make a link for this report right now. Here are your results without a link.
        </p>
        {offlineReport}
        <button type="button" onClick={() => setOfflineReport(null)} className="btn btn-small btn-light">
          Back to the form
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={calculate} noValidate className="tool">
      <section aria-labelledby="describe" className="tool-text">
        <h3 id="describe" className="tool-title">1. Tell us how you use AI <InfoButton topic="describe" /></h3>
        <p className="mt-1 text-muted">Write it in your own words. Our AI helper fills in the numbers below, and then you check them.</p>
        <label htmlFor="description" className="sr-only">Tell us how you use AI</label>
        <textarea
          ref={textRef}
          id="description"
          rows={3}
          maxLength={MAX_DESCRIPTION}
          value={draft.description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={EXAMPLE_TEXT}
          aria-describedby="description-count"
          className="tool-box"
        />
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={runIntake} disabled={intake.kind === "loading"} className="btn btn-small">
            {intake.kind === "loading" ? "Reading your text…" : "Fill in the form for me"}
          </button>
          {!draft.description && (
            <button type="button" onClick={() => setDescription(EXAMPLE_TEXT)} className="min-h-11 text-muted underline hover:text-ink">
              Use this example text
            </button>
          )}
          <span id="description-count" className="ml-auto text-sm text-muted">{MAX_DESCRIPTION - draft.description.length} letters left</span>
        </div>
        <div role="status" aria-live="polite" className="mt-4 empty:hidden">
          {intake.kind === "loading" && (
            <p className="tool-reading"><i /><i /><i /> Our AI helper is reading your text. This can take up to 20 seconds.</p>
          )}
          {intake.kind === "fallback" && <p className="tool-warning">{intake.message}</p>}
        </div>
        <UsageUpload onRead={fillForm} onProblem={(message) => setIntake({ kind: "fallback", message })} />
      </section>

      <div ref={linesRef} tabIndex={-1} role="group" aria-labelledby="review" className="tool-jobs">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h3 id="review" className="tool-title">2. Check the numbers <InfoButton topic="checkNumbers" /></h3>
          {isExample(draft.lines) ? (
            <button type="button" onClick={startEmpty} className="min-h-11 text-muted underline hover:text-ink">This is an example. Start empty</button>
          ) : (
            <button type="button" onClick={showExample} className="min-h-11 text-muted underline hover:text-ink">Fill in an example</button>
          )}
        </div>
        {intake.kind === "filled" && (
          <p role="status" className="tool-done">
            {intake.note}
          </p>
        )}
        <p role="alert" className="tool-warning mt-3 empty:hidden">{formMessage}</p>

        <div className="tool-tabs" role="group" aria-label="Your jobs">
          {draft.lines.map((l, i) => {
            const incomplete = l.inferred.some((f) => l[f] === null) || errors[l.key];
            return (
              <button key={l.key} type="button" aria-pressed={l.key === active?.key} onClick={() => setActiveKey(l.key)}>
                {l.name || `Job ${i + 1}`}
                {incomplete && <i><span className="sr-only">, not complete</span></i>}
              </button>
            );
          })}
          {draft.lines.length < MAX_LINES && (
            <button type="button" className="tool-add" onClick={addJob}>+ Add a job</button>
          )}
        </div>

        {active && (
          <LineEditor
            key={active.key}
            line={active}
            index={draft.lines.indexOf(active)}
            errors={errors[active.key] ?? {}}
            canRemove={draft.lines.length > 1}
            onChange={(next) => setLines(draft.lines.map((l) => (l.key === active.key ? next : l)))}
            onRemove={() => setLines(draft.lines.filter((l) => l.key !== active.key))}
          />
        )}
      </div>

      <LiveResult lines={draft.lines} activeKey={active?.key ?? ""} submitting={submitting} />
    </form>
  );
}
