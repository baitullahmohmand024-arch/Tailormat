import React, { useId } from 'react';

interface BrandMarkProps {
  className?: string;
  size?: number;
  withFrame?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  size = 64,
  withFrame = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const goldId = `tmGold-${uid}`;
  const goldBrightId = `tmGoldBright-${uid}`;
  const arcId = `tmArc-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TailorMate sewing machine and measuring tape emblem"
    >
      <defs>
        <linearGradient id={goldId} x1="18" y1="12" x2="142" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="35%" stopColor="#F4C65E" />
          <stop offset="72%" stopColor="#D6A64B" />
          <stop offset="100%" stopColor="#A9741D" />
        </linearGradient>
        <linearGradient id={goldBrightId} x1="80" y1="78" x2="148" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="50%" stopColor="#F4C65E" />
          <stop offset="100%" stopColor="#C48D2E" />
        </linearGradient>
        <linearGradient id={arcId} x1="8" y1="108" x2="150" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6A64B" stopOpacity="0.1" />
          <stop offset="25%" stopColor="#F4C65E" />
          <stop offset="78%" stopColor="#D6A64B" />
          <stop offset="100%" stopColor="#A9741D" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {withFrame && (
        <rect
          x="6"
          y="6"
          width="148"
          height="128"
          rx="26"
          fill="#061329"
          stroke={`url(#${goldId})`}
          strokeWidth="3.5"
        />
      )}

      {/* Flowing Golden Thread S-Loop */}
      <path
        d="M35 30 C44 37, 62 34, 78 20 C94 6, 114 4, 118 18 C122 29, 108 32, 116 36 C126 40, 145 20, 150 38 C154 55, 128 74, 115 90"
        stroke={`url(#${goldId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Left Needle Finial & Top Spool Pin */}
      <circle cx="35" cy="24" r="3.4" fill={`url(#${goldId})`} />
      <rect x="30.5" y="28" width="9" height="4" rx="1.2" fill={`url(#${goldId})`} />
      <circle cx="88" cy="27" r="2.8" fill={`url(#${goldId})`} />
      <rect x="86" y="30" width="4" height="5" rx="1" fill={`url(#${goldId})`} />

      {/* Sewing Machine Arm & Sculpted Column */}
      <path
        d="M107 95 V46 C107 38 99 34 89 34 C76 34 65 40 50 40 H39 C34 40 30 37 30 34 H28 C26 34 25 36 25 38 V61 C25 63 26.5 64.5 29 64.5 H39 C41 64.5 42.5 62.5 43.5 59.5 C46 53 53 50 63 50 C77 50 85 57 85 71 C85 82 80 90 73 95 H107 Z"
        fill={`url(#${goldId})`}
      />

      {/* Engraved Botanical Scroll Accents inside Column */}
      <path
        d="M95 88 C94 74 96 60 99 47 M94 78 C89 75 88 71 91 69 M95 66 C90 63 90 58 93 56 M97 56 C101 54 103 50 100 47"
        stroke="#061329"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Tension Dial */}
      <circle cx="43" cy="45" r="3" fill="#061329" />
      <circle cx="43" cy="45" r="1.4" fill={`url(#${goldId})`} />

      {/* Presser Shaft, Needle & Foot Plate */}
      <rect x="31" y="64.5" width="7" height="12" rx="1.6" fill={`url(#${goldId})`} />
      <path d="M34.5 76.5 V88.5 M31 87 H38" stroke={`url(#${goldId})`} strokeWidth="2.1" strokeLinecap="round" />
      <rect x="19" y="90.5" width="32" height="5.5" rx="1.8" fill={`url(#${goldId})`} />

      {/* Right Hand-Wheel */}
      <rect x="107" y="49" width="5" height="22" rx="1.5" fill={`url(#${goldId})`} />
      <ellipse cx="116" cy="60" rx="5.5" ry="15" stroke={`url(#${goldId})`} strokeWidth="3.6" fill="#061329" fillOpacity="0.4" />
      <rect x="120" y="57" width="4" height="6" rx="1.5" fill={`url(#${goldId})`} />

      {/* Sweeping Golden Crescent Platform */}
      <path
        d="M12 101 C45 96, 82 100, 118 112 C94 114, 72 107, 46 105 C32 104, 20 105, 12 101 Z"
        fill={`url(#${arcId})`}
      />

      {/* Coiled Golden Measuring Tape on Right */}
      <path
        d="M93 107 C93 90, 146 86, 146 105 C146 119, 134 125, 121 124 C105 123, 93 116, 93 107 Z"
        fill={`url(#${goldBrightId})`}
        stroke="#5E3E0B"
        strokeWidth="1.1"
      />
      <path
        d="M100 108 C104 102, 134 102, 138 110 C134 117, 108 118, 100 108 Z"
        fill="#061329"
        fillOpacity="0.72"
      />
      <path
        d="M124 124 C135 126, 144 122, 148 115 L140 128 C134 129, 128 128, 124 124 Z"
        fill={`url(#${goldBrightId})`}
        stroke="#5E3E0B"
        strokeWidth="0.9"
      />
      {/* Crisp Measuring Tape Tick Marks */}
      <path
        d="M101 94 V99 M107 92 V97 M113 91 V97 M119 91 V96 M125 91 V97 M131 92 V97 M137 94 V99"
        stroke="#061329"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
};
