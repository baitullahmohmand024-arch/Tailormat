import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface FeatureHighlightPanelProps {
  language: Language;
}

export const FeatureHighlightPanel: React.FC<FeatureHighlightPanelProps> = ({ language }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      aria-label="TailorMate key features"
      className="w-full rounded-2xl sm:rounded-3xl bg-[#0B1424]/78 backdrop-blur-md border border-[#F4C65E]/85 shadow-[0_0_28px_rgba(244,198,94,0.32),inset_0_1px_0_rgba(255,240,184,0.28)] overflow-hidden"
    >
      <div className="grid grid-cols-4 divide-x divide-white/20 rtl:divide-x-reverse">
        {/* 1. Customer Management (Solid Golden Users Icon) */}
        <div className="px-1.5 sm:px-3 py-3 sm:py-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2">
          <div className="h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
              <circle cx="18" cy="11.5" r="4.5" fill="#F4C65E" />
              <path d="M10.5 27.5 C10.5 22, 13.8 18.5 18 18.5 C22.2 18.5 25.5 22 25.5 27.5 Z" fill="#F4C65E" />
              <circle cx="9" cy="14" r="3.2" fill="#D6A64B" />
              <path d="M3.5 27.5 C3.5 23.2 5.8 20.5 9 20.5 C10.4 20.5 11.4 21 12.1 21.7 C10.2 23.2 9.2 25.2 9.2 27.5 Z" fill="#D6A64B" />
              <circle cx="27" cy="14" r="3.2" fill="#D6A64B" />
              <path d="M32.5 27.5 C32.5 23.2 30.2 20.5 27 20.5 C25.6 20.5 24.6 21 23.9 21.7 C25.8 23.2 26.8 25.2 26.8 27.5 Z" fill="#D6A64B" />
            </svg>
          </div>
          <span className="text-[10px] sm:text-xs font-medium text-[#F8F7F3] leading-[1.2]">
            {t(language, 'welcomeFeatureCustomers')}
          </span>
        </div>

        {/* 2. Measurement Records (Solid Golden Coiled Measuring Tape) */}
        <div className="px-1.5 sm:px-3 py-3 sm:py-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2">
          <div className="h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
              <ellipse cx="16" cy="13.5" rx="10" ry="5.5" stroke="#F4C65E" strokeWidth="2.2" fill="#D6A64B" fillOpacity="0.28" />
              <ellipse cx="16" cy="13.5" rx="4" ry="2" fill="#0B1424" stroke="#F4C65E" strokeWidth="1.5" />
              <path
                d="M6 13.5 V22 C6 25 10.5 27.5 16 27.5 H29 C30.7 27.5 32 26.2 32 24.5 V20.5 C32 19 30.8 18 29.2 18 H24"
                stroke="#F4C65E"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M11 23 V26 M15 23.5 V27 M19 23.5 V27 M23 23.5 V27 M27 23.5 V27"
                stroke="#F4C65E"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="text-[10px] sm:text-xs font-medium text-[#F8F7F3] leading-[1.2]">
            {t(language, 'welcomeFeatureMeasurements')}
          </span>
        </div>

        {/* 3. SMS Center (Solid Golden Speech Bubble with 3 Dots) */}
        <div className="px-1.5 sm:px-3 py-3 sm:py-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2">
          <div className="h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
              <path
                d="M7 12 C7 9.2 9.2 7 12 7 H24 C26.8 7 29 9.2 29 12 V20 C29 22.8 26.8 25 24 25 H15.5 L10.2 29.2 C9.5 29.8 8.5 29.3 8.5 28.4 V24.5 C7.5 23.4 7 21.8 7 20 V12 Z"
                fill="#F4C65E"
              />
              <circle cx="13.2" cy="16" r="1.7" fill="#0B1424" />
              <circle cx="18" cy="16" r="1.7" fill="#0B1424" />
              <circle cx="22.8" cy="16" r="1.7" fill="#0B1424" />
            </svg>
          </div>
          <span className="text-[10px] sm:text-xs font-medium text-[#F8F7F3] leading-[1.2]">
            {t(language, 'welcomeFeatureSms')}
          </span>
        </div>

        {/* 4. PDF Export (Solid Golden Document Icon) */}
        <div className="px-1.5 sm:px-3 py-3 sm:py-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2">
          <div className="h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
              <path
                d="M9.5 6 C8.1 6 7 7.1 7 8.5 V27.5 C7 28.9 8.1 30 9.5 30 H26.5 C27.9 30 29 28.9 29 27.5 V13 L22 6 H9.5 Z"
                fill="#F4C65E"
              />
              <path d="M22 6 V11.5 C22 12.3 22.7 13 23.5 13 H29 L22 6 Z" fill="#B88329" />
              <path d="M12 15.5 H20 M12 19.5 H24 M12 23.5 H19" stroke="#0B1424" strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="23.5" cy="24" r="1.5" fill="#0B1424" />
            </svg>
          </div>
          <span className="text-[10px] sm:text-xs font-medium text-[#F8F7F3] leading-[1.2]">
            {t(language, 'welcomeFeaturePdf')}
          </span>
        </div>
      </div>
    </motion.section>
  );
};
