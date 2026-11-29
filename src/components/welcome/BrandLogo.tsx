import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BrandMark } from '../BrandMark';

interface BrandLogoProps {
  className?: string;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 168 }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex items-center justify-center ${className}`}
    >
      <BrandMark
        size={size}
        className="w-36 sm:w-44 h-auto drop-shadow-[0_0_20px_rgba(244,198,94,0.34)]"
      />
    </motion.div>
  );
};
