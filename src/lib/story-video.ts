/**
 * The report as a short film. `drawStory` paints one moment of it on a canvas, and the same
 * time always gives the same picture. So one function plays it on the page, jumps to any
 * scene, and records it to a video file.
 */
import { BILL_COLORS, JOB_COLORS, LEVER_COLORS, OTHER_JOBS_COLOR } from "./colors";
import type { Report } from "./engine";
import { formatUsd, formatWholeUsd } from "./format";
import { billSteps, changeFor, percentOf, spendShares, topActions } from "./insights";
import { LEVER_LABELS } from "./labels";

export const VIDEO = { width: 1280, height: 720 };

export type Fonts = { serif: string; sans: string };
type Pen = { c: CanvasRenderingContext2D; fonts: Fonts };
/** `t` is the time in this scene, in seconds. */
type Scene = { title: string; caption: string; seconds: number; paper: string; draw: (pen: Pen, t: number) => void };

const INK = "#1a1a1d";
const CREAM = "#f6f1e6";
const BLUE = "#1f3c88";
const GOLD = "#e2a11b";
const LIGHT_GOLD = "#ffcf6b";
const STRIPES = ["#b8402a", "#e07a35", "#e2a11b", "#a9bde8"];

/** 0 before `from`, 1 after `from + length`, and a soft landing in between. */
function ease(t: number, from: number, length = 0.7): number {
  const x = Math.max(0, Math.min(1, (t - from) / length));
  return 1 - (1 - x) ** 3;
}

type TextStyle = { x: number; y: number; size: number; color: string; font?: keyof Fonts; weight?: number; align?: CanvasTextAlign; maxWidth?: number; show?: number };

/** One line of text. It rises while it appears, and gets smaller when it is too long. */
function write({ c, fonts }: Pen, text: string, { x, y, size, color, font = "sans", weight = 500, align = "left", maxWidth = 1100, show = 1 }: TextStyle) {
  if (show <= 0) return;
  const setFont = (px: number) => (c.font = `${weight} ${px}px ${fonts[font]}`);
  setFont(size);
  const width = c.measureText(text).width;
  if (width > maxWidth) setFont((size * maxWidth) / width);
  c.globalAlpha = show;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y + (1 - show) * 26);
  c.globalAlpha = 1;
}

function box({ c }: Pen, x: number, y: number, w: number, h: number, color: string, radius = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, Math.max(0, w), Math.max(0, h), radius);
  c.fill();
}

/** A solid block standing on `ground`: front, top and side. */
function block(pen: Pen, x: number, ground: number, w: number, h: number, color: string) {
  const { c } = pen;
  const d = 26;
  const face = (points: [number, number][], shade: string) => {
    c.beginPath();
    points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.fillStyle = shade;
    c.fill();
  };
  const top = ground - h;
  face([[x, ground], [x, top], [x + w, top], [x + w, ground]], "rgb(255 255 255 / 0)");
  face([[x, top], [x + d, top - d], [x + w + d, top - d], [x + w, top]], "rgb(255 255 255 / 0.4)");
  face([[x + w, ground], [x + w, top], [x + w + d, top - d], [x + w + d, ground - d]], "rgb(0 0 0 / 0.25)");
}

/** Four arches, the bridge of the logo. */
function arches({ c }: Pen, x: number, y: number, size: number, show: number) {
  c.lineWidth = size * 0.13;
  STRIPES.forEach((color, i) => {
    c.strokeStyle = color;
    c.beginPath();
    c.arc(x, y, size * (1 - i * 0.14), Math.PI, Math.PI * (1 + Math.max(0, Math.min(1, show * 1.4 - i * 0.12))));
    c.stroke();
  });
}

function tag(pen: Pen, text: string, color: string, t: number) {
  const show = ease(t, 0.25);
  pen.c.globalAlpha = show;
  box(pen, 90, 78, 250, 52, color, 26);
  pen.c.globalAlpha = 1;
  write(pen, text, { x: 215, y: 113, size: 26, color: "#fff", weight: 600, align: "center", show, maxWidth: 220 });
}

