/**
 * ============================================================================
 * FILE: backend/controllers/jobController.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * Handles `GET /jobs` — re-runs the live LinkedIn search for an existing
 * analysis with a date window ("any", "week" or "month").
 *
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Jab user job panel me "Past week" ya "Past month" choose karta hai, toh frontend
 * yeh endpoint call karta hai. Resume dobara analyse nahi hota — sirf LinkedIn search
 * naye date filter ke saath dobara chalti hai.
 *
 * WHY A SEPARATE ENDPOINT?
 * The analysis returns only a handful of listings. Filtering those few by date
 * in the browser would usually leave nothing, so the filter has to ask LinkedIn
 * again with `f_TPR` set. This endpoint does that without re-uploading the PDF
 * or spending another Gemini call.
 *
 * INPUT (query string):
 *   skills          comma-separated, required
 *   location        required
 *   experienceLevel optional, free text (normalised in jobService)
 *   range           "any" | "week" | "month", defaults to "any"
 *
 * OUTPUT: { range, jobs: [...], complete }
 *   complete is false when LinkedIn timed out or rate-limited the request, so
 *   an empty list means "try again", not "nothing was posted".
 * ============================================================================
 */

const { searchJobsDetailed, buildJobQuery, DATE_RANGES } = require("../services/jobService");

// Inputs go into an outbound scrape, so they are bounded before use.
const MAX_SKILLS_CHARS = 300;
const MAX_LOCATION_CHARS = 120;
const MAX_EXPERIENCE_CHARS = 80;

async function searchJobsController(req, res) {
  const range = String(req.query.range || "any").toLowerCase();
  const skills = String(req.query.skills || "").slice(0, MAX_SKILLS_CHARS).trim();
  const location = String(req.query.location || "").slice(0, MAX_LOCATION_CHARS).trim();
  const experienceLevel = String(req.query.experienceLevel || "")
    .slice(0, MAX_EXPERIENCE_CHARS)
    .trim();

  if (!Object.prototype.hasOwnProperty.call(DATE_RANGES, range)) {
    return res.status(400).json({
      error: `Unknown range "${range}". Use one of: ${Object.keys(DATE_RANGES).join(", ")}.`,
    });
  }
  if (!skills || !location) {
    return res.status(400).json({
      error: "Both skills and location are needed to search for openings.",
    });
  }

  const query = buildJobQuery({
    skills: skills.split(",").map((s) => s.trim()),
    location,
    experienceLevel,
    range,
  });

  // Never throws: resolves to { jobs: [], complete: false } on timeout or
  // rate limiting, which LinkedIn does to quick back-to-back requests.
  const { jobs, complete } = await searchJobsDetailed(query);
  return res.json({ range, jobs, complete });
}

module.exports = {
  searchJobsController,
};
