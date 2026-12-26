import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import NovaLogo from "./NovaLogo";
import { GradientWaves, SignalOrb } from "./NovaCanvas";
import { CallChip, LatticeLoader, OrderCard, PaymentCard } from "./RichCards";
import "./ChatWidget.css";

const ORB_LABELS = {
  idle: "Online — tap orb to preview voice states",
  listening: "Listening — speak English or Gujarati",
  thinking: "Thinking — querying NOVA engine",
  speaking: "Speaking — live voice playback",
};

const ORB_COLORS = {
  idle: "var(--success)",
  listening: "var(--danger)",
  thinking: "var(--accent)",
  speaking: "var(--accent-2)",
};

function readSavedChats() {
  try {
    const raw = localStorage.getItem("nova-chat-history");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ChatWidget({
  theme,
  setTheme,
  toggleTheme,
  motionPaused,
  setMotionPaused,
}) {
  const navigate = useNavigate();
  const shellRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const chatBodyRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const streamTimerRef = useRef(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [returnMode, setReturnMode] = useState(false);
  const [message, setMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceSecs, setVoiceSecs] = useState(0);
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeToolLabel, setActiveToolLabel] = useState("NOVA engine");
  const [orbState, setOrbState] = useState("idle");
  const [sendPulse, setSendPulse] = useState(false);
  const [chatHistory, setChatHistory] = useState(readSavedChats);
  const [showHistory, setShowHistory] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isSmallScreen, setIsSmallScreen] = useState(
    () => typeof window !== "undefined" && window.innerWidth <= 600
  );

  const profileEmail = (() => {
    try {
      return localStorage.getItem("nova-profile-email") || "keval@example.com";
    } catch {
      return "keval@example.com";
    }
  })();

  const profileName = (() => {
    try {
      return localStorage.getItem("nova-profile-name") || "NOVA Member";
    } catch {
      return "NOVA Member";
    }
  })();

  const profileImage = (() => {
    try {
      return localStorage.getItem("nova-profile-image") || "";
    } catch {
      return "";
    }
  })();

  useEffect(() => {
    const onResize = () => setIsSmallScreen(window.innerWidth <= 600);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("nova-chat-history", JSON.stringify(chatHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatHistory]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      clearInterval(voiceTimerRef.current);
      clearInterval(streamTimerRef.current);
      recognitionRef.current?.stop();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files]);
    }
    event.target.value = "";
  };

  const stopVoiceTimer = () => {
    clearInterval(voiceTimerRef.current);
    voiceTimerRef.current = null;
    setVoiceSecs(0);
  };

  const startNewChat = () => {
    const hasUserMessage = messages.some((msg) => msg.sender === "user");
    if (hasUserMessage) {
      const firstUserMessage = messages.find((msg) => msg.sender === "user");
      const fallbackTitle =
        firstUserMessage?.files?.[0]?.name || "Attachment conversation";
      const rawTitle = (firstUserMessage?.text || "").trim() || fallbackTitle;

      const savedChat = {
        id: Date.now(),
        title: rawTitle.length > 34 ? `${rawTitle.slice(0, 34)}...` : rawTitle,
        messages,
      };
      setChatHistory((prev) => [savedChat, ...prev]);
    }

    clearInterval(streamTimerRef.current);
    setMessages([]);
    setMessage("");
    setSelectedFiles([]);
    setReturnMode(false);
    setLoading(false);
    setOrbState("idle");
    setShowSidebar(false);
  };

  const openOldChat = (chat) => {
    clearInterval(streamTimerRef.current);
    setMessages(Array.isArray(chat.messages) ? chat.messages : []);
    setMessage("");
    setShowHistory(false);
    setShowSidebar(false);
    setOrbState("idle");
  };

  const startVoiceRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice recognition is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      stopVoiceTimer();
      setOrbState("idle");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setOrbState("listening");
      setVoiceSecs(0);
      voiceTimerRef.current = setInterval(() => {
        setVoiceSecs((s) => s + 1);
      }, 1000);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");
      setMessage(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      stopVoiceTimer();
      setOrbState("idle");
    };

    recognition.onend = () => {
      setIsListening(false);
      stopVoiceTimer();
      setOrbState((prev) => (prev === "listening" ? "idle" : prev));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const speakMessage = (text, idx) => {
    if (!("speechSynthesis" in window)) {
      alert("Voice output is not supported in this browser.");
      return;
    }

    if (speakingIndex === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      setOrbState("idle");
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = String(text || "").replace(
      /[\p{Extended_Pictographic}\uFE0F\u200D]/gu,
      ""
    );
    const speech = new SpeechSynthesisUtterance(cleanText);
    speech.lang = voiceLanguage;
    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    speech.onstart = () => {
      setSpeakingIndex(idx);
      setOrbState("speaking");
    };
    speech.onend = () => {
      setSpeakingIndex(null);
      setOrbState("idle");
    };
    speech.onerror = () => {
      setSpeakingIndex(null);
      setOrbState("idle");
    };

    window.speechSynthesis.speak(speech);
  };

  const appendBotReply = ({ text, toolLabel, toolStatus = "done", order, payment }) => {
    const msgId = `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const fullText = String(text || "");
    const words = fullText.split(" ");

    if (motionPaused || words.length <= 2) {
      setMessages((prev) => [
        ...prev,
        { id: msgId, text: fullText, sender: "bot", toolLabel, toolStatus, order, payment },
      ]);
      setOrbState("idle");
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: msgId, text: words[0], sender: "bot", toolLabel, toolStatus, order, payment },
    ]);
    setOrbState("speaking");

    let i = 1;
    clearInterval(streamTimerRef.current);
    streamTimerRef.current = setInterval(() => {
      i += 1;
      const chunk = words.slice(0, i).join(" ");
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, text: chunk } : m))
      );
      if (i >= words.length) {
        clearInterval(streamTimerRef.current);
        setTimeout(() => setOrbState("idle"), 350);
      }
    }, 28);
  };

  const sendMessage = async (quickText) => {
    const userText = (quickText ?? message).trim();
    const filesToUpload = [...selectedFiles];

    if ((!userText && filesToUpload.length === 0) || loading) {
      return;
    }

    setSendPulse(true);
    setTimeout(() => setSendPulse(false), 260);

    const userMsg = {
      id: `usr-${Date.now()}`,
      text: userText,
      sender: "user",
      files: filesToUpload.map((file) => ({
        name: file.name,
        type: file.type,
      })),
    };

    const previousMessages = [...messages];
    setMessages((prev) => [...prev, userMsg]);
    setMessage("");
    setLoading(true);
    setOrbState("thinking");

    try {
      // Upload attached files first
      if (filesToUpload.length > 0) {
        setActiveToolLabel(`Uploading ${filesToUpload.length} file(s)`);
        for (const file of filesToUpload) {
          const formData = new FormData();
          formData.append("file", file);

          const uploadResponse = await fetch(`${API_BASE_URL}/api/upload`, {
            method: "POST",
            body: formData,
          });
          const uploadData = await uploadResponse.json();
          if (!uploadResponse.ok) {
            throw new Error(uploadData.message || "File upload failed");
          }
        }

        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = "";

        if (!userText) {
          appendBotReply({
            text: "Your file has been uploaded successfully!",
            toolLabel: "File upload",
          });
          return;
        }
      }

      const inlineOrderMatch = userText.match(/\b(ORD\d+)\b/i);
      const wantsReturn =
        userText.toLowerCase().includes("return") ||
        userText.toLowerCase().includes("refund");

      // Direct return when message includes both return/refund and order ID
      if ((wantsReturn && inlineOrderMatch) || (returnMode && /^ORD\d+$/i.test(userText))) {
        const orderId = (inlineOrderMatch ? inlineOrderMatch[1] : userText).toUpperCase();
        setActiveToolLabel(`Submitting return · ${orderId}`);
        const returnResponse = await fetch(
          `${API_BASE_URL}/api/orders/${orderId}/return`,
          { method: "POST" }
        );
        const returnData = await returnResponse.json();
        setReturnMode(false);

        if (returnResponse.ok) {
          appendBotReply({
            text: returnData.message,
            toolLabel: `Return request · ${orderId}`,
            order: returnData.order,
          });
        } else {
          appendBotReply({
            text: returnData.error || "Unable to submit return request.",
            toolLabel: `Return check · ${orderId}`,
            toolStatus: "error",
          });
        }
        return;
      }

      // Enter return mode and ask for Order ID
      if (wantsReturn) {
        setReturnMode(true);
        appendBotReply({
          text: "Sure! Please share your Order ID (for example: ORD1003) to request a return.",
          toolLabel: "Return assistant",
        });
        return;
      }

      // Reset stale return mode when user switches topic
      if (returnMode) setReturnMode(false);

      // Payment ID lookup
      const payMatch = userText.match(/\b(PAY\d+)\b/i);
      if (payMatch && /^PAY\d+$/i.test(userText.trim())) {
        const payId = payMatch[1].toUpperCase();
        setActiveToolLabel(`Verifying ${payId}`);
        const paymentResponse = await fetch(`${API_BASE_URL}/api/payments/${payId}`);
        const paymentData = await paymentResponse.json();

        if (paymentResponse.ok) {
          appendBotReply({
            text: `Here are the latest details for payment ${paymentData.payment.paymentId}.`,
            toolLabel: `Verify payment · ${payId}`,
            payment: paymentData.payment,
          });
        } else {
          appendBotReply({
            text: "Payment ID not found. Try PAY1001, PAY1002, or PAY1003.",
            toolLabel: `Verify payment · ${payId}`,
            toolStatus: "error",
          });
        }
        return;
      }

      // Order ID lookup
      if (/^ORD\d+$/i.test(userText.trim())) {
        const orderId = userText.trim().toUpperCase();
        setActiveToolLabel(`Looking up ${orderId}`);
        const orderResponse = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);
        const orderData = await orderResponse.json();

        if (orderResponse.ok) {
          appendBotReply({
            text: `Here is the latest tracking update for ${orderData.order.orderId}.`,
            toolLabel: `Lookup order · ${orderId}`,
            order: orderData.order,
          });
        } else {
          appendBotReply({
            text: "Order ID not found. Try ORD1001, ORD1002, or ORD1003.",
            toolLabel: `Lookup order · ${orderId}`,
            toolStatus: "error",
          });
        }
        return;
      }

      // General chat API
      setActiveToolLabel("NOVA reasoning");
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          messages: [
            ...previousMessages.map((msg) => ({
              role: msg.sender === "user" ? "user" : "assistant",
              content: msg.text,
            })),
            { role: "user", content: userText },
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      appendBotReply({
        text: data.reply,
        toolLabel: "NOVA assistant",
      });
    } catch (error) {
      console.error("Chat Error:", error);
      appendBotReply({
        text: "Sorry, NOVA could not reach the AI service right now. Try keyword queries like hello, kem cho, ORD1001, or PAY1002.",
        toolLabel: "NOVA connection",
        toolStatus: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSpotMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const cycleOrbPreview = () => {
    const states = ["idle", "listening", "thinking", "speaking"];
    setOrbState((prev) => states[(states.indexOf(prev) + 1) % states.length]);
  };

  const initials =
    profileName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "NA";

  return (
    <div className="nova-chat-shell" ref={shellRef}>
      <GradientWaves containerRef={shellRef} paused={motionPaused} theme={theme} />

      <div
        className={`nova-sidebar-overlay ${showSidebar ? "open" : ""}`}
        onClick={() => setShowSidebar(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`nova-sidebar ${showSidebar ? "open" : ""}`}>
        <div className="nova-brand-row">
          <div className="nova-brand-lockup">
            <div className="nova-brand-mark">
              <NovaLogo size={22} />
            </div>
            <div>
              <div className="nova-brand-name">NOVA AI</div>
              <div className="nova-brand-sub">Support Studio</div>
            </div>
          </div>
          <button
            type="button"
            className="nova-icon-btn nova-mobile-only"
            onClick={() => setShowSidebar(false)}
            aria-label="Close sidebar"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="nova-btn-shine nova-new-btn-side"
          onClick={startNewChat}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>New conversation</span>
        </button>

        <div className="nova-nav-group">
          <div className="nova-nav-heading">Workspace</div>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              navigate("/");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
            </svg>
            <span>Home showcase</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              navigate("/features");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m12 3 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" />
            </svg>
            <span>Features &amp; lab</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn active"
            onClick={() => setShowSidebar(false)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>Assistant chat</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowHistory(true);
              setShowSidebar(false);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span>Recent chats</span>
            <span className="nova-nav-badge">{chatHistory.length}</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              navigate("/profile");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
            <span>My profile</span>
          </button>
        </div>

        <div className="nova-nav-group">
          <div className="nova-nav-heading">Quick actions</div>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              sendMessage("ORD1001");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
            </svg>
            <span>Track ORD1001</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              sendMessage("PAY1002");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="M2 10h20" />
            </svg>
            <span>Check PAY1002</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              sendMessage("I want to return ORD1003");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Return / refund</span>
          </button>
          <button
            type="button"
            className="nova-nav-btn"
            onClick={() => {
              setShowSidebar(false);
              sendMessage("kem cho");
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
            </svg>
            <span>Gujarati chat</span>
          </button>
        </div>

        <div className="nova-sidebar-footer">
          <div className="nova-pref-row">
            <span>Voice</span>
            <div className="nova-segment-track" role="group" aria-label="Voice language">
              <button
                type="button"
                className={`nova-segment-btn ${voiceLanguage === "en-IN" ? "active" : ""}`}
                onClick={() => setVoiceLanguage("en-IN")}
              >
                EN
              </button>
              <button
                type="button"
                className={`nova-segment-btn ${voiceLanguage === "gu-IN" ? "active" : ""}`}
                onClick={() => setVoiceLanguage("gu-IN")}
              >
                GU
              </button>
            </div>
          </div>

          <div className="nova-pref-row">
            <span>Theme</span>
            <div className="nova-segment-track" role="group" aria-label="Theme">
              <button
                type="button"
                className={`nova-segment-btn ${theme === "dark" ? "active" : ""}`}
                onClick={() => setTheme("dark")}
              >
                Dark
              </button>
              <button
                type="button"
                className={`nova-segment-btn ${theme === "light" ? "active" : ""}`}
                onClick={() => setTheme("light")}
              >
                Light
              </button>
            </div>
          </div>

          <button
            type="button"
            className="nova-user-chip"
            onClick={() => {
              setShowSidebar(false);
              navigate("/profile");
            }}
          >
            <div className="nova-user-avatar">
              {profileImage ? (
                <img src={profileImage} alt="Profile" />
              ) : (
                initials
              )}
            </div>
            <div className="nova-user-meta">
              <div className="nova-user-name">{profileName}</div>
              <div className="nova-user-email">{profileEmail}</div>
            </div>
            <span className="nova-online-dot" title="Online" />
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="nova-main">
        <header className="nova-header">
          <div className="nova-header-left">
            <button
              type="button"
              className="nova-icon-btn nova-mobile-only"
              onClick={() => setShowSidebar(true)}
              aria-label="Open menu"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <div className="nova-header-orb">
              <SignalOrb size={38} state={orbState} paused={motionPaused} />
              <span className="nova-online-dot nova-header-dot" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="nova-header-title-row">
                <span>NOVA Assistant</span>
                <span
                  className="nova-state-pill"
                  style={{ color: ORB_COLORS[orbState] }}
                >
                  {orbState === "idle"
                    ? "Online"
                    : orbState.charAt(0).toUpperCase() + orbState.slice(1)}
                </span>
              </div>
              <div className="nova-header-sub">
                English &amp; Gujarati support
              </div>
            </div>
          </div>

          <div className="nova-header-actions">
            <button
              type="button"
              className="nova-icon-btn"
              onClick={() => setMotionPaused((p) => !p)}
              title={motionPaused ? "Resume animations" : "Pause animations"}
              aria-label="Toggle animations"
            >
              {motionPaused ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="nova-icon-btn"
              onClick={() => setShowHistory((v) => !v)}
              title="Recent conversations"
              aria-label="Recent conversations"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </button>
            <button
              type="button"
              className="nova-icon-btn"
              onClick={toggleTheme}
              title="Toggle theme"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="nova-btn-shine nova-new-btn-top nova-desktop-only"
              onClick={startNewChat}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              New chat
            </button>
          </div>
        </header>

        <div className="nova-chat-body" ref={chatBodyRef}>
          <div className="nova-chat-inner">
            {messages.length === 0 && !loading && (
              <section className="nova-welcome">
                <button
                  type="button"
                  className="nova-orb-btn nova-enter-soft"
                  style={{ "--d": "0.04s" }}
                  onClick={cycleOrbPreview}
                  aria-label="Cycle NOVA voice orb state"
                >
                  <SignalOrb
                    size={isSmallScreen ? 84 : 108}
                    state={orbState}
                    paused={motionPaused}
                  />
                </button>
                <div className="nova-orb-chip nova-enter-soft" style={{ "--d": "0.14s" }}>
                  <span className="nova-online-dot" />
                  <span>{ORB_LABELS[orbState]}</span>
                </div>

                <h1 className="nova-welcome-h1">
                  <span className="nova-mask-line">
                    <span style={{ "--d": "0.22s" }}>
                      Hey, I am <span className="nova-text-grad">NOVA</span>.
                    </span>
                  </span>
                  <span className="nova-mask-line">
                    <span style={{ "--d": "0.34s" }}>
                      Support with <em className="nova-serif-accent">instant</em> clarity.
                    </span>
                  </span>
                </h1>

                <p className="nova-welcome-sub nova-enter-soft" style={{ "--d": "0.46s" }}>
                  Track orders, verify payments, request refunds, or chat naturally in English &amp; Gujarati.
                </p>

                <div className="nova-spotlight-grid nova-enter-soft" style={{ "--d": "0.56s" }}>
                  <button
                    type="button"
                    className="nova-spotlight-card"
                    onPointerMove={handleSpotMove}
                    onClick={() => sendMessage("ORD1001")}
                  >
                    <div
                      className="nova-spot-icon"
                      style={{ background: "rgba(56,189,248,0.14)", color: "var(--accent)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                        <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
                      </svg>
                    </div>
                    <div className="nova-spot-title">Track Order</div>
                    <div className="nova-spot-sub">Live lookup · ORD1001</div>
                  </button>

                  <button
                    type="button"
                    className="nova-spotlight-card"
                    onPointerMove={handleSpotMove}
                    onClick={() => sendMessage("PAY1002")}
                  >
                    <div
                      className="nova-spot-icon"
                      style={{ background: "rgba(129,140,248,0.16)", color: "var(--accent-2)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="5" width="20" height="14" rx="3" />
                        <path d="M2 10h20" />
                      </svg>
                    </div>
                    <div className="nova-spot-title">Payment Status</div>
                    <div className="nova-spot-sub">Check receipt · PAY1002</div>
                  </button>

                  <button
                    type="button"
                    className="nova-spotlight-card"
                    onPointerMove={handleSpotMove}
                    onClick={() => sendMessage("I want to return ORD1003")}
                  >
                    <div
                      className="nova-spot-icon"
                      style={{ background: "rgba(52,211,153,0.14)", color: "var(--success)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <path d="M3 3v5h5" />
                      </svg>
                    </div>
                    <div className="nova-spot-title">Return &amp; Refund</div>
                    <div className="nova-spot-sub">Start flow · ORD1003</div>
                  </button>

                  <button
                    type="button"
                    className="nova-spotlight-card"
                    onPointerMove={handleSpotMove}
                    onClick={() => sendMessage("kem cho")}
                  >
                    <div
                      className="nova-spot-icon"
                      style={{ background: "rgba(251,191,36,0.14)", color: "var(--warn)" }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
                      </svg>
                    </div>
                    <div className="nova-spot-title">Gujarati Chat</div>
                    <div className="nova-spot-sub">Ask &quot;kem cho&quot;</div>
                  </button>
                </div>
              </section>
            )}

            <div className="nova-messages">
              {messages.map((msg, index) => (
                <div
                  key={msg.id || index}
                  className={`nova-msg-row ${msg.sender === "user" ? "user" : "bot"}`}
                >
                  {msg.sender === "bot" && (
                    <div className="nova-bot-badge" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M12 2.5C13 8 16 11 21.5 12C16 13 13 16 12 21.5C11 16 8 13 2.5 12C8 11 11 8 12 2.5Z"
                          fill="#38bdf8"
                        />
                      </svg>
                    </div>
                  )}

                  {msg.sender === "user" ? (
                    <div className="nova-bubble-user">
                      {msg.text && <div>{msg.text}</div>}
                      {msg.files?.map((file, fi) => (
                        <div className="nova-file-chip" key={`${file.name}-${fi}`}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <path d="M14 2v6h6" />
                          </svg>
                          <span>{file.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="nova-bubble-bot">
                      {msg.toolLabel && (
                        <CallChip label={msg.toolLabel} status={msg.toolStatus || "done"} />
                      )}
                      <div className="nova-bot-text">{msg.text}</div>
                      {msg.order && <OrderCard order={msg.order} />}
                      {msg.payment && <PaymentCard payment={msg.payment} />}
                      <div className="nova-bot-actions">
                        <button
                          type="button"
                          className={`nova-speak-btn ${speakingIndex === index ? "active" : ""}`}
                          onClick={() => speakMessage(msg.text, index)}
                          aria-label={speakingIndex === index ? "Stop speaking" : "Listen to NOVA"}
                        >
                          {speakingIndex === index ? (
                            <>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="6" width="12" height="12" rx="2" />
                              </svg>
                              Stop
                            </>
                          ) : (
                            <>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                              </svg>
                              Listen
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="nova-msg-row bot">
                  <div className="nova-bot-badge" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 2.5C13 8 16 11 21.5 12C16 13 13 16 12 21.5C11 16 8 13 2.5 12C8 11 11 8 12 2.5Z"
                        fill="#38bdf8"
                      />
                    </svg>
                  </div>
                  <div className="nova-bubble-bot">
                    <CallChip label={activeToolLabel} status="running" />
                    <LatticeLoader label="Thinking..." />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fixed bottom composer */}
        <div className="nova-composer-wrap">
          {selectedFiles.length > 0 && (
            <div className="nova-attach-bar">
              {selectedFiles.map((file, index) => (
                <div className="nova-attach-pill" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
                    }
                    aria-label={`Remove ${file.name}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="nova-composer-box">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf"
              multiple
              hidden
            />
            <button
              type="button"
              className="nova-attach-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Attach image or PDF"
              aria-label="Attach file"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </button>

            <input
              type="text"
              className="nova-composer-input"
              placeholder="Ask NOVA anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />

            <button
              type="button"
              className={`nova-voice-pill ${isListening ? "recording" : ""}`}
              onClick={startVoiceRecognition}
              title={isListening ? "Stop voice input" : "Start voice input"}
              aria-label="Voice input"
            >
              {isListening ? (
                <>
                  <span className="nova-eq-bars" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                    0:{String(voiceSecs).padStart(2, "0")}
                  </span>
                </>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className={`nova-btn-shine nova-send-btn ${sendPulse ? "sent" : ""}`}
              onClick={() => sendMessage()}
              aria-label="Send message"
            >
              <span className="nova-send-label">Send</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2 11 13" />
                <path d="m22 2-7 20-4-9-9-4 20-7Z" />
              </svg>
            </button>
          </div>
        </div>
      </main>

      {/* Slide-out History Drawer */}
      <aside
        className={`nova-history-drawer ${showHistory ? "open" : ""}`}
        aria-label="Recent conversations"
      >
        <div className="nova-history-head">
          <span>Recent conversations</span>
          <button
            type="button"
            className="nova-icon-btn"
            onClick={() => setShowHistory(false)}
            aria-label="Close history"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="nova-history-list">
          {chatHistory.length === 0 ? (
            <div className="nova-history-empty">
              No previous conversations yet. Start a chat and click New chat to save it here.
            </div>
          ) : (
            chatHistory.map((chat) => (
              <button
                type="button"
                className="nova-history-item"
                key={chat.id}
                onClick={() => openOldChat(chat)}
              >
                <div className="nova-history-title">{chat.title}</div>
                <div className="nova-history-count">
                  {Array.isArray(chat.messages) ? chat.messages.length : 0} messages
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

export default ChatWidget;