/** The scenes of this report. A report with almost nothing to save gets an honest, shorter film. */
export function storyScenes(report: Report): Scene[] {
  const today = report.currentMonthly;
  const after = report.optimisedMonthly;
  const low = report.verdict === "low";
  const percent = Math.round(percentOf(report.monthlySavings, today));
  const jobs = spendShares(report, 4);
  const steps = billSteps(report).filter((s) => s.saving > 0.005);
  const actions = topActions(report);

  const opening: Scene = {
    title: "Start",
    caption: "Your AI bill, as a short story.",
    seconds: 3,
    paper: BLUE,
    draw(pen, t) {
      arches(pen, 640, 400, 250, ease(t, 0.1, 1.2));
      pen.c.globalAlpha = ease(t, 0.9, 0.4);
      pen.c.fillStyle = GOLD;
      pen.c.beginPath();
      pen.c.arc(640, 372 - (1 - ease(t, 0.9, 0.6)) * 130, 46, 0, Math.PI * 2);
      pen.c.fill();
      pen.c.globalAlpha = 1;
      write(pen, "Your AI bill", { x: 640, y: 530, size: 96, color: "#fff", font: "serif", align: "center", show: ease(t, 0.5) });
      write(pen, "The problem, the fix, and what to do next", { x: 640, y: 600, size: 32, color: "#d5dcf0", align: "center", show: ease(t, 0.8) });
    },
  };

  const problem: Scene = {
    title: "The problem",
    caption: `You pay ${formatUsd(today)} for AI every month.`,
    seconds: 4,
    paper: CREAM,
    draw(pen, t) {
      tag(pen, low ? "Your bill" : "The problem", "#b8402a", t);
      write(pen, "Every month you pay", { x: 90, y: 260, size: 52, color: INK, font: "serif", show: ease(t, 0.3) });
      write(pen, formatWholeUsd(today * ease(t, 0.5, 1.4)), { x: 84, y: 430, size: 190, color: "#b8402a", font: "serif", maxWidth: 680, show: ease(t, 0.5) });
      write(pen, `That is ${formatWholeUsd(today * 12)} in a year, for ${report.lines.length} ${report.lines.length === 1 ? "job" : "jobs"}.`, { x: 90, y: 510, size: 34, color: "#655f53", maxWidth: 680, show: ease(t, 1.6) });
      block(pen, 880, 600, 200, 400 * ease(t, 0.5, 1.4), BILL_COLORS.today);
    },
  };

  const where: Scene = {
    title: "Where it goes",
    caption: jobs[0] ? `${jobs[0].name} takes ${Math.round(jobs[0].percent)}% of the bill.` : "",
    seconds: 4.5,
    paper: "#ede5d4",
    draw(pen, t) {
      tag(pen, "Where it goes", "#e07a35", t);
      write(pen, jobs[0] ? `“${jobs[0].name}” takes ${Math.round(jobs[0].percent)}% of it` : "", { x: 90, y: 225, size: 64, color: INK, font: "serif", show: ease(t, 0.3) });
      jobs.forEach((j, i) => {
        const y = 290 + i * 88;
        const show = ease(t, 0.6 + i * 0.2);
        const full = 560 * (j.monthly / Math.max(jobs[0]?.monthly ?? 1, 1e-9));
        write(pen, j.name, { x: 90, y: y + 38, size: 30, color: INK, weight: 600, maxWidth: 290, show });
        box(pen, 400, y, show > 0 ? Math.max(8, full * show) : 0, 56, (JOB_COLORS[i] ?? OTHER_JOBS_COLOR).fill, 10);
        write(pen, formatUsd(j.monthly), { x: 424 + full, y: y + 39, size: 32, color: INK, weight: 600, show });
      });
    },
  };

  const fix: Scene = {
    title: "The fix",
    caption: `${steps.length} changes make the bill ${percent}% smaller.`,
    seconds: 2.4 + steps.length * 1.1,
    paper: BLUE,
    draw(pen, t) {
      tag(pen, "The fix", "#e07a35", t);
      write(pen, steps.length === 1 ? "One change makes it smaller" : `${steps.length} changes make it smaller`, { x: 90, y: 225, size: 64, color: "#fff", font: "serif", maxWidth: 700, show: ease(t, 0.3) });
      let left = today;
      steps.forEach((s, i) => {
        const start = 1 + i * 1.1;
        const show = ease(t, start, 0.5);
        const y = 318 + i * 74;
        left -= s.saving * ease(t, start + 0.15, 0.8);
        box(pen, 90, y - 25, 30 * show, 30, LEVER_COLORS[s.lever], 6);
        write(pen, LEVER_LABELS[s.lever], { x: 140, y, size: 31, color: "#fff", maxWidth: 450, show });
        write(pen, `−${formatUsd(s.saving)}`, { x: 780, y, size: 31, color: LIGHT_GOLD, weight: 600, align: "right", show });
      });
      const high = 390 * (left / Math.max(today, 1e-9)) * ease(t, 0.3);
      block(pen, 900, 600, 200, high, left > after + 0.5 ? BILL_COLORS.today : LIGHT_GOLD);
      write(pen, formatWholeUsd(left), { x: 1013, y: 600 - high - 48, size: 52, color: "#fff", font: "serif", align: "center", show: ease(t, 0.6) });
      write(pen, "a month", { x: 1000, y: 650, size: 26, color: "#d5dcf0", align: "center", show: ease(t, 0.6) });
    },
  };

  const result: Scene = {
    title: "The result",
    caption: `You pay ${formatUsd(after)} a month and keep ${formatWholeUsd(report.annualSavings)} a year.`,
    seconds: 4.5,
    paper: GOLD,
    draw(pen, t) {
      tag(pen, "The result", BLUE, t);
      write(pen, "In one year you keep", { x: 90, y: 260, size: 52, color: INK, font: "serif", show: ease(t, 0.3) });
      write(pen, formatWholeUsd(report.annualSavings * ease(t, 0.5, 1.6)), { x: 84, y: 440, size: 200, color: INK, font: "serif", maxWidth: 780, show: ease(t, 0.5) });
      write(pen, `New bill: ${formatUsd(after)} a month. That is ${percent}% less.`, { x: 90, y: 520, size: 36, color: INK, weight: 600, maxWidth: 780, show: ease(t, 1.7) });
      for (let i = 0; i < 12; i++) {
        const show = ease(t, 0.6 + i * 0.13, 0.45);
        if (show <= 0) continue;
        const { c } = pen;
        const y = 590 - i * 34 - (1 - show) * 220;
        c.globalAlpha = show;
        c.fillStyle = "#8a5c08";
        c.beginPath();
        c.ellipse(1040, y + 12, 120, 30, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#fdebc2";
        c.beginPath();
        c.ellipse(1040, y, 120, 30, 0, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
      }
      write(pen, "One coin for each month", { x: 1040, y: 660, size: 24, color: INK, align: "center", show: ease(t, 2) });
    },
  };

  const next: Scene = {
    title: "What to do",
    caption: actions[0] ? `Start with ${actions[0].job}.` : "",
    seconds: 5,
    paper: CREAM,
    draw(pen, t) {
      tag(pen, "Do this next", BLUE, t);
      write(pen, "What to change first", { x: 90, y: 225, size: 64, color: INK, font: "serif", show: ease(t, 0.3) });
      actions.forEach((a, i) => {
        const y = 270 + i * 112;
        const show = ease(t, 0.7 + i * 0.35);
        pen.c.globalAlpha = show;
        box(pen, 90, y, 1100, 94, "#fffcf5", 22);
        box(pen, 112, y + 21, 52, 52, BLUE, 26);
        pen.c.globalAlpha = 1;
        write(pen, `${i + 1}`, { x: 138, y: y + 57, size: 28, color: "#fff", weight: 600, align: "center", show });
        write(pen, a.job, { x: 190, y: y + 43, size: 30, color: INK, weight: 600, maxWidth: 680, show });
        write(pen, changeFor(a.line), { x: 190, y: y + 75, size: 23, color: "#655f53", maxWidth: 700, show });
        write(pen, formatUsd(a.saving), { x: 1164, y: y + 60, size: 42, color: BLUE, font: "serif", align: "right", maxWidth: 240, show });
      });
      write(pen, "Arthsetu. An estimate, with official prices.", { x: 90, y: 660, size: 24, color: "#655f53", show: ease(t, 2) });
    },
  };

  const fair: Scene = {
    title: "Good news",
    caption: "You already pay a fair price for AI.",
    seconds: 4,
    paper: GOLD,
    draw(pen, t) {
      tag(pen, "Good news", BLUE, t);
      write(pen, "You already pay a fair price", { x: 90, y: 360, size: 92, color: INK, font: "serif", show: ease(t, 0.3) });
      write(pen, `We found only ${formatUsd(report.monthlySavings)} a month to save. Arthsetu, an estimate with official prices.`, { x: 90, y: 440, size: 34, color: INK, show: ease(t, 0.8) });
    },
  };

  return low ? [opening, problem, where, fair] : [opening, problem, where, fix, result, next];
}

export const storyLength = (scenes: Scene[]): number => scenes.reduce((sum, s) => sum + s.seconds, 0);

/** Which scene is on at this time, and how far into it we are. */
export function sceneAt(scenes: Scene[], time: number): { index: number; t: number } {
  let start = 0;
  for (const [index, s] of scenes.entries()) {
    if (time < start + s.seconds || index === scenes.length - 1) return { index, t: time - start };
    start += s.seconds;
  }
  return { index: 0, t: 0 };
}

/** Paints the film at one moment. */
export function drawStory(c: CanvasRenderingContext2D, scenes: Scene[], time: number, fonts: Fonts) {
  const { index, t } = sceneAt(scenes, time);
  const scene = scenes[index];
  if (!scene) return;
  const { width, height } = VIDEO;
  c.fillStyle = scene.paper;
  c.fillRect(0, 0, width, height);
  c.textBaseline = "alphabetic";
  scene.draw({ c, fonts }, t);

  // Between two scenes, four stripes cross the screen, as in a 1970s TV programme.
  const cross = t / 0.55;
  if (cross < 1) {
    STRIPES.forEach((color, i) => {
      c.fillStyle = color;
      c.fillRect(width * (cross * 1.6 - i * 0.15) - width * 0.15, 0, width * 0.16, height);
    });
    // The part the stripes have not reached yet still shows the old scene's paper.
    const edge = width * cross * 1.6;
    c.fillStyle = scenes[index - 1]?.paper ?? scene.paper;
    c.fillRect(edge, 0, width - edge, height);
  }
}
