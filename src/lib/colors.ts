import type { Lever } from "./engine";

/** The same values as --color-today, --color-bar and --color-keep, for emails and images, which have no CSS variables. */
export const BILL_COLORS = { today: "#c2492f", optimised: "#2f55b5", keep: "#e2a11b" };

/** One colour per way to save, the same in every chart. */
export const LEVER_COLORS: Record<Lever, string> = {
  downgrade: "#e07a35",
  routing: "#7a9be0",
  caching: "#6d2f4f",
  batch: "#d98aa0",
};

/** One colour per job, always in this order. `text` is readable on top of it. */
export const JOB_COLORS = [
  { fill: "#2f55b5", text: "#ffffff" },
  { fill: "#e07a35", text: "#1a1a1d" },
  { fill: "#6d2f4f", text: "#ffffff" },
  { fill: "#e2a11b", text: "#1a1a1d" },
  { fill: "#a9bde8", text: "#1a1a1d" },
];
export const OTHER_JOBS_COLOR = { fill: "#a39a88", text: "#1a1a1d" };
