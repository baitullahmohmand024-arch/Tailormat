import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: number;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', size = 64 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TailorMate emblem"
    >
      <defs>
        <linearGradient id="tmGold" x1="16" y1="12" x2="112" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0CF85" />
          <stop offset="50%" stopColor="#D6A64B" />
          <stop offset="100%" stopColor="#B6822A" />
        </linearGradient>
      </defs>
      {/* Hanger Hook */}
      <path
        d="M64 16C64 11.5 67.5 8 72 8C76.5 8 80 11.2 80 15.2C80 18.8 77.2 21.4 73.5 22.8L64 26.5V31"
        stroke="url(#tmGold)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Hanger Shoulders */}
      <path
        d="M64 31L18 55C14.5 56.8 16 61.5 20 61.5H28M64 31L110 55C113.5 56.8 112 61.5 108 61.5H100"
        stroke="url(#tmGold)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Vintage Sewing Machine Body */}
      <rect x="33" y="79" width="62" height="8" rx="2.5" fill="url(#tmGold)" />
      <path
        d="M78 79V52C78 46.5 73.8 42.5 68.5 42.5H45.5C40.5 42.5 37 46 37 50.8V58H48.5V53.5H65V79H78Z"
        fill="url(#tmGold)"
      />
      <rect x="41" y="58" width="4.5" height="14" rx="1.5" fill="url(#tmGold)" />
      <path d="M43.25 72V77" stroke="url(#tmGold)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="84.5" cy="57" r="6.5" stroke="url(#tmGold)" strokeWidth="3.2" />
      {/* Draped Measuring Tape */}
      <path
        d="M22 93C44 108 82 108 106 89"
        stroke="url(#tmGold)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M32 94V98M42 97V101M52 99V103M62 100V104M72 99V103M82 97V101M92 94V98"
        stroke="#0B1424"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};
