/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/HeaderOverview.jsx
 * ============================================================================
 * The top of the report: the score, who it is for, and the export action.
 *
 * The score is the one thing this page exists to deliver, so it is the one
 * place the report raises its voice. Everything around it stays quiet.
 *
 * Changes:
 *  - The gradient-clipped `font-black` numeral and the ALL-CAPS
 *    "OVERALL SCORE / 100" label are gone. The number is set in the display
 *    face with tabular figures and labelled in sentence case.
 *  - The score now carries meaning through colour: mint when it is strong,
 *    plain when it is middling, amber when it needs work. Mint is used here
 *    for the same reason it is used everywhere else in the interface.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { MapPin, Briefcase, Download } from "lucide-react";
import { exportReport } from "../../utils/exportReport";
import { locationOf } from "../../utils/region";

/** Where the score sits, in words the reader can act on. */
const verdict = (score) => {
  if (score >= 80) return { tone: "text-mint", label: "Strong" };
  if (score >= 60) return { tone: "text-paper", label: "Solid, with gaps" };
  if (score >= 40) return { tone: "text-amber-300", label: "Needs work" };
  return { tone: "text-amber-300", label: "Start with the basics" };
};

export const HeaderOverview = ({ results }) => {
  const score = results?.score?.total ?? 0;
  const { tone, label } = verdict(score);

  return (
    <section className="rounded-2xl border border-violet/30 bg-ink-raised/70 p-6 backdrop-blur-xl sm:p-10">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="t-section text-[1.75rem] text-paper sm:text-[2.125rem]">
            Your resume, scored
          </h2>
          <p className="mt-2 text-sm text-muted">
            Here is where it stands, and what to change first.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-ink-panel px-2.5 py-1.5 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5 text-violet" strokeWidth={1.8} />
              {locationOf(results.location)}
            </span>
            {results.experience_level && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-ink-panel px-2.5 py-1.5 text-xs text-muted">
                <Briefcase className="h-3.5 w-3.5 text-violet" strokeWidth={1.8} />
                {results.experience_level}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-8">
          {/* The report's one loud element */}
          <div>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-display text-[4.5rem] font-semibold leading-none tracking-[-0.04em] ${tone}`}
              >
                {score}
              </span>
              <span className="text-lg text-dim">/100</span>
            </div>
            <p className="mt-2 text-sm font-medium text-muted">{label}</p>
          </div>

          <button
            type="button"
            onClick={() => exportReport(results)}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-ink-panel px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:border-violet/50 hover:text-paper"
          >
            <Download className="h-4 w-4" strokeWidth={1.8} />
            Export
          </button>
        </div>
      </div>
    </section>
  );
};

HeaderOverview.propTypes = {
  results: PropTypes.object.isRequired,
};
