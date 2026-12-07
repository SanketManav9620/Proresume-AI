/**
 * ============================================================================
 * FILE: backend/server.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the main gateway and entry point for the entire backend application.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh file poore backend ka main darwaza (entry point) hai. Jab bhi server start hota hai
 * ya frontend se koi bhi request aati hai, sabse pehle yahan aati hai. Yeh CORS allow karta hai,
 * JSON parse karta hai, aur saari resume-related requests ko `resumeRoutes.js` me bhej deta hai.
 * 
 * ITS TASK:
 * 1. Loads environment variables (like GEMINI_API_KEY, PORT) from the .env file.
 * 2. Creates the Express application instance.
 * 3. Sets up global middlewares (CORS for cross-origin security, JSON body parsing).
 * 4. Defines the base health-check route.
 * 5. Directs all resume-related requests to the resume route handlers.
 * 6. Starts the HTTP web server if running locally, or exports the app for Vercel Serverless.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Control reaches here the very first moment you start the backend server
 * (e.g., using `node server.js` or `npm start`), and for every single incoming HTTP request.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * When an incoming HTTP request arrives:
 * 1. It passes through the CORS middleware (to verify the browser is allowed to talk to this backend).
 * 2. It passes through express.json() (to parse any JSON payload in the request body).
 * 3. If the path matches "/" with a GET method, it replies immediately with a health status.
 * 4. Otherwise, it forwards control to `resumeRoutes.js` via `app.use("/", resumeRoutes)`.
 * ============================================================================
 */

// Step 1: Load environment variables from the ".env" file into `process.env`.
// This must be done right at the top so that services like Gemini AI can access API keys.
require("dotenv").config();

// Step 2: Import required modules.
// - express: The standard Node.js web server framework.
// - cors: Cross-Origin Resource Sharing middleware allowing the React frontend (running on a different port or domain) to communicate with this server.
// - resumeRoutes: The modular router file that handles all resume upload and analysis endpoints.
const express = require("express");
const cors = require("cors");
const resumeRoutes = require("./routes/resumeRoutes");

// Step 3: Initialize the Express application instance.
// `app` represents our web application and holds all middlewares, routes, and server configuration.
const app = express();

/**
 * MIDDLEWARE SETUP:
 * Middlewares are functions that run in order on every incoming HTTP request before reaching route handlers.
 */

// Middleware 1: CORS Configuration
// - `origin: "*"` allows requests from any client domain (e.g. Vite frontend on localhost:5173 or Vercel).
// - `methods`: Specifies allowed HTTP methods (GET, POST, OPTIONS).
// - `allowedHeaders`: Specifies permitted HTTP headers sent by the client.
// 💡 Hinglish: Browser ko allow karta hai ki wo kisi bhi domain ya port (jaise React localhost:5173) se bina security error ke backend ko call kar sake.
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware 2: JSON Body Parser
// Automatically converts incoming request bodies with "Content-Type: application/json" into a JavaScript object in `req.body`.
// 💡 Hinglish: Frontend se aane wale JSON data ko parse karke req.body me ready-to-use JavaScript object bana deta hai.
app.use(express.json());

// Middleware 3: Pre-flight OPTIONS Handler
// Browsers send an automatic OPTIONS request before sending POST requests with custom headers.
// This responds to all OPTIONS requests with permission to proceed.
// 💡 Hinglish: Browser POST request bhejne se pehle jo dummy confirmation (pre-flight test) bhejta hai, use approve karta hai.
app.options("*", cors());

/**
 * ROUTE DEFINITIONS:
 */

// Route 1: Health Check Route
// WHAT IT DOES: Checks if the backend server is alive and responding.
// WHEN DOES A REQUEST REACH HERE? When someone visits `GET http://localhost:8080/` in a browser or monitoring tool.
// HOW IT RESPONDS: Sends a simple plain-text string with status 200 OK.
// WHERE DOES CONTROL GO NEXT? The response cycle ends here; no further middlewares are called for this request.
// 💡 Hinglish: Simple ping route hai jo batata hai ki server chal raha hai aur healthy hai.
app.get("/", (req, res) => {
  res.send("ProResume AI Backend is running cleanly");
});

// Route 2: Forwarding to Resume API Routes
// WHAT IT DOES: Forwards all requests matching "/" or "/analyze" to `routes/resumeRoutes.js`.
// WHEN DOES A REQUEST REACH HERE? Whenever a client makes a request to the server (e.g., POST /analyze).
// WHERE DOES CONTROL GO NEXT? Control moves to `backend/routes/resumeRoutes.js`.
// 💡 Hinglish: Resume upload aur analysis ki saari POST requests ko `resumeRoutes.js` file ke paas aage bhej deta hai.
app.use("/", resumeRoutes);

/**
 * SERVER STARTUP & EXPORT:
 */

// Define the port number. Reads from environment variable PORT (useful for cloud hosting),
// or defaults to 8080 for local development.
const PORT = process.env.PORT || 8080;

// Check if this script is being executed directly via `node server.js`.
// If yes, start the local HTTP server listener on port 8080.
// If it is being imported by Vercel Serverless Functions, we do NOT call app.listen(),
// instead Vercel handles wrapping the exported `app` automatically.
// 💡 Hinglish: Agar terminal se `node server.js` chalaya toh port 8080 par listen karega. Vercel deployment me serverless wrapper automatically handle karega.
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () =>
    console.log(`Server running on port ${PORT}`)
  );
}

// Export the configured express `app` instance.
// This enables Vercel serverless deployment (`api/index.js` or `vercel.json`) and automated testing.
module.exports = app;
 