import React from 'react';
import { BUNDLED_IMAGES } from '../../constants/assets';

export const TailoringBackground: React.FC = () => {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#061329]"
    >
      {/* Base Deep Navy Studio Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 52% 24%, rgba(214, 166, 75, 0.14) 0%, rgba(16, 28, 48, 0.85) 48%, #061329 100%)',
        }}
      />

      {/* Right-Side Warm Golden Atelier Ambience & Shelves */}
      <div className="absolute top-0 right-0 w-[56%] sm:w-[46%] h-[76%] opacity-40 overflow-hidden">
        <img
          src={BUNDLED_IMAGES.setupFabric}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-right blur-[3px] scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#D6A64B]/22 via-[#061329]/72 to-[#061329]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061329] via-transparent to-[#061329]/85" />
      </div>

      {/* Subtle Framed Workshop Plaque on Right Studio Wall */}
      <div className="flex absolute -right-4 sm:right-6 top-[22%] w-24 sm:w-32 h-32 sm:h-40 rounded-lg border border-[#D6A64B]/30 bg-[#0B1424]/65 backdrop-blur-[2px] flex-col items-center justify-center p-2 sm:p-3 opacity-35 sm:opacity-55 shadow-[0_0_24px_rgba(214,166,75,0.12)] rotate-[1.5deg]">
        <div className="w-full h-full border border-[#D6A64B]/25 rounded flex flex-col items-center justify-center text-center px-1.5 sm:px-2">
          <span className="font-display italic text-[10px] sm:text-xs text-[#F4C65E]/85 leading-snug">
            Tailoring
            <br />
            with
            <br />
            Excellence
          </span>
          <span className="mt-1.5 w-8 sm:w-10 h-px bg-gradient-to-r from-transparent via-[#D6A64B]/70 to-transparent" />
        </div>
      </div>

      {/* Left-Side Male Tailoring Mannequin in Navy Three-Piece Suit + Vertical Golden Measuring Tape */}
      <div className="absolute -left-14 sm:-left-6 top-[4%] sm:top-[5%] w-[210px] sm:w-[300px] md:w-[345px] h-[60%] sm:h-[68%] opacity-92">
        <img
          src={BUNDLED_IMAGES.heroSuit}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[66%_6%] -scale-x-100 brightness-100 contrast-110 saturate-125"
          style={{
            maskImage:
              'radial-gradient(ellipse 88% 92% at 44% 46%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.45) 74%, rgba(0,0,0,0) 96%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 92% at 44% 46%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.45) 74%, rgba(0,0,0,0) 96%)',
          }}
        />
        {/* Vertical Golden Measuring Tape Draped Over Left Lapel */}
        <svg
          viewBox="0 0 64 340"
          className="absolute left-[31%] sm:left-[34%] top-[16%] w-6 sm:w-7 h-[64%] drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)] opacity-95"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="mannequinTape" x1="0" y1="0" x2="64" y2="340" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF0B8" />
              <stop offset="45%" stopColor="#F4C65E" />
              <stop offset="100%" stopColor="#B88329" />
            </linearGradient>
          </defs>
          <path
            d="M14 6 C22 52, 31 112, 31 175 L31 322 L47 322 L47 175 C47 108, 37 48, 28 4 Z"
            fill="url(#mannequinTape)"
            stroke="#5E3E0B"
            strokeWidth="0.9"
          />
          {[32, 48, 64, 80, 96, 112, 128, 144, 160, 176, 192, 208, 224, 240, 256, 272, 288, 304].map(
            (y, i) => (
              <line
                key={y}
                x1={i < 5 ? 28 : 31}
                y1={y}
                x2={i < 5 ? 37 : 40}
                y2={y}
                stroke="#0B1424"
                strokeWidth={i % 2 === 0 ? '1.4' : '0.9'}
              />
            )
          )}
          <rect x="30" y="317" width="18" height="8" rx="1.5" fill="#F4C65E" stroke="#5E3E0B" strokeWidth="0.8" />
          <circle cx="39" cy="321" r="1.4" fill="#0B1424" />
        </svg>

        {/* Right-edge dark blend scrim so central typography always reads cleanly */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#061329]/28 to-[#061329]" />
      </div>

      {/* Bottom Rich Navy Tailoring Fabric Folds & Golden Measuring Tape */}
      <div className="absolute inset-x-0 bottom-0 h-[36%] sm:h-[34%] overflow-hidden">
        <img
          src={BUNDLED_IMAGES.setupFabric}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-left-bottom opacity-60 brightness-90 saturate-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #061329 0%, rgba(6, 19, 41, 0.72) 38%, rgba(11, 20, 36, 0.72) 78%, rgba(6, 19, 41, 0.88) 100%)',
          }}
        />
        {/* Bottom-Left Luxury Navy Thread Spool with Gold Caps */}
        <svg
          viewBox="0 0 80 96"
          className="hidden sm:block absolute left-3 bottom-14 w-14 h-16 opacity-85 drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="spoolGoldCap" x1="8" y1="8" x2="72" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF0B8" />
              <stop offset="50%" stopColor="#F4C65E" />
              <stop offset="100%" stopColor="#B88329" />
            </linearGradient>
            <linearGradient id="spoolThreadBody" x1="16" y1="20" x2="64" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D2E4E" />
              <stop offset="50%" stopColor="#0E1B33" />
              <stop offset="100%" stopColor="#061022" />
            </linearGradient>
          </defs>
          <ellipse cx="40" cy="81" rx="28" ry="8" fill="url(#spoolGoldCap)" />
          <rect x="17" y="18" width="46" height="62" rx="4" fill="url(#spoolThreadBody)" stroke="#294066" strokeWidth="1" />
          {[24, 29, 34, 39, 44, 49, 54, 59, 64, 69, 74].map((y) => (
            <line key={y} x1="18" y1={y} x2="62" y2={y} stroke="#36507A" strokeOpacity="0.45" strokeWidth="1" />
          ))}
          <ellipse cx="40" cy="17" rx="28" ry="8" fill="url(#spoolGoldCap)" />
          <ellipse cx="40" cy="16" rx="21" ry="4.5" fill="#0B1424" fillOpacity="0.4" />
          <circle cx="40" cy="16" r="3" fill="#061329" />
        </svg>

        {/* Bottom Subtle Golden Ribbon Curve */}
        <svg
          viewBox="0 0 1440 160"
          className="absolute bottom-0 left-0 w-full h-24 opacity-70"
          preserveAspectRatio="none"
        >
          <path
            d="M0 130 C360 155, 920 115, 1440 55"
            stroke="#D6A64B"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M0 142 C410 160, 990 125, 1440 72"
            stroke="#F4C65E"
            strokeWidth="1.2"
            strokeOpacity="0.65"
            fill="none"
          />
        </svg>
      </div>

      {/* Top Subtle Center Ambient Glow Behind Brand Mark */}
      <div
        className="absolute left-1/2 top-10 -translate-x-1/2 w-[340px] h-[220px] rounded-full opacity-30 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(244, 198, 94, 0.35) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};
