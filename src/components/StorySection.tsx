import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { getOrderedCouple } from '../utils/helpers';
import {
  FloatingLanterns,
  GlowSpaceText,
  LotusBloom,
  ScrollFillText,
  useSafeReveal,
  useWeddingAnimation,
} from './animation';
import { FloralCluster, GoldDivider, KalashCrest, WaveDivider } from './Ornaments';

interface StorySectionProps {
  couple: InvitationData['couple'];
  wedding: InvitationData['wedding'];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const StorySection: React.FC<StorySectionProps> = ({
  couple,
  wedding,
  palette,
  fontPair,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const { invocationText, canReveal, canAmbient, isOff, prefersReducedMotion } =
    useWeddingAnimation();
  const { isRevealed: cardRevealed, isForced: cardForced } = useSafeReveal(contentRef);
  const ordered = getOrderedCouple(couple);

  const skipScrollFont = isOff || !canReveal || prefersReducedMotion;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.9', 'end 0.35'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  // Scroll-linked typography transforms for selected headings, names & connector
  const welcomeOpacity = useTransform(smoothScroll, [0.02, 0.28], [0.35, 1]);
  const welcomeY = useTransform(smoothScroll, [0.02, 0.28], [14, 0]);
  const welcomeScale = useTransform(smoothScroll, [0.02, 0.16, 0.28], [0.92, 1.03, 1]);
  const welcomeTracking = useTransform(smoothScroll, [0.02, 0.28], ['0.36em', '0.26em']);

  const firstNameOpacity = useTransform(smoothScroll, [0.22, 0.52], [0.35, 1]);
  const firstNameY = useTransform(smoothScroll, [0.22, 0.52], [18, 0]);
  const firstNameScale = useTransform(smoothScroll, [0.22, 0.38, 0.52], [0.88, 1.05, 1]);
  const firstNameTracking = useTransform(smoothScroll, [0.22, 0.52], ['0.16em', '0.01em']);

  const withOpacity = useTransform(smoothScroll, [0.28, 0.56], [0.35, 1]);
  const withY = useTransform(smoothScroll, [0.28, 0.56], [10, 0]);
  const withScale = useTransform(smoothScroll, [0.28, 0.42, 0.56], [0.86, 1.08, 1]);
  const withTracking = useTransform(smoothScroll, [0.28, 0.56], ['0.36em', '0.12em']);

  const secondNameOpacity = useTransform(smoothScroll, [0.34, 0.64], [0.35, 1]);
  const secondNameY = useTransform(smoothScroll, [0.34, 0.64], [18, 0]);
  const secondNameScale = useTransform(smoothScroll, [0.34, 0.5, 0.64], [0.88, 1.05, 1]);
  const secondNameTracking = useTransform(smoothScroll, [0.34, 0.64], ['0.16em', '0.01em']);

  const sectionBg = palette.isDark
    ? `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 55%, ${palette.bg} 100%)`
    : `linear-gradient(180deg, ${palette.bg} 0%, #FDF2F0 50%, ${palette.bgSecondary} 100%)`;

  const inviteSentence = `request the pleasure of your presence at the wedding of their ${
    ordered.isGroomHost ? 'son' : 'daughter'
  }`;

  const secondParentsLine = ordered.secondParents
    ? `${ordered.isGroomHost ? 'D/o' : 'S/o'} ${ordered.secondParents}`
    : '';

  return (
    <section
      ref={sectionRef}
      id="story"
      className="scene-section relative overflow-hidden flex flex-col justify-center items-center py-20 sm:py-28 px-0 sm:px-8"
      style={{ background: sectionBg }}
    >
      <div className="absolute top-0 left-0 right-0 -translate-y-[1px] rotate-180 pointer-events-none">
        <WaveDivider fill="rgba(22,7,12,0.92)" />
      </div>

      <FloatingLanterns color={palette.accent} count={7} />

      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-44 sm:h-44 absolute top-4 left-0 pointer-events-none opacity-65"
      />
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-44 sm:h-44 absolute bottom-4 right-0 rotate-180 pointer-events-none opacity-65"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${palette.accent}18 0%, transparent 64%)`,
        }}
      />

      <motion.div
        ref={contentRef}
        initial={isOff || cardForced ? false : { opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
        animate={cardRevealed || cardForced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl mx-auto px-5 text-center"
      >
        {/* Sacred Invocation Symbol & Text */}
        {invocationText && (
          <div className="mb-3 flex flex-col items-center gap-1.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              className="w-5 h-5 opacity-85"
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.9"
              strokeLinecap="round"
            >
              <path d="M16 5V27M5 16H27" />
              <path d="M16 5H24M27 16V24M16 27H8M5 16V8" />
              <circle cx="11.5" cy="11.5" r="1.2" fill={palette.accent} stroke="none" />
              <circle cx="20.5" cy="11.5" r="1.2" fill={palette.accent} stroke="none" />
              <circle cx="20.5" cy="20.5" r="1.2" fill={palette.accent} stroke="none" />
              <circle cx="11.5" cy="20.5" r="1.2" fill={palette.accent} stroke="none" />
            </svg>
            <GlowSpaceText
              as="p"
              className="text-xs sm:text-sm tracking-[0.22em] uppercase font-medium max-w-full"
              finalLetterSpacing="0.22em"
              style={{ color: palette.accent, fontFamily: fontPair.headingFont }}
            >
              {invocationText}
            </GlowSpaceText>
          </div>
        )}

        <div className="relative flex justify-center mb-5">
          {canAmbient && !prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 w-10 h-10 rounded-full blur-md"
              style={{ backgroundColor: '#FBBF24' }}
              animate={{ opacity: [0.22, 0.52, 0.22], scale: [0.92, 1.16, 0.92] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <KalashCrest color={palette.accent} className="w-20 h-20 opacity-90 relative z-10" />
        </div>

        {/* Welcome Heading (p:nth-of-type(1)) — Scroll-animated font */}
        <motion.p
          className="text-xs uppercase tracking-[0.26em] mb-3 max-w-full will-change-transform"
          style={
            skipScrollFont
              ? { color: palette.accent }
              : {
                  color: palette.accent,
                  opacity: cardForced ? 1 : welcomeOpacity,
                  y: welcomeY,
                  scale: welcomeScale,
                  letterSpacing: welcomeTracking,
                }
          }
        >
          {wedding.welcomeHeading || 'With Blessings & Joy'}
        </motion.p>

        {/* Host Parents (h2:nth-of-type(1)) — Scroll-animated font */}
        <ScrollFillText
          as="h2"
          targetRef={sectionRef}
          text={ordered.firstParents}
          windowRange={[0.04, 0.44]}
          className="text-2xl sm:text-4xl font-medium tracking-tight mb-3 leading-snug"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        />

        {/* Invite Sentence (p:nth-of-type(2)) — Scroll-animated font */}
        <ScrollFillText
          as="p"
          targetRef={sectionRef}
          text={inviteSentence}
          windowRange={[0.14, 0.56]}
          className="text-base sm:text-lg leading-relaxed mb-6"
          style={{ color: palette.textMuted }}
        />

        <GoldDivider color={palette.accent} />

        {/* Couple Names in Large Script (div:nth-of-type(4)) */}
        <div className="my-6 space-y-2">
          <motion.p
            className="text-5xl sm:text-6xl font-normal leading-tight max-w-full will-change-transform"
            style={
              skipScrollFont
                ? { fontFamily: fontPair.scriptFont, color: palette.primary }
                : {
                    fontFamily: fontPair.scriptFont,
                    color: palette.primary,
                    opacity: cardForced ? 1 : firstNameOpacity,
                    y: firstNameY,
                    scale: firstNameScale,
                    letterSpacing: firstNameTracking,
                  }
            }
          >
            {ordered.firstName}
          </motion.p>

          <p
            className="text-sm sm:text-base italic tracking-widest uppercase inline-flex items-center justify-center gap-2"
            style={{ color: palette.accent }}
          >
            <motion.span
              className="inline-block will-change-transform"
              style={
                skipScrollFont
                  ? undefined
                  : {
                      opacity: cardForced ? 1 : withOpacity,
                      y: withY,
                      scale: withScale,
                      letterSpacing: withTracking,
                    }
              }
            >
              with
            </motion.span>
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
              fill={palette.accent}
              animate={
                canAmbient && !prefersReducedMotion ? { scale: [1, 1.2, 1] } : undefined
              }
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path d="M12 20.5S4 14.9 4 9.3C4 6.6 6.1 4.5 8.7 4.5C10.2 4.5 11.4 5.3 12 6.4C12.6 5.3 13.8 4.5 15.3 4.5C17.9 4.5 20 6.6 20 9.3C20 14.9 12 20.5 12 20.5Z" />
            </motion.svg>
          </p>

          <motion.p
            className="text-5xl sm:text-6xl font-normal leading-tight max-w-full will-change-transform"
            style={
              skipScrollFont
                ? { fontFamily: fontPair.scriptFont, color: palette.primary }
                : {
                    fontFamily: fontPair.scriptFont,
                    color: palette.primary,
                    opacity: cardForced ? 1 : secondNameOpacity,
                    y: secondNameY,
                    scale: secondNameScale,
                    letterSpacing: secondNameTracking,
                  }
            }
          >
            {ordered.secondName}
          </motion.p>
        </div>

        {/* Second Parents Line (p:nth-of-type(3)) — Scroll-animated font */}
        {ordered.secondParents && (
          <ScrollFillText
            as="p"
            targetRef={sectionRef}
            text={secondParentsLine}
            windowRange={[0.42, 0.86]}
            className="text-2xl sm:text-4xl font-medium tracking-tight mt-4 leading-snug"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          />
        )}

        <LotusBloom color={palette.accent} className="mt-8" />
      </motion.div>
    </section>
  );
};
