/**
 * ============================================================================
 * FILE: backend/services/aiService.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the Artificial Intelligence (AI) service that interacts with Google's Gemini models.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh file Google Gemini AI ke sath saari communication sambhalti hai.
 * Yeh resume text ko ek strict prompt me fit karti hai, Gemini REST API ko call karti hai,
 * aur agar koi model rate-limit (429) ya busy ho, toh automatically 4 alag-alag Gemini models
 * par fallback karke clean, structured JSON analysis object return karti hai.
 * 
 * ITS TASK:
 * 1. Takes the plain text extracted from the user's resume.
 * 2. Injects it into a structured prompt enforcing strict JSON output.
 * 3. Sends an HTTP request to Google's Gemini REST API with the user's API key.
 * 4. Implements automatic model fallback: if one Gemini model is busy or hits rate limits,
 *    it seamlessly tries the next model in the list (`GEMINI_MODELS`).
 * 5. Cleans and parses the AI's JSON response, ensuring it is ready for the controller.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * In Step 2 of `analyzeResumeController` inside `resumeController.js`.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - Returns the parsed JavaScript analysis object back to `resumeController.js` for score scaling.
 * - If all models fail, it throws an error that gets caught and returned as HTTP 500.
 * ============================================================================
 */

const fetch = require("node-fetch");
const { GEMINI_MODELS } = require("../config/constants");

/**
 * FUNCTION: buildAnalysisPrompt(resumeText)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Crafts a precise System + User prompt instructing Google Gemini to act as a 
 * senior talent acquisition specialist and career coach.
 * 
 * 💡 Hinglish: Gemini AI ke liye structured prompt banata hai, aur strict JSON schema enforce karta hai taaki AI conversational filler na de, sirf valid JSON format me analysis de.
 * 
 * PARAMETER:
 * @param {string} resumeText - The plain text content extracted from the candidate's PDF.
 * 
 * RETURNS:
 * @returns {string} - The full prompt string including instructions, JSON schema, and resume text.
 * 
 * WHY IS THIS IMPORTANT?
 * Large Language Models (LLMs) can be unpredictable unless given strict structural rules.
 * This prompt forces Gemini to respond strictly in valid JSON without conversational filler.
 */
function buildAnalysisPrompt(resumeText) {
  return `
    As a senior career coach and resume analyst with 20 years of experience in talent acquisition and career development, analyze the following resume. Follow these exact guidelines without deviation. Your analysis must be structured only in the JSON format provided below. Do not include any additional text, comments, or explanations outside of the JSON response.

    ### **Scoring Rules:**
    - **Evaluate all categories out of 100.**
    - Do **NOT** adjust them to fit any predefined limit. We will scale them mathematically.

    ### **STRICT Output Rules**
    - **DO NOT** include any fields outside of the required JSON structure.
    - **detailed_feedback** must always be present with meaningful insights.
    - Ensure all sections have valid JSON structure and correct data types.
    - **DO NOT** add extra comments, explanations, or text outside the JSON.

    ### **Expected JSON Output Format:**
    {
      "score": {
        "total": <0-100>, 
        "breakdown": {
          "skills": <0-100>, 
          "experience": <0-100>, 
          "achievements": <0-100>, 
          "format": <0-100>, 
          "education": <0-100>
        }
      },
      "roles": [
        {
          "title": "<role title>", 
          "match_percentage": <0-100>,
          "key_qualifications": ["<qual1>", "<qual2>", "<qual3>"]
        }
      ],
      "skills_analysis": {
        "strong_skills": ["<skill1>", "<skill2>", "<skill3>"],
        "missing_skills": ["<skill1>", "<skill2>", "<skill3>"],
        "improvement_areas": ["<area1>", "<area2>", "<area3>"]
      },
      "detailed_feedback": {
        "strengths": ["<strength1>", "<strength2>", "<strength3>"],
        "weaknesses": ["<weakness1>", "<weakness2>", "<weakness3>"],
        "improvement_tips": ["<tip1>", "<tip2>", "<tip3>", "<tip4>", "<tip5>"]
      },
      "location": "<city and country as written in the resume, or exactly \"India\" if the resume does not mention a location>",
      "experience_level": "<experience level extracted or inferred from resume>",
      "salary_insights": {
        "estimated_salary_range": {
          "low": <annual salary low, in Indian rupees, as a whole number e.g. 1200000>,
          "high": <annual salary high, in Indian rupees, as a whole number e.g. 1800000>,
          "currency": "INR"
        },
        "salary_factors": ["<factor1>", "<factor2>", "<factor3>"]
      },
      "ats_compatibility": {
        "score": <0-100>,
        "status": "<Pass | Needs Optimization>",
        "checks": [
          { "name": "Standard PDF Format", "passed": true, "tip": "PDF structure parsed cleanly" },
          { "name": "Section Headers", "passed": true, "tip": "Core resume headers present" },
          { "name": "Action Verbs & Impact", "passed": true, "tip": "Strong verbs used throughout" },
          { "name": "Keyword & Skill Density", "passed": true, "tip": "Industry keywords matching roles" }
        ]
      }
    }

    ### **Resume Content for Analysis:** 
    ${resumeText}

    **Final Instructions:**
    - **Ensure all breakdown scores are out of 100.**
    - **Do NOT scale them down—we will handle that separately.**
    - **Ensure all fields match the expected JSON structure.**
    - **Extract the location exactly as the resume states it. If the resume does not mention a location, set "location" to "India".**
    - **Always give the salary range in Indian rupees (INR), as full annual amounts (not lakhs, not monthly). If the candidate is based outside India, estimate for their market and convert to INR.**
    - **Use AI to deduce the experience level, relevant skills, and other job-related attributes from the resume text.**
    - **Provide realistic salary insights based on the user's location, skills, and experience, always in INR.**
    - **Search for jobs based on the extracted location, experience level, and skills.**
    `;
}

