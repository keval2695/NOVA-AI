import React from "react";

function NovaLogo({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="novaLogoGrad"
          x1="4"
          y1="28"
          x2="26"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#38bdf8" />
          <stop offset="0.55" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <path
        d="M8 25V9.5C8 8.1 9.7 7.4 10.7 8.4L20.3 20.6C21.3 21.6 23 20.9 23 19.5V11"
        stroke="url(#novaLogoGrad)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 3C24.3 5.2 25.1 6 27.3 6.3C25.1 6.6 24.3 7.4 24 9.6C23.7 7.4 22.9 6.6 20.7 6.3C22.9 6 23.7 5.2 24 3Z"
        fill="#5eead4"
      />
    </svg>
  );
}

export default NovaLogo;
