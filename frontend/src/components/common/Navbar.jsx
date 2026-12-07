/**
 * ============================================================================
 * FILE: frontend/src/components/common/Navbar.jsx
 * ============================================================================
 * Sticky site header.
 *
 * Previously this bar carried an "AI Intelligence v2.0" badge and a
 * "Made by Sanket" tag, which is signage a real product does not put in its
 * header. Both are gone. The space now does the job a header is for: naming the
 * product, letting people reach the three sections of the page, and offering
 * the primary action.
 *
 * The border and background only appear once the page has scrolled, so the
 * header sits transparently over the wave field at rest.
 * ============================================================================
 */

import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Logo } from "./Logo";

const SECTIONS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#whats-inside", label: "What you get" },
  { href: "#questions", label: "Questions" },
];

export const Navbar = ({ onDemoClick, onUploadClick }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled
          ? "border-b border-hairline bg-ink/88 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className="rounded-lg"
          aria-label="ProResume AI, back to top"
        >
          <Logo />
        </a>

        <nav aria-label="Page sections" className="hidden items-center gap-1 md:flex">
          {SECTIONS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-paper"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDemoClick}
            className="hidden rounded-xl px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-paper sm:inline-flex"
          >
            Sample report
          </button>
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex items-center rounded-xl border border-violet/45 bg-violet/12 px-4 py-2 text-sm font-semibold text-paper transition-colors hover:border-violet hover:bg-violet/22"
          >
            Upload resume
          </button>
        </div>
      </div>
    </header>
  );
};

Navbar.propTypes = {
  onDemoClick: PropTypes.func,
  onUploadClick: PropTypes.func,
};
