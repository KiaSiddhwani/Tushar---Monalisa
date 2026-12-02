import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { buildMapsDirectionsUrl, buildMapsEmbedUrl } from '../utils/helpers';
import {
  FloatingLanterns,
  GlowSpaceText,
  LotusBloom,
  useElementOnScreen,
  useSafeReveal,
  useWeddingAnimation,
} from './animation';
import { FairyLights, GoldDivider } from './Ornaments';

interface VenueProps {
  wedding: InvitationData['wedding'];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Venue: React.FC<VenueProps> = ({ wedding, palette, fontPair }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isOnScreen = useElementOnScreen(sectionRef, '100px 0px');
  const { canAmbient, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(contentRef);

  const embedUrl = buildMapsEmbedUrl(
    wedding.mainVenueMapsLink,
    wedding.mainVenueName,
    wedding.mainVenueAddress
  );
  const directionsUrl = buildMapsDirectionsUrl(
    wedding.mainVenueMapsLink,
    wedding.mainVenueName,
    wedding.mainVenueAddress
  );

  if (!wedding.mainVenueName && !wedding.mainVenueAddress) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="venue"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-24 px-5 sm:px-8"
      style={{
        background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 55%, ${palette.bg} 100%)`,
      }}
    >
      <div className="absolute top-0 left-0 right-0 pointer-events-none opacity-80">
        <FairyLights color={palette.accent} />
      </div>

      <FloatingLanterns color={palette.accent} count={6} />

      <motion.div
        ref={contentRef}
        initial={isOff || isForced ? false : { opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
        animate={isRevealed || isForced ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-5xl mx-auto w-full"
        style={isForced || isOff ? { opacity: 1, transform: 'none' } : undefined}
      >
        <div className="text-center mb-8">
          <GlowSpaceText
            as="p"
            className="text-xs uppercase tracking-[0.26em] mb-2"
            finalLetterSpacing="0.26em"
            style={{ color: palette.accent }}
          >
            Location &amp; Travel
          </GlowSpaceText>
          <GlowSpaceText
            as="h2"
            delay={0.08}
            className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          >
            Venue
          </GlowSpaceText>
          <GoldDivider color={palette.accent} />

          <div className="mt-5 max-w-xl mx-auto">
            <GlowSpaceText
              as="h3"
              delay={0.14}
              className="text-3xl sm:text-4xl font-normal mb-2"
              initialLetterSpacing="0.2em"
              style={{ fontFamily: fontPair.scriptFont, color: palette.text }}
            >
              {wedding.mainVenueName}
            </GlowSpaceText>
            <p
              className="text-sm sm:text-base inline-flex items-start justify-center gap-1.5"
              style={{ color: palette.textMuted }}
            >
              <MapPin className="w-4 h-4 shrink-0 mt-1" style={{ color: palette.accent }} />
              <span>{wedding.mainVenueAddress}</span>
            </p>
          </div>
        </div>

        <div className="relative">
          {/* Soft diya-on-water concentric ripples behind the map */}
          {canAmbient && isOnScreen && !prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 flex items-center justify-center z-0 overflow-hidden"
            >
              {[0, 1, 2].map((ring) => (
                <motion.span
                  key={ring}
                  className="absolute rounded-[3rem]"
                  style={{
                    width: '88%',
                    height: '88%',
                    border: `1.2px solid ${palette.accent}`,
                  }}
                  initial={{ scale: 0.94, opacity: 0.35 }}
                  animate={{ scale: 1.12, opacity: 0 }}
                  transition={{
                    duration: 4.5,
                    delay: ring * 1.45,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </div>
          )}

          <div
            className="relative z-10 w-full h-[340px] sm:h-[430px] rounded-[2.25rem] overflow-hidden"
            style={{
              backgroundColor: palette.bgSecondary,
              border: `1px solid ${palette.accent}55`,
            }}
          >
            <iframe
              title={`Map of ${wedding.mainVenueName}`}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
              allowFullScreen
            />

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-5 left-1/2 -translate-x-1/2 min-h-[46px] px-7 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-2 shadow-xl transition-transform hover:scale-[1.03] active:scale-[0.98]"
              style={{
                background: `linear-gradient(135deg, ${palette.accent} 0%, #E7C675 100%)`,
                color: '#231308',
              }}
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions</span>
            </a>
          </div>
        </div>

        <LotusBloom color={palette.accent} className="mt-10" />
      </motion.div>
    </section>
  );
};
