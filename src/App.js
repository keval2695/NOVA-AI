import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/nova-theme.css";
import "./App.css";

import ChatWidget from "./components/ChatWidget";
import MyProfile from "./components/MyProfile";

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
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
