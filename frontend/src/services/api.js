/**
 * ============================================================================
 * FILE: frontend/src/services/api.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the frontend HTTP networking service (API client).
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh frontend ka networking/API bridge hai. Jab user PDF file choose karta hai,
 * toh yeh file ko `FormData` me pack karta hai ('resume' key ke sath),
 * backend ke `/analyze` endpoint par POST request bhejta hai, aur response JSON data return karta hai.
 * 
 * ITS TASK:
 * 1. Reads the backend URL from environment variables (`import.meta.env.VITE_API_URL`).
 * 2. Formats and validates the endpoint destination (`/analyze`).
 * 3. Packages the user's PDF resume file into a standard `FormData` object.
 * 4. Executes an asynchronous `fetch()` POST request across the network to the backend.
 * 5. Handles response codes (HTTP 200 vs 400/500 errors) and parses JSON data.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Whenever a user selects or drops a PDF file in the Hero section,
 * `useResumeAnalysis.js` triggers `analyzeResumeApi(file)`.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - The browser sends an HTTP request over the network to the Node.js Express server (`server.js`).
 * - While waiting, the frontend displays the `<Loader />` animation.
 * - When the backend responds with HTTP 200, the parsed data resolves and returns
 *   to `useResumeAnalysis.js`, which updates React state to render the dashboard.
 * - If the backend fails, an error is thrown and displayed in an error banner.
 * ============================================================================
 */

// Step 1: Resolve the target API URL.
// In development, it defaults to "http://localhost:8080/analyze".
// In production on Vercel, it reads the deployed backend domain from `.env`.
// 💡 Hinglish: Backend ka exact URL calculate karta hai — development me localhost:8080 aur production me deployed domain.
const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080/analyze";
export const API_URL =
  rawApiUrl.endsWith("/analyze") || rawApiUrl.endsWith("/")
    ? rawApiUrl
    : `${rawApiUrl}/analyze`;

/**
 * FUNCTION: analyzeResumeApi(file)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Sends the user's uploaded PDF file to the backend via HTTP POST multipart/form-data.
 * 
 * 💡 Hinglish: User ki selected PDF file ko multipart/form-data me wrap karke backend par send karta hai.
 * 
 * PARAMETER:
 * @param {File} file - The browser File object selected by the user.
 * 
 * RETURNS:
 * @returns {Promise<Object>} - The parsed analysis JSON returned from the backend.
 */
export async function analyzeResumeApi(file) {
  // Step 1: Create a FormData instance.
  // Because we are uploading binary file data (not plain text/JSON),
  // we must use multipart/form-data. FormData handles this automatically.
  // 💡 Hinglish: Binary file upload ke liye FormData banakar 'resume' key add karte hain jo Multer expect karta hai.
  const formData = new FormData();
  formData.append("resume", file); // Must match the name expected by Multer: upload.single("resume")

  // Step 2: Make the network POST request.
  const response = await fetch(API_URL, {
    method: "POST",
    body: formData, // The browser automatically attaches the correct boundary headers
  });

  // Step 3: Safely attempt to parse the response body as JSON.
  const data = await response.json().catch(() => null);

  // Step 4: Check if the HTTP status indicates failure (e.g. 400 Bad Request or 500 Server Error).
  if (!response.ok) {
    const errorMsg =
      data?.details ||
      data?.error ||
      `Server error (${response.status}). Please check environment variables and backend logs.`;
    throw new Error(errorMsg);
  }

  // Step 5: Return successful analysis data to the hook.
  return data;
}
 
/**
 * Base URL for the backend, derived from API_URL so the job search follows
 * whatever VITE_API_URL points at (localhost in development, the deployed
 * backend in production) without a second environment variable.
 */
const API_BASE = API_URL.replace(/\/analyze\/?$/, "").replace(/\/$/, "");
export const JOBS_URL = `${API_BASE}/jobs`;

/**
 * FUNCTION: searchJobsApi({ skills, location, experienceLevel, range, signal })
 *
 * Re-runs the live LinkedIn search for an existing analysis with a date window,
 * without re-uploading the resume or spending another Gemini call.
 *
 * `range` is "any" | "week" | "month". `signal` is an AbortSignal so a quick
 * change of filter cancels the request it replaces.
 *
 * Resolves to { range, jobs, complete }. `complete` is false when LinkedIn
 * timed out or rate-limited the search, meaning an empty list is "try again",
 * not "nothing posted".
 *
 * 💡 Hinglish: Date filter badalne par sirf job search dobara chalti hai, resume nahi.
 */
export async function searchJobsApi({ skills, location, experienceLevel, range = "any", signal }) {
  const params = new URLSearchParams({
    skills: (Array.isArray(skills) ? skills : [skills]).filter(Boolean).join(","),
    location: location || "",
    experienceLevel: experienceLevel || "",
    range,
  });

  const response = await fetch(`${JOBS_URL}?${params}`, { signal });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Job search failed (${response.status}).`);
  }
  return {
    range: data?.range ?? range,
    jobs: Array.isArray(data?.jobs) ? data.jobs : [],
    complete: data?.complete !== false,
  };
}
