/**
 * ============================================================================
 * FILE: backend/routes/resumeRoutes.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the API route definition file for resume processing.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh file API routing aur file upload interceptor hai. Jab user frontend se PDF upload
 * karta hai, toh Multer middleware us file ko hard drive par save karne ke bajaye
 * seedhe RAM (memory buffer) me 5MB limit ke sath store karta hai aur fir controller ko forward kar deta hai.
 * 
 * ITS TASK:
 * 1. Defines the endpoints (`POST /analyze` and `POST /`) that the frontend calls.
 * 2. Integrates Multer middleware to handle multipart/form-data file uploads.
 * 3. Keeps file data in memory (RAM) instead of saving it to the server's hard drive.
 * 4. Forwards the validated upload request to the `resumeController`.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Control reaches here when an incoming HTTP request from the frontend matches the routes
 * mounted by `server.js` (e.g., `POST http://localhost:8080/analyze`).
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * 1. The request first hits the Multer middleware (`upload.single("resume")`).
 * 2. Multer parses the binary stream and attaches `req.file` (with `.buffer`, `.originalname`, etc.).
 * 3. Once Multer finishes, control moves directly to `analyzeResumeController` in `resumeController.js`.
 * ============================================================================
 */

const express = require("express");
const multer = require("multer");
const { analyzeResumeController } = require("../controllers/resumeController");
const { searchJobsController } = require("../controllers/jobController");

// Create an isolated Express Router instance to define modular endpoints
const router = express.Router();

/**
 * MULTER STORAGE CONFIGURATION:
 * We use `multer.memoryStorage()`.
 * Why? In modern cloud environments (like Vercel, AWS Lambda, or Render), servers are often
 * "stateless" or have read-only file systems. Saving files to disk can fail or cause disk leaks.
 * Storing the PDF in memory as a binary Buffer (`req.file.buffer`) is fast, secure,
 * and ideal for directly passing to the PDF parser service.
 * 
 * 💡 Hinglish: Disk par file save nahi karte, RAM buffer me rakhte hain taaki serverless deploy (Vercel) par fast aur safe rahe.
 */
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Safeguard: Maximum 5MB file size limit (5MB se badi file reject ho jayegi)
  }
});

/**
 * ROUTE: POST /analyze & POST /
 * 
 * WHAT IT DOES:
 * Accepts a multipart/form-data request containing a single PDF file under the field name "resume".
 * 
 * FLOW OF EXECUTION:
 * 1. Client sends POST request with FormData -> 
 * 2. `upload.single("resume")` intercepts the request ->
 * 3. Multer verifies the field name is "resume" and buffers the file bytes into `req.file.buffer` ->
 * 4. `analyzeResumeController` is called to execute PDF extraction, AI analysis, and job matching.
 * 
 * 💡 Hinglish: Frontend se 'resume' field me aane wali PDF ko accept karta hai aur processing ke liye analyzeResumeController ko handover karta hai.
 */
// Re-runs the live job search with a date window ("any" | "week" | "month")
// without re-analysing the resume. Declared before the catch-all POST "/".
router.get("/jobs", searchJobsController);

router.post("/analyze", upload.single("resume"), analyzeResumeController);
router.post("/", upload.single("resume"), analyzeResumeController);

// Export router to be mounted in `server.js`
module.exports = router;
 