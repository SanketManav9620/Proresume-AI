/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/RecommendedRoles.jsx
 * ============================================================================
 * Roles this resume already fits.
 *
 * The match percentage used to be a pill badge, which gave no sense of scale -
 * 92% and 61% looked equally emphatic. It is now a number plus a bar on a
 * shared track, so the roles can be compared down the column at a glance.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Check } from "lucide-react";
import { Panel } from "./Panel";

export const RecommendedRoles = ({ roles = [] }) => {
  if (!roles.length) return null;

  return (
    <Panel
      title="Roles you already fit"
      description="Matched on the skills and experience found in your resume."
    >
      <div className="grid gap-x-10 md:grid-cols-2">
        {roles.map((role, idx) => {
          const match = Math.max(0, Math.min(100, role?.match_percentage ?? 0));
          return (
            <article key={idx} className="border-t border-hairline py-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="t-card-title text-paper">
                  {role?.title ?? "Target role"}
                </h3>
                <span className="shrink-0 text-sm font-semibold text-violet">
                  {match}%
                </span>
              </div>

              <span className="mt-3 block h-1 overflow-hidden rounded-full bg-ink-panel">
                <span
                  className="block h-full rounded-full bg-violet"
                  style={{ width: `${match}%` }}
                />
              </span>

              {role?.key_qualifications?.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {role.key_qualifications.map((qual, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className="mt-[3px] h-3.5 w-3.5 shrink-0 text-mint"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span className="text-sm leading-relaxed text-muted">{qual}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </Panel>
  );
};

RecommendedRoles.propTypes = {
  roles: PropTypes.array,
};
