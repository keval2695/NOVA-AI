
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";
import ChatWidget from "./components/ChatWidget";
import MyProfile from "./components/MyProfile";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <BrowserRouter>
      <div className="App">

        <ToastContainer
          position="top-right"
          autoClose={3000}
          theme="colored"
        />

        <Routes>
          <Route path="/" element={<ChatWidget />} />
          <Route path="/profile" element={<MyProfile />} />
        </Routes>

        <ToastContainer
  position="top-right"
  autoClose={3000}
  theme="colored"
  newestOnTop
  closeOnClick
  pauseOnHover
  draggable
/>

      </div>
    </BrowserRouter>
  );
}

export default App;
