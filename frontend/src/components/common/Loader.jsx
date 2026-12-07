/**
 * ============================================================================
 * FILE: frontend/src/components/common/Loader.jsx
 * ============================================================================
 * Full-screen state while an analysis runs.
 *
 * The previous version showed "Analyzing your resume with AI Engine..." over
 * "Made with ❤️ by Sanket ✨". Both are gone: the first is a brag about the
 * machinery, and the second is a personal signature in the middle of a user's
 * task.
 *
 * In their place, the stages the request genuinely moves through, so the wait
 * explains itself. The rail is deliberately indeterminate — the backend reports
 * no real percentage, and inventing one would be a lie told in a progress bar.
 * ============================================================================
 */

import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";

const STAGES = [
  "Reading the PDF",
  "Extracting the text layer",
  "Scoring against the rubric",
  "Checking how trackers parse it",
  "Matching roles and openings",
];

export const Loader = () => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Advances through the stages and holds on the last one rather than
    // looping, so the copy never contradicts a request that is taking a while.
    const id = setInterval(() => {
      setStage((s) => (s < STAGES.length - 1 ? s + 1 : s));
    }, 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(ellipse_42%_34%_at_center,rgba(5,2,15,0.88),rgba(5,2,15,0.35)_60%,transparent)] px-6"
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-hairline border-t-violet" />
          <LogoMark className="h-7 w-7 text-violet" />
        </div>

        <p className="t-card-title mt-7 text-[1.0625rem] text-paper">
          {STAGES[stage]}
        </p>

        <div className="mt-6 h-px w-full max-w-[13rem] overflow-hidden bg-hairline">
          <span className="block h-full w-1/3 animate-[slide_1.4s_ease-in-out_infinite] bg-violet" />
        </div>

        <p className="mt-6 text-[0.8125rem] text-dim">
          Usually under 30 seconds. Keep this tab open.
        </p>
      </div>

      <style>{`
        @keyframes slide {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
};
