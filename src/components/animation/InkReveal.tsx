import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useWeddingAnimation } from './AnimationContext';

interface InkRevealProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  active?: boolean;
  delay?: number;
  duration?: number;
  shimmerAfter?: boolean;
}

/**
 * Left-to-right pen-writing reveal using animated clip-path (~1.6s),
 * followed by ONE shimmer sweep across the script text, with a <=2.4s failsafe.
 */
export const InkReveal: React.FC<InkRevealProps> = ({
  children,
  className = '',
  style,
  active = true,
  delay = 0.1,
  duration = 1.6,
  shimmerAfter = true,
}) => {
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const skip = isOff || !canReveal || prefersReducedMotion;
  const [forcedVisible, setForcedVisible] = useState(skip);

  useEffect(() => {
    if (skip) {
      setForcedVisible(true);
      return;
    }
    if (!active) {
      setForcedVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setForcedVisible(true);
    }, Math.min(2400, Math.round((delay + duration + 0.25) * 1000)));
    return () => window.clearTimeout(timer);
  }, [skip, active, delay, duration]);

  if (skip || forcedVisible) {
    return (
      <span className={`inline-block ${className}`} style={style}>
        {children}
      </span>
    );
  }

  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`} style={style}>
      <motion.span
        className="inline-block"
        initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.45 }}
        animate={
          active
            ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
            : { clipPath: 'inset(0 100% 0 0)', opacity: 0.45 }
        }
        transition={{
          clipPath: { duration, delay, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.35, delay },
        }}
      >
        {children}
      </motion.span>

      {shimmerAfter && active && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/3"
          style={{
            background:
              'linear-gradient(105deg, transparent 0%, rgba(255, 245, 200, 0.72) 50%, transparent 100%)',
            mixBlendMode: 'overlay',
          }}
          initial={{ left: '-40%', opacity: 0 }}
          animate={{ left: '120%', opacity: [0, 0.95, 0] }}
          transition={{
            duration: 0.95,
            delay: delay + duration * 0.92,
            ease: 'easeInOut',
          }}
        />
      )}
    </span>
  );
};
