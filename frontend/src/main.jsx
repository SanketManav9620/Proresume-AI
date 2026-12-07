/**
 * ============================================================================
 * FILE: frontend/src/main.jsx
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the entry point and bootstrap file for the entire React Single Page Application (SPA).
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh poore React frontend ka launchpad (entry point) hai. Jab browser me website open hoti hai,
 * `index.html` ke baad sabse pehle ye file execute hoti hai.
 * Yeh `index.html` ke `<div id="root">` me hamare root `<App />` component ko render (mount) karti hai
 * aur global styles & Tailwind CSS load karti hai.
 * 
 * ITS TASK:
 * 1. Loads React and ReactDOM client libraries.
 * 2. Imports global CSS styles and Tailwind directives from `./index.css`.
 * 3. Finds the `<div id="root">` element inside `index.html`.
 * 4. Mounts the root component `<App />` into the actual browser DOM.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * When a user visits the website in their browser, `index.html` loads first.
 * The script tag `<script type="module" src="/src/main.jsx"></script>` immediately
 * triggers this file to start the React application.
 * 
 * HOW DOES CONTROL MOVE FURTHER?
 * Control passes from `main.jsx` directly into `App.jsx`, which initializes state,
 * hooks, animations, and child dashboard components.
 * ============================================================================
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// Step 1: Find the root container element in index.html.
// Step 2: Create a React concurrent root and render the top-level <App /> component.
// `<React.StrictMode>` is a developer tool that highlights potential problems in an application,
// such as deprecated APIs or unexpected side effects during development.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
 