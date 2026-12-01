import React, { useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { formatReadableDate, getOrderedCouple, sanitizeUrl } from '../utils/helpers';
import { Countdown } from './Countdown';
import { GoldDivider, MarigoldToran } from './Ornaments';
import { PetalAnimation } from './PetalAnimation';

interface HeroProps {
  couple: InvitationData['couple'];
  wedding: InvitationData['wedding'];
  petalsEnabled: boolean;
  isDateRevealed: boolean;
  onReplayScratchCard: () => void;
  burstTrigger: number;
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Hero: React.FC<HeroProps> = ({
  couple,
  wedding,
  petalsEnabled,
  isDateRevealed,
  onReplayScratchCard,
  burstTrigger,
  palette,
  fontPair,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const safeHeroUrl = sanitizeUrl(couple.heroImage);
  const ordered = getOrderedCouple(couple);

  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 90]);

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
        style={prefersReducedMotion ? undefined : { y: bgY }}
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

      <div className="absolute top-0 left-0 right-0 z-20">
        <MarigoldToran goldColor="#E2C267" />
      </div>

      <PetalAnimation
        enabled={petalsEnabled}
        colors={palette.petalColors}
        burstTrigger={burstTrigger}
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 max-w-3xl mx-auto w-full"
      >
        <p className="text-xs sm:text-sm uppercase tracking-[0.28em] mb-3 text-amber-200/90">
          {couple.tagline || 'We are getting married'}
        </p>

        <h1
          className="text-5xl sm:text-7xl lg:text-8xl font-normal tracking-tight leading-[1.08] text-balance"
          style={{ fontFamily: fontPair.scriptFont }}
        >
          <span className="gold-foil-text drop-shadow-sm">{ordered.firstName}</span>
          <span className="mx-2 sm:mx-4 text-amber-200 font-normal">&amp;</span>
          <span className="gold-foil-text drop-shadow-sm">{ordered.secondName}</span>
        </h1>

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
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </motion.div>
    </section>
  );
};
