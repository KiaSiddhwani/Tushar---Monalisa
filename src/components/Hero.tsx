import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { formatReadableDate, getOrderedCouple, sanitizeUrl } from '../utils/helpers';
import { InkReveal, useWeddingAnimation } from './animation';
import { Countdown } from './Countdown';
import { DiyaMarker, GoldDivider, MarigoldToran } from './Ornaments';
import { PetalAnimation } from './PetalAnimation';

const HERO_NAME_COLOR = '#FFF8E7';
const HERO_AMP_COLOR = '#F1D37A';

interface HeroProps {
  couple: InvitationData['couple'];
  wedding: InvitationData['wedding'];
  petalsEnabled: boolean;
  isDateRevealed: boolean;
  onReplayScratchCard: () => void;
  burstTrigger: number;
  nameRevealActive?: boolean;
  nameRevealKey?: number;
  palette: ThemePalette;
  fontPair: FontPair;
}

const AMP_SPARKLES = [
  { x: -18, y: -14 },
  { x: 18, y: -16 },
  { x: -20, y: 12 },
  { x: 20, y: 14 },
  { x: 0, y: -22 },
  { x: 0, y: 20 },
];

export const Hero: React.FC<HeroProps> = ({
  couple,
  wedding,
  petalsEnabled,
  isDateRevealed,
  onReplayScratchCard,
  burstTrigger,
  nameRevealActive = true,
  nameRevealKey = 0,
  palette,
  fontPair,
}) => {
  const { canReveal, canAmbient, isOff, prefersReducedMotion } = useWeddingAnimation();
  const [imgError, setImgError] = useState(false);
  const [heroFailsafe, setHeroFailsafe] = useState(false);
  const safeHeroUrl = sanitizeUrl(couple.heroImage);
  const ordered = getOrderedCouple(couple);

  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 90]);

  const taglineText = couple.tagline || 'We are getting married';
  const showLetterTagline = canReveal && !isOff && !prefersReducedMotion && !heroFailsafe;
  const allowParallax = canAmbient && !prefersReducedMotion;

  useEffect(() => {
    if (!nameRevealActive) return;
    const timer = window.setTimeout(() => setHeroFailsafe(true), 2400);
    return () => window.clearTimeout(timer);
  }, [nameRevealActive, nameRevealKey]);

  return (
    <section
      id="hero"
      className="scene-section relative overflow-hidden flex flex-col justify-end items-center text-center px-5 pb-14 pt-24 sm:pb-20 sm:pt-28"
      style={{
        backgroundColor: palette.coverBg,
        color: '#FFFDF7',
      }}
    >
      <motion.div
        style={allowParallax ? { y: bgY } : undefined}
        className="absolute inset-0 z-0 will-change-transform"
      >
        {safeHeroUrl && !imgError ? (
          <img
            src={safeHeroUrl}
            alt={`${ordered.firstName} and ${ordered.secondName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center scale-105"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${palette.primary} 0%, ${palette.coverBg} 100%)`,
            }}
          />
        )}
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(22,7,12,0.52) 0%, rgba(22,7,12,0.18) 38%, rgba(22,7,12,0.72) 74%, rgba(22,7,12,0.92) 100%)',
        }}
      />

      <motion.div
        className="absolute top-0 left-0 right-0 z-20 pointer-events-none"
        style={{ transformOrigin: 'top center' }}
        animate={allowParallax ? { rotate: [-0.9, 0.9, -0.9] } : undefined}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <MarigoldToran goldColor="#E2C267" />
      </motion.div>

      {/* Corner diyas flickering softly on reveal */}
      <motion.div
        aria-hidden="true"
        initial={canReveal && !isOff ? { opacity: 0, scale: 0.8 } : false}
        animate={{ opacity: 0.9, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.2 }}
        className="hidden sm:block pointer-events-none absolute bottom-10 left-8 z-20"
      >
        <DiyaMarker color="#E2C267" className="w-9 h-9" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={canReveal && !isOff ? { opacity: 0, scale: 0.8 } : false}
        animate={{ opacity: 0.9, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.35 }}
        className="hidden sm:block pointer-events-none absolute bottom-10 right-8 z-20"
      >
        <DiyaMarker color="#E2C267" className="w-9 h-9" />
      </motion.div>

      <PetalAnimation
        enabled={petalsEnabled}
        colors={palette.petalColors}
        burstTrigger={burstTrigger}
      />

      <motion.div
        initial={isOff ? false : { opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 max-w-3xl mx-auto w-full"
      >
        {/* Subtle dark gradient scrim behind tagline and couple names for crisp readability on any photo */}
        <div
          className="relative px-4 py-3 sm:px-6 sm:py-4 rounded-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(22,7,12,0.55) 0%, rgba(22,7,12,0.3) 56%, rgba(22,7,12,0) 84%)',
          }}
        >
          <p
            className="text-xs sm:text-sm uppercase tracking-[0.28em] mb-3"
            style={{
              color: HERO_NAME_COLOR,
              textShadow: '0 1px 10px rgba(0,0,0,0.55)',
            }}
          >
            {showLetterTagline ? (
              <span aria-label={taglineText} key={`tag-${nameRevealKey}`}>
                {taglineText.split('').map((ch, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0 }}
                    animate={nameRevealActive ? { opacity: 1 } : { opacity: 0 }}
                    transition={{
                      duration: 0.25,
                      delay: 1.5 + idx * 0.024,
                      ease: 'easeOut',
                    }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
            ) : (
              taglineText
            )}
          </p>

          <h1
            className="text-5xl sm:text-7xl lg:text-8xl font-normal tracking-tight leading-[1.08] text-balance"
            style={{ fontFamily: fontPair.scriptFont }}
          >
            <InkReveal
              key={`n1-${nameRevealKey}`}
              active={nameRevealActive}
              delay={0.12}
              duration={1.35}
              shimmerAfter
            >
              <span
                style={{
                  color: HERO_NAME_COLOR,
                  textShadow: '0 2px 14px rgba(0,0,0,0.55)',
                }}
              >
                {ordered.firstName}
              </span>
            </InkReveal>

            <span
              className="relative block w-fit mx-auto my-1 font-normal"
              style={{
                color: HERO_AMP_COLOR,
                textShadow: '0 2px 14px rgba(0,0,0,0.55)',
              }}
            >
              {showLetterTagline ? (
                <>
                  <motion.span
                    key={`amp-${nameRevealKey}`}
                    className="inline-block"
                    initial={{ opacity: 0, scale: 0.35 }}
                    animate={
                      nameRevealActive ? { opacity: 1, scale: [0.35, 1.24, 1] } : { opacity: 0 }
                    }
                    transition={{ duration: 0.5, delay: 1.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    &amp;
                  </motion.span>
                  {nameRevealActive &&
                    AMP_SPARKLES.map((sp, idx) => (
                      <motion.span
                        key={`sp-${nameRevealKey}-${idx}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-amber-200"
                        initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                        animate={{
                          x: sp.x,
                          y: sp.y,
                          opacity: [0, 1, 0],
                          scale: [0, 1.15, 0],
                        }}
                        transition={{ duration: 0.6, delay: 1.4, ease: 'easeOut' }}
                      />
                    ))}
                </>
              ) : (
                <span>&amp;</span>
              )}
            </span>

            <InkReveal
              key={`n2-${nameRevealKey}`}
              active={nameRevealActive}
              delay={0.38}
              duration={1.35}
              shimmerAfter
            >
              <span
                style={{
                  color: HERO_NAME_COLOR,
                  textShadow: '0 2px 14px rgba(0,0,0,0.55)',
                }}
              >
                {ordered.secondName}
              </span>
            </InkReveal>
          </h1>
        </div>

        <GoldDivider color="#E2C267" />

        {isDateRevealed ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-base sm:text-xl text-amber-50/95">
              <span
                className="font-medium tracking-wide"
                style={{ fontFamily: fontPair.headingFont }}
              >
                {formatReadableDate(wedding.date)}
              </span>
              {wedding.city && (
                <>
                  <span aria-hidden="true" className="text-amber-300">
                    ·
                  </span>
                  <span className="text-amber-100/85">{wedding.city}</span>
                </>
              )}
            </div>

            {wedding.celebrationStartNote && (
              <p className="mt-1.5 text-xs sm:text-sm tracking-wide text-amber-200/90">
                {wedding.celebrationStartNote}
              </p>
            )}

            <Countdown
              targetDate={wedding.date}
              targetTime={wedding.time}
              palette={palette}
              fontPair={fontPair}
              onHeroOverlay
            />
          </>
        ) : (
          <div className="mt-4">
            {wedding.city && (
              <p className="text-base sm:text-lg text-amber-100/85 mb-4">{wedding.city}</p>
            )}
            <button
              type="button"
              onClick={onReplayScratchCard}
              className="min-h-[44px] px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 bg-amber-300/95 text-stone-950 hover:bg-amber-200 transition-transform hover:scale-[1.03] cursor-pointer shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              <span>Scratch to Reveal Wedding Date</span>
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#rsvp"
            className="min-h-[46px] px-7 py-2.5 rounded-full text-sm font-medium inline-flex items-center justify-center transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #F1D37A 100%)',
              color: '#231308',
            }}
          >
            RSVP Now
          </a>
          <a
            href="#events"
            className="min-h-[46px] px-7 py-2.5 rounded-full text-sm font-medium inline-flex items-center justify-center backdrop-blur-sm bg-white/12 text-white hover:bg-white/20 transition-colors"
          >
            View Celebrations
          </a>
        </div>

        <a
          href="#story"
          aria-label="Scroll to invitation message"
          className="mt-8 inline-flex flex-col items-center text-amber-200/75 hover:text-amber-100 transition-colors"
        >
          <ChevronDown className={`w-5 h-5 ${allowParallax ? 'animate-bounce' : ''}`} />
        </a>
      </motion.div>
    </section>
  );
};
