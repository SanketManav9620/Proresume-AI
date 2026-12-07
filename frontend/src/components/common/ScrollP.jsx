/**
 * ============================================================================
 * FILE: frontend/src/components/common/ScrollP.jsx
 * ============================================================================
 * WHAT IS THIS FILE?
 * This is the Scroll Progress indicator component.
 * 
 * 💡 HINGLISH CRUX (सरल शब्दों में):
 * Yeh screen ke sabse top par chipakne wali ek sleek gradient progress line hai.
 * User jaise-jaise page niche scroll karta hai, yeh window scroll event sunkar 0% se 100%
 * bar fill karti hai taaki reading progress visually pata lage.
 * 
 * ITS TASK:
 * 1. Listens to the browser window's `scroll` events in real time.
 * 2. Calculates how far down the page the user has scrolled as a percentage (0% to 100%).
 * 3. Renders a sleek, thin (h-1) glowing purple gradient bar fixed at the very top of the screen.
 * 4. Cleans up the window event listener when the component unmounts to prevent memory leaks.
 * 
 * WHEN DOES CONTROL REACH HERE?
 * Mounted in `App.jsx` right beneath the background layer.
 * Updates on every mouse wheel or touch scroll action by the user.
 * ============================================================================
 */

import { useEffect, useState } from "react";

/**
 * COMPONENT: ScrollP
 * Tracks and visualizes page scroll percentage.
 */
export const ScrollP = () => {
  // State: Percentage of page scrolled (0 to 100)
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Function to calculate percentage scrolled
    const updateProgress = () => {
      // Total scrollable distance = entire document height minus current window viewport height
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      
      // Calculate percentage
      const scrolled = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
      setProgress(scrolled);
    };

    // Attach listener to window scroll
    window.addEventListener("scroll", updateProgress);

    // Cleanup: Remove listener when unmounting
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-1 z-50 pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-150"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};
 