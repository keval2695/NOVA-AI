import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import { GradientWaves } from "./NovaCanvas";
import ProfileStatusModal from "./ProfileStatusModal";
import "./MyProfile.css";

function MyProfile({ theme, toggleTheme, motionPaused }) {
  const navigate = useNavigate();
  const shellRef = useRef(null);
  const tiltRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusModal, setStatusModal] = useState(null);
  const closeModal = useCallback(() => setStatusModal(null), []);
  const [profile, setProfile] = useState(() => ({
    name: localStorage.getItem("nova-profile-name") || "Keval Patel",
    email: localStorage.getItem("nova-profile-email") || "keval@example.com",
    phone: "9373568467",
    Address: "Nikol , Ahmedabad",
    bio: "AI Support Platform User",
  }));
  const [profileImage, setProfileImage] = useState(
    () => localStorage.getItem("nova-profile-image") || ""
  );
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    const savedEmail =
      localStorage.getItem("nova-profile-email") || "keval@example.com";

    const loadProfile = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/profile?email=${encodeURIComponent(savedEmail)}`
        );
        const data = await response.json();

        if (response.ok && data.user) {
          setProfile({
            name: data.user.name || "",
            email: data.user.email || "",
            phone: data.user.phone || "",
            Address: data.user.address || "",
            bio: data.user.bio || "",
          });

          if (data.user.name) {
            localStorage.setItem("nova-profile-name", data.user.name);
          }

          if (data.user.profileImage) {
            setProfileImage(data.user.profileImage);
            localStorage.setItem("nova-profile-image", data.user.profileImage);
          } else {
            setProfileImage("");
            localStorage.removeItem("nova-profile-image");
          }
        }
      } catch (error) {
        console.error("Profile loading error:", error);
      }
    };

    loadProfile();
  }, []);

  const handleProfileChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setImageError("Image size must be less than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const imageData = reader.result;
      setProfileImage(imageData);
      localStorage.setItem("nova-profile-image", imageData);
      setImageError("");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const openValidationError = (title, message, fieldId) => {
    setStatusModal({
      variant: "error",
      title,
      message,
      primaryLabel: "Fix field",
      onPrimary: () => {
        setStatusModal(null);
        setTimeout(() => document.getElementById(fieldId)?.focus(), 40);
      },
      secondaryLabel: "Close",
    });
  };

  const handleSave = async () => {
    if (saving) return;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if (!profile.name.trim()) {
      openValidationError("Name required", "Enter your full name before saving.", "pf-name");
      return;
    }

    if (!emailPattern.test(profile.email)) {
      openValidationError("Invalid email", "Enter a valid email address like name@example.com.", "pf-email");
      return;
    }

    if (!phonePattern.test(profile.phone)) {
      openValidationError("Invalid phone number", "Mobile number must contain exactly 10 digits.", "pf-phone");
      return;
    }

    if (!profile.Address.trim()) {
      openValidationError("Address required", "Enter your address before saving.", "pf-address");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          address: profile.Address,
          bio: profile.bio,
          profileImage,
        }),
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Server returned an unexpected response (status ${response.status}).`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error
            ? `${data.message}: ${data.error}`
            : data.message || "Profile save failed"
        );
      }

      const savedName = data.user?.name || profile.name;
      const savedEmail = data.user?.email || profile.email;
      const savedImage = data.user ? data.user.profileImage || "" : profileImage;

      if (data.user) {
        setProfile({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          Address: data.user.address || "",
          bio: data.user.bio || "",
        });
        if (data.user.name) {
          localStorage.setItem("nova-profile-name", data.user.name);
        }
        if (data.user.email) {
          localStorage.setItem("nova-profile-email", data.user.email);
        }
        if (data.user.profileImage) {
          localStorage.setItem("nova-profile-image", data.user.profileImage);
        } else {
          localStorage.removeItem("nova-profile-image");
        }
      }

      const savedInitials =
        savedName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0].toUpperCase())
          .join("") || "K";

      setIsEditing(false);
      setStatusModal({
        variant: "success",
        title: "Profile saved",
        message: "Your details are updated and synced with MongoDB.",
        detailName: savedName,
        detail: savedEmail,
        initials: savedInitials,
        avatar: savedImage,
        primaryLabel: "Go to chat",
        onPrimary: () => {
          setStatusModal(null);
          navigate("/chat");
        },
        secondaryLabel: "Done",
      });
    } catch (error) {
      setStatusModal({
        variant: "error",
        title: "Save failed",
        message: error.message || "Could not reach the server. Check your connection and try again.",
        primaryLabel: "Try again",
        onPrimary: () => {
          setStatusModal(null);
          setTimeout(() => handleSave(), 40);
        },
        secondaryLabel: "Dismiss",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTiltMove = (e) => {
    const el = tiltRef.current;
    if (!el || motionPaused) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 9;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };

  const handleTiltLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
  };

  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "K";

  return (
    <div className="nova-profile-shell" ref={shellRef}>
      <GradientWaves containerRef={shellRef} paused={motionPaused} theme={theme} />

      <div className="nova-profile-inner">
        <header className="nova-profile-header nova-enter-soft" style={{ "--d": "0.04s" }}>
          <div>
            <h1 className="nova-profile-title">
              My <span className="nova-text-grad">Profile</span>
            </h1>
            <p className="nova-profile-sub">
              Manage your personal information synced with MongoDB
            </p>
          </div>

          <div className="nova-profile-header-actions">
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
              className="nova-profile-ghost-btn"
              onClick={() => navigate("/")}
            >
              Home
            </button>
            <button
              type="button"
              className="nova-profile-ghost-btn"
              onClick={() => navigate("/chat")}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M19 12H5m7 7-7-7 7-7" />
              </svg>
              Back to chat
            </button>
          </div>
        </header>

        {/* Tilted Profile Card */}
        <section
          ref={tiltRef}
          className="nova-tilted-card nova-enter-soft"
          style={{ "--d": "0.12s" }}
          onPointerMove={handleTiltMove}
          onPointerLeave={handleTiltLeave}
        >
          <div className="nova-tilted-glare" aria-hidden="true" />
          <div className="nova-profile-summary-row">
            <div className="nova-photo-col">
              <div className="nova-profile-avatar">
                {profileImage ? (
                  <img src={profileImage} alt="Profile" />
                ) : (
                  initials
                )}
              </div>
              <div className="nova-photo-actions">
                <label className="nova-photo-btn">
                  {profileImage ? "Change" : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    hidden
                  />
                </label>
                {profileImage && (
                  <button
                    type="button"
                    className="nova-photo-btn danger"
                    onClick={() => {
                      setProfileImage("");
                      localStorage.removeItem("nova-profile-image");
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
              {imageError && <small className="nova-field-error">{imageError}</small>}
            </div>

            <div className="nova-profile-identity">
              <h2 className="nova-profile-name">{profile.name}</h2>
              <p className="nova-profile-email">{profile.email}</p>
              <span className="nova-active-pill">
                <span className="nova-online-dot" />
                Active account
              </span>
            </div>

            <button
              type="button"
              className={
                isEditing
                  ? "nova-profile-ghost-btn"
                  : "nova-btn-shine nova-edit-cta"
              }
              onClick={() => setIsEditing((prev) => !prev)}
            >
              {isEditing ? "Cancel editing" : "Edit profile"}
            </button>
          </div>
        </section>

        {/* Personal Information */}
        <section className="nova-info-card nova-enter-soft" style={{ "--d": "0.2s" }}>
          <h2 className="nova-info-heading">Personal information</h2>

          <div className="nova-fields-grid">
            <div className="nova-field-card">
              <label htmlFor="pf-name">Full name</label>
              {isEditing ? (
                <input
                  id="pf-name"
                  type="text"
                  name="name"
                  className="nova-field-input"
                  value={profile.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                />
              ) : (
                <p className="nova-field-value">{profile.name}</p>
              )}
            </div>

            <div className="nova-field-card">
              <label htmlFor="pf-email">Email address</label>
              {isEditing ? (
                <>
                  <input
                    id="pf-email"
                    type="email"
                    name="email"
                    className="nova-field-input"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                    required
                  />
                  {profile.email.length > 0 &&
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) && (
                      <small className="nova-field-error">
                        Please enter a valid email address.
                      </small>
                    )}
                </>
              ) : (
                <p className="nova-field-value">{profile.email}</p>
              )}
            </div>

            <div className="nova-field-card">
              <label htmlFor="pf-phone">Phone number</label>
              {isEditing ? (
                <>
                  <input
                    id="pf-phone"
                    type="tel"
                    name="phone"
                    className="nova-field-input"
                    value={profile.phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setProfile((prev) => ({ ...prev, phone: value }));
                    }}
                    placeholder="Enter 10 digit mobile number"
                    maxLength={10}
                    inputMode="numeric"
                  />
                  {profile.phone.length > 0 && profile.phone.length !== 10 && (
                    <small className="nova-field-error">
                      Mobile number must contain exactly 10 digits.
                    </small>
                  )}
                </>
              ) : (
                <p className="nova-field-value">{profile.phone || "Not added"}</p>
              )}
            </div>

            <div className="nova-field-card">
              <label htmlFor="pf-address">Address</label>
              {isEditing ? (
                <input
                  id="pf-address"
                  type="text"
                  name="Address"
                  className="nova-field-input"
                  value={profile.Address}
                  onChange={handleProfileChange}
                  placeholder="Enter your address"
                />
              ) : (
                <p className="nova-field-value">{profile.Address}</p>
              )}
            </div>

            <div className="nova-field-card full">
              <label htmlFor="pf-bio">Bio</label>
              {isEditing ? (
                <textarea
                  id="pf-bio"
                  name="bio"
                  rows={3}
                  className="nova-field-input"
                  value={profile.bio}
                  onChange={handleProfileChange}
                  placeholder="Enter your bio"
                  style={{ resize: "vertical" }}
                />
              ) : (
                <p className="nova-field-value">{profile.bio || "Not added"}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="nova-profile-actions">
              <button
                type="button"
                className="nova-profile-ghost-btn"
                disabled={saving}
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="nova-btn-shine nova-edit-cta"
                disabled={saving}
                aria-busy={saving}
                onClick={handleSave}
              >
                {saving ? (
                  <>
                    <span className="nova-save-spinner" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </button>
            </div>
          )}
        </section>
      </div>

      <ProfileStatusModal
        modal={statusModal}
        onClose={closeModal}
        motionPaused={motionPaused}
      />
    </div>
  );
}

export default MyProfile;
