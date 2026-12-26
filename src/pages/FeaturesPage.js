import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import { GradientWaves, SignalOrb } from "../components/NovaCanvas";
import { CallChip, OrderCard, PaymentCard } from "../components/RichCards";
import "./FeaturesPage.css";

const CYBER_SPHERE_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261020_065130_c7de1c6f-c1d5-4abf-97d5-fd14ead36d75.mp4";

const ORB_STATES = [
  { key: "idle", label: "Idle", desc: "Calm breathing state while waiting for your next question." },
  { key: "listening", label: "Listening", desc: "Expands and pulses in warm coral when microphone dictation is active." },
  { key: "thinking", label: "Thinking", desc: "Speeds up orbit rotation while checking Express APIs or AI responses." },
  { key: "speaking", label: "Speaking", desc: "Ripples softly during speech synthesis playback." },
];

const SIM_FLOWS = {
  order: {
    tab: "Order ORD1001",
    prompt: "ORD1001",
    chip: "Lookup order · ORD1001",
    reply: "Here is the latest tracking update for ORD1001.",
    order: {
      orderId: "ORD1001",
      product: "Wireless Headphones",
      status: "Shipped",
      delivery: "18 Dec 2026",
    },
  },
  payment: {
    tab: "Payment PAY1002",
    prompt: "PAY1002",
    chip: "Verify payment · PAY1002",
    reply: "Here are the latest details for payment PAY1002.",
    payment: {
      paymentId: "PAY1002",
      orderId: "ORD1002",
      method: "Credit Card",
      amount: 3999,
      status: "Successful",
      refundStatus: "Not Initiated",
    },
  },
  return: {
    tab: "Return ORD1003",
    prompt: "I want to return ORD1003",
    chip: "Return request · ORD1003",
    reply: "Return request submitted successfully! Pickup details will follow shortly.",
    order: {
      orderId: "ORD1003",
      product: "Bluetooth Speaker",
      status: "Delivered",
      delivery: "12 Dec 2026",
      returnStatus: "Requested",
      refundStatus: "Pending",
    },
  },
  gujarati: {
    tab: "Gujarati Chat",
    prompt: "kem cho",
    chip: "Language detect · Gujarati",
    reply: "Hu majama chu! Tame kem cho? NOVA ma tamaru swagat che — order, payment, ke koi pan sawal puchhi shako cho.",
  },
};

const STACK = [
  { name: "React 19", role: "Interactive SPA & Router" },
  { name: "Express 5", role: "REST API & File Uploads" },
  { name: "MongoDB Atlas", role: "Persistent User Profiles" },
  { name: "Web Speech API", role: "EN / GU Voice Input & TTS" },
  { name: "OpenAI / Ollama", role: "Cloud & Local AI Fallback" },
  { name: "Render Blueprint", role: "Automated Dual Deploy" },
];

function FeaturesPage({ theme, toggleTheme, motionPaused }) {
  const heroRef = useRef(null);
  const [orbState, setOrbState] = useState("idle");
  const [activeFlow, setActiveFlow] = useState("order");
  const flow = SIM_FLOWS[activeFlow];
  const orbInfo = ORB_STATES.find((s) => s.key === orbState) || ORB_STATES[0];

  return (
    <div className="fp-page">
      <SiteHeader theme={theme} toggleTheme={toggleTheme} />

      {/* Features Hero */}
      <section className="fp-hero" ref={heroRef}>
        <div className="fp-hero-bg" aria-hidden="true">
          <GradientWaves containerRef={heroRef} paused={motionPaused} theme={theme} />
          {!motionPaused && (
            <video
              className="fp-hero-video"
              src={CYBER_SPHERE_VIDEO}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
            />
          )}
          <div className="fp-hero-scrim" />
        </div>
        <div className="fp-container fp-hero-inner">
          <h1 className="fp-h1 ms-appear ms-appear-mask" style={{ "--d": "0.18s" }}>
            Built for <em>real workflows</em>,<br />
            not just chat.
          </h1>
          <p className="fp-sub ms-appear ms-appear-soft" style={{ "--d": "0.34s" }}>
            Test NOVA&apos;s interactive voice orb, structured order/payment cards, and full-stack architecture before jumping into the live assistant.
          </p>
          <div className="fp-hero-actions ms-appear ms-appear-soft" style={{ "--d": "0.48s" }}>
            <Link to="/chat" className="ms-btn ms-btn-solid lp-cta-btn">
              Open Live Chat
            </Link>
            <Link to="/profile" className="ms-btn ms-btn-ghost lp-cta-btn">
              My Profile
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Workflow Simulator */}
      <section className="fp-section">
        <div className="fp-container">
          <h2 className="fp-h2">Interactive workflow preview</h2>
          <p className="fp-muted">Switch tabs to inspect how real NOVA API responses appear inside chat.</p>

          <div className="fp-tabs" role="tablist" aria-label="Workflow previews">
            {Object.entries(SIM_FLOWS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeFlow === key}
                className={`fp-tab ${activeFlow === key ? "active" : ""}`}
                onClick={() => setActiveFlow(key)}
              >
                {item.tab}
              </button>
            ))}
          </div>

          <div className="fp-sim-card">
            <div className="fp-sim-user">{flow.prompt}</div>
            <div className="fp-sim-bot">
              <CallChip label={flow.chip} status="done" />
              <div className="nova-bot-text">{flow.reply}</div>
              {flow.order && <OrderCard order={flow.order} />}
              {flow.payment && <PaymentCard payment={flow.payment} />}
            </div>
            <div className="fp-sim-foot">
              <Link to="/chat" className="ms-btn ms-btn-solid">
                Try it live in Chat
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Voice Orb Playground */}
      <section className="fp-section fp-section-alt">
        <div className="fp-container fp-orb-grid">
          <div className="fp-orb-stage">
            <SignalOrb size={160} state={orbState} paused={motionPaused} />
            <div className="fp-orb-caption">{orbInfo.desc}</div>
          </div>
          <div>
            <h2 className="fp-h2">Living voice orb states</h2>
            <p className="fp-muted">
              Click any state below to preview how NOVA signals microphone, processing, and playback status visually.
            </p>
            <div className="fp-orb-controls">
              {ORB_STATES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className={`fp-orb-btn ${orbState === s.key ? "active" : ""}`}
                  onClick={() => setOrbState(s.key)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="fp-section">
        <div className="fp-container">
          <h2 className="fp-h2">Full-stack architecture</h2>
          <p className="fp-muted">Clean separation between the React frontend, Express API, and MongoDB persistence.</p>
          <div className="fp-stack-grid">
            {STACK.map((item) => (
              <div key={item.name} className="fp-stack-card">
                <div className="fp-stack-name">{item.name}</div>
                <div className="fp-stack-role">{item.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-row">
          <span>© 2026 keval poshiya. All rights reserved.</span>
          <div className="lp-footer-links">
            <Link to="/">Home</Link>
            <Link to="/chat">Chat Studio</Link>
            <Link to="/profile">Profile</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default FeaturesPage;
