/**
 * ============================================================================
 * FILE: frontend/src/components/landing/WhatsInside.jsx
 * ============================================================================
 * What the report actually contains.
 *
 * Every row here maps to a real section that `App.jsx` renders once an analysis
 * returns, and the scoring weights quoted are the real values from the
 * backend's `MAX_LIMITS`. Nothing on this list is aspirational.
 *
 * Laid out as a ledger of hairline-separated rows rather than a grid of
 * identical cards, which suits a page about measurement.
 * ============================================================================
 */

import {
  Gauge, Layers, ScanLine, Wallet, ListChecks,
  Compass, Target, MessageSquareText, Briefcase,
} from "lucide-react";

const SECTIONS = [
  {
    icon: Gauge,
    title: "Score out of 100",
    body: "One headline number, so you can tell whether an edit actually helped.",
  },
  {
    icon: Layers,
    title: "Category breakdown",
    body: "Where the points came from: skills (25), experience (25), achievements (20), format (15), education (15).",
  },
  {
    icon: ScanLine,
    title: "ATS parse check",
    body: "Whether tracking software can read your file cleanly, with a pass or fail against each check.",
  },
  {
    icon: Wallet,
    title: "Salary range",
    body: "A low-to-high band for your level and location, plus the factors that set it.",
  },
  {
    icon: ListChecks,
    title: "Action roadmap",
    body: "The fixes worth making first, in order, rather than a wall of undifferentiated advice.",
  },
  {
    icon: Compass,
    title: "Matching roles",
    body: "Job titles your experience already fits, each with a match percentage and the qualifications behind it.",
  },
  {
    icon: Target,
    title: "Skills, present and missing",
    body: "What reads as a strength, and the specific skills that would move you up a tier.",
  },
  {
    icon: MessageSquareText,
    title: "Written feedback",
    body: "Strengths, weaknesses and concrete rewrite suggestions in plain language.",
  },
  {
    icon: Briefcase,
    title: "Live openings",
    body: "Current listings pulled for your matched roles, filterable, with links straight to the posting.",
  },
];

export const WhatsInside = () => (
  <section
    id="whats-inside"
    className="relative z-10 w-full border-t border-hairline/60 py-24 sm:py-28"
  >
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="max-w-2xl">
        <h2 className="t-section text-paper">What the report covers</h2>
        <p className="t-body mt-4">
          Nine sections. The score tells you where you stand; the rest tells you
          what to change.
        </p>
      </div>

      <dl className="mt-14 grid sm:grid-cols-2 sm:gap-x-12 lg:gap-x-20">
        {SECTIONS.map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="flex gap-4 border-t border-hairline py-7"
          >
            <Icon
              className="mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0 text-violet"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <div>
              <dt className="t-card-title text-paper">{title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted">{body}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
