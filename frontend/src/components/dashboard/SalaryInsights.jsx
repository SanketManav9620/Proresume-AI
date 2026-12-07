/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/SalaryInsights.jsx
 * ============================================================================
 * The pay band for this profile.
 *
 * The range was previously a gradient-filled emerald badge competing with the
 * overall score for attention. It is now set plainly in the display face, and
 * carries the caveat the FAQ makes: this is an estimate, not an offer. Stating
 * that next to the figure is the honest place for it.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { TrendingUp } from "lucide-react";
import { Panel } from "./Panel";
import { inrRange, formatInr, toLakhs } from "../../utils/region";

export const SalaryInsights = ({ salaryData }) => {
  const range = inrRange(salaryData?.estimated_salary_range);
  if (!range) return null;

  return (
    <Panel
      title="Salary range"
      description="An estimate for this experience level and location, not an offer."
    >
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-paper sm:text-[2rem]">
          {formatInr(range.low)}
        </span>
        <span className="text-dim">to</span>
        <span className="font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-paper sm:text-[2rem]">
          {formatInr(range.high)}
        </span>
        <span className="text-sm text-dim">per year</span>
      </div>
      <p className="mt-1.5 text-sm text-muted">
        {toLakhs(range.low)} to {toLakhs(range.high)} LPA
      </p>

      {salaryData.salary_factors?.length > 0 && (
        <div className="mt-6">
          <p className="mb-1 text-sm text-muted">What moves it</p>
          {salaryData.salary_factors.map((factor, i) => (
            <div key={i} className="flex items-start gap-3 border-t border-hairline py-3.5">
              <TrendingUp
                className="mt-0.5 h-4 w-4 shrink-0 text-mint"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-muted">{factor}</p>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
};

SalaryInsights.propTypes = {
  salaryData: PropTypes.object,
};
