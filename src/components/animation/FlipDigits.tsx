import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useSafeReveal, useWeddingAnimation } from './AnimationContext';

interface FlipDigitsProps {
  value: string | number;
  className?: string;
  style?: React.CSSProperties;
  mode?: 'change' | 'enter';
}

const SingleOdometerDigit: React.FC<{
  char: string;
  index: number;
}> = ({ char, index }) => {
  if (!/\d/.test(char)) {
    return <span>{char}</span>;
  }

  const targetDigit = Number(char);
  const steps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <span className="inline-block overflow-hidden h-[1.08em] leading-[1.08em] align-bottom">
      <motion.span
        className="flex flex-col will-change-transform"
        initial={{ y: '0%' }}
        animate={{ y: `-${targetDigit * 10}%` }}
        transition={{
          duration: 0.85 + index * 0.14,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {steps.map((n) => (
          <span key={n} className="block h-[1.08em] leading-[1.08em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

export const FlipDigits: React.FC<FlipDigitsProps> = ({
  value,
  className = '',
  style,
  mode = 'change',
}) => {
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const { isRevealed, isForced } = useSafeReveal(wrapRef);
  const strValue = String(value);
  const skipAnimation = isOff || !canReveal || prefersReducedMotion;

  if (mode === 'enter') {
    if (skipAnimation || isForced) {
      return (
        <span ref={wrapRef} className={`tabular-nums ${className}`} style={style}>
          {strValue}
        </span>
      );
    }

    return (
      <span
        ref={wrapRef}
        className={`relative inline-flex items-baseline tabular-nums ${className}`}
        style={style}
      >
        {/* Render real digits in normal DOM first (accessible & never stuck at 00) */}
        <span className={isRevealed ? 'opacity-0' : 'opacity-100'}>{strValue}</span>
        {isRevealed && (
          <span
            aria-hidden="true"
            className="absolute inset-0 inline-flex items-baseline tabular-nums pointer-events-none"
          >
            {strValue.split('').map((ch, idx) => (
              <SingleOdometerDigit key={`${idx}-${ch}`} char={ch} index={idx} />
            ))}
          </span>
        )}
      </span>
    );
  }

  if (skipAnimation) {
    return (
      <span className={`tabular-nums ${className}`} style={style}>
        {strValue}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden tabular-nums ${className}`}
      style={{ perspective: '420px', ...style }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={strValue}
          initial={{ rotateX: -65, y: '-35%', opacity: 0 }}
          animate={{ rotateX: 0, y: '0%', opacity: 1 }}
          exit={{ rotateX: 65, y: '35%', opacity: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block will-change-transform"
          style={{ transformOrigin: 'center center' }}
        >
          {strValue}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};
