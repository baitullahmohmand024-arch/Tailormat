import React from 'react';
import { t } from '../../i18n/translations';
import { Language } from '../../types/models';

interface FeatureHighlightPanelProps {
  language: Language;
}

const UsersGroupGoldIcon: React.FC = () => (
  <svg viewBox="0 0 36 30" className="h-6 w-7 sm:h-7 sm:w-8" fill="none" aria-hidden="true">
    {/* Side left person */}
    <circle cx="8.5" cy="11" r="3.1" fill="#D6A64B" />
    <path
      d="M2.5 23.5 C2.5 19.6 5 17.2 8.5 17.2 C9.9 17.2 11.1 17.7 12 18.4 C10 19.8 8.8 21.6 8.8 23.8 H2.5 V23.5 Z"
      fill="#D6A64B"
    />
    {/* Side right person */}
    <circle cx="27.5" cy="11" r="3.1" fill="#D6A64B" />
    <path
      d="M33.5 23.5 C33.5 19.6 31 17.2 27.5 17.2 C26.1 17.2 24.9 17.7 24 18.4 C26 19.8 27.2 21.6 27.2 23.8 H33.5 V23.5 Z"
      fill="#D6A64B"
    />
    {/* Center primary person */}
    <circle cx="18" cy="8.8" r="4.1" fill="#E8C26F" />
    <path
      d="M10.2 24.5 C10.2 19.4 13.5 16.2 18 16.2 C22.5 16.2 25.8 19.4 25.8 24.5 Z"
      fill="#E8C26F"
    />
  </svg>
);

const MeasuringTapeGoldIcon: React.FC = () => (
  <svg viewBox="0 0 36 30" className="h-6 w-7 sm:h-7 sm:w-8" fill="none" aria-hidden="true">
    <ellipse
      cx="14.5"
      cy="11.5"
      rx="9"
      ry="4.8"
      fill="#E0B55E"
      fillOpacity="0.22"
      stroke="#E8C26F"
      strokeWidth="2"
    />
    <ellipse cx="14.5" cy="11.5" rx="3.4" ry="1.7" fill="#0B1526" stroke="#E8C26F" strokeWidth="1.4" />
    <path
      d="M5.5 11.5 V19.5 C5.5 22.3 9.5 24.5 14.5 24.5 H28.5 C30 24.5 31 23.4 31 22 V18.2 C31 16.9 30 16 28.6 16 H22.8"
      stroke="#E8C26F"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M23.5 11.5 V16"
      stroke="#E8C26F"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M10.5 20.8 V24 M14.5 21.2 V24.3 M18.5 21.2 V24.3 M22.5 21.2 V24.3 M26.5 21.2 V24.3"
      stroke="#E8C26F"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

const PdfDocumentGoldIcon: React.FC = () => (
  <svg viewBox="0 0 32 32" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" aria-hidden="true">
    <path
      d="M8.5 4.5 H19.2 L25.5 10.8 V25.5 C25.5 26.8 24.5 27.8 23.2 27.8 H8.5 C7.2 27.8 6.2 26.8 6.2 25.5 V6.8 C6.2 5.5 7.2 4.5 8.5 4.5 Z"
      stroke="#E8C26F"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path
      d="M19 4.5 V10.8 H25.3"
      stroke="#E8C26F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <text
      x="15.8"
      y="20.6"
      textAnchor="middle"
      fill="#E8C26F"
      fontSize="7.4"
      fontWeight="700"
      fontFamily="var(--font-sans)"
      letterSpacing="0.3"
    >
      PDF
    </text>
  </svg>
);

const CloudSyncGoldIcon: React.FC = () => (
  <svg viewBox="0 0 36 30" className="h-6 w-7 sm:h-7 sm:w-8" fill="none" aria-hidden="true">
    <path
      d="M10.5 23.2 H25.8 C29 23.2 31.5 20.8 31.5 17.8 C31.5 15 29.5 12.7 26.8 12.4 C26.1 8.4 22.6 5.5 18.3 5.5 C14.4 5.5 11.1 8 10 11.6 C6.9 12 4.5 14.5 4.5 17.6 C4.5 20.7 7.1 23.2 10.5 23.2 Z"
      stroke="#E8C26F"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Up/down sync arrows */}
    <path
      d="M15.4 18.8 V12.2 M15.4 12.2 L13.4 14.2 M15.4 12.2 L17.4 14.2"
      stroke="#E8C26F"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.8 13.6 V20.2 M20.8 20.2 L18.8 18.2 M20.8 20.2 L22.8 18.2"
      stroke="#E8C26F"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FeatureHighlightPanel: React.FC<FeatureHighlightPanelProps> = ({ language }) => {
  const items = [
    {
      key: 'customers',
      label: t(language, 'welcomeFeatureCustomers'),
      icon: <UsersGroupGoldIcon />,
    },
    {
      key: 'measurements',
      label: t(language, 'welcomeFeatureMeasurements'),
      icon: <MeasuringTapeGoldIcon />,
    },
    {
      key: 'pdf',
      label: t(language, 'welcomeFeaturePdf'),
      icon: <PdfDocumentGoldIcon />,
    },
    {
      key: 'cloud',
      label: t(language, 'welcomeFeatureCloudSync'),
      icon: <CloudSyncGoldIcon />,
    },
  ];

  return (
    <section
      aria-label="TailorMate key features"
      className="w-full rounded-2xl bg-[#0B1526]/92 border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-white/12 rtl:divide-x-reverse">
        {items.map((item) => (
          <div
            key={item.key}
            className="px-2.5 sm:px-4 py-3.5 sm:py-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2"
          >
            <div className="h-7 sm:h-8 flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <span className="text-[11px] sm:text-[13px] font-medium text-[#F8F7F3] leading-[1.28] max-w-[120px]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
