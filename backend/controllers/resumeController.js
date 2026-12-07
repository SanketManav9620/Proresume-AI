/**
 * ============================================================================
 * FILE: backend/controllers/resumeController.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the central Orchestrator (Controller) of the backend.
 * In MVC (Model-View-Controller) architecture, controllers act as the "brain":
 * they receive HTTP requests, call the necessary worker services in sequence,
 * format the data, and send the final HTTP response back to the client.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh file poore backend ka 'Head Brain' (Orchestrator) hai. Iska kaam step-by-step hai:
 * 1. File check karna -> 2. PDF se plain text nikalna -> 3. Gemini AI se analysis karwana ->
 * 4. Scores ko mathematically 100-point rubric me scale karna -> 5. LinkedIn se matching live jobs scrape karna ->
 * aur finally pura analysis JSON bana kar React frontend ko response bhej dena.
 * 
 * ITS TASK:
 * 1. Validates that a file was actually sent in the request (`req.file`).
 * 2. Calls `pdfService` to extract raw readable text from the uploaded PDF binary buffer.
 * 3. Calls `aiService` to send the resume text to Google Gemini AI for deep evaluation.
 * 4. Calls `scoreScaler` to mathematically scale raw AI scores into our standard 100-point rubric.
 * 5. Calls `jobService` to search live LinkedIn job postings matching the candidate's skills & location.
 * 6. Returns the consolidated analysis object as a JSON response to the React frontend.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Immediately after `resumeRoutes.js` and Multer successfully parse the incoming PDF upload.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - If any step encounters an error, a descriptive HTTP error (400 or 500) is returned.
 * - When all 4 steps succeed, `res.json(analysis)` sends the full payload to the React frontend,
 *   closing this HTTP request-response cycle.
 * ============================================================================
 */

// Import worker services and utilities:
const { extractTextFromPDF } = require("../services/pdfService");
const { analyzeResumeWithAI } = require("../services/aiService");
const { searchJobs, buildJobQuery } = require("../services/jobService");
const { scaleScores } = require("../utils/scoreScaler");
const { normalizeRegion } = require("../utils/regionNormalizer");

/**
 * FUNCTION: analyzeResumeController(req, res)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Coordinates the full end-to-end pipeline of resume evaluation.
 * 
 * 💡 Hinglish: Ye main asynchronous function hai jo upload hue resume ko process karke complete report return karta hai.
 * 
 * PARAMETERS:
 * - `req` (Express Request): Contains `req.file` populated by Multer (contains `buffer`, `originalname`, etc.).
 * - `res` (Express Response): The HTTP response object used to send status codes and JSON back to the user.
 * 
 * STEP-BY-STEP FLOW:
 */
