# ProResume AI — Codebase & Architecture Navigation Guide

Welcome to **ProResume AI**! This guide is designed to help you quickly understand, navigate, and trace every file, component, function, and data flow in the entire project.

---

## 📑 Table of Contents
1. [Project Overview](#-1-project-overview)
2. [Actual Project Folder Structure](#-2-actual-project-folder-structure)
3. [Folder & File Purpose Directory](#-3-folder--file-purpose-directory)
4. [Frontend Pages, Routing & Component Hierarchy](#-4-frontend-pages-routing--component-hierarchy)
5. [Core Features & Implementing Files](#-5-core-features--implementing-files)
6. [Complete Request & Data Flow Traces](#-6-complete-request--data-flow-traces)
7. [API Endpoints Mapping Table](#-7-api-endpoints-mapping-table)
8. [Architecture & System Design Characteristics](#-8-architecture--system-design-characteristics)
9. [Visual Architecture & Flow Diagrams (Mermaid)](#-9-visual-architecture--flow-diagrams-mermaid)
10. [Feature-to-File Quick Navigation Matrix](#-10-feature-to-file-quick-navigation-matrix)
11. [Local Development & Environment Setup](#-11-local-development--environment-setup)

---

## 🌟 1. Project Overview

- **What problem does it solve?** Job seekers submit resumes without knowing if they meet Applicant Tracking System (ATS) screening standards, which skills they lack, or what jobs match their profile.
- **What does it do?**
  1. Accepts multi-page PDF resumes up to 5MB.
  2. Parses text entirely in memory without writing files to disk.
  3. Sends text to Google Gemini AI to extract candidate location, experience level, ATS compliance, skill gaps, and salary estimates.
  4. Mathematically scales scores into an authoritative 100-point rubric across 5 dimensions.
  5. Scrapes live LinkedIn job postings matching the candidate's skills and location with a 5-second timeout guard.
  6. Renders an interactive dashboard and exports offline `.txt` reports client-side.

---

## 🗂️ 2. Actual Project Folder Structure

```
ProResume-AI/
├── FOLDER_STRUCTURE.md
├── README.md
├── vercel.json
│
├── backend/
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── vercel.json
│   │
│   ├── config/
│   │   └── constants.js
│   │
│   ├── controllers/
│   │   └── resumeController.js
│   │
│   ├── routes/
│   │   └── resumeRoutes.js
│   │
│   ├── services/
│   │   ├── aiService.js
│   │   ├── jobService.js
│   │   └── pdfService.js
│   │
│   └── utils/
│       └── scoreScaler.js
│
└── frontend/
    ├── .env
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── jsrepo.json
    ├── package.json
    ├── package-lock.json
    ├── README.md
    ├── vercel.json
    ├── vite.config.js
    │
    ├── public/
    │   ├── favicon.svg
    │   └── vite.svg
    │
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        │
        ├── assets/
        │   └── react.svg
        │
        ├── blocks/
        │   ├── canvasCursor.jsx
        │   └── Backgrounds/
        │       └── Waves/
        │           └── Waves.jsx
        │
        ├── components/
        │   ├── common/
        │   │   ├── Footer.jsx
        │   │   ├── Loader.jsx
        │   │   ├── Navbar.jsx
        │   │   └── ScrollP.jsx
        │   │
        │   ├── dashboard/
        │   │   ├── ActionRoadmap.jsx
        │   │   ├── AtsCompatibility.jsx
        │   │   ├── CategoryScores.jsx
        │   │   ├── DetailedFeedback.jsx
        │   │   ├── HeaderOverview.jsx
        │   │   ├── JobMatches.jsx
        │   │   ├── RecommendedRoles.jsx
        │   │   ├── SalaryInsights.jsx
        │   │   └── SkillsAssessment.jsx
        │   │
        │   └── hero/
        │       └── Hero.jsx
        │
        ├── data/
        │   └── demoData.js
        │
        ├── hooks/
        │   └── useResumeAnalysis.js
        │
        ├── services/
        │   └── api.js
        │
        └── utils/
            └── exportReport.js
```

---

## 📖 3. Folder & File Purpose Directory

### Root Configuration
- `README.md`: Primary navigation guide and documentation.
- `FOLDER_STRUCTURE.md`: Architectural layout reference and responsibility documentation.
- `vercel.json`: Root Vercel routing configuration routing all incoming traffic to `backend/server.js`.

### Backend (`/backend`)
- `backend/.env`: Environment secrets (`GEMINI_API_KEY`, `PORT`).
- `backend/package.json`: Backend dependencies (`express`, `cors`, `multer`, `pdf-parse`, `node-fetch`, `linkedin-jobs-api`) and npm scripts.
- `backend/server.js`: Express web server entry point, CORS middleware setup, health-check route, and Vercel serverless export.
- `backend/vercel.json`: Serverless deployment configuration declaring `server.js` with `@vercel/node`.
- `backend/config/constants.js`: System-wide business constants (`MAX_LIMITS` for scoring categories and `GEMINI_MODELS` fallback order).
- `backend/controllers/resumeController.js`: Central orchestrator; validates file presence, calls text extraction, invokes AI analysis, scales scores, queries jobs, and returns final JSON.
- `backend/routes/resumeRoutes.js`: Defines `POST /analyze` and `POST /` with Multer memory storage (5MB cap).
- `backend/services/pdfService.js`: Parses uploaded binary PDF buffer into sanitized plain text via `pdf-parse`.
- `backend/services/aiService.js`: Prompts Google Gemini with strict JSON mode and handles the 4-tier model fallback loop.
- `backend/services/jobService.js`: Queries LinkedIn job listings via web scraping with a 5-second `Promise.race` timeout guard.
- `backend/utils/scoreScaler.js`: Normalizes raw 0-100 scores into the 5 weighted rubric categories totaling 100 points.

### Frontend (`/frontend`)
- `frontend/.env`: Frontend environment variables (`VITE_API_URL`).
- `frontend/index.html`: Single Page Application (SPA) HTML shell containing the root mounting div (`<div id="root">`).
- `frontend/package.json`: Frontend dependencies (`react`, `react-dom`, `vite`, `tailwindcss`, `lucide-react`) and scripts.
- `frontend/vite.config.js`: Vite build and React plugin configuration.
- `frontend/vercel.json`: SPA rewrite configuration ensuring all paths redirect to `/index.html`.
- `frontend/src/main.jsx`: Bootstrap entry point mounting the root React application onto the DOM.
- `frontend/src/App.jsx`: Master layout container coordinating background animations, hero section, loader, and 9 dashboard modules.
- `frontend/src/index.css`: Global stylesheet containing Tailwind CSS directives and dark theme baseline.
- `frontend/src/App.css`: Custom layout overrides and utility styles.
- `frontend/src/hooks/useResumeAnalysis.js`: Custom hook managing application state (`results`, `loading`, `error`), upload handler (`fileUp`), and demo mode (`handleDemo`).
- `frontend/src/services/api.js`: API client making multipart/form-data POST requests to `/analyze`.
- `frontend/src/data/demoData.js`: Pre-computed sample resume analysis JSON for instant demo testing without API usage.
- `frontend/src/utils/exportReport.js`: Converts analysis results into a formatted `.txt` report and triggers browser file download via `Blob`.

### Frontend Components & Visual Blocks
- `frontend/src/blocks/canvasCursor.jsx`: Canvas hook generating interactive spring-physics cursor trails.
- `frontend/src/blocks/Backgrounds/Waves/Waves.jsx`: WebGL/Perlin Noise animated canvas background.
- `frontend/src/components/common/Navbar.jsx`: Sticky navigation header with brand and demo trigger.
- `frontend/src/components/common/Footer.jsx`: Bottom copyright and credits footer.
- `frontend/src/components/common/Loader.jsx`: Fullscreen modal spinner displayed during AI processing.
- `frontend/src/components/common/ScrollP.jsx`: Top progress bar tracking window scroll depth.
- `frontend/src/components/hero/Hero.jsx`: Drag-and-drop PDF upload zone and demo button.
- `frontend/src/components/dashboard/HeaderOverview.jsx`: Displays candidate location, experience level, total score circle, and export button.
- `frontend/src/components/dashboard/CategoryScores.jsx`: Visual progress bars for 5 categories (Skills, Experience, Achievements, Format, Education).
- `frontend/src/components/dashboard/AtsCompatibility.jsx`: ATS compatibility score and 4 compliance criteria.
- `frontend/src/components/dashboard/SalaryInsights.jsx`: Estimated market salary bracket and compensation factors.
- `frontend/src/components/dashboard/ActionRoadmap.jsx`: 4-step sequential improvement plan.
- `frontend/src/components/dashboard/RecommendedRoles.jsx`: Top 3 recommended career roles with match percentages.
- `frontend/src/components/dashboard/SkillsAssessment.jsx`: Color-coded pill tags for Strong, Missing, and Improvement skills.
- `frontend/src/components/dashboard/DetailedFeedback.jsx`: Qualitative bullet points for Strengths, Weaknesses, and Actionable Tips.
- `frontend/src/components/dashboard/JobMatches.jsx`: Cards of matching LinkedIn job postings with live keyword search.

---

## 🖥️ 4. Frontend Pages, Routing & Component Hierarchy

### Page Structure
This application is designed as a **Single Page Application (SPA)** with a single reactive view. It does not use heavy multi-page routers (like `react-router-dom`), keeping the bundle ultra-lightweight (61 kB gzipped).

| Page Name | Browser Route | File Location | Description |
| :--- | :--- | :--- | :--- |
| **Main Dashboard & Analyzer** | `/` | `frontend/src/App.jsx` | Full interface displaying hero upload above-the-fold and AI dashboard below-the-fold. |

### Component Tree
```
index.html
└── src/main.jsx
    └── src/App.jsx (Receives state from useResumeAnalysis.js)
        ├── canvas#canvas (Controlled by useCanvasCursor hook)
        ├── <Waves /> (Ambient wave background)
        ├── <ScrollP /> (Scroll progress indicator)
        ├── <Navbar onDemoClick={handleDemo} />
        ├── <Hero funcUpload={fileUp} loading={loading} onDemoClick={handleDemo} />
        ├── <Loader /> (Rendered conditionally when loading === true)
        └── div#results-container (Rendered when results !== null)
            ├── <HeaderOverview results={results} />
            ├── <CategoryScores breakdown={results.score.breakdown} />
            ├── div (2-Column Grid)
            │   ├── <AtsCompatibility atsData={results.ats_compatibility} />
            │   └── <SalaryInsights salaryData={results.salary_insights} />
            ├── <ActionRoadmap />
            ├── <RecommendedRoles roles={results.roles} />
            ├── <SkillsAssessment skillsAnalysis={results.skills_analysis} />
            ├── <DetailedFeedback feedback={results.detailed_feedback} />
            └── <JobMatches jobs={results.job_search_results} />
```

---

## ⚙️ 5. Core Features & Implementing Files

| Feature | Primary Frontend Files | Primary Backend Files |
| :--- | :--- | :--- |
| **1. In-Memory PDF Ingestion** | `Hero.jsx`, `useResumeAnalysis.js`, `api.js` | `resumeRoutes.js` (Multer), `pdfService.js` |
| **2. AI Resume Evaluation & Rubric** | `App.jsx`, `CategoryScores.jsx`, `HeaderOverview.jsx` | `resumeController.js`, `aiService.js`, `scoreScaler.js`, `constants.js` |
| **3. Live Job Search & Scraping** | `JobMatches.jsx` | `jobService.js`, `resumeController.js` |
| **4. Instant Demo Mode** | `Hero.jsx`, `Navbar.jsx`, `useResumeAnalysis.js`, `demoData.js` | *No backend call (client-side simulation)* |
| **5. Offline Report Download** | `HeaderOverview.jsx`, `exportReport.js` | *No backend call (browser Blob API)* |

---

## 🔄 6. Complete Request & Data Flow Traces

### Feature 1: Live Resume Upload & AI Analysis Flow
```
1. USER ACTION: User selects/drops PDF file into <Hero />
2. COMPONENT: frontend/src/components/hero/Hero.jsx
   └── <input type="file" onChange={funcUpload} />
3. EVENT HANDLER: frontend/src/hooks/useResumeAnalysis.js -> fileUp(e)
   └── Validates file, sets loading = true, clears previous results.
4. API CLIENT: frontend/src/services/api.js -> analyzeResumeApi(file)
   └── Builds new FormData(), appends ("resume", file), sends HTTP POST /analyze.
5. BACKEND ENTRY: backend/server.js
   └── Applies cors(), express.json(), forwards to resumeRoutes.js.
6. MIDDLEWARE: backend/routes/resumeRoutes.js
   └── multer.memoryStorage() intercepts request, validates 5MB limit, creates req.file.buffer in RAM.
7. CONTROLLER: backend/controllers/resumeController.js -> analyzeResumeController(req, res)
   └── Step 1: Calls pdfService.extractTextFromPDF(req.file.buffer) -> extracts plain text.
   └── Step 2: Calls aiService.analyzeResumeWithAI(text) -> loops GEMINI_MODELS -> returns raw JSON.
   └── Step 3: Calls scoreScaler.scaleScores(rawBreakdown) -> normalizes to 25/25/20/15/15 = 100 points.
   └── Step 4: Calls jobService.searchJobs(query) -> scrapes LinkedIn with 5s timeout guard.
   └── Step 5: Returns res.json(analysis) with HTTP 200.
8. FRONTEND RECEIVE: frontend/src/services/api.js
   └── Receives JSON, resolves Promise.
9. UI UPDATE: frontend/src/hooks/useResumeAnalysis.js
   └── Sets results = data, sets loading = false.
   └── useEffect triggers smooth scroll into #results-container.
10. PRESENTATION: frontend/src/App.jsx
    └── Unmounts <Loader />, renders 9 dashboard cards with populated props.
```

### Feature 2: Instant Demo Mode Flow
```
1. USER ACTION: User clicks "Try Demo Analysis" in Navbar or Hero.
2. EVENT HANDLER: frontend/src/hooks/useResumeAnalysis.js -> handleDemo()
3. EXECUTION:
   └── Sets loading = true.
   └── Triggers 1.2-second delay: setTimeout(..., 1200).
   └── Injects static demoAnalysisData from frontend/src/data/demoData.js into results.
   └── Sets loading = false.
4. UI UPDATE:
   └── useEffect auto-scrolls to #results-container; dashboard renders immediately without API cost.
```

### Feature 3: Offline Report Export Flow
```
1. USER ACTION: User clicks "Export Report (.txt)" in <HeaderOverview />.
2. COMPONENT: frontend/src/components/dashboard/HeaderOverview.jsx
   └── Button onClick calls exportReport(results).
3. UTILITY FUNCTION: frontend/src/utils/exportReport.js -> exportReport(results)
   └── Formats structured string with scores, salary, strong skills, missing skills, and tips.
   └── Creates new Blob([reportText], { type: "text/plain" }).
   └── Creates URL: const url = URL.createObjectURL(blob).
   └── Programmatically clicks invisible <a href={url} download="ProResume_AI_Report_...txt" />.
   └── Releases memory: URL.revokeObjectURL(url).
```

---

## 🌐 7. API Endpoints Mapping Table

| HTTP Method | Route | Frontend Caller | Backend Route File | Controller / Service | Request Format | Response Format |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | `/` | Browser / Health check | `backend/server.js` | Direct inline handler | None | Plain text: `"ProResume AI Backend is running cleanly"` |
| **POST** | `/analyze` | `frontend/src/services/api.js` (`analyzeResumeApi`) | `backend/routes/resumeRoutes.js` | `resumeController.js` (`analyzeResumeController`) | `multipart/form-data` with field `"resume"` (PDF file, max 5MB) | Complete analysis JSON (score, breakdown, roles, skills, ATS, salary, jobs) |
| **POST** | `/` | Alternative fallback route for Vercel Serverless | `backend/routes/resumeRoutes.js` | `resumeController.js` (`analyzeResumeController`) | `multipart/form-data` with field `"resume"` | Complete analysis JSON |

---

## 🏛️ 8. Architecture & System Design Characteristics

- **Authentication:** None. The application is completely open and stateless; no sign-in or session tokens are required.
- **Database:** None. All data is processed on-the-fly in memory. PDFs are held as volatile buffers during the request lifecycle and discarded immediately upon completion.
- **Memory-First Streaming:** `multer.memoryStorage()` stores binary uploads in RAM (`req.file.buffer`) rather than writing to disk. This is required for cloud serverless environments (e.g., Vercel, AWS Lambda) which have read-only filesystems.
- **Fault-Tolerant Model Cascading:** Google Gemini free-tier endpoints can hit HTTP 429 quota limits. `aiService.js` automatically tries 4 fallback models in priority order (`gemini-3.5-flash-lite` -> `gemini-3.6-flash` -> `gemini-2.0-flash` -> `gemini-1.5-flash`) before throwing an error.
- **Graceful Degradation:** LinkedIn has no free public job search API. Scraping is inherently volatile. `jobService.js` wraps the scraper in an asynchronous 5-second `Promise.race` timeout guard. If scraping fails or lags, it defaults to an empty list `[]` so the user still receives their resume evaluation.
- **Deterministic Math Normalization:** AI models make arithmetic errors. Rather than asking Gemini to invent scores that sum to 100, Gemini rates categories from 0 to 100, and JavaScript computes:
  $$\text{scaled} = \text{round}\left(\frac{\text{rawScore}}{100} \times \text{categoryLimit}\right)$$

---

## 📊 9. Visual Architecture & Flow Diagrams (Mermaid)

### Overall System Architecture
```mermaid
flowchart TD
    Client["React 18 Frontend (Vite + Tailwind CSS v4)"]
    Server["Express.js Server (backend/server.js)"]
    Router["Router (backend/routes/resumeRoutes.js)"]
    Multer["Multer Memory Storage (5MB Cap)"]
    Controller["Controller (backend/controllers/resumeController.js)"]
    PDF["PDF Service (pdf-parse)"]
    Gemini["Google Gemini REST API (4-Tier Fallback)"]
    Scaler["Score Scaler (Mathematical Rubric)"]
    Scraper["LinkedIn Scraper (5s Timeout Guard)"]

    Client -->|"POST /analyze (multipart/form-data)"| Server
    Server --> Router
    Router --> Multer
    Multer -->|"req.file.buffer"| Controller
    Controller -->|"1. Buffer"| PDF
    PDF -->|"Clean text"| Controller
    Controller -->|"2. Prompt + Text"| Gemini
    Gemini -->|"JSON Analysis"| Controller
    Controller -->|"3. Raw scores"| Scaler
    Scaler -->|"Scaled 100-pt rubric"| Controller
    Controller -->|"4. Keywords + Location"| Scraper
    Scraper -->|"Jobs Array or []"| Controller
    Controller -->|"Consolidated JSON"| Client
```

### Resume Analysis Sequence Diagram
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Hero as Hero.jsx
    participant Hook as useResumeAnalysis.js
    participant API as api.js
    participant Server as backend/server.js
    participant Controller as resumeController.js
    participant PDF as pdfService.js
    participant Gemini as aiService.js
    participant Scaler as scoreScaler.js
    participant Jobs as jobService.js

    User->>Hero: Drops PDF resume
    Hero->>Hook: fileUp(e)
    Hook->>API: analyzeResumeApi(file)
    API->>Server: HTTP POST /analyze
    Server->>Controller: analyzeResumeController(req, res)
    Controller->>PDF: extractTextFromPDF(buffer)
    PDF-->>Controller: Extracted plain text
    Controller->>Gemini: analyzeResumeWithAI(text)
    Gemini-->>Controller: Structured JSON analysis
    Controller->>Scaler: scaleScores(rawBreakdown)
    Scaler-->>Controller: Scaled scores (100 total)
    Controller->>Jobs: searchJobs(query)
    Jobs-->>Controller: 5 live job postings (or [] on timeout)
    Controller-->>API: 200 OK (Full Analysis Object)
    API-->>Hook: Resolves data
    Hook-->>User: Auto-scrolls to Dashboard & renders results
```

---

## 🗺️ 10. Feature-to-File Quick Navigation Matrix

Use this table to find the exact file and function for any aspect of the codebase:

| What do you want to inspect or edit? | Exact File Path | Key Function / Symbol |
| :--- | :--- | :--- |
| **Backend entry point & CORS** | `backend/server.js` | `app.listen()`, `cors()` |
| **Upload route & 5MB file limit** | `backend/routes/resumeRoutes.js` | `upload.single("resume")` |
| **Main backend controller pipeline** | `backend/controllers/resumeController.js` | `analyzeResumeController` |
| **PDF text extraction logic** | `backend/services/pdfService.js` | `extractTextFromPDF` |
| **Gemini AI prompt & fallback loop** | `backend/services/aiService.js` | `buildAnalysisPrompt`, `analyzeResumeWithAI` |
| **Category score limits & models list** | `backend/config/constants.js` | `MAX_LIMITS`, `GEMINI_MODELS` |
| **Mathematical score scaler** | `backend/utils/scoreScaler.js` | `scaleScores` |
| **LinkedIn web scraper & 5s timeout** | `backend/services/jobService.js` | `searchJobs` |
| **Frontend root & component layout** | `frontend/src/App.jsx` | `ResumeAnalyzer` |
| **Frontend state, upload & demo handler** | `frontend/src/hooks/useResumeAnalysis.js` | `useResumeAnalysis`, `fileUp`, `handleDemo` |
| **Frontend HTTP fetch client** | `frontend/src/services/api.js` | `analyzeResumeApi` |
| **Offline TXT report generator** | `frontend/src/utils/exportReport.js` | `exportReport` |
| **Static demo analysis data** | `frontend/src/data/demoData.js` | `demoAnalysisData` |
| **Hero upload dropzone** | `frontend/src/components/hero/Hero.jsx` | `Hero` |
| **Overall score & header badge** | `frontend/src/components/dashboard/HeaderOverview.jsx` | `HeaderOverview` |
| **Category score progress bars** | `frontend/src/components/dashboard/CategoryScores.jsx` | `CategoryScores` |
| **ATS compatibility card** | `frontend/src/components/dashboard/AtsCompatibility.jsx` | `AtsCompatibility` |
| **Salary estimation card** | `frontend/src/components/dashboard/SalaryInsights.jsx` | `SalaryInsights` |
| **Job listings & real-time search** | `frontend/src/components/dashboard/JobMatches.jsx` | `JobMatches` |
| **Ambient Wave canvas animation** | `frontend/src/blocks/Backgrounds/Waves/Waves.jsx` | `Waves` |
| **Mouse particle trail hook** | `frontend/src/blocks/canvasCursor.jsx` | `useCanvasCursor` |

---

## 💻 11. Local Development & Environment Setup

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/proresume-ai.git
cd proresume-ai
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=8080
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://localhost:8080/analyze
```

### 3. Install Dependencies & Start

**Start Backend:**
```bash
cd backend
npm install
npm run dev
# Server running on port 8080
```

**Start Frontend:**
```bash
cd ../frontend
npm install
npm run dev
# Local: http://localhost:5173
```
