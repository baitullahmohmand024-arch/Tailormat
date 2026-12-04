import React from 'react';

export const TailoringBackground: React.FC = () => {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#0B1424]"
    >
      {/* Subtle architectural gradient vignette — no blur filters for Android WebView performance */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(23, 38, 59, 0.72) 0%, rgba(16, 28, 48, 0.4) 48%, #0B1424 100%)',
        }}
      />

      {/* Precision hairline grid accent at ultra-low contrast */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #F8F7F3 1px, transparent 1px), linear-gradient(to bottom, #F8F7F3 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Top quiet gold hairline rule */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-[#D6A64B]/45" />
    </div>
  );
};
