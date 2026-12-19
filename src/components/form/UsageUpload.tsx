"use client";

import { InfoButton } from "@/components/ui/InfoButton";
import type { DraftLine } from "@/lib/schemas";

const MAX_BYTES = 5_000_000;

type Props = {
  onRead: (lines: DraftLine[], note: string) => void;
  onProblem: (message: string) => void;
};

/** Fills in the form from a usage file. The file is read here, in the browser, and is never sent anywhere. */
export function UsageUpload({ onRead, onProblem }: Props) {
  async function read(file: File) {
    if (file.size > MAX_BYTES) {
      onProblem("This file is too big. Please export one month or less.");
      return;
    }
    try {
      // Loaded only when somebody picks a file, so the home page stays small.
      const { readUsageFile } = await import("@/lib/usage-csv");
      const result = readUsageFile(await file.text());
      if (!result.ok) {
        onProblem(result.message);
        return;
      }
      const { lines, days, skipped, hasDiscounts } = result;
      const note = [
        `Done! We read ${days} ${days === 1 ? "day" : "days"} of use and found ${lines.length} AI ${lines.length === 1 ? "model" : "models"}. The numbers are for 30 days.`,
        "The file does not say what the work is, so please choose the type of work for each one.",
        skipped > 0 && `We left out the ${skipped} smallest.`,
        hasDiscounts && "You already use some discounts. Your real bill today can be lower than the one we show.",
      ];
      onRead(lines, note.filter(Boolean).join(" "));
    } catch {
      onProblem("We could not read this file. Please try again.");
    }
  }

  return (
    <div className="tool-file">
      <span>Or use your real numbers:</span>
      <label>
        Add a usage file (CSV)
        <input
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void read(file);
            e.target.value = ""; // the same file can be picked again
          }}
        />
      </label>
      <InfoButton topic="usageFile" />
    </div>
  );
}
