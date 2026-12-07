/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/ActionRoadmap.jsx
 * ============================================================================
 * What to fix first.
 *
 * BUG FIXED: this component took no props at all and rendered four hardcoded
 * steps — "Add TypeScript & AWS", "Boosted performance by 35%" — under the
 * heading "Recommended Action Plan". Every reader saw identical advice about
 * someone else's resume, presented as if it were about theirs. It is now
 * driven by the model's own `improvement_tips`, falling back to
 * `improvement_areas`, and renders nothing at all when there is neither.
 * Showing nothing is better than showing invented personalisation.
 *
 * Numbered markers are kept here because this is a genuine priority order:
 * the model returns tips ranked by impact, and step 1 really is the one to do
 * first.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Panel } from "./Panel";

const MAX_STEPS = 5;

export const ActionRoadmap = ({ results }) => {
  const tips =
    results?.detailed_feedback?.improvement_tips?.length
      ? results.detailed_feedback.improvement_tips
      : results?.skills_analysis?.improvement_areas || [];

  if (!tips.length) return null;

  const steps = tips.slice(0, MAX_STEPS);

  return (
    <Panel
      title="What to fix first"
      description="Ordered by how much each change is likely to move your score."
    >
      <ol>
        {steps.map((tip, i) => (
          <li key={i} className="flex gap-4 border-t border-hairline py-4">
            <span className="mt-px w-5 shrink-0 text-sm font-semibold text-violet">
              {i + 1}
            </span>
            <p className="text-sm leading-relaxed text-muted">{tip}</p>
          </li>
        ))}
      </ol>
    </Panel>
  );
};

ActionRoadmap.propTypes = {
  results: PropTypes.object,
};
