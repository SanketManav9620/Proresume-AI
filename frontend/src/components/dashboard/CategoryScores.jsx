/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/CategoryScores.jsx
 * ============================================================================
 * Where the 100 points came from.
 *
 * Previously five separate cards sitting in a row, each with its own border and
 * hover state, which gave five equal boxes and no sense of comparison. As
 * hairline rows with bars on a shared scale you can read down the column and
 * see immediately which category is dragging the total down.
 *
 * The points fraction was set in `font-mono`; it now uses Inter's tabular
 * figures, so the numbers still align without introducing a second typeface
 * for the sake of looking technical.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Panel } from "./Panel";

// Mirrors MAX_LIMITS in backend/config/constants.js
const MAX_SCORES = {
  skills: 25,
  experience: 25,
  achievements: 20,
  format: 15,
  education: 15,
};

const LABELS = {
  skills: "Skills",
  experience: "Experience",
  achievements: "Achievements",
  format: "Format",
  education: "Education",
};

/** Share of a category's maximum expected from a resume that is ready to send. */
const TARGET_PCT = 80;

/**
 * Three bands, each with its own colour and a word, so the rating never relies
 * on colour alone.
 */
const band = (pct) => {
  if (pct >= TARGET_PCT)
    return {
      label: "Strong",
      bar: "bg-mint",
      score: "text-mint",
      chip: "border-mint/35 bg-mint/10 text-mint",
    };
  if (pct >= 60)
    return {
      label: "Fair",
      bar: "bg-amber-400",
      score: "text-amber-300",
      chip: "border-amber-400/35 bg-amber-400/10 text-amber-300",
    };
  return {
    label: "Below target",
    bar: "bg-rose-500",
    score: "text-rose-300",
    chip: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  };
};

export const CategoryScores = ({ breakdown }) => {
  if (!breakdown) return null;

  return (
    <Panel
      title="Where the points came from"
      description="Each category is capped at its own maximum, so a low bar on a small category costs less than a low bar on a large one."
    >
      <div>
        {Object.entries(breakdown).map(([key, value]) => {
          const max = MAX_SCORES[key] || 20;
          const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
          const b = band(pct);

          return (
            <div
              key={key}
              className="grid grid-cols-[7rem_1fr_auto] items-center gap-x-4 gap-y-2 border-t border-hairline py-4 sm:grid-cols-[9rem_1fr_4.5rem_7.5rem]"
            >
              <span className="text-sm font-medium text-paper">
                {LABELS[key] || key}
              </span>

              {/* The tick marks the target, so a bar short of it reads as such */}
              <span className="relative h-2 rounded-full bg-ink-panel">
                <span
                  className={`block h-full rounded-full ${b.bar}`}
                  style={{ width: `${pct}%` }}
                />
                <span
                  aria-hidden="true"
                  className="absolute -top-1 h-4 w-px bg-paper/45"
                  style={{ left: `${TARGET_PCT}%` }}
                />
              </span>

              <span className="text-right text-sm font-semibold">
                <span className={b.score}>{value}</span>
                <span className="font-normal text-dim">/{max}</span>
              </span>

              <span
                className={`col-span-3 justify-self-start rounded-md border px-2 py-0.5 text-xs font-medium sm:col-span-1 sm:justify-self-end ${b.chip}`}
              >
                {b.label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline pt-4 text-xs text-dim">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-px bg-paper/45" />
          Target: {TARGET_PCT}% of each category
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-mint" /> Strong
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-400" /> Fair
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-rose-500" /> Below target
        </span>
      </p>
    </Panel>
  );
};

CategoryScores.propTypes = {
  breakdown: PropTypes.object,
};
