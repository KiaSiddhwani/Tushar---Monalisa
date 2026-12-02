import React, { useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { useElementOnScreen, useWeddingAnimation } from './AnimationContext';

interface FloatingLanternsProps {
  color?: string;
  count?: number;
  className?: string;
}

/**
 * 6–8 glowing floating lanterns / diyas rising slowly with a gentle sway behind
 * Story, Venue, and Footer sections. Pauses/unmounts automatically off-screen.
 */
export const FloatingLanterns: React.FC<FloatingLanternsProps> = ({
  color = '#F59E0B',
  count = 7,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isOnScreen = useElementOnScreen(containerRef, '100px 0px');
  const { canAmbient, isMobileViewport } = useWeddingAnimation();

  const resolvedCount = Math.min(isMobileViewport ? 6 : 8, Math.max(6, count));

  const lanterns = useMemo(
    () =>
      Array.from({ length: resolvedCount }, (_, i) => ({
        id: i,
        leftPct: 6 + ((i * 88) / Math.max(1, resolvedCount - 1)) + ((i % 2) * 3 - 1.5),
        size: 20 + (i % 3) * 6,
        duration: 13 + (i % 4) * 2.4,
        delay: (i * 1.45) % 6,
        swayX: i % 2 === 0 ? 16 : -16,
      })),
    [resolvedCount]
  );

  if (!canAmbient) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      {isOnScreen &&
        lanterns.map((item) => (
          <motion.div
            key={item.id}
            className="absolute bottom-[-40px] will-change-transform"
            style={{ left: `${item.leftPct}%` }}
            initial={{ y: 0, x: 0, opacity: 0 }}
            animate={{
              y: ['0vh', '-115vh'],
              x: [0, item.swayX, -item.swayX * 0.6, 0],
              opacity: [0, 0.7, 0.65, 0],
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <svg width={item.size} height={item.size * 1.35} viewBox="0 0 28 38" fill="none">
              <circle cx="14" cy="18" r="13" fill={color} fillOpacity="0.16" />
              <path
                d="M7 10C7 6.5 10 4 14 4C18 4 21 6.5 21 10L19 26C19 27.5 17 29 14 29C11 29 9 27.5 9 26L7 10Z"
                fill={color}
                fillOpacity="0.34"
                stroke="#FDE68A"
                strokeOpacity="0.7"
                strokeWidth="0.9"
              />
              <ellipse cx="14" cy="21" rx="3" ry="4.5" fill="#FEF3C7" fillOpacity="0.92" />
              <line
                x1="9.5"
                y1="29"
                x2="18.5"
                y2="29"
                stroke="#F59E0B"
                strokeOpacity="0.75"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>
        ))}
    </div>
  );
};
