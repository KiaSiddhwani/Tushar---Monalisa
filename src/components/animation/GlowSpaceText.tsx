import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { useSafeReveal, useWeddingAnimation } from './AnimationContext';

interface GlowSpaceTextProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
  initialLetterSpacing?: string;
  finalLetterSpacing?: string;
  glowColor?: string;
}

/**
 * Headings and subheadings start with wide letter-spacing (0.3em), low opacity,
 * soft blur and warm gold glow, settling to normal spacing, full opacity and sharp focus (~0.9s).
 * Protected by useSafeReveal (<=0.04 threshold + 2.4s failsafe).
 */
export const GlowSpaceText: React.FC<GlowSpaceTextProps> = ({
  children,
  as = 'h2',
  className = '',
  style,
  delay = 0,
  duration = 0.9,
  initialLetterSpacing = '0.3em',
  finalLetterSpacing,
  glowColor = 'rgba(212, 175, 55, 0.55)',
}) => {
  const elRef = useRef<HTMLElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(elRef, delay * 1000);
  const resolvedFinalTracking = finalLetterSpacing ?? style?.letterSpacing ?? 'normal';

  if (isOff || !canReveal || prefersReducedMotion || isForced) {
    const Tag = as;
    return (
      <Tag ref={elRef as React.Ref<never>} className={className} style={style}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as] as typeof motion.div;

  return (
    <MotionTag
      ref={elRef as React.Ref<HTMLDivElement>}
      className={className}
      style={style}
      initial={{
        opacity: 0.2,
        letterSpacing: initialLetterSpacing,
        filter: 'blur(5px)',
        textShadow: `0 0 20px ${glowColor}`,
      }}
      animate={
        isRevealed
          ? {
              opacity: 1,
              letterSpacing: resolvedFinalTracking,
              filter: 'blur(0px)',
              textShadow: '0 0 0px rgba(212, 175, 55, 0)',
            }
          : {
              opacity: 0.2,
              letterSpacing: initialLetterSpacing,
              filter: 'blur(5px)',
              textShadow: `0 0 20px ${glowColor}`,
            }
      }
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
        textShadow: { duration: duration + 0.4, delay, ease: 'easeOut' },
      }}
    >
      {children}
    </MotionTag>
  );
};
