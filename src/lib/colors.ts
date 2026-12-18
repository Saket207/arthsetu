import type { Lever } from "./engine";

/** The same values as --color-today, --color-bar and --color-keep, for emails and images, which have no CSS variables. */
export const BILL_COLORS = { today: "#4f5fe0", optimised: "#059669", keep: "#f2a600" };

/** One colour per way to save, the same in every chart. */
export const LEVER_COLORS: Record<Lever, string> = {
  downgrade: "#f47230",
  routing: "#0e9bb8",
  caching: "#8b5cf6",
  batch: "#e0559a",
};

/** One colour per job, always in this order. `text` is readable on top of it. */
export const JOB_COLORS = [
  { fill: "#1d6fd0", text: "#ffffff" },
  { fill: "#f47230", text: "#0f172a" },
  { fill: "#00b894", text: "#0f172a" },
  { fill: "#f2a600", text: "#0f172a" },
  { fill: "#ee7fac", text: "#0f172a" },
];
export const OTHER_JOBS_COLOR = { fill: "#94a3b8", text: "#0f172a" };
