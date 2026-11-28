import React from 'react';
import { GarmentTemplate, TemplateField } from '../types/models';

interface TechnicalGarmentDiagramProps {
  imageKey: GarmentTemplate['imageKey'];
  activeZone: TemplateField['zone'] | null;
}

export const TechnicalGarmentDiagram: React.FC<TechnicalGarmentDiagramProps> = ({
  imageKey,
  activeZone,
}) => {
  const isTrousersOnly = imageKey === 'trousers' || imageKey === 'women_trousers';
  const isWaistcoat = imageKey === 'waistcoat';
  const isShirt = imageKey === 'shirt' || imageKey === 'women_shirt';

  const strokeActive = '#D6A64B';
  const strokeMuted = '#8C96A5';
  const isActive = (z: TemplateField['zone']) => activeZone === z;

  if (isTrousersOnly) {
    return (
      <svg viewBox="0 0 220 320" className="w-full h-full max-h-[300px]" aria-label="Trousers measurement diagram">
        {/* Trouser silhouette */}
        <path
          d="M58 28 H162 L172 292 H128 L112 130 H108 L92 292 H48 Z"
          fill="currentColor"
          fillOpacity="0.04"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Waistband */}
        <line
          x1="58"
          y1="38"
          x2="162"
          y2="38"
          stroke={isActive('waist') || isActive('shalwar_waist') ? strokeActive : strokeMuted}
          strokeWidth={isActive('waist') || isActive('shalwar_waist') ? 4 : 2}
          strokeDasharray={isActive('waist') ? 'none' : '4 3'}
        />
        {/* Hip */}
        <line
          x1="54"
          y1="86"
          x2="166"
          y2="86"
          stroke={isActive('hip') ? strokeActive : strokeMuted}
          strokeWidth={isActive('hip') ? 4 : 1.5}
          strokeDasharray="5 3"
        />
        {/* Thigh */}
        <line
          x1="52"
          y1="145"
          x2="105"
          y2="145"
          stroke={isActive('thigh') ? strokeActive : strokeMuted}
          strokeWidth={isActive('thigh') ? 4 : 1.5}
        />
        {/* Outseam Length */}
        <line
          x1="184"
          y1="28"
          x2="184"
          y2="292"
          stroke={isActive('shalwar_length') || isActive('length') ? strokeActive : strokeMuted}
          strokeWidth={isActive('shalwar_length') || isActive('length') ? 3.5 : 1.5}
        />
        {/* Inseam */}
        <line
          x1="115"
          y1="130"
          x2="128"
          y2="292"
          stroke={isActive('inseam') ? strokeActive : strokeMuted}
          strokeWidth={isActive('inseam') ? 3.5 : 1.5}
          strokeDasharray="4 3"
        />
        {/* Bottom / Pancha */}
        <line
          x1="48"
          y1="292"
          x2="92"
          y2="292"
          stroke={isActive('bottom') ? strokeActive : strokeMuted}
          strokeWidth={isActive('bottom') ? 4.5 : 2}
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 340" className="w-full h-full max-h-[310px]" aria-label="Garment measurement diagram">
      {/* Upper Garment Silhouette */}
      <path
        d={
          isWaistcoat
            ? 'M82 28 L120 82 L158 28 L184 44 L170 105 L176 230 L120 250 L64 230 L70 105 L56 44 Z'
            : 'M86 24 Q120 40 154 24 L188 46 L216 146 L190 154 L170 86 L174 238 H66 L70 86 L50 154 L24 146 L52 46 Z'
        }
        fill="currentColor"
        fillOpacity="0.04"
        stroke="currentColor"
        strokeOpacity="0.48"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Shalwar bottom hint for Shalwar Kameez */}
      {!isWaistcoat && !isShirt && (
        <path
          d="M72 238 H168 L178 320 H134 L122 260 H118 L106 320 H62 Z"
          fill="currentColor"
          fillOpacity="0.02"
          stroke="currentColor"
          strokeOpacity="0.32"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      )}
      {/* Neck */}
      <ellipse
        cx="120"
        cy="28"
        rx="22"
        ry="9"
        fill="none"
        stroke={isActive('neck') ? strokeActive : strokeMuted}
        strokeWidth={isActive('neck') ? 3.5 : 1.5}
      />
      {/* Shoulder */}
      <line
        x1="54"
        y1="44"
        x2="186"
        y2="44"
        stroke={isActive('shoulder') ? strokeActive : strokeMuted}
        strokeWidth={isActive('shoulder') ? 4 : 1.5}
      />
      {/* Chest */}
      <line
        x1="69"
        y1="92"
        x2="171"
        y2="92"
        stroke={isActive('chest') ? strokeActive : strokeMuted}
        strokeWidth={isActive('chest') ? 4 : 1.5}
        strokeDasharray={isActive('chest') ? 'none' : '4 3'}
      />
      {/* Waist */}
      <line
        x1="68"
        y1="146"
        x2="172"
        y2="146"
        stroke={isActive('waist') ? strokeActive : strokeMuted}
        strokeWidth={isActive('waist') ? 4 : 1.5}
        strokeDasharray={isActive('waist') ? 'none' : '4 3'}
      />
      {/* Hip / Daman */}
      <line
        x1="66"
        y1="205"
        x2="174"
        y2="205"
        stroke={isActive('hip') ? strokeActive : strokeMuted}
        strokeWidth={isActive('hip') ? 4 : 1.5}
        strokeDasharray={isActive('hip') ? 'none' : '4 3'}
      />
      {/* Sleeve & Cuff (if not waistcoat) */}
      {!isWaistcoat && (
        <>
          <line
            x1="190"
            y1="44"
            x2="218"
            y2="144"
            stroke={isActive('sleeve') ? strokeActive : strokeMuted}
            strokeWidth={isActive('sleeve') ? 4 : 1.5}
          />
          <line
            x1="190"
            y1="154"
            x2="216"
            y2="146"
            stroke={isActive('cuff') ? strokeActive : strokeMuted}
            strokeWidth={isActive('cuff') ? 4.5 : 1.5}
          />
        </>
      )}
      {/* Armhole */}
      <path
        d="M170 50 Q158 76 170 92"
        fill="none"
        stroke={isActive('armhole') ? strokeActive : strokeMuted}
        strokeWidth={isActive('armhole') ? 4 : 1.5}
      />
      {/* Kameez Length vertical guide */}
      <line
        x1="18"
        y1="28"
        x2="18"
        y2="238"
        stroke={isActive('length') ? strokeActive : strokeMuted}
        strokeWidth={isActive('length') ? 3.5 : 1.5}
      />
      {/* Shalwar length & bottom */}
      {!isWaistcoat && !isShirt && (
        <>
          <line
            x1="194"
            y1="238"
            x2="194"
            y2="320"
            stroke={isActive('shalwar_length') ? strokeActive : strokeMuted}
            strokeWidth={isActive('shalwar_length') ? 3.5 : 1.5}
          />
          <line
            x1="62"
            y1="320"
            x2="106"
            y2="320"
            stroke={isActive('bottom') ? strokeActive : strokeMuted}
            strokeWidth={isActive('bottom') ? 4 : 1.5}
          />
        </>
      )}
    </svg>
  );
};
