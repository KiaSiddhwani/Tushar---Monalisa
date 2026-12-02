import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { useSafeReveal, useWeddingAnimation } from './AnimationContext';

interface LotusBloomProps {
  color?: string;
  accentColor?: string;
  className?: string;
}

/**
 * Animated SVG lotus blossom placed cleanly at section breaks.
 * Blooms once as it enters the viewport, protected by useSafeReveal.
 */
export const LotusBloom: React.FC<LotusBloomProps> = ({
  color = '#D4AF37',
  accentColor = '#B4536A',
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(wrapRef);

  if (isOff || !canReveal || prefersReducedMotion || isForced) {
    return (
      <div
        ref={wrapRef}
        className={`flex justify-center py-2 pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <svg width="56" height="34" viewBox="0 0 64 38" fill="none">
          <path d="M32 6C36 14 36 24 32 30C28 24 28 14 32 6Z" fill={accentColor} fillOpacity="0.45" stroke={color} strokeWidth="1" />
          <path d="M32 30C22 26 16 18 14 10C22 14 28 20 32 30Z" fill={accentColor} fillOpacity="0.32" stroke={color} strokeWidth="0.9" />
          <path d="M32 30C42 26 48 18 50 10C42 14 36 20 32 30Z" fill={accentColor} fillOpacity="0.32" stroke={color} strokeWidth="0.9" />
          <line x1="12" y1="33" x2="52" y2="33" stroke={color} strokeWidth="0.9" strokeOpacity="0.5" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`flex justify-center py-2 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <motion.svg
        width="56"
        height="34"
        viewBox="0 0 64 38"
        fill="none"
        initial={{ scale: 0.72, opacity: 0 }}
        animate={isRevealed ? { scale: 1, opacity: 1 } : { scale: 0.72, opacity: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.path
          d="M32 30C20 28 11 22 7 15C16 17 24 22 32 30Z"
          fill={accentColor}
          fillOpacity="0.24"
          stroke={color}
          strokeWidth="0.85"
          style={{ transformOrigin: '32px 30px' }}
          initial={{ rotate: 18, opacity: 0 }}
          animate={isRevealed ? { rotate: 0, opacity: 1 } : { rotate: 18, opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M32 30C44 28 53 22 57 15C48 17 40 22 32 30Z"
          fill={accentColor}
          fillOpacity="0.24"
          stroke={color}
          strokeWidth="0.85"
          style={{ transformOrigin: '32px 30px' }}
          initial={{ rotate: -18, opacity: 0 }}
          animate={isRevealed ? { rotate: 0, opacity: 1 } : { rotate: -18, opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M32 30C22 26 16 18 14 10C22 14 28 20 32 30Z"
          fill={accentColor}
          fillOpacity="0.34"
          stroke={color}
          strokeWidth="0.95"
          style={{ transformOrigin: '32px 30px' }}
          initial={{ rotate: 12, opacity: 0 }}
          animate={isRevealed ? { rotate: 0, opacity: 1 } : { rotate: 12, opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.08 }}
        />
        <motion.path
          d="M32 30C42 26 48 18 50 10C42 14 36 20 32 30Z"
          fill={accentColor}
          fillOpacity="0.34"
          stroke={color}
          strokeWidth="0.95"
          style={{ transformOrigin: '32px 30px' }}
          initial={{ rotate: -12, opacity: 0 }}
          animate={isRevealed ? { rotate: 0, opacity: 1 } : { rotate: -12, opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.08 }}
        />
        <path
          d="M32 6C36 14 36 24 32 30C28 24 28 14 32 6Z"
          fill={accentColor}
          fillOpacity="0.48"
          stroke={color}
          strokeWidth="1"
        />
        <circle cx="32" cy="19" r="1.8" fill="#FDE68A" />
        <line x1="12" y1="33" x2="52" y2="33" stroke={color} strokeWidth="0.9" strokeOpacity="0.5" />
      </motion.svg>
    </div>
  );
};