/**
 * FUNCTION: analyzeResumeWithAI(resumeText)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Sends the formatted prompt to Google Gemini API with automatic model retry/fallback logic.
 * 
 * 💡 Hinglish: Yeh function Gemini REST API ko prompt bhejta hai. Agar primary model fail ho, toh loop chala kar backup models se retry karta hai aur JSON parse karta hai.
 * 
 * PARAMETER:
 * @param {string} resumeText - The plain text of the resume.
 * 
 * RETURNS:
 * @returns {Promise<Object>} - Resolves to the parsed JavaScript object containing the complete analysis.
 * 
 * FLOW OF EXECUTION:
 * 1. Checks that `GEMINI_API_KEY` exists in environment variables.
 * 2. Generates prompt via `buildAnalysisPrompt(resumeText)`.
 * 3. Iterates through each model in `GEMINI_MODELS` (e.g. `gemini-3.5-flash-lite`, `gemini-3.6-flash`, etc.).
 * 4. Makes an HTTP POST request to the Google Generative Language endpoint.
 * 5. If HTTP status is 200 (OK), it breaks the loop immediately.
 * 6. If an error occurs (e.g. 429 quota or 404 model not found), logs a warning and tries the next model.
 * 7. Extracts the returned text, removes any markdown code wrappers (like ```json), and parses it into JSON.
 */
async function analyzeResumeWithAI(resumeText) {
  // Step 1: Verify API Key configuration
  // 💡 Hinglish: Check karte hain ki .env me GEMINI_API_KEY set hai ya nahi.
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured in environment variables. Please add GEMINI_API_KEY."
    );
  }

  // Step 2: Build prompt string
  const prompt = buildAnalysisPrompt(resumeText);
  let response;
  let lastError = "";
  let lastStatus = 0;

  // Gemini's flash models return 503 "overloaded" fairly often, and 429 when the
  // free tier's rate limit is hit. Both are transient: the previous version gave
  // each model a single attempt, so one unlucky burst walked the whole list in
  // four requests and failed the upload even though a one-second wait would have
  // succeeded. Transient statuses are now retried briefly before moving on.
  const TRANSIENT = new Set([429, 500, 502, 503, 504]);
  const ATTEMPTS_PER_MODEL = 3;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  outer: for (const modelName of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt++) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: "application/json", // Native JSON mode
                temperature: 0.7, // Balanced creativity and analytical consistency
              },
            }),
          }
        );

        if (res.ok) {
          response = res;
          break outer;
        }

        lastStatus = res.status;
        lastError = await res.text();

        // 404 (retired model), 400 (bad request) and 403 (bad key) will never
        // succeed on a retry, so move straight to the next model.
        if (!TRANSIENT.has(res.status)) {
          console.warn(`Model ${modelName} returned ${res.status}; trying next model.`);
          continue outer;
        }

        if (attempt < ATTEMPTS_PER_MODEL) {
          const backoffMs = 400 * 2 ** (attempt - 1); // 400ms, 800ms
          console.warn(
            `Model ${modelName} returned ${res.status} (attempt ${attempt}/${ATTEMPTS_PER_MODEL}); retrying in ${backoffMs}ms.`
          );
          await sleep(backoffMs);
        }
      } catch (err) {
        lastError = err.message;
        if (attempt < ATTEMPTS_PER_MODEL) await sleep(400 * 2 ** (attempt - 1));
      }
    }
  }

  if (!response || !response.ok) {
    const detail = String(lastError || "").slice(0, 300);
    const friendly =
      lastStatus === 429
        ? "The analysis service is rate limited right now. Wait a minute and try again."
        : lastStatus === 403 || lastStatus === 401
        ? "The analysis service rejected the API key. Check GEMINI_API_KEY."
        : TRANSIENT.has(lastStatus)
        ? "The analysis service is busy right now. Try again in a moment."
        : "The analysis service could not be reached.";
    const err = new Error(friendly);
    err.details = `Last status ${lastStatus}: ${detail}`;
    throw err;
  }

  // Step 5: Read the response JSON from Gemini
  const completion = await response.json();
  const responseContent =
    completion?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  if (!responseContent) {
    throw new Error("Empty or invalid response content from AI provider");
  }

  // Step 6: Sanitize and parse JSON string
  // Sometimes AI models prepend ```json and append ``` around code blocks.
  // We strip these characters to ensure JSON.parse doesn't crash.
  // 💡 Hinglish: Agar LLM ne ```json markdown wrapper laga diya ho, toh use regex se remove karke pure JSON.parse karte hain.
  try {
    const cleanedText = responseContent
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const analysis = JSON.parse(cleanedText);
    
    // Return parsed object back to `resumeController.js`
    return analysis;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    const parseErr = new Error("Failed to parse AI response");
    parseErr.details = error.message;
    throw parseErr;
  }
}

// Export the AI analysis function for use in controllers
module.exports = {
  analyzeResumeWithAI,
};
 