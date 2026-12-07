/**
 * ============================================================================
 * FILE: frontend/src/components/hero/Hero.jsx
 * ============================================================================
 * The hero: headline, the upload target, and the route into a sample report.
 *
 * The dropzone is the hero object rather than an illustration, because the
 * page has exactly one thing it wants you to do. Everything around it stays
 * quiet so that target is unmistakable.
 *
 * Changes from the previous version:
 *  - Drag and drop now works. The old zone said "Drop your resume here" but
 *    had no drag handlers at all, so dropping a file did nothing.
 *  - Files are checked for type and size before any network call, and the
 *    message says what to do next instead of only what went wrong.
 *  - The badge reading "AI-Powered Resume Analysis & Job Matching" and the
 *    sparkle icon are gone; the headline carries the proposition instead.
 *  - The perpetually bouncing chevron pointed at the footer. It is now a real
 *    link to the first section.
 * ============================================================================
 */

import { useCallback, useId, useRef, useState } from "react";
import PropTypes from "prop-types";
import { FileUp, ArrowDown, AlertCircle } from "lucide-react";

const MAX_BYTES = 5 * 1024 * 1024; // Matches the backend's multer limit exactly

const FACTS = [
  "No account needed",
  "PDF up to 5 MB",
  "Processed in memory, not stored",
];

export const Hero = ({ funcUpload, loading, onDemoClick, inputRef }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [rejection, setRejection] = useState(null);
  const dragDepth = useRef(0);
  const describedBy = useId();

  /** Validates before spending a request, then hands the file up. */
  const accept = useCallback(
    (file) => {
      if (!file) return;

      const isPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        setRejection("That file isn't a PDF. Export your resume as PDF and try again.");
        return;
      }
      if (file.size > MAX_BYTES) {
        const mb = (file.size / 1024 / 1024).toFixed(1);
        setRejection(`That PDF is ${mb} MB. Compress it under 5 MB and try again.`);
        return;
      }

      setRejection(null);
      funcUpload(file);
    },
    [funcUpload]
  );

  const onInputChange = (e) => {
    accept(e.target.files?.[0]);
    // Reset so selecting the same file twice still fires a change event
    e.target.value = "";
  };

  /* -- drag and drop --------------------------------------------------- */
  // dragenter/dragleave fire for every child element, so depth is counted
  // rather than toggled; otherwise the highlight flickers as the pointer
  // crosses the inner text.
  const onDragEnter = (e) => {
    e.preventDefault();
    dragDepth.current += 1;
    if (!loading) setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const onDrop = (e) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (loading) return;
    accept(e.dataTransfer.files?.[0]);
  };

  return (
    <section
      id="top"
      className="relative z-10 flex w-full flex-col items-center justify-center px-5 pb-20 pt-14 sm:px-8 sm:pt-20"
    >
      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        <h1 className="t-display max-w-[19ch] text-balance text-paper sm:max-w-none">
          See your resume the way a recruiter&rsquo;s software does.
        </h1>

        <p className="t-lede mt-6 text-balance">
          Upload a PDF and get a score out of 100, the gaps holding it back, a
          salary range for your profile, and live openings that match.
        </p>

        {/* ---- the upload target ---------------------------------------- */}
        <div className="mt-11 w-full max-w-xl">
          <label
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
            className={`group relative block cursor-pointer rounded-[1.75rem] border bg-ink-raised/72 p-9 backdrop-blur-xl transition-[border-color,background-color,box-shadow,opacity] duration-300 sm:p-11 ${
              isDragging
                ? "border-mint/70 bg-mint/[0.07] shadow-[0_0_0_6px_rgba(0,230,118,0.09)]"
                : "border-hairline hover:border-violet/60 hover:bg-ink-raised/85"
            } ${loading ? "pointer-events-none opacity-55" : ""}`}
          >
            {/* Dashed inner rule reads as "drop target" without turning the
                whole panel into a dashed box */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-3 rounded-[1.3rem] border border-dashed transition-colors duration-300 ${
                isDragging ? "border-mint/50" : "border-hairline/70 group-hover:border-violet/35"
              }`}
            />

            <span className="relative flex flex-col items-center gap-5">
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-300 ${
                  isDragging
                    ? "border-mint/60 bg-mint/15 text-mint"
                    : "border-violet/35 bg-violet/12 text-violet group-hover:scale-105"
                }`}
              >
                <FileUp className="h-6 w-6" strokeWidth={1.8} />
              </span>

              <span className="flex flex-col gap-1.5">
                <span className="t-card-title text-[1.1875rem] text-paper">
                  {isDragging ? "Drop it to start" : "Drop your resume, or browse"}
                </span>
                <span id={describedBy} className="text-sm text-dim">
                  PDF only, up to 5 MB
                </span>
              </span>
            </span>

            <input
              ref={inputRef}
              id="resume-input"
              type="file"
              accept="application/pdf,.pdf"
              onChange={onInputChange}
              disabled={loading}
              aria-describedby={describedBy}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </label>

          {/* Rejected files explain the fix, in the interface's own voice */}
          {rejection && (
            <p
              role="alert"
              className="mt-4 flex items-start justify-center gap-2 text-sm text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{rejection}</span>
            </p>
          )}

          <p className="mt-5 text-sm text-dim">
            Don&rsquo;t have a PDF handy?{" "}
            <button
              type="button"
              onClick={onDemoClick}
              disabled={loading}
              className="rounded font-semibold text-violet underline decoration-violet/35 decoration-1 underline-offset-[5px] transition-colors hover:text-paper hover:decoration-paper/50 disabled:opacity-50"
            >
              Open a sample report
            </button>
          </p>
        </div>

        {/* ---- plain facts, no badges ----------------------------------- */}
        <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-[0.8125rem] text-dim">
          {FACTS.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-violet/70" />
              {fact}
            </li>
          ))}
        </ul>
      </div>

      {!loading && (
        <a
          href="#how-it-works"
          className="mt-16 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-dim transition-colors hover:text-paper"
        >
          <ArrowDown className="h-4 w-4" strokeWidth={1.8} />
          What the report covers
        </a>
      )}
    </section>
  );
};

Hero.propTypes = {
  funcUpload: PropTypes.func,
  loading: PropTypes.bool,
  onDemoClick: PropTypes.func,
  inputRef: PropTypes.object,
};
