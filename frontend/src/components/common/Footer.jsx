/**
 * ============================================================================
 * FILE: frontend/src/components/common/Footer.jsx
 * ============================================================================
 * Site footer.
 *
 * The previous version was three credit lines: "Made with ❤️ by Sanket", a
 * middle-dot meta string, and the tagline "Advanced AI Career Analytics &
 * Real-Time Market Intelligence". All of it is gone — the first two are
 * personal signage rather than product, and the third is a string of
 * superlatives that tells a visitor nothing.
 *
 * What replaces it is a plain description and links that actually resolve. No
 * placeholder legal pages are listed here, because none exist yet and inventing
 * them in the footer is exactly the kind of detail that makes a site feel fake.
 * ============================================================================
 */

import { Logo } from "./Logo";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#whats-inside", label: "What you get" },
  { href: "#questions", label: "Questions" },
];

export const Footer = () => (
  <footer className="relative z-10 w-full border-t border-hairline bg-ink">
    <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
      <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-dim">
            A free resume scorer. Upload a PDF, see how tracking software reads
            it, and find out what to fix first.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3">
          {LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="w-fit rounded text-sm text-muted transition-colors hover:text-paper"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-12 flex flex-col gap-3 border-t border-hairline/70 pt-6 text-[0.8125rem] text-dim sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} ProResume AI</p>
        <p>
          Scores are guidance, not a guarantee of an interview.
        </p>
      </div>
    </div>
  </footer>
);
