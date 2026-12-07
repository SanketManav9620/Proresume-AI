/**
 * ============================================================================
 * FILE: frontend/src/hooks/useResumeAnalysis.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is a Custom React Hook (`useResumeAnalysis`).
 * In clean React architecture, we separate "UI presentation" (JSX) from "business logic & state".
 * This hook houses all the state variables and asynchronous functions for the application.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh ek Custom React Hook hai jisme frontend ka saara state management (results, loading, error)
 * aur business logic (file upload handling, 1.2s demo mode, auto-scroll) rehta hai.
 * Presentation components (jaise App.jsx) se business logic ko alag rakhne ke liye banaya gaya hai.
 * 
 * ITS TASK:
 * 1. Manages state for:
 *    - `results`: The complete resume analysis data object (scores, skills, jobs, etc.).
 *    - `loading`: Boolean flag to show/hide the fullscreen loading spinner.
 *    - `error`: Stores any error message if parsing or AI analysis fails.
 * 2. Provides `fileUp()`: Event handler triggered when a user selects or drops a PDF file.
 * 3. Provides `handleDemo()`: Loads pre-computed sample data with a simulated delay (demo mode).
 * 4. Manages auto-scroll via `resultsRef` and `useEffect` so the user is smoothly guided to results.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Called during component initialization inside `App.jsx` (`const { results, loading... } = useResumeAnalysis()`).
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - Calling `fileUp(e)` triggers `analyzeResumeApi(file)` in `services/api.js`.
 * - When `results` changes, `useEffect` triggers a smooth scroll to `#results-container`.
 * - `App.jsx` re-renders and passes `results` down to dashboard components.
 * ============================================================================
 */

import { useState, useRef, useEffect } from "react";
import { analyzeResumeApi } from "../services/api";
import { demoAnalysisData } from "../data/demoData";

/**
 * HOOK: useResumeAnalysis()
 * 
 * RETURNS:
 * An object exposing:
 * - `results`: Analysis data or null
 * - `loading`: Boolean
 * - `error`: Error string or null
 * - `resultsRef`: Ref attached to dashboard container
 * - `fileUp`: Function to handle PDF upload
 * - `handleDemo`: Function to trigger instant demo mode
 */
export function useResumeAnalysis() {
  // State 1: Stores the JSON response from backend or demo data
  const [results, setResults] = useState(null);

  // State 2: True while API call or demo timeout is executing; triggers <Loader />
  const [loading, setLoading] = useState(false);

  // State 3: Holds error message string to display red alert banner if something fails
  const [error, setError] = useState(null);

  // Ref: Reference to the DOM element of the results container for automatic scrolling
  const resultsRef = useRef(null);

  /**
   * FUNCTION: fileUp(e)
   * 
   * WHAT DOES THIS FUNCTION DO?
   * Triggered when a file input changes (user selects or drops a PDF).
   * 
   * 💡 Hinglish: User jab PDF upload karta hai, toh yeh loading spinner on karta hai, backend API ko call karta hai aur results state me save karta hai.
   * 
   * STEP-BY-STEP FLOW:
   * 1. Extracts the selected file from the event object (`e.target.files[0]`).
   * 2. Sets `loading = true` and clears previous errors/results.
   * 3. Calls `analyzeResumeApi(file)` to POST the PDF to the backend.
   * 4. On success: Updates `results` with the backend data.
   * 5. On failure: Captures the error message in `error`.
   * 6. Finally: Sets `loading = false`.
   */
  const fileUp = async (fileOrEvent) => {
    // Accepts either a File - which is what the hero's drop target hands over -
    // or a change event from a bare file input, so callers can pass whichever
    // they happen to have.
    const file =
      typeof File !== "undefined" && fileOrEvent instanceof File
        ? fileOrEvent
        : fileOrEvent?.target?.files?.[0];
    if (!file) return;

    // Reset UI state before starting
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      // Send file to Express backend API
      const data = await analyzeResumeApi(file);
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * FUNCTION: handleDemo()
   * 
   * WHAT DOES THIS FUNCTION DO?
   * Allows recruiters, interviewers, or users without a resume file to test the full UI instantly.
   * 
   * 💡 Hinglish: Bina kisi PDF ke live dashboard test karne ke liye 1.2 second delay ke sath sample resume data load karta hai.
   * 
   * STEP-BY-STEP FLOW:
   * 1. Sets `loading = true` and clears previous errors/results.
   * 2. Runs a 1.2-second timeout to simulate realistic AI processing.
   * 3. Sets `results` to `demoAnalysisData` and resets `loading = false`.
   */
  const handleDemo = () => {
    setLoading(true);
    setError(null);
    setResults(null);

    setTimeout(() => {
      setResults(demoAnalysisData);
      setLoading(false);
    }, 1200);
  };

  /**
   * SIDE EFFECT: Smooth Auto-Scroll
   * 
   * WHAT DOES THIS DO?
   * As soon as `results` is populated with data (whether from live upload or demo mode),
   * this `useEffect` hook automatically and smoothly scrolls the browser down to the dashboard.
   * 
   * 💡 Hinglish: Jaise hi analysis ka result state me save hota hai, screen smoothly niche dashboard section tak scroll ho jati hai.
   */
  useEffect(() => {
    if (results && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [results]);

  // Expose state and action handlers to components
  return {
    results,
    loading,
    error,
    resultsRef,
    fileUp,
    handleDemo,
  };
}
 