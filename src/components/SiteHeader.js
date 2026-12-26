import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import NovaLogo from "./NovaLogo";
import "./SiteHeader.css";

function SiteHeader({ theme, toggleTheme }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 901) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navItems = [
    { label: "Home", to: "/" },
    { label: "Features", to: "/features" },
    { label: "Chat", to: "/chat" },
    { label: "Profile", to: "/profile" },
  ];

  return (
    <>
      <div
        className={`ms-menu-backdrop ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <header className={`ms-header ${scrolled ? "scrolled" : ""}`}>
        <Link to="/" className="ms-logo ms-appear ms-appear-scale" aria-label="NOVA AI Home">
          <NovaLogo size={22} />
          <span>
            NOVA<span className="ms-logo-suffix">.ai</span>
          </span>
        </Link>

        <nav
          id="ms-site-nav"
          className={`ms-nav ${menuOpen ? "open" : ""}`}
          aria-label="Primary"
        >
          {navItems.map((item, idx) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`ms-nav-pill ms-appear ${idx % 2 === 0 ? "ms-appear-scale" : "ms-appear-soft"} ${active ? "active" : ""}`}
                style={{ "--d": `${0.12 + idx * 0.08}s` }}
              >
                {item.label}
              </Link>
            );
          })}
          {menuOpen && (
            <Link to="/chat" className="ms-btn ms-btn-solid ms-menu-cta">
              Launch Chat
            </Link>
          )}
        </nav>

        <div className="ms-header-right">
          {toggleTheme && (
            <button
              type="button"
              className="ms-theme-btn ms-appear ms-appear-soft"
              style={{ "--d": "0.3s" }}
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
          )}
          <Link
            to="/chat"
            className="ms-btn ms-btn-solid ms-header-cta ms-appear ms-appear-scale"
            style={{ "--d": "0.34s" }}
          >
            Launch Chat
          </Link>
          <button
            type="button"
            className={`ms-burger ${menuOpen ? "open" : ""}`}
            aria-controls="ms-site-nav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
    </>
  );
}

export default SiteHeader;
