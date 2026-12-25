
//import React, { useState } from "react";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import "./MyProfile.css";

function MyProfile() {

  
  
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState(() => ({
    name: "Keval Patel",
    email: localStorage.getItem("nova-profile-email") || "keval@example.com",
    phone: "9373568467",
    Address: "Nikol , Ahmedabad",
    bio: "AI Support Platform User"
  }));
  const [profileImage, setProfileImage] = useState(
  localStorage.getItem("nova-profile-image") || ""
);

const [imageError, setImageError] = useState("");

  const [theme, setTheme] = useState(
  localStorage.getItem("nova-theme") || "light"
);

const toggleTheme = () => {
  const newTheme = theme === "light" ? "dark" : "light";

  setTheme(newTheme);
  localStorage.setItem("nova-theme", newTheme);
};

  
  useEffect(() => {
  const savedEmail =
    localStorage.getItem("nova-profile-email") || "keval@example.com";

  const loadProfile = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/profile?email=${encodeURIComponent(savedEmail)}`
      );

      const data = await response.json();

      if (response.ok) {
        setProfile({
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          Address: data.user.address || "",
          bio: data.user.bio || ""
        });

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
  setProfile({
    ...profile,
    [e.target.name]: e.target.value
  });
};

const handleImageUpload = (e) => {
  const file = e.target.files[0];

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


const handleSave = async () => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[0-9]{10}$/;

  if (!profile.name.trim()) {
   toast.error("Please enter your full name.");
    return;
  }

  if (!emailPattern.test(profile.email)) {
    toast.error("Please enter a valid email address.");
    return;
  }

  if (!phonePattern.test(profile.phone)) {
    toast.error("Mobile number must contain exactly 10 digits.");
    return;
  }

  if (!profile.Address.trim()) {
    toast.error("Please enter your Address.");
    return;
  }
  

  try {
    const response = await fetch(`${API_BASE_URL}/api/profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        address: profile.Address,
        bio: profile.bio,
        profileImage: profileImage
      })
    });

    const responseText = await response.text();

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Server returned HTML instead of JSON. Status: ${response.status}. Response: ${responseText.slice(0, 200)}`
  );
}

if (!response.ok) {
  throw new Error(
    data.error ? `${data.message}: ${data.error}` : data.message || "Profile save failed"
  );
}

    if (data.user) {
      setProfile({
        name: data.user.name || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
        Address: data.user.address || "",
        bio: data.user.bio || ""
      });
      if (data.user.email) {
        localStorage.setItem("nova-profile-email", data.user.email);
      }
      if (data.user.profileImage) {
        localStorage.setItem("nova-profile-image", data.user.profileImage);
      } else {
        localStorage.removeItem("nova-profile-image");
      }
    }

    setIsEditing(false);
    toast.success("Profile saved successfully in MongoDB!");

  } catch (error) {
    toast.error("Error saving profile: " + error.message);
  }
};


  return (
    <div className={`profile-page ${theme}-theme`}>

      {/* Page Heading */}
      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        <button
          className="edit-profile-btn back-btn"
          onClick={() => navigate("/")}
        >
          ← Back to NOVA Chat
        </button>
      </div>

      {/* Profile Summary */}
      <div className="profile-card profile-summary">

        <div className="profile-photo-section">

  <div className="profile-avatar">
    {profileImage ? (
      <img src={profileImage} alt="Profile" />
    ) : (
      profile.name.charAt(0).toUpperCase() || "K"
    )}
  </div>

  <label className="profile-upload-btn">
    {profileImage ? "Change Photo" : "Upload Photo"}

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
      onClick={() => {
        setProfileImage("");
        localStorage.removeItem("nova-profile-image");
      }}
    >
      Remove Photo
    </button>
  )}

  {imageError && <small className="field-error">{imageError}</small>}

</div>
        <div className="profile-user-info">
          <h2>{profile.name}</h2>
          <p>{profile.email}</p>
          <span>Active Account</span>
        </div>

        <button
          className="edit-profile-btn"
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? "Cancel Editing" : "Edit Profile"}
        </button>

      </div>

      {/* Personal Information */}
      <div className="profile-card">

        <h2>Personal Information</h2>

        <div className="profile-details">

          {/* Full Name */}
          <div className="profile-field">
            <label>Full Name</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter your full name"
              />
            ) : (
              <p>{profile.name}</p>
            )}
          </div>

          {/* Email */}
          <div className="profile-field">
            <label>Email Address</label>
            {isEditing ? (
     <>      
<input
  type="email"
  name="email"
  value={profile.email}
  onChange={handleProfileChange}
  placeholder="Enter your email"
  required
/>

{profile.email.length > 0 &&
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) && (
    <small className="field-error">
      Please enter a valid email address.
    </small>
  )}
  </>
            ) : (     
                <p>{profile.email}</p>  
            )}    
          </div>

          {/* Phone */}
          <div className="profile-field">
            <label>Phone Number</label>
            { isEditing ? (
       <>      
  <input
  type="tel"
  name="phone"
  value={profile.phone}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setProfile({ ...profile, phone: value });
  }}
  placeholder="Enter 10 digit mobile number"
  maxLength={10}
  inputMode="numeric"
/>

{profile.phone.length > 0 && profile.phone.length !== 10 && (
  <small className="field-error">
    Mobile number must contain exactly 10 digits.
  </small>
)}
</>
            ) : (
                <p>{profile.phone || "Not added"}</p>
            )}
          </div>

          {/* Address */}
          <div className="profile-field">
            <label>Address</label>
            {isEditing ? (
              <input
                type="text"
                name="Address"
                value={profile.Address}
                onChange={handleProfileChange}
                placeholder=" Enter Your Address "
              />
            ) : (
              <p>{profile.Address}</p>
            )}
          </div>

          {/* Bio */}
<div className="profile-field">
  <label>Bio</label>
  {isEditing ? (
    <textarea
      name="bio"
      value={profile.bio}
      onChange={handleProfileChange}
      placeholder="Enter your bio"
    />
  ) : (
    <p>{profile.bio || "Not added"}</p>
  )}
</div>

        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="profile-actions">
            <button
              className="cancel-btn"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>

            <button
              className="edit-profile-btn"
              onClick={handleSave}
            >
              💾 Save Changes
            </button>
          </div>
        )}

      </div>

    </div>
  );
}

export default MyProfile;
