/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/SkillsAssessment.jsx
 * ============================================================================
 * Skills you have, skills you are missing, and what to work on.
 *
 * Two changes beyond the palette:
 *  - `improvement_areas` were rendered as pills alongside the skill tags, but
 *    they are full sentences ("Quantifying achievement metrics (e.g. %
 *    performance increase)"). A sentence in a pill wraps badly and reads as a
 *    tag it is not, so they are a list now.
 *  - Three columns previously carried three saturated accent colours at equal
 *    weight. Mint and rose are kept because present-versus-missing is a real
 *    binary worth colour-coding; the third column is neutral.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Check, X, ArrowUpRight } from "lucide-react";
import { Panel } from "./Panel";

const Tags = ({ items, tone, Icon }) =>
  items?.length ? (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <li
          key={i}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium ${tone}`}
        >
          <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.4} />
          {item}
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-dim">None detected</p>
  );

Tags.propTypes = { items: PropTypes.array, tone: PropTypes.string, Icon: PropTypes.elementType };

export const SkillsAssessment = ({ skillsAnalysis }) => (
  <Panel
    title="Skills"
    description="What your resume already evidences, and what it does not."
  >
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-mint/30 bg-mint/[0.06] p-5">
        <h3 className="mb-4 flex items-baseline gap-2 text-sm font-semibold text-mint">
          Evidenced
          <span className="text-xs font-normal text-dim">
            {skillsAnalysis?.strong_skills?.length || 0}
          </span>
        </h3>
        <Tags
          items={skillsAnalysis?.strong_skills}
          tone="border-mint/35 bg-mint/10 text-mint"
          Icon={Check}
        />
      </div>

      <div className="rounded-xl border border-rose-500/35 bg-rose-500/[0.07] p-5">
        <h3 className="mb-4 flex items-baseline gap-2 text-sm font-semibold text-rose-300">
          Missing for your target roles
          <span className="text-xs font-normal text-dim">
            {skillsAnalysis?.missing_skills?.length || 0}
          </span>
        </h3>
        <Tags
          items={skillsAnalysis?.missing_skills}
          tone="border-rose-500/40 bg-rose-500/10 text-rose-300"
          Icon={X}
        />
      </div>
    </div>

    {skillsAnalysis?.improvement_areas?.length > 0 && (
      <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/[0.07] p-5">
        <h3 className="mb-3 text-sm font-semibold text-rose-300">Skills to improve</h3>
        <ul className="space-y-2.5">
          {skillsAnalysis.improvement_areas.map((area, i) => (
            <li key={i} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-300"
              >
                <ArrowUpRight className="h-3 w-3" strokeWidth={2.6} />
              </span>
              <span className="text-sm leading-relaxed text-paper/85">{area}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </Panel>
);

SkillsAssessment.propTypes = {
  skillsAnalysis: PropTypes.object,
};
