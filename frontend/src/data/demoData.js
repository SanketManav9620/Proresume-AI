/**
 * ============================================================================
 * FILE: frontend/src/data/demoData.js
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the static mock and demo dataset for ProResume AI.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh ek ready-made dummy/sample JSON dataset hai. Jab interviewer ya user bina kisi PDF
 * upload ke 'Try Demo Resume' par click karta hai, toh yeh data 1.2s delay ke sath state me
 * load ho jata hai taaki Gemini API key ya network ke bina poora dashboard live test kiya ja sake.
 * 
 * ITS TASK:
 * 1. Provides an instant, realistic sample resume analysis without requiring the user
 *    to upload an actual PDF or spend Gemini API quota.
 * 2. Mirrors the exact JSON schema returned by the backend `resumeController.js`.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * When the user or interviewer clicks "Try Demo Analysis" in the Navbar or Hero section,
 * `handleDemo()` inside `useResumeAnalysis.js` loads this dataset into state.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * The data is stored in the `results` state in `App.jsx`, immediately triggering
 * the rendering of all dashboard cards and charts.
 * ============================================================================
 */

export const demoAnalysisData = {
  // Score summary: Overall score and 5-category breakdown mapped to max limits
  score: {
    total: 86,
    breakdown: {
      skills: 23,        // Out of 25
      experience: 22,    // Out of 25
      achievements: 18,  // Out of 20
      format: 13,        // Out of 15
      education: 10,     // Out of 15
    },
  },
  roles: [
    {
      title: "Full Stack Software Engineer",
      match_percentage: 92,
      key_qualifications: [
        "Proficiency in MERN Stack (React, Node.js, Express, MongoDB)",
        "3+ years building RESTful microservices and frontend web apps",
        "Strong knowledge of JavaScript / TypeScript and state management",
      ],
    },
    {
      title: "Frontend React Developer",
      match_percentage: 88,
      key_qualifications: [
        "Deep expertise in React, Tailwind CSS, and UI component architecture",
        "Experience optimizing Web Vitals and frontend page speed",
      ],
    },
    {
      title: "Backend Node.js Engineer",
      match_percentage: 84,
      key_qualifications: [
        "Scalable API development and asynchronous Node.js architecture",
        "Database design and integration with MongoDB and PostgreSQL",
      ],
    },
  ],
  skills_analysis: {
    strong_skills: ["JavaScript", "React", "Node.js", "Express", "MongoDB", "Tailwind CSS", "Git"],
    missing_skills: ["TypeScript", "AWS Cloud", "Docker", "CI/CD Pipelines", "Unit Testing (Jest)"],
    improvement_areas: [
      "Quantifying achievement metrics (e.g. % performance increase)",
      "Including cloud deployment experience on AWS or GCP",
      "Adding TypeScript type safety across projects",
    ],
  },
  detailed_feedback: {
    strengths: [
      "Excellent academic background with strong computer science foundations.",
      "Solid practical project portfolio featuring modern tech stacks (PERN, MERN, AI integration).",
      "Strong foundation in algorithmic problem-solving and full-stack software development.",
    ],
    weaknesses: [
      "Limited full-time industry experience with history focused mostly on projects and training.",
      "Lack of demonstrated exposure to cloud infrastructure, containerization (Docker), or CI/CD pipelines.",
      "Project descriptions lack quantifiable impact metrics (e.g., performance gains, user counts, latency reduction).",
    ],
    improvement_tips: [
      "Add quantifiable results to project achievements (e.g., 'improved page load times by 30%', 'handled X requests/sec').",
      "Incorporate containerization using Docker and set up simple GitHub Actions CI/CD pipelines for projects.",
      "Include unit and integration testing tools (e.g., Jest, Supertest) in backend projects to demonstrate software quality assurance.",
      "Highlight competitive programming ratings or specific platform handles if available.",
      "Explore cloud deployment on AWS or GCP beyond simple Vercel deployments.",
    ],
  },
  location: "Bengaluru, India",
  experience_level: "Mid-Level (3+ years)",
  salary_insights: {
    estimated_salary_range: {
      low: 1400000,
      high: 2200000,
      currency: "INR",
    },
    salary_factors: [
      "High compensation tier for developers in the target market area",
      "3+ years experience positions candidate in competitive mid-senior tier",
      "Full-stack MERN expertise is in high market demand",
    ],
  },
  ats_compatibility: {
    score: 88,
    status: "Pass",
    checks: [
      { name: "Standard PDF Format", passed: true, tip: "PDF extracted cleanly" },
      { name: "Section Headers", passed: true, tip: "Core resume sections present" },
      { name: "Action Verbs & Impact", passed: true, tip: "Strong action verbs detected" },
      { name: "Keyword & Skill Density", passed: true, tip: "High skill density for developer roles" },
    ],
  },
  job_search_results: [
    {
      position: "Senior Full Stack Engineer (Realtime & Voice)",
      company: "Hopper",
      location: "Bengaluru, Karnataka, India",
      agoTime: "1 week ago",
      jobUrl: "https://www.linkedin.com/jobs/",
      companyLogo: "https://media.licdn.com/dms/image/v2/C4D0BAQH3AvtQFmKeXQ/company-logo_100_100/company-logo_100_100/0/1631343924542?e=2147483647&v=beta&t=LdZYUjwsIErMX_tcdQSI7ve6kG-XsZj9UvC42CfPzuA",
    },
    {
      position: "Full Stack Engineer (Node.js & React)",
      company: "Precisely",
      location: "Pune, Maharashtra, India",
      agoTime: "2 days ago",
      jobUrl: "https://www.linkedin.com/jobs/",
      companyLogo: "https://media.licdn.com/dms/image/v2/C560BAQEg6Dmz0SBf7w/company-logo_100_100/company-logo_100_100/0/1630603350078/preciselydata_logo?e=2147483647&v=beta&t=-sCnmOz6ght4o__xurN8PT4_nUcvBiJ9PDeekQXcHX0",
    },
  ],
};
 