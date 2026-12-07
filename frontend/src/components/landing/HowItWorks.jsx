/**
 * ============================================================================
 * FILE: frontend/src/components/landing/HowItWorks.jsx
 * ============================================================================
 * Three steps, on a rail.
 *
 * Numbered markers are used here because this genuinely is a sequence — upload,
 * read, act — and not because numbering decorates a list. The steps sit against
 * hairline rules rather than inside three identical shadowed cards, which keeps
 * the section from reading as the stock feature grid.
 * ============================================================================
 */


const STEPS = [
  {
    n: "1",
    title: "Upload the PDF",
    body:
      "The same file you send to employers. It is read in memory and never written to disk.",
  },
  {
    n: "2",
    title: "It gets parsed and scored",
    body:
      "The text layer is extracted, then graded against a fixed 100-point rubric across five weighted areas.",
  },
  {
    n: "3",
    title: "You get a plan, and openings",
    body:
      "Specific edits ranked by impact, the skills worth adding next, and live roles matched to your profile.",
  },
];

export const HowItWorks = () => (
  <section
    id="how-it-works"
    className="relative z-10 w-full border-t border-hairline/60 py-24 sm:py-28"
  >
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="max-w-2xl">
        <h2 className="t-section text-paper">Three steps, about a minute</h2>
        <p className="t-body mt-4">
          No form to fill in and no account to create. The only thing it needs
          from you is the file.
        </p>
      </div>

      <ol className="mt-14 grid gap-y-8 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-0">
        {STEPS.map(({ n, title, body }, i) => (
          <li
            key={n}
            className={`border-t border-hairline pt-7 sm:border-t-0 sm:pt-0 ${
              i > 0 ? "sm:border-l sm:pl-8" : ""
            }`}
          >
            {/* Tabular numerals keep the markers optically aligned */}
            <span className="block text-sm font-semibold text-violet">{n}</span>
            <h3 className="t-card-title mt-3 text-paper">{title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
