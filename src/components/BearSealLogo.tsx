import React from "react";

export function BearSealLogo({
  className = "h-10 w-10",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const stroke = inverted ? "#FAF6F0" : "#1C1512";
  const accent = "#B85A3A";
  const fillBg = inverted ? "#2A201B" : "#F2EAE0";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer roastery seal ring */}
      <circle cx="24" cy="24" r="22" fill={fillBg} stroke={stroke} strokeWidth="1.6" />
      <circle
        cx="24"
        cy="24"
        r="18.2"
        stroke={stroke}
        strokeWidth="0.75"
        strokeDasharray="2 2.4"
        opacity="0.6"
      />
      {/* Stylized geometric bear head */}
      <circle cx="15.5" cy="17.5" r="3.4" fill={stroke} />
      <circle cx="32.5" cy="17.5" r="3.4" fill={stroke} />
      <circle cx="15.5" cy="17.5" r="1.4" fill={fillBg} />
      <circle cx="32.5" cy="17.5" r="1.4" fill={fillBg} />
      <path
        d="M14.5 23.5C14.5 18.2 18.7 14.8 24 14.8C29.3 14.8 33.5 18.2 33.5 23.5C33.5 29.3 29.4 33.6 24 33.6C18.6 33.6 14.5 29.3 14.5 23.5Z"
        fill={stroke}
      />
      {/* Muzzle + coffee bean nose motif */}
      <ellipse cx="24" cy="27.2" rx="5.2" ry="4.2" fill={fillBg} />
      <ellipse cx="24" cy="25.6" rx="2.5" ry="1.9" fill={accent} />
      <path
        d="M24 27.5V29.1M21.8 29.3C22.4 29.9 23.2 30.1 24 29.6C24.8 30.1 25.6 29.9 26.2 29.3"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Eyes */}
      <circle cx="19.6" cy="22.4" r="1.15" fill={fillBg} />
      <circle cx="28.4" cy="22.4" r="1.15" fill={fillBg} />
    </svg>
  );
}
