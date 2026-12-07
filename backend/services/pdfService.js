/**
 * ============================================================================
 * FILE: backend/services/pdfService.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the PDF text extraction service.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh service file user ke upload kiye huye PDF ke binary buffer ko padhti hai
 * aur usme se saara plain text (characters & words) extract karti hai.
 * Agar PDF corrupted ho ya photo-scan ho jisme selectable text nahi hai,
 * toh yeh clean error return kar deti hai.
 * 
 * ITS TASK:
 * 1. Takes the raw binary file buffer of an uploaded PDF.
 * 2. Reads all text pages inside the PDF document using `pdf-parse`.
 * 3. Sanitizes and trims whitespace from the extracted text.
 * 4. Ensures the document contains actual readable text (not empty or scanned image only).
 * 5. Returns the clean text string to the controller.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * In Step 1 of `analyzeResumeController` inside `resumeController.js`.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * - If text extraction succeeds, the resolved text string returns to `resumeController.js`
 *   which immediately passes it to Step 2 (`aiService.js`).
 * - If the PDF cannot be parsed, an error is thrown and caught in `resumeController.js`,
 *   which responds to the user with HTTP 400.
 * ============================================================================
 */

// Note: We import directly from 'pdf-parse/lib/pdf-parse.js'.
// This avoids bundling dummy test files in serverless environments like Vercel.
const pdf = require("pdf-parse/lib/pdf-parse.js");

/**
 * FUNCTION: extractTextFromPDF(fileBuffer)
 * 
 * WHAT DOES THIS FUNCTION DO?
 * Converts a raw binary PDF buffer into human-readable plain text.
 * 
 * 💡 Hinglish: Buffer ko Uint8Array me convert karke `pdf-parse` ko deta hai aur cleaned plain text string return karta hai.
 * 
 * PARAMETER:
 * @param {Buffer} fileBuffer - The binary bytes of the uploaded PDF provided by Multer.
 * 
 * RETURNS:
 * @returns {Promise<string>} - Resolves to the plain text representation of the resume.
 */
async function extractTextFromPDF(fileBuffer) {
  // Check 1: Ensure buffer is provided
  // 💡 Hinglish: Pehle verify karte hain ki binary buffer khali toh nahi hai.
  if (!fileBuffer) {
    throw new Error("No file buffer provided for PDF parsing");
  }

  let data;
  try {
    // Step 1: Pass the buffer wrapped as a Uint8Array to pdf-parse.
    // Uint8Array guarantees cross-platform compatibility across Node.js versions and serverless runtimes.
    // 💡 Hinglish: pdf-parse library PDF ke har page ko parse karke string nikal leti hai.
    data = await pdf(new Uint8Array(fileBuffer));
  } catch (pdfErr) {
    // If the PDF file is corrupted or not a valid PDF structure, throw a clear error.
    const error = new Error("Failed to parse PDF document");
    error.details = pdfErr.message;
    throw error;
  }

  // Step 2: Extract text and trim leading/trailing whitespace.
  const text = (data?.text || "").trim();

  // Check 2: If the text is empty, the PDF might be an image-only scan without an OCR text layer.
  // 💡 Hinglish: Agar text length zero aayi, iska matlab PDF image-only scan hai jisme readable text layer exist nahi karti.
  if (!text) {
    throw new Error("Unable to extract text from PDF. The document may be empty or an image scan without text.");
  }

  // Step 3: Return the clean text to the caller (`resumeController.js`).
  return text;
}

// Export the service function for use in controllers
module.exports = {
  extractTextFromPDF,
};
 