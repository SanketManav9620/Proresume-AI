/**
 * ============================================================================
 * FILE: frontend/src/components/dashboard/DetailedFeedback.jsx
 * ============================================================================
 * The written read on the resume.
 *
 * The heading was "Detailed AI Feedback" — naming the machinery rather than
 * the content, and the last remaining "AI" label in the report. What matters
 * to the reader is that it is a written assessment, not what produced it.
 *
 * Three heavily-bordered cards with three accent colours became three columns
 * separated by rules, with the colour carried on a small marker instead of the
 * border, background and heading all at once.
 * ============================================================================
 */

import PropTypes from "prop-types";
import { Check, X, ArrowUpRight } from "lucide-react";
import { Panel } from "./Panel";

/**
 * Pros in green, cons in red, and the changes to make in amber, each in its
 * own tinted block with its own icon so the three read apart at a glance.
 */
const GROUPS = [
  {
    key: "strengths",
    title: "Working well",
    Icon: Check,
    box: "border-mint/30 bg-mint/[0.06]",
    heading: "text-mint",
    icon: "bg-mint/15 text-mint",
  },
  {
    key: "weaknesses",
    title: "Holding it back",
    Icon: X,
    box: "border-rose-500/35 bg-rose-500/[0.07]",
    heading: "text-rose-300",
    icon: "bg-rose-500/15 text-rose-300",
  },
  {
    key: "improvement_tips",
    title: "What to change",
    Icon: ArrowUpRight,
    box: "border-amber-400/30 bg-amber-400/[0.06]",
    heading: "text-amber-300",
    icon: "bg-amber-400/15 text-amber-300",
  },
];

export const DetailedFeedback = ({ feedback }) => {
  const present = GROUPS.filter((g) => feedback?.[g.key]?.length);
  if (!present.length) return null;

  return (
    <Panel
      title="The written read"
      description="A qualitative assessment to sit alongside the numbers."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {present.map(({ key, title, Icon, box, heading, icon }) => (
          <div key={key} className={`rounded-xl border p-5 ${box}`}>
            <h3 className={`mb-4 flex items-center gap-2 text-sm font-semibold ${heading}`}>
              {title}
              <span className="text-xs font-normal text-dim">{feedback[key].length}</span>
            </h3>
            <ul className="space-y-3.5">
              {feedback[key].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${icon}`}
                  >
                    <Icon className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                  <span className="text-sm leading-relaxed text-paper/85">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
};

DetailedFeedback.propTypes = {
  feedback: PropTypes.object,
};
