/**
 * ============================================================================
 * FILE: frontend/src/App.jsx
 * ============================================================================
 * Root layout and orchestrator.
 *
 * Composition, outermost first:
 *   - the cursor ribbon canvas and the Perlin wave field (both decorative, both
 *     masked so they never compete with text for contrast)
 *   - scroll progress rail, header
 *   - the hero upload target
 *   - either the marketing sections or, once an analysis exists, the report
 *   - footer
 *
 * The landing sections unmount once results arrive. Leaving "How it works"
 * sitting underneath a finished report would be odd: at that point the page has
 * stopped being a pitch and become a document.
 * ============================================================================
 */

import { useCallback, useRef } from "react";
import { AlertTriangle } from "lucide-react";

import Waves from "./blocks/Backgrounds/Waves/Waves";
import useCanvasCursor from "./blocks/canvasCursor";
import { ScrollP } from "./components/common/ScrollP";
import { Navbar } from "./components/common/Navbar";
import { Footer } from "./components/common/Footer";
import { Loader } from "./components/common/Loader";
import { locationOf } from "./utils/region";
import { Hero } from "./components/hero/Hero";
import { HowItWorks } from "./components/landing/HowItWorks";
import { WhatsInside } from "./components/landing/WhatsInside";
import { Questions } from "./components/landing/Questions";
import { HeaderOverview } from "./components/dashboard/HeaderOverview";
import { CategoryScores } from "./components/dashboard/CategoryScores";
import { AtsCompatibility } from "./components/dashboard/AtsCompatibility";
import { SalaryInsights } from "./components/dashboard/SalaryInsights";
import { ActionRoadmap } from "./components/dashboard/ActionRoadmap";
import { RecommendedRoles } from "./components/dashboard/RecommendedRoles";
import { SkillsAssessment } from "./components/dashboard/SkillsAssessment";
import { DetailedFeedback } from "./components/dashboard/DetailedFeedback";
import { JobMatches } from "./components/dashboard/JobMatches";
import { useResumeAnalysis } from "./hooks/useResumeAnalysis";

export default function ResumeAnalyzer() {
  const { results, loading, error, resultsRef, fileUp, handleDemo } =
    useResumeAnalysis();

  useCanvasCursor();

  // Shared with the header so "Upload resume" opens the same picker as the
  // hero's drop target, rather than duplicating a second hidden input.
  const fileInputRef = useRef(null);
  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const hasReport = Boolean(results || error);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-ink text-paper">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* Cursor ribbon. Mounted here so it sits above the wave field but below
          every interactive layer; the hook no-ops on touch and reduced motion. */}
      <canvas id="canvas" className="pointer-events-none fixed inset-0 z-30" />

      {/* The wave field. `wave-mask` fades it at the page edges and softens it
          behind the headline, which is what keeps the hero copy readable
          without flattening the whole field with a blanket opacity. The scan
          bar sweeps it now and then, runs continuously while a resume is
          being read, and stays out of the way once the report is up. */}
      <div className="wave-mask pointer-events-none fixed inset-0 z-0">
        <Waves
          className="h-full w-full"
          lineColor="rgba(150, 108, 255, 0.78)"
          lineColorEnd="rgba(99, 82, 232, 0.34)"
          backgroundColor="transparent"
          waveSpeedX={0.009}
          waveSpeedY={0.0055}
          waveAmpX={38}
          waveAmpY={20}
          friction={0.94}
          tension={0.005}
          maxCursorMove={180}
          xGap={12}
          yGap={28}
          cursorGlow={0.5}
          glowRadius={280}
          scanMode={loading ? "active" : hasReport ? "off" : "idle"}
        />
      </div>

      {/* While a resume is being read the page steps aside, so the loader sits
          directly on the wave field and the scan is the whole picture.
          `invisible` also takes the hidden controls out of the tab order. */}
      <div className={loading ? "invisible" : undefined}>
        <ScrollP />
        <Navbar onDemoClick={handleDemo} onUploadClick={openFilePicker} />
      </div>

      {loading && <Loader />}

      <main
        id="main"
        className={`relative z-10 flex w-full flex-col items-center ${loading ? "invisible" : ""}`}
      >
        <Hero
          funcUpload={fileUp}
          loading={loading}
          onDemoClick={handleDemo}
          inputRef={fileInputRef}
        />

        {/* The pitch, until there is something better to show */}
        {!hasReport && !loading && (
          <>
            <HowItWorks />
            <WhatsInside />
            <Questions />
          </>
        )}

        {hasReport && (
          <div
            ref={resultsRef}
            id="results-container"
            className="w-full max-w-7xl px-4 pb-16 sm:px-8"
          >
            {error && (
              <div
                role="alert"
                className="rounded-3xl border border-rose-500/35 bg-rose-500/10 p-6 backdrop-blur-xl sm:p-8"
              >
                <AlertTriangle className="mb-4 h-9 w-9 text-rose-400" strokeWidth={1.8} />
                <h2 className="t-card-title text-[1.25rem] text-paper">
                  That analysis didn&rsquo;t finish
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-rose-200/90">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="mt-6 inline-flex items-center rounded-xl border border-violet/45 bg-violet/12 px-4 py-2 text-sm font-semibold text-paper transition-colors hover:border-violet hover:bg-violet/22"
                >
                  Try another file
                </button>
              </div>
            )}

            {results && !loading && (
              <div className="w-full space-y-8 animate-fadeIn">
                <HeaderOverview results={results} />

                <CategoryScores breakdown={results?.score?.breakdown} />

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <AtsCompatibility atsData={results?.ats_compatibility} />
                  <SalaryInsights salaryData={results?.salary_insights} />
                </div>

                <ActionRoadmap results={results} />
                <RecommendedRoles roles={results?.roles} />
                <SkillsAssessment skillsAnalysis={results?.skills_analysis} />
                <DetailedFeedback feedback={results?.detailed_feedback} />
                <JobMatches
                  jobs={results?.job_search_results}
                  query={{
                    skills: results?.skills_analysis?.strong_skills,
                    location: locationOf(results?.location),
                    experienceLevel: results?.experience_level,
                  }}
                />
              </div>
            )}
          </div>
        )}

        <Footer />
      </main>
    </div>
  );
}
