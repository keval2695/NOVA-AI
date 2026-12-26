import React, { useEffect, useRef, useState } from "react";
import "./ProfileStatusModal.css";

function ProfileStatusModal({ modal, onClose, motionPaused }) {
  const primaryBtnRef = useRef(null);
  const lastFocusRef = useRef(null);
  const [timerPaused, setTimerPaused] = useState(false);

  const isOpen = Boolean(modal);
  const isError = modal?.variant === "error";
  const autoDismissMs = modal?.variant === "success" ? modal?.autoDismissMs ?? 5200 : 0;

  useEffect(() => {
    if (!isOpen) return undefined;

    lastFocusRef.current = document.activeElement;
    setTimerPaused(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      primaryBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (lastFocusRef.current && typeof lastFocusRef.current.focus === "function") {
        lastFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose, modal]);

  useEffect(() => {
    if (!isOpen || !autoDismissMs || timerPaused) return undefined;
    const id = setTimeout(() => {
      onClose();
    }, autoDismissMs);
    return () => clearTimeout(id);
  }, [isOpen, autoDismissMs, timerPaused, onClose]);

  if (!modal) return null;

  const handlePrimary = () => {
    if (typeof modal.onPrimary === "function") {
      modal.onPrimary();
    } else {
      onClose();
    }
  };

  const handleSecondary = () => {
    if (typeof modal.onSecondary === "function") {
      modal.onSecondary();
    } else {
      onClose();
    }
  };

  return (
    <div
      className={`nova-psm-backdrop ${motionPaused ? "psm-still" : ""}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`nova-psm-card ${isError ? "is-error" : "is-success"}`}
        role={isError ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby="nova-psm-title"
        aria-describedby="nova-psm-desc"
        onMouseEnter={() => setTimerPaused(true)}
        onMouseLeave={() => setTimerPaused(false)}
        onFocusCapture={() => setTimerPaused(true)}
        onBlurCapture={() => setTimerPaused(false)}
      >
        <div className="nova-psm-aura" aria-hidden="true" />

        <button
          type="button"
          className="nova-psm-close"
          onClick={onClose}
          aria-label="Close notification"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="nova-psm-badge" aria-hidden="true">
          <svg className="nova-psm-svg" viewBox="0 0 64 64" fill="none">
            <circle className="nova-psm-ring-bg" cx="32" cy="32" r="26" strokeWidth="2.5" />
            <circle
              className="nova-psm-ring"
              cx="32"
              cy="32"
              r="26"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {isError ? (
              <>
                <path
                  className="nova-psm-mark"
                  d="M32 20v16"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle className="nova-psm-dot" cx="32" cy="43.5" r="2.2" />
              </>
            ) : (
              <path
                className="nova-psm-mark"
                d="M20.5 33.2 28.2 40.8 44 24.5"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </div>

        <h2 id="nova-psm-title" className="nova-psm-title">
          {modal.title}
        </h2>
        <p id="nova-psm-desc" className="nova-psm-message">
          {modal.message}
        </p>

        {!isError && modal.detail && (
          <div className="nova-psm-account">
            <div className="nova-psm-avatar">
              {modal.avatar ? (
                <img src={modal.avatar} alt="" />
              ) : (
                <span>{modal.initials || "N"}</span>
              )}
            </div>
            <div className="nova-psm-account-meta">
              <span className="nova-psm-account-name">{modal.detailName || "Saved profile"}</span>
              <span className="nova-psm-account-email">{modal.detail}</span>
            </div>
          </div>
        )}

        <div className="nova-psm-actions">
          {modal.secondaryLabel && (
            <button
              type="button"
              className="nova-psm-btn ghost"
              onClick={handleSecondary}
            >
              {modal.secondaryLabel}
            </button>
          )}
          <button
            ref={primaryBtnRef}
            type="button"
            className={`nova-psm-btn ${isError ? "danger" : "primary"}`}
            onClick={handlePrimary}
          >
            {modal.primaryLabel || "Done"}
          </button>
        </div>

        {autoDismissMs > 0 && (
          <div className="nova-psm-progress-track" aria-hidden="true">
            <div
              className={`nova-psm-progress-bar ${timerPaused ? "paused" : ""}`}
              style={{ animationDuration: `${autoDismissMs}ms` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfileStatusModal;
