import React from 'react';

/**
 * Deep luxury navy backdrop with fine, low-opacity flowing gold ribbon/thread
 * line artwork around the side and lower edges — matching the reference image.
 * Uses pure SVG paths without blur filters for 60fps Android WebView rendering.
 */
export const TailoringBackground: React.FC = () => {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0B1424]"
    >
      {/* Rich subtle studio depth radial gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 24% 20%, rgba(18, 34, 60, 0.72) 0%, rgba(11, 20, 36, 0.94) 55%, #070E1A 100%)',
        }}
      />

      {/* Mid-Left Flowing Gold Silk Ribbon & Thread Lines */}
      <svg
        viewBox="0 0 520 340"
        fill="none"
        className="absolute -left-16 top-[18%] w-[320px] sm:w-[460px] h-auto opacity-65"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ribbonLeft" x1="0" y1="60" x2="460" y2="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D6A64B" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#E0B55E" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#D6A64B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-10 42 C110 95, 220 205, 470 165 C270 245, 130 140, -10 88 Z"
          fill="url(#ribbonLeft)"
        />
        <path d="M-10 52 C120 112, 240 218, 490 175" stroke="#E0B55E" strokeOpacity="0.45" strokeWidth="1.2" />
        <path d="M-10 66 C115 128, 245 224, 480 190" stroke="#D6A64B" strokeOpacity="0.3" strokeWidth="0.9" />
        <path d="M-10 82 C110 145, 250 232, 465 208" stroke="#D6A64B" strokeOpacity="0.2" strokeWidth="0.75" />
        <path d="M-10 98 C105 160, 245 242, 440 226" stroke="#D6A64B" strokeOpacity="0.14" strokeWidth="0.65" />
        <path d="M-10 156 C95 105, 210 112, 360 198" stroke="#E0B55E" strokeOpacity="0.18" strokeWidth="0.8" />
        <path d="M-10 172 C102 122, 215 128, 345 212" stroke="#D6A64B" strokeOpacity="0.12" strokeWidth="0.65" />
      </svg>

      {/* Mid-Right Flowing Gold Silk Ribbon Sweeping Behind Feature Strip */}
      <svg
        viewBox="0 0 560 420"
        fill="none"
        className="absolute -right-12 top-[40%] w-[340px] sm:w-[500px] h-auto opacity-80"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ribbonRight" x1="560" y1="80" x2="110" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6BE6B" stopOpacity="0.52" />
            <stop offset="45%" stopColor="#D6A64B" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#D6A64B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M570 68 C430 98, 345 230, 110 315 C285 268, 415 170, 570 132 Z"
          fill="url(#ribbonRight)"
        />
        <path d="M570 72 C425 106, 335 232, 95 318" stroke="#F0CE7E" strokeOpacity="0.58" strokeWidth="1.4" />
        <path d="M570 86 C428 122, 340 242, 115 328" stroke="#E0B55E" strokeOpacity="0.38" strokeWidth="1" />
        <path d="M570 102 C432 138, 348 252, 135 338" stroke="#D6A64B" strokeOpacity="0.26" strokeWidth="0.8" />
        <path d="M570 118 C436 154, 355 262, 155 348" stroke="#D6A64B" strokeOpacity="0.18" strokeWidth="0.7" />
        <path d="M570 134 C440 172, 362 272, 175 358" stroke="#D6A64B" strokeOpacity="0.12" strokeWidth="0.6" />
        <path d="M570 152 C446 190, 370 282, 195 368" stroke="#D6A64B" strokeOpacity="0.08" strokeWidth="0.55" />
      </svg>

      {/* Lower-Left Delicate Sweeping Thread Lines */}
      <svg
        viewBox="0 0 600 280"
        fill="none"
        className="absolute -left-10 bottom-[6%] w-[360px] sm:w-[540px] h-auto opacity-65"
        preserveAspectRatio="none"
      >
        <path d="M-20 74 C125 128, 265 102, 520 220" stroke="#E0B55E" strokeOpacity="0.38" strokeWidth="1.1" />
        <path d="M-20 92 C135 142, 275 118, 500 232" stroke="#D6A64B" strokeOpacity="0.24" strokeWidth="0.85" />
        <path d="M-20 112 C145 156, 285 135, 480 244" stroke="#D6A64B" strokeOpacity="0.16" strokeWidth="0.7" />
        <path d="M-20 190 C105 128, 225 106, 390 122" stroke="#E0B55E" strokeOpacity="0.28" strokeWidth="0.95" />
        <path d="M-20 206 C110 144, 232 122, 385 136" stroke="#D6A64B" strokeOpacity="0.16" strokeWidth="0.7" />
      </svg>

      {/* Lower-Right Delicate Sweeping Thread Lines */}
      <svg
        viewBox="0 0 540 280"
        fill="none"
        className="absolute -right-8 bottom-[5%] w-[320px] sm:w-[480px] h-auto opacity-70"
        preserveAspectRatio="none"
      >
        <path d="M560 44 C430 128, 300 218, 70 238" stroke="#E0B55E" strokeOpacity="0.44" strokeWidth="1.25" />
        <path d="M560 62 C432 144, 305 228, 95 248" stroke="#D6A64B" strokeOpacity="0.28" strokeWidth="0.9" />
        <path d="M560 80 C435 160, 310 238, 120 258" stroke="#D6A64B" strokeOpacity="0.18" strokeWidth="0.7" />
        <path d="M560 116 C420 185, 315 246, 155 268" stroke="#D6A64B" strokeOpacity="0.12" strokeWidth="0.6" />
      </svg>
    </div>
  );
};
