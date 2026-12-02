import React, { useRef } from 'react';
import { motion, MotionValue } from 'motion/react';
import { useSafeReveal, useWeddingAnimation } from './AnimationContext';

interface DrawPathProps {
  d: string;
  stroke: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  strokeDasharray?: string;
  duration?: number;
  delay?: number;
  className?: string;
  scrollProgress?: MotionValue<number>;
}

/**
 * Draws an SVG path via animated pathLength either once when entering view
 * (with <= 2.4s failsafe via useSafeReveal) or bound to a scroll progress MotionValue.
 */
export const DrawPath: React.FC<DrawPathProps> = ({
  d,
  stroke,
  strokeWidth = 1.5,
  strokeOpacity = 0.85,
  strokeDasharray,
  duration = 1.1,
  delay = 0,
  className = '',
  scrollProgress,
}) => {
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const pathRef = useRef<SVGPathElement | null>(null);
  const { isRevealed, isForced } = useSafeReveal(pathRef, Math.round(delay * 1000));
  const skipAnim = isOff || !canReveal || prefersReducedMotion;

  if (scrollProgress && !skipAnim) {
    return (
      <motion.path
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
        strokeDasharray={strokeDasharray}
        strokeLinecap="round"
        fill="none"
        className={className}
        style={{ pathLength: scrollProgress }}
      />
    );
  }

  if (skipAnim || isForced) {
    return (
      <path
        ref={pathRef}
        d={d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
        strokeDasharray={strokeDasharray}
        strokeLinecap="round"
        fill="none"
        className={className}
      />
    );
  }

  return (
    <motion.path
      ref={pathRef}
      d={d}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeOpacity={strokeOpacity}
      strokeDasharray={strokeDasharray}
      strokeLinecap="round"
      fill="none"
      className={className}
      initial={{ pathLength: 0, opacity: 0.25 }}
      animate={isRevealed ? { pathLength: 1, opacity: 1 } : undefined}
      transition={{
        pathLength: { duration, delay, ease: [0.22, 1, 0.36, 1] },
        opacity: { duration: 0.3, delay },
      }}
    />
  );
};
