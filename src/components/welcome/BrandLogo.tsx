import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

/**
 * Clean, scalable satin-gold vintage sewing-machine brand symbol
 * matching the TailorMate luxury welcome reference.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 128 }) => {
  const height = Math.round(size * 0.56);

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={height}
        viewBox="0 0 220 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="TailorMate sewing machine emblem"
        className="w-full h-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient
            id="tmGoldMachine"
            x1="20"
            y1="14"
            x2="196"
            y2="112"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F5DC93" />
            <stop offset="32%" stopColor="#E0B55E" />
            <stop offset="68%" stopColor="#F6E3AA" />
            <stop offset="100%" stopColor="#BC892E" />
          </linearGradient>
          <linearGradient
            id="tmGoldBase"
            x1="18"
            y1="108"
            x2="202"
            y2="118"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#C49035" />
            <stop offset="45%" stopColor="#F7E5B2" />
            <stop offset="100%" stopColor="#B88229" />
          </linearGradient>
        </defs>

        {/* Left top tension pin */}
        <path
          d="M46 18 C46 15.8 47.6 14 49.5 14 C51.4 14 53 15.8 53 18 V24 H46 V18 Z"
          fill="url(#tmGoldMachine)"
        />
        <rect x="44" y="22.5" width="11" height="2.8" rx="1.4" fill="url(#tmGoldMachine)" />

        {/* Right top spool pin */}
        <rect x="144" y="13" width="5.5" height="9" rx="1.2" fill="url(#tmGoldMachine)" />
        <rect x="142" y="8" width="9.5" height="6" rx="1.8" fill="url(#tmGoldMachine)" />
        <circle cx="146.75" cy="6.2" r="2.2" fill="url(#tmGoldMachine)" />

        {/* Small pressure dial left of head */}
        <circle cx="40.5" cy="54" r="3.2" fill="url(#tmGoldMachine)" />

        {/* Main vintage sewing machine body silhouette */}
        <path
          d="
            M43 26
            C43 24.5 44.5 23.5 46.5 23.5
            H54
            C57.5 23.5 60 26.5 62.5 30
            C66 34.5 72 36.5 82 36.5
            H106
            C120 36.5 129 22 146 22
            C160 22 169 32 169 49
            V89
            C169 96.5 174 102 183 103.5
            V107
            H115
            V103.5
            C125 101 131.5 92.5 131.5 78
            C131.5 61 122.5 53.5 103 53.5
            H74
            C64 53.5 59.5 57.5 58 65
            L56.5 74
            C56 76.5 54 78 51.5 78
            H46.5
            C44.2 78 42.5 76.3 42.5 74
            V28
            Z
          "
          fill="url(#tmGoldMachine)"
        />

        {/* Needle bar & presser foot under head */}
        <rect x="47.2" y="78" width="4.4" height="12" rx="1" fill="url(#tmGoldMachine)" />
        <rect x="48.5" y="90" width="1.8" height="10" fill="url(#tmGoldMachine)" />
        <path
          d="M44.5 101.2 H54.2 C55 101.2 55.6 101.8 55.6 102.6 V103.5 H43.2 V102.6 C43.2 101.8 43.8 101.2 44.5 101.2 Z"
          fill="url(#tmGoldMachine)"
        />

        {/* Subtle recessed side handwheel hub & flywheel */}
        <rect x="169" y="45" width="7" height="10" rx="1.5" fill="url(#tmGoldMachine)" />
        <path
          d="
            M177 27
            C179.8 27 182 29.2 182 32
            V69
            C182 71.8 179.8 74 177 74
            H175
            C173.4 74 172.2 72.8 172.2 71.2
            V65
            H176
            V36
            H172.2
            V29.8
            C172.2 28.2 173.4 27 175 27
            H177
            Z
          "
          fill="url(#tmGoldMachine)"
        />
        {/* Outer wheel crank knob */}
        <rect x="182" y="44.5" width="3.8" height="11" rx="1.8" fill="url(#tmGoldMachine)" />

        {/* Subtle stitch-head screw cutout */}
        <circle cx="51" cy="41.5" r="2.3" fill="#0B1424" fillOpacity="0.45" />

        {/* Sleek flat sewing machine base plate */}
        <path
          d="
            M26 106.5
            C26 104 28 102.5 31 102.5
            H40
            C41.8 102.5 43 103.5 43 105
            H56
            C56 103.5 57.2 102.5 59 102.5
            H188
            C192 102.5 195 105 196.5 109
            L198 113
            C198.6 114.8 197.2 116.5 195.2 116.5
            H24.8
            C22.8 116.5 21.4 114.8 22 113
            L23.5 109
            C24.2 107.4 25 106.7 26 106.5
            Z
          "
          fill="url(#tmGoldBase)"
        />
      </svg>
    </div>
  );
};
