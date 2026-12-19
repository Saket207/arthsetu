import "server-only";
import { ImageResponse } from "next/og";
import type { Report } from "../engine";
import { formatAxisUsd, formatUsd } from "../format";
import { percentOf } from "../insights";
import { costPerDay } from "../waiting";

export const OG_SIZE = { width: 1200, height: 630 };

/** The tallest column in pixels, and how deep the 3D sides are. */
const TALLEST = 330;
const DEPTH = 26;
const COLUMN = 120;

/**
 * The link-preview card for LinkedIn, X and WhatsApp. The savings figure is the hook: it's
 * what makes someone click a shared report, and then run their own. No report = the site card.
 */
export function renderOgImage(report: Report | null): ImageResponse {
  const low = report?.verdict === "low";
  const small = report ? (low ? "We checked this AI bill" : "This company could save") : "Free check of your AI bill";
  const big = report ? (low ? "A fair price" : formatUsd(report.monthlySavings)) : "Stop paying too much for AI";
  const after = report
    ? low
      ? `${formatUsd(report.currentMonthly)} a month, with little left to save.`
      : `every month on AI. That is ${Math.round(percentOf(report.monthlySavings, report.currentMonthly))}% less.`
    : "Compare AI models from 6 providers and see what you could save.";
  // Without a report the columns only show the idea, so they carry no numbers.
  const left = report ? percentOf(report.optimisedMonthly, report.currentMonthly) / 100 : 0.3;
  const bigSize = report && !low ? (big.length > 8 ? 100 : 132) : 84;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#1f3c88", color: "#ffffff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flex: 1, justifyContent: "space-between", padding: "52px 60px 30px 64px" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 690 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38 }}>
              <Logo />
              Arthsetu
              <span style={{ fontSize: 26, color: "#d5dcf0" }}>AI cost report</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontSize: 36, color: "#d5dcf0" }}>{small}</div>
              <div style={{ fontSize: bigSize, color: "#ffcf6b", lineHeight: 1.05 }}>{big}</div>
              <div style={{ fontSize: 34, color: "#fffcf5" }}>{after}</div>
              {/* Per day, not "so far": LinkedIn and X keep the picture, so a running number would soon be old. */}
              {report && !low && <div style={{ fontSize: 30, color: "#f3a896" }}>{`Every day of waiting costs about ${formatUsd(costPerDay(report.monthlySavings))}.`}</div>}
            </div>
            <div style={{ display: "flex", alignSelf: "flex-start", padding: "14px 28px", borderRadius: 60, background: "#e2a11b", color: "#1a1a1d", fontSize: 28 }}>Check your own bill for free →</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 44 }}>
            <Column label="Today" value={report ? formatAxisUsd(Math.round(report.currentMonthly)) : ""} height={TALLEST} color="#e07a35" top="#f3b184" side="#b8402a" />
            <Column label="After" value={report ? formatAxisUsd(Math.round(report.optimisedMonthly)) : ""} height={Math.max(4, TALLEST * left)} color="#ffcf6b" top="#ffe9ba" side="#e2a11b" />
          </div>
        </div>
        <div style={{ display: "flex", height: 14 }}>
          {["#b8402a", "#e07a35", "#e2a11b", "#f3dfb4"].map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
      </div>
    ),
    OG_SIZE,
  );
}

type ColumnProps = { label: string; value: string; height: number; color: string; top: string; side: string };

/** A 3D column. The front has the true height; the top and side are only for looks. */
function Column({ label, value, height, color, top, side }: ColumnProps) {
  const h = height + DEPTH;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ display: "flex", fontSize: 34 }}>{value}</div>
      <svg width={COLUMN + DEPTH} height={h} viewBox={`0 0 ${COLUMN + DEPTH} ${h}`}>
        <path d={`M0 ${DEPTH}h${COLUMN}v${height}h-${COLUMN}z`} fill={color} />
        <path d={`M0 ${DEPTH}l${DEPTH} -${DEPTH}h${COLUMN}l-${DEPTH} ${DEPTH}z`} fill={top} />
        <path d={`M${COLUMN} ${DEPTH}l${DEPTH} -${DEPTH}v${height}l-${DEPTH} ${DEPTH}z`} fill={side} />
      </svg>
      <div style={{ display: "flex", fontSize: 28, color: "#d5dcf0" }}>{label}</div>
    </div>
  );
}

function Logo() {
  return (
    <svg width="80" height="50" viewBox="0 0 48 30" fill="none" strokeWidth="3.6">
      <path d="M5 27a19 19 0 0 1 38 0" stroke="#ffffff" />
      <path d="M11.8 27a12.2 12.2 0 0 1 24.4 0" stroke="#e07a35" />
      <path d="M0 27.6h48" stroke="#ffffff" />
      <circle cx="24" cy="20.8" r="4.2" fill="#e2a11b" />
    </svg>
  );
}
