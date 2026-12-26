import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import { GradientWaves } from "../components/NovaCanvas";
import { OrderCard } from "../components/RichCards";
import "./LandingPage.css";

const AGENT_WAVE_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260818_072341_50851634-bbc3-4c33-9acc-7647d4db44aa.mp4";
const BLUE_RINGS_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260629_021419_291eb2af-5ed4-45a0-a1d6-3ef58f4bca0b.mp4";
const CYBER_SPHERE_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261020_065130_c7de1c6f-c1d5-4abf-97d5-fd14ead36d75.mp4";
const PARTICLE_WAVE_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_135039_b04d00db-6ee2-4e2a-a7f5-b2dfd3d24fd2.mp4";

const MANIFESTO_WORDS =
  "Support should never feel like waiting inside a ticket queue. NOVA brings order tracking, payment verification, return workflows, file uploads, and bilingual voice chat into one calm workspace built for instant clarity.".split(
    " "
  );

const PREVIEW_ORDER = {
  orderId: "ORD1001",
  product: "Wireless Headphones",
  status: "Shipped",
  delivery: "Dec 18",
};

const FAQS = [
  {
    q: "Does NOVA support both English and Gujarati?",
    a: "Yes. Type or speak in English or Romanized Gujarati (like \"kem cho\" or \"tu kon che\"), and switch the voice recognizer between EN and GU inside the chat sidebar.",
  },
  {
    q: "Which live support flows work right out of the box?",
    a: "Instant order tracking (ORD1001–ORD1003), payment status lookup (PAY1001–PAY1003), return requests (ORD1003), image/PDF uploads, and MongoDB-synced user profiles.",
  },
  {
    q: "How are general AI questions answered?",
    a: "When an OpenAI API key is configured on the Render backend, general queries route to OpenAI. Locally, NOVA falls back to Ollama (smollm2:360m) with keyword replies always available.",
  },
  {
    q: "Does the layout work cleanly on phones?",
    a: "Yes. The chat workspace locks to dynamic viewport height (100dvh) so the header and message composer stay fixed with zero unwanted page scrolling.",
  },
];

