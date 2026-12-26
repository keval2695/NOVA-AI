import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/nova-theme.css";
import "./App.css";

import LandingPage from "./pages/LandingPage";
import FeaturesPage from "./pages/FeaturesPage";
import ChatWidget from "./components/ChatWidget";
import MyProfile from "./components/MyProfile";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("nova-theme") || "dark";
    } catch {
      return "dark";
    }
  });

  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("nova-theme", theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div
        className={`nova-app ${motionPaused ? "nova-motion-paused" : ""}`}
        data-theme={theme}
      >
        <div className="nova-grain" aria-hidden="true" />

        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme={theme === "dark" ? "dark" : "light"}
          newestOnTop
          closeOnClick
          pauseOnHover
        />

        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                theme={theme}
                toggleTheme={toggleTheme}
                motionPaused={motionPaused}
              />
            }
          />
          <Route
            path="/features"
            element={
              <FeaturesPage
                theme={theme}
                toggleTheme={toggleTheme}
                motionPaused={motionPaused}
              />
            }
          />
          <Route
            path="/chat"
            element={
              <ChatWidget
                theme={theme}
                setTheme={setTheme}
                toggleTheme={toggleTheme}
                motionPaused={motionPaused}
                setMotionPaused={setMotionPaused}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <MyProfile
                theme={theme}
                setTheme={setTheme}
                toggleTheme={toggleTheme}
                motionPaused={motionPaused}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
