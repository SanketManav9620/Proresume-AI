/**
 * ============================================================================
 * FILE: backend/services/jobService.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the live job listing search service that queries active positions from LinkedIn.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh service file candidate ke skills aur location ke hisaab se live LinkedIn jobs dhoondhti hai.
 * Iska sabse kamaal ka feature hai "5-Second Timeout Guard" (`Promise.race`).
 * LinkedIn scraper agar slow ho ya block kare, toh server atakta nahi hai — 5 second me cancel
 * hoke empty array `[]` return kar deta hai, taaki user ka resume analysis turant screen par show ho sake.
 * 
 * ITS TASK:
 * 1. Takes user attributes (skills, location, experience level).
 * 2. Queries real-time job openings using `linkedin-jobs-api`.
 * 3. Implements an essential 5-second `Promise.race` timeout guard.
 * 4. Returns an array of job objects (with title, company, logo, link) to the controller.
 * 
 * WHY IS THE TIMEOUT CRITICAL? (INTERVIEW TIP)
 * In production engineering, third-party services (like LinkedIn scraping or external APIs)
 * can occasionally lag or take 20+ seconds to respond.
 * If we didn't have a timeout, the user's resume analysis would be stuck waiting on jobs!
 * The 5-second timeout ensures the resume analysis ALWAYS returns promptly to the user.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Step 4 of `analyzeResumeController` inside `resumeController.js`.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - Returns an array of job listings (or an empty array `[]` on timeout/failure)
 *   back to `resumeController.js`.
 * ============================================================================
 */

const linkedIn = require("linkedin-jobs-api");

/**
 * FUNCTION: searchJobs(queryOptions)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Searches LinkedIn for matching career opportunities with an enforced 5-second timeout.
 * 
 * 💡 Hinglish: Candidate ke keywords & location se LinkedIn scrape karta hai, aur 5 second ke andar results ya fallback `[]` deta hai.
 * 
 * PARAMETER:
 * @param {Object} queryOptions - Search parameters:
 *   - `keyword`: e.g. "React, Node.js, JavaScript"
 *   - `location`: e.g. "New York, USA" or "Bangalore, India"
 *   - `experienceLevel`: e.g. "Entry Level" or "Mid-Senior Level"
 *   - `limit`: Maximum number of results to fetch (5)
 *   - `page`: Page index string ("0")
 * 
 * RETURNS:
 * @returns {Promise<Array>} - Resolves to an array of job objects or an empty array `[]`.
 */
async function searchJobsDetailed(queryOptions) {
  try {
    // Step 1: Create a Promise that automatically rejects after 5000 milliseconds (5 seconds).
    // 💡 Hinglish: 5-second ka timer promise jo 5s hote hi reject ho jayega.
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Job search timeout")), 5000)
    );

    // Step 2: Use Promise.race to run LinkedIn query against the timeout timer.
    // Whichever finishes first wins:
    // - If LinkedIn responds in 2 seconds -> `response` gets the jobs!
    // - If LinkedIn takes 6 seconds -> `timeout` fires first, throwing an error caught below.
    // 💡 Hinglish: Promise.race dono promises ko daudata hai: jo pehle complete hoga wo jeet jayega.
    const response = await Promise.race([linkedIn.query(queryOptions), timeout]);

    // Step 3: Return the job list (or empty array if null)
    return { jobs: response || [], complete: true };
  } catch (error) {
    // Graceful Degradation: If search timed out or failed, log the error but do NOT crash the app.
    // 💡 Hinglish: Graceful Degradation: Agar scraper time out ya fail hua, toh app crash nahi hogi, khali array [] return hoga.
    console.error("Error searching jobs (gracefully falling back to empty list):", error.message);
    // `complete: false` lets a caller tell "LinkedIn did not answer" apart
    // from "LinkedIn answered with nothing" — the job panel words those differently.
    return { jobs: [], complete: false };
  }
}

/**
 * Backwards-compatible wrapper: resolves to the job array only, exactly as
 * `searchJobs` always has. The analysis controller keeps using this.
 */
async function searchJobs(queryOptions) {
  const { jobs } = await searchJobsDetailed(queryOptions);
  return jobs;
}

/**
 * Date windows the job panel can ask for. The keys are what the API accepts
 * from the browser; the values are the exact strings `linkedin-jobs-api` maps
 * to LinkedIn's `f_TPR` filter ("past week" -> r604800, "past month" -> r2592000).
 * Anything else is rejected rather than passed through to the scraper.
 *
 * 💡 Hinglish: Browser sirf "any", "week", "month" bhej sakta hai; baaki sab reject.
 */
const DATE_RANGES = {
  any: "",
  week: "past week",
  month: "past month",
};

/**
 * FUNCTION: normalizeExperienceLevel(raw)
 *
 * `linkedin-jobs-api` only recognises exact keys ("entry level", "associate",
 * "senior", ...). The model returns free text such as "Mid-Level (3+ years)",
 * which matched none of them, so the experience filter was silently dropped on
 * every search. This maps the free text onto the keys LinkedIn understands.
 * Returns "" (no filter) when nothing matches, which is the old behaviour.
 *
 * 💡 Hinglish: AI ka "Mid-Level (3+ years)" jaisa text LinkedIn ke exact keys me convert karta hai.
 */
function normalizeExperienceLevel(raw) {
  const s = String(raw || "").toLowerCase();
  if (/intern/.test(s)) return "internship";
  if (/(director|head of|\bvp\b|vice president)/.test(s)) return "director";
  if (/(executive|chief|c-level|cxo)/.test(s)) return "executive";
  if (/(senior|lead|principal|staff)/.test(s)) return "senior";
  if (/(mid|associate|intermediate)/.test(s)) return "associate";
  if (/(entry|junior|graduate|fresher|beginner)/.test(s)) return "entry level";
  return "";
}

/**
 * FUNCTION: buildJobQuery({ skills, location, experienceLevel, range, limit })
 *
 * The single place a LinkedIn query is assembled, used both by the initial
 * search inside the resume analysis and by `GET /jobs` when the reader changes
 * the date filter, so both always search the same way.
 *
 * With a date window the results are sorted newest-first; without one,
 * LinkedIn's own relevance order is kept.
 */
function buildJobQuery({ skills, location, experienceLevel, range = "any", limit = 9 }) {
  const keyword = Array.isArray(skills)
    ? skills.filter(Boolean).join(", ")
    : String(skills || "");

  const dateSincePosted = DATE_RANGES[range] ?? "";

  return {
    keyword,
    location: String(location || ""),
    experienceLevel: normalizeExperienceLevel(experienceLevel),
    dateSincePosted,
    sortBy: dateSincePosted ? "recent" : "",
    limit: String(limit),
    page: "0",
  };
}

// Export the search helpers for use in controllers
module.exports = {
  searchJobs,
  searchJobsDetailed,
  buildJobQuery,
  normalizeExperienceLevel,
  DATE_RANGES,
};
 