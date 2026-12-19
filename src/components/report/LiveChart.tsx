"use client";

import type { CSSProperties } from "react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import type { Row, View } from "@/lib/story";

type ShapeProps = {
  rows: Row[];
  total: number;
  /** The row the reader points at, or null. */
  active: number | null;
  onActive: (index: number | null) => void;
};

/**
 * One chart for the whole dashboard. Rows are keyed by position, not by name, so when the
 * reader opens another view the same blocks move to their new size instead of being redrawn.
 * Blocks only change `transform`, which the graphics chip does alone, so it stays smooth.
 */
export function LiveChart({ view, active, onActive }: { view: View; active: number | null; onActive: ShapeProps["onActive"] }) {
  const Shape = { steps: Steps, ring: Ring, bars: Bars }[view.shape];
  return (
    <div className="live" onPointerLeave={() => onActive(null)}>
      <Shape rows={view.rows} total={view.total} active={active} onActive={onActive} />
    </div>
  );
}

/** Mouse, finger and keyboard all open a row in the same way. */
function rowEvents(index: number, { active, onActive }: ShapeProps) {
  return {
    type: "button" as const,
    "aria-pressed": active === index,
    onPointerEnter: () => onActive(index),
    onFocus: () => onActive(index),
    onBlur: () => onActive(null),
    onClick: () => onActive(index),
  };
}

const biggest = (rows: Row[]) => Math.max(...rows.map((r) => Math.max(r.value + (r.base ?? 0), r.before ?? 0)), 1e-9);

function Bars(props: ShapeProps) {
  const max = biggest(props.rows);
  // The bar slides in from the left of its track, so its round end is never stretched.
  const slide = (n: number): CSSProperties => ({ transform: `translateX(${Math.max((n / max) * 100, 0.8) - 100}%)` });
  return (
    <ul className="live-bars">
      {props.rows.map((r, i) => (
        <li key={i}>
          <button {...rowEvents(i, props)}>
            <span className="live-name">
              {r.provider && <ProviderLogo provider={r.provider} />}
              <b>{r.label}</b>
              {r.detail && <small>{r.detail}</small>}
            </span>
            <span className="live-value"><AnimatedNumber value={r.value} /></span>
            <span className="live-track" aria-hidden="true">
              {r.before !== undefined && <i className="live-before" style={slide(r.before)} />}
              <i style={{ ...slide(r.value), background: r.color }} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Solid blocks: each one starts where the block before it ended. */
function Steps(props: ShapeProps) {
  const max = biggest(props.rows);
  return (
    <ol className="live-steps">
      {props.rows.map((r, i) => {
        const size: CSSProperties & Record<"--value" | "--base" | "--c", string | number> = {
          "--value": Math.max(r.value / max, 0.004),
          "--base": (r.base ?? 0) / max,
          "--c": r.color,
        };
        return (
          <li key={i} style={size}>
            <button {...rowEvents(i, props)}>
              <span className="live-block">
                <i className="live-top" aria-hidden="true" />
                <i className="live-side" aria-hidden="true" />
                <i className="live-front" aria-hidden="true" />
                <span className="live-amount">{r.base !== undefined && "−"}<AnimatedNumber value={r.value} whole={r.value >= 100} /></span>
              </span>
              <span className="live-label">{r.label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

const RADIUS = 46;

function Ring(props: ShapeProps) {
  const { rows, total, active, onActive } = props;
  const shown = active === null ? undefined : rows[active];
  const starts = rows.map((_, i) => rows.slice(0, i).reduce((sum, r) => sum + r.value, 0));
  const percent = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  return (
    <div className="live-ring">
      <div className="live-ring-picture">
        <svg viewBox="0 0 120 126" aria-hidden="true">
          <circle className="live-ring-ground" cx="60" cy="66" r={RADIUS} />
          {rows.map((r, i) => (
            <circle
              key={i}
              cx="60"
              cy="60"
              r={RADIUS}
              pathLength="100"
              stroke={r.color}
              strokeDasharray={`${Math.max(percent(r.value) - 0.6, 0.2)} 100`}
              strokeDashoffset={-percent(starts[i] ?? 0)}
              data-active={active === i}
              onPointerEnter={() => onActive(i)}
            />
          ))}
        </svg>
        <p>
          <b className="display"><AnimatedNumber value={shown?.value ?? total} /></b>
          <span>{shown?.label ?? "All together"}</span>
        </p>
      </div>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            <button {...rowEvents(i, props)}>
              <i style={{ background: r.color }} aria-hidden="true" />
              <b>{r.label}</b>
              <small>{r.detail}</small>
              <span className="live-value"><AnimatedNumber value={r.value} /></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