function LandingPage({ theme, toggleTheme, motionPaused }) {
  const heroRef = useRef(null);
  const manifestoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const [manifestoProgress, setManifestoProgress] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [allowVideo, setAllowVideo] = useState(true);

  useEffect(() => {
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || motionPaused) {
      setAllowVideo(false);
    } else {
      setAllowVideo(true);
    }
  }, [motionPaused]);

  // Orvante-inspired scroll-linked word fill
  useEffect(() => {
    const el = manifestoRef.current;
    if (!el) return undefined;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setManifestoProgress(1);
      return undefined;
    }

    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.22;
      const raw = (start - rect.top) / Math.max(1, start - end + rect.height * 0.45);
      setManifestoProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Viewport-triggered reveals for below-the-fold sections
  useEffect(() => {
    const nodes = document.querySelectorAll(".lp-reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    nodes.forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="lp-page">
      <SiteHeader theme={theme} toggleTheme={toggleTheme} />

      {/* HERO — Agent Wave inspired single-viewport bottom-anchored opening */}
      <section className="lp-hero" ref={heroRef} id="top">
        <div className="lp-hero-bg" aria-hidden="true">
          <GradientWaves containerRef={heroRef} paused={motionPaused} theme={theme} />
          {allowVideo && (
            <video
              className={`lp-hero-video ${videoReady ? "ready" : ""}`}
              src={AGENT_WAVE_VIDEO}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              onLoadedData={() => setVideoReady(true)}
              onError={() => setVideoReady(false)}
            />
          )}
          <div className="lp-hero-scrim" />
        </div>

        <div className="lp-hero-copy">
          <div className="lp-badge ms-appear ms-appear-scale" style={{ "--d": "0.18s" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="lp-badge-star">
              <path d="M12 2.6C12.55 2.6 12.88 3.15 13.08 4.7c.62 4.7 1.52 5.6 6.22 6.22 1.55.2 2.1.53 2.1 1.08s-.55.88-2.1 1.08c-4.7.62-5.6 1.52-6.22 6.22-.2 1.55-.53 2.1-1.08 2.1s-.88-.55-1.08-2.1c-.62-4.7-1.52-5.6-6.22-6.22C3.15 12.88 2.6 12.55 2.6 12s.55-.88 2.1-1.08c4.7-.62 5.6-1.52 6.22-6.22C11.12 3.15 11.45 2.6 12 2.6Z" />
            </svg>
            <span>Bilingual AI Support Platform</span>
          </div>

          <h1 className="lp-h1">
            <span className="lp-h1-line">
              <span className="ms-appear ms-appear-mask" style={{ "--d": "0.34s" }}>
                Resolve every <em>support query</em>
              </span>
            </span>
            <span className="lp-h1-line">
              <span className="ms-appear ms-appear-mask" style={{ "--d": "0.5s" }}>
                in English &amp; Gujarati.
              </span>
            </span>
          </h1>

          <p className="lp-lede ms-appear ms-appear-soft" style={{ "--d": "0.68s" }}>
            Track live orders, verify payments, request returns, and talk to NOVA with real-time voice animations inside one responsive workspace.
          </p>

          <div className="lp-actions ms-appear ms-appear-soft" style={{ "--d": "0.82s" }}>
            <Link to="/chat" className="ms-btn ms-btn-solid lp-cta-btn">
              Launch NOVA Chat
            </Link>
            <Link to="/features" className="ms-btn ms-btn-ghost lp-cta-btn">
              Explore Features
            </Link>
          </div>
        </div>

        {/* Bottom Stats Strip (truthful platform facts) */}
        <footer className="lp-stats">
          <div className="lp-stat ms-appear ms-appear-soft" style={{ "--d": "0.94s" }}>
            <span className="lp-stat-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
              </svg>
            </span>
            <span>English &amp; Gujarati chat and voice</span>
          </div>
          <div className="lp-stat ms-appear ms-appear-soft" style={{ "--d": "1.06s" }}>
            <span className="lp-stat-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
              </svg>
            </span>
            <span>Orders, payments &amp; return workflows</span>
          </div>
          <div className="lp-stat ms-appear ms-appear-soft" style={{ "--d": "1.18s" }}>
            <span className="lp-stat-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
              </svg>
            </span>
            <span>Live voice orb, uploads &amp; cloud profiles</span>
          </div>
        </footer>
      </section>

      {/* MANIFESTO — Orvante scroll-linked word fill */}
      <section className="lp-manifesto" ref={manifestoRef}>
        <div className="lp-container">
          <p className="lp-manifesto-text">
            {MANIFESTO_WORDS.map((word, idx) => {
              const start = idx / MANIFESTO_WORDS.length;
              const local = Math.max(0, Math.min(1, (manifestoProgress - start * 0.85) / 0.16));
              return (
                <span
                  key={`${word}-${idx}`}
                  className="lp-word"
                  style={{ opacity: 0.24 + local * 0.76 }}
                >
                  {word}{" "}
                </span>
              );
            })}
          </p>
        </div>
      </section>

      {/* BENTO SHOWCASE — real MotionSites background videos */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head lp-reveal">
            <h2 className="lp-h2">
              Designed for <em>speed</em> and clarity.
            </h2>
            <p className="lp-section-sub">
              Every interaction answers instantly—with living visual feedback instead of static walls of text.
            </p>
          </div>

          <div className="lp-bento">
            <Link to="/chat" className="lp-bento-card lp-bento-wide lp-reveal">
              {allowVideo && (
                <video
                  className="lp-card-video"
                  src={BLUE_RINGS_VIDEO}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                />
              )}
              <div className="lp-card-scrim" />
              <div className="lp-card-content">
                <h3>Rich order &amp; payment cards</h3>
                <p>Structured tracking timelines and receipt cards right inside your chat stream.</p>
                <div className="lp-card-preview">
                  <OrderCard order={PREVIEW_ORDER} />
                </div>
              </div>
            </Link>

            <Link to="/features" className="lp-bento-card lp-reveal">
              {allowVideo && (
                <video
                  className="lp-card-video"
                  src={CYBER_SPHERE_VIDEO}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                />
              )}
              <div className="lp-card-scrim" />
              <div className="lp-card-content">
                <h3>Interactive voice orb</h3>
                <p>Idle, listening, thinking, and speaking states with real speech recognition.</p>
                <span className="lp-card-link">Open Voice Lab</span>
              </div>
            </Link>

            <Link to="/features" className="lp-bento-card lp-reveal">
              {allowVideo && (
                <video
                  className="lp-card-video"
                  src={PARTICLE_WAVE_VIDEO}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                />
              )}
              <div className="lp-card-scrim" />
              <div className="lp-card-content">
                <h3>Bilingual Gujarati &amp; English</h3>
                <p>Natural conversation in Romanized Gujarati or English with instant EN/GU voice switching.</p>
                <span className="lp-card-link">Try Simulator</span>
              </div>
            </Link>

            <Link to="/profile" className="lp-bento-card lp-bento-wide lp-reveal">
              <div className="lp-card-glass-bg" />
              <div className="lp-card-content lp-bento-split">
                <div>
                  <h3>Synced MongoDB profile</h3>
                  <p>Edit details, upload a profile photo under 1 MB, and keep preferences synced across visits.</p>
                  <span className="lp-card-link">Manage Profile</span>
                </div>
                <div className="lp-profile-mini">
                  <div className="lp-mini-avatar">KP</div>
                  <div>
                    <div className="lp-mini-name">NOVA Member</div>
                    <div className="lp-mini-status">
                      <span className="nova-online-dot" />
                      Active account
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — genuinely sequential 01 / 02 / 03 */}
      <section className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head lp-reveal">
            <h2 className="lp-h2">
              Three steps to an <em>answer</em>.
            </h2>
          </div>
          <div className="lp-steps">
            <article className="lp-step lp-reveal">
              <div className="lp-step-num">01</div>
              <h3>Ask by text, voice, or file</h3>
              <p>Type an order ID, tap the microphone in EN or GU, or attach an image or PDF straight from your phone.</p>
            </article>
            <article className="lp-step lp-reveal">
              <div className="lp-step-num">02</div>
              <h3>Instant workflow lookup</h3>
              <p>NOVA routes order, payment, and return requests to live Express APIs and shows tool progress in real time.</p>
            </article>
            <article className="lp-step lp-reveal">
              <div className="lp-step-num">03</div>
              <h3>Act right inside chat</h3>
              <p>Inspect tracking bars, listen to spoken replies, revisit saved chats, or update your MongoDB profile anytime.</p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="lp-section">
        <div className="lp-container lp-faq-wrap">
          <div className="lp-section-head lp-reveal">
            <h2 className="lp-h2">Frequently asked questions</h2>
          </div>
          <div className="lp-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`lp-faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="lp-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="lp-faq-plus" aria-hidden="true">+</span>
                  </button>
                  <div className="lp-faq-a-wrap">
                    <p className="lp-faq-a">{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLOSING CTA & FOOTER */}
      <section className="lp-closing">
        <div className="lp-container lp-closing-card lp-reveal">
          <h2 className="lp-h2">
            Ready to talk to <em>NOVA</em>?
          </h2>
          <p className="lp-section-sub">
            Open the live chat studio or explore interactive workflow demos now.
          </p>
          <div className="lp-actions">
            <Link to="/chat" className="ms-btn ms-btn-solid lp-cta-btn">
              Start chatting
            </Link>
            <Link to="/features" className="ms-btn ms-btn-ghost lp-cta-btn">
              View capabilities
            </Link>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-row">
          <span>© 2026 keval poshiya. All rights reserved.</span>
          <div className="lp-footer-links">
            <Link to="/features">Features</Link>
            <Link to="/chat">Chat Studio</Link>
            <Link to="/profile">Profile</Link>
            <a
              href="https://github.com/keval2695/NOVA-AI"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
