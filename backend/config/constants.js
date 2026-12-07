/**
 * ============================================================================
 * FILE: backend/config/constants.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the central constants and configuration file for the backend.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh file backend ke fixed rules aur configuration constants ko store karti hai.
 * Jaise: categories ke maximum points (Skills 25, Experience 25, Achievements 20, Format 15, Education 15)
 * aur Gemini AI ke backup models ki priority list, taaki yeh values logic files me hardcode na karni padein.
 * 
 * ITS TASK:
 * 1. Stores fixed business rules and scoring limits so they aren't hardcoded in logic files.
 * 2. Defines the model fallback order when talking to Google Gemini AI API.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Control reaches here whenever another file (like `scoreScaler.js` or `aiService.js`)
 * executes `require("../config/constants")` to read these values.
 * 
 * HOW DOES THIS IMPACT THE SYSTEM FLOW?
 * - `MAX_LIMITS`: Used by `scoreScaler.js` to normalize AI's raw 100-point scores into weighted categories.
 * - `GEMINI_MODELS`: Used by `aiService.js` in a loop to retry other models if one is busy or deprecated.
 * ============================================================================
 */

/**
 * Category Score Maximum Limits:
 * In our system, the final resume score is calculated out of 100 points.
 * To provide balanced feedback, we assign weighted maximum points to 5 core areas:
 * - skills: 25 points maximum (technical & soft competencies)
 * - experience: 25 points maximum (job titles, tenure, responsibilities)
 * - achievements: 20 points maximum (measurable impact, quantifiable results)
 * - format: 15 points maximum (ATS friendliness, readability, structure)
 * - education: 15 points maximum (degrees, certifications, coursework)
 * Total: 25 + 25 + 20 + 15 + 15 = 100 points total.
 * 
 * 💡 Hinglish: Har category ke max points: Skills (25), Experience (25), Achievements (20), Format (15), Education (15) = 100 Total.
 */
const MAX_LIMITS = {
  skills: 25,
  experience: 25,
  achievements: 20,
  format: 15,
  education: 15,
};

/**
 * Gemini AI Model Fallback Priority List:
 * Free-tier or standard AI APIs can experience rate limits (HTTP 429), temporary outages (HTTP 503),
 * or model deprecation. 
 * By providing an ordered array of models, `aiService.js` iterates through them one by one.
 * If the first model fails, it automatically falls back to the next model without crashing the user's request.
 * 
 * Verified against the Generative Language API on 2026-12-07: `gemini-2.0-flash`
 * and `gemini-1.5-flash` have been retired and now return 404, so the old list
 * had no working fallback at all - if both primaries were busy (503/429), every
 * remaining attempt 404'd and the upload failed.
 *
 * The tail is now the `-latest` aliases, which Google repoints as versions are
 * retired, so this list cannot rot the same way again.
 *
 * 💡 Hinglish: Model priority: pehle fast `3.5-flash-lite`, fir `3.6-flash`,
 * fir self-updating `flash-lite-latest` aur `flash-latest` aliases.
 */
const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",    // 1st: fast, cost-efficient, lightweight
  "gemini-3.6-flash",         // 2nd: higher quality fallback
  "gemini-flash-lite-latest", // 3rd: alias, always points at a live lite model
  "gemini-flash-latest",      // 4th: alias, always points at a live flash model
];

/**
 * Region defaults. Every report is shown in Indian rupees, and a resume that
 * names no location is treated as India.
 *
 * INR_PER_UNIT is only a safety net for the rare reply where the model ignores
 * the prompt and answers in another currency. The rates are approximate
 * (December 2026) and are not meant for anything beyond a rough estimate.
 */
const DEFAULT_LOCATION = "India";
const INR_PER_UNIT = {
  USD: 88,
  EUR: 102,
  GBP: 117,
  CAD: 63,
  AUD: 58,
  SGD: 68,
  AED: 24,
};

// Export these configuration constants so controllers, services, and utilities can access them.
module.exports = {
  MAX_LIMITS,
  GEMINI_MODELS,
  DEFAULT_LOCATION,
  INR_PER_UNIT,
};
 