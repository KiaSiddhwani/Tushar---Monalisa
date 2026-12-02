import React, { useRef } from 'react';
import { motion, MotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { useSafeReveal, useWeddingAnimation } from './AnimationContext';

interface ScrollWordProps {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  isForced: boolean;
}

const ScrollWord: React.FC<ScrollWordProps> = ({ word, progress, range, isForced }) => {
  const mid = (range[0] + range[1]) / 2;
  const scrollOpacity = useTransform(progress, range, [0.32, 1]);
  const y = useTransform(progress, range, [12, 0]);
  const scale = useTransform(progress, [range[0], mid, range[1]], [0.92, 1.04, 1]);

  return (
    <motion.span
      style={{
        opacity: isForced ? 1 : scrollOpacity,
        y,
        scale,
      }}
      className="inline-block will-change-transform origin-center"
    >
      {word}
    </motion.span>
  );
};

interface ScrollFillTextProps {
  text: string;
  targetRef: React.RefObject<HTMLElement | null>;
  className?: string;
  style?: React.CSSProperties;
  as?: 'p' | 'h2' | 'h3' | 'div';
  windowRange?: [number, number];
}

/**
 * Scroll-animated typography: each word rises, swells slightly, and fills to full opacity
 * smoothly as the parent section scrolls through the viewport (['start 0.9', 'end 0.35']).
 * Opacity is safeguarded to 1 within 2.4s via useSafeReveal so words never stay faint.
 */
export const ScrollFillText: React.FC<ScrollFillTextProps> = ({
  text,
  targetRef,
  className = '',
  style,
  as = 'p',
  windowRange = [0.05, 0.85],
}) => {
  const localRef = useRef<HTMLElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isForced } = useSafeReveal(localRef, 600);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start 0.9', 'end 0.35'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  if (!text) return null;

  if (isOff || !canReveal || prefersReducedMotion) {
    const Tag = as;
    return (
      <Tag
        ref={localRef as React.Ref<never>}
        className={`max-w-full break-words ${className}`}
        style={style}
      >
        {text}
      </Tag>
    );
  }

  const words = text.trim().split(/\s+/);
  const [winStart, winEnd] = windowRange;
  const span = Math.max(0.1, winEnd - winStart);
  const Tag = as;

  return (
    <Tag
      ref={localRef as React.Ref<never>}
      className={`max-w-full break-words ${className}`}
      style={style}
    >
      {words.map((word, idx) => {
        const start = winStart + (idx / Math.max(1, words.length)) * span * 0.78;
        const end = Math.min(1, start + span * 0.34);
        return (
          <React.Fragment key={`${idx}-${word}`}>
            {idx > 0 && ' '}
            <ScrollWord
              word={word}
              progress={smoothProgress}
              range={[start, end]}
              isForced={isForced}
            />
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