async function analyzeResumeController(req, res) {
  try {
    // ------------------------------------------------------------------------
    // PRE-CHECK: Validate file presence
    // ------------------------------------------------------------------------
    // When control enters here, we first check if Multer captured a file.
    // If the user clicked submit without selecting a file, reject immediately with HTTP 400 Bad Request.
    // 💡 Hinglish: Agar user ne bina file choose kiye request bhej di, toh turant 400 Bad Request error throw karo.
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // ------------------------------------------------------------------------
    // STEP 1: Extract plain text from PDF buffer
    // ------------------------------------------------------------------------
    // WHAT IT DOES: Passes the binary buffer (`req.file.buffer`) to `extractTextFromPDF`.
    // WHY: AI models cannot read raw binary PDF streams; they need clean plain text.
    // HOW CONTROL MOVES: Control pauses here (`await`) while pdf-parse reads the pages.
    // 💡 Hinglish: Binary PDF bytes ko readable plain English text me convert karte hain taaki AI model use padh sake.
    let text;
    try {
      text = await extractTextFromPDF(req.file.buffer);
    } catch (pdfErr) {
      // If the PDF is corrupted, password-protected, or has unreadable scanned images,
      // return HTTP 400 with a helpful error message and stop further execution.
      return res.status(400).json({
        error: pdfErr.message || "Failed to parse PDF document",
        details: pdfErr.details,
      });
    }

    // ------------------------------------------------------------------------
    // STEP 2: Send extracted text to Google Gemini AI for evaluation
    // ------------------------------------------------------------------------
    // WHAT IT DOES: Invokes `analyzeResumeWithAI(text)`.
    // The service constructs the prompt, sends it to Gemini API (with fallback retry logic),
    // and returns a structured JSON object containing scores, skills, roles, and tips.
    // HOW CONTROL MOVES: Control pauses here (`await`) while the AI network request completes.
    // 💡 Hinglish: Extracted resume text ko Gemini AI API ko bhejte hain aur strict JSON format me feedback/scores lete hain.
    let analysis;
    try {
      analysis = await analyzeResumeWithAI(text);
    } catch (aiErr) {
      // If all Gemini fallback models fail or API key is invalid, return HTTP 500 Internal Server Error.
      return res.status(500).json({
        error: aiErr.message || "AI Analysis failed",
        details: aiErr.details,
      });
    }

    // ------------------------------------------------------------------------
    // STEP 3: Validate and mathematically scale category scores
    // ------------------------------------------------------------------------
    // WHAT IT DOES: The AI returns raw scores out of 100 for each category.
    // We pass `analysis.score.breakdown` to `scaleScores()` to map them into:
    // skills (/25), experience (/25), achievements (/20), format (/15), education (/15).
    // HOW CONTROL MOVES: Updates `analysis.score.breakdown` and `analysis.score.total` in memory.
    // 💡 Hinglish: AI ke 0-100 percentage scores ko hamare 5 fixed categories (25, 25, 20, 15, 15 = 100) me mathematically convert karte hain taaki rounding drift na ho.
    if (!analysis.score?.breakdown) {
      return res.status(500).json({
        error: "Missing score breakdown in AI analysis response",
      });
    }

    const { scaledScores, totalScore } = scaleScores(analysis.score.breakdown);
    analysis.score.breakdown = scaledScores;
    analysis.score.total = totalScore;

    // ------------------------------------------------------------------------
    // STEP 4: Live Job Matching (LinkedIn Integration)
    // ------------------------------------------------------------------------
    // WHAT IT DOES: Reads the candidate's top detected skills and extracted location.
    // If found, queries live LinkedIn jobs to give the user immediate opportunities.
    // WHY INSIDE A TRY/CATCH? Job search is an enhancement; if LinkedIn fails or times out,
    // we do NOT want the entire resume analysis to fail. We gracefully default to an empty list `[]`.
    // 💡 Hinglish: User ke skills aur location se live LinkedIn jobs scrape karte hain. Agar LinkedIn block kare ya lag kare, toh bhi crash nahi karte, khali list [] return karte hain (Graceful Degradation).
    // Location from the resume or "India"; salary always in rupees. Done
    // before the job search so jobs are searched in the same place.
    normalizeRegion(analysis);

    const strongSkills = analysis.skills_analysis?.strong_skills || [];
    const keyword = Array.isArray(strongSkills) ? strongSkills.join(", ") : "";

    if (analysis.location && keyword) {
      try {
        // Same builder that GET /jobs uses, so the date filter in the job
        // panel re-runs exactly this search with a narrower window.
        const jobQuery = buildJobQuery({
          skills: strongSkills,
          location: analysis.location,
          experienceLevel: analysis.experience_level,
          range: "any",
        });
        const jobSearchResults = await searchJobs(jobQuery);
        analysis.job_search_results = jobSearchResults;
      } catch (jobErr) {
        console.error("Job search error:", jobErr);
        analysis.job_search_results = [];
      }
    } else {
      analysis.job_search_results = [];
    }

    // ------------------------------------------------------------------------
    // FINAL RESPONSE: Send complete JSON payload back to React
    // ------------------------------------------------------------------------
    // Sends HTTP 200 with the full structured analysis (scores, roadmap, jobs, etc.).
    // Control finishes here; the client receives the data and renders the dashboard.
    // 💡 Hinglish: Sab kuch ready hone ke baad HTTP 200 ke sath pura analysis JSON React frontend ko bhej dete hain.
    return res.json(analysis);
  } catch (error) {
    // Global fallback error handler for unexpected runtime exceptions
    console.error("Error in analyzeResumeController:", error);
    return res.status(500).json({
      error: "Analysis failed",
      details: error.message,
    });
  }
}

// Export controller function for usage in `routes/resumeRoutes.js`
module.exports = {
  analyzeResumeController,
};
 