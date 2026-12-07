/**
 * ============================================================================
 * FILE: frontend/src/components/landing/Questions.jsx
 * ============================================================================
 * Straight answers, including the unflattering ones.
 *
 * The limitations are stated rather than buried: scanned PDFs genuinely do not
 * work, the resume text genuinely does leave the server to reach the model, and
 * the score genuinely is not a prediction of interviews. A page that only makes
 * claims in its own favour is the thing that reads as inauthentic.
 *
 * Built on native <details>, so it is keyboard and screen-reader accessible with
 * no JavaScript, and the only motion is the one the reader asks for.
 * ============================================================================
 */

import { Plus } from "lucide-react";

const QUESTIONS = [
  {
    q: "What happens to my resume after I upload it?",
    a: "It is held in server memory for the length of the request and never written to a disk or a database. The text extracted from it is sent to Google's Gemini API to produce the analysis, so it does leave this server. Once the report comes back, nothing about your file is kept.",
  },
  {
    q: "Why PDF only?",
    a: "PDF is what applicant tracking systems receive, so scoring anything else would be scoring a file no employer sees. One limitation worth knowing: a PDF exported from a scan or photo has no text layer, and there is nothing to read. If your report comes back nearly empty, that is usually why.",
  },
  {
    q: "How seriously should I take the score?",
    a: "Treat it as a consistent yardstick, not a prediction. The same resume always scores the same way, so it is a reliable before-and-after measure when you make an edit. It cannot tell you whether a particular company will call, and no tool can. The category breakdown is more useful than the headline number.",
  },
  {
    q: "Are the salary figures reliable?",
    a: "They are an estimate for your experience level and location, not an offer and not sourced from verified payroll data. Use the band to sense-check a number you have been given, not to set your expectations on its own.",
  },
  {
    q: "Does it cost anything?",
    a: "No. There is no account, no paywall and no trial. You can run it as many times as you like while you iterate on your resume.",
  },
];

export const Questions = () => (
  <section
    id="questions"
    className="relative z-10 w-full border-t border-hairline/60 py-24 sm:py-28"
  >
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="grid gap-12 lg:grid-cols-[22rem_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="t-section text-paper">Questions</h2>
          <p className="t-body mt-4">
            Including what this does not do well.
          </p>
        </div>

        <div>
          {QUESTIONS.map(({ q, a }) => (
            <details key={q} className="group border-t border-hairline">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 focus-ring-custom">
                <span className="t-card-title text-paper transition-colors group-hover:text-violet">
                  {q}
                </span>
                <Plus
                  className="mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0 text-dim transition-transform duration-300 group-open:rotate-45 group-hover:text-violet"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-[42rem] pb-7 pr-6 text-sm leading-[1.7] text-muted">
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </div>
  </section>
);
