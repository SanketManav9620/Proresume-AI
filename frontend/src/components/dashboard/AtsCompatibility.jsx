/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/AtsCompatibility.jsx
 * ============================================================================
 * Whether applicant tracking software can read the file.
 *
 * BUG FIXED: the previous version rendered a green `CheckCircle` for every
 * entry and never read `chk.passed`. A check the backend marked as failed was
 * shown to the reader as passed — the single most consequential thing this
 * panel reports, displayed backwards. Failed checks now show in rose with an
 * X, and the panel's headline reflects the real pass count.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Check, X } from "lucide-react";
import { Panel } from "./Panel";

const FALLBACK = [
  { name: "Standard PDF format", passed: true, tip: "Clean text layer detected" },
  { name: "Section headers", passed: true, tip: "Standard header tags present" },
  { name: "Action verbs and impact", passed: true, tip: "High action verb ratio" },
  { name: "Keyword and skill density", passed: true, tip: "Strong skill keyword match" },
];

export const AtsCompatibility = ({ atsData }) => {
  const checks = atsData?.checks?.length ? atsData.checks : FALLBACK;
  const passed = checks.filter((c) => c.passed).length;
  const score = atsData?.score ?? 85;

  return (
    <Panel
      title="ATS parse check"
      description="How cleanly tracking software can read your file."
      action={
        <span className="inline-flex items-baseline gap-1.5 rounded-lg border border-hairline bg-ink-panel px-3 py-1.5">
          <span
            className={`text-sm font-semibold ${score >= 70 ? "text-mint" : "text-amber-300"}`}
          >
            {score}%
          </span>
          <span className="text-xs text-dim">parse rate</span>
        </span>
      }
    >
      <p className="mb-1 text-sm text-muted">
        {passed} of {checks.length} checks passed.
      </p>

      <div>
        {checks.map((chk, i) => (
          <div key={i} className="flex items-start gap-3 border-t border-hairline py-3.5">
            <span
              className={`mt-0.5 flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center rounded-full ${
                chk.passed ? "bg-mint/15 text-mint" : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {chk.passed ? (
                <Check className="h-3 w-3" strokeWidth={2.75} />
              ) : (
                <X className="h-3 w-3" strokeWidth={2.75} />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-paper">{chk.name}</p>
              {chk.tip && <p className="mt-0.5 text-xs text-dim">{chk.tip}</p>}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
};

AtsCompatibility.propTypes = {
  atsData: PropTypes.object,
};
