import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Navigation } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { buildMapsDirectionsUrl, buildMapsEmbedUrl } from '../utils/helpers';
import { FairyLights, GoldDivider } from './Ornaments';

interface VenueProps {
  wedding: InvitationData['wedding'];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Venue: React.FC<VenueProps> = ({ wedding, palette, fontPair }) => {
  const prefersReducedMotion = useReducedMotion();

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
      id="venue"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-24 px-5 sm:px-8"
      style={{
        background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 55%, ${palette.bg} 100%)`,
      }}
    >
      <div className="absolute top-0 left-0 right-0 pointer-events-none opacity-80">
        <FairyLights color={palette.accent} />
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-5xl mx-auto w-full"
      >
        <div className="text-center mb-8">
          <p
            className="text-xs uppercase tracking-[0.26em] mb-2"
            style={{ color: palette.accent }}
          >
            Location &amp; Travel
          </p>
          <h2
            className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          >
            Venue
          </h2>
          <GoldDivider color={palette.accent} />

          <div className="mt-5 max-w-xl mx-auto">
            <h3
              className="text-3xl sm:text-4xl font-normal mb-2"
              style={{ fontFamily: fontPair.scriptFont, color: palette.text }}
            >
              {wedding.mainVenueName}
            </h3>
            <p
              className="text-sm sm:text-base inline-flex items-start justify-center gap-1.5"
              style={{ color: palette.textMuted }}
            >
              <MapPin className="w-4 h-4 shrink-0 mt-1" style={{ color: palette.accent }} />
              <span>{wedding.mainVenueAddress}</span>
            </p>
          </div>
        </div>

        <div
          className="relative w-full h-[340px] sm:h-[430px] rounded-[2.25rem] overflow-hidden"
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
      </motion.div>
    </section>
  );
};
