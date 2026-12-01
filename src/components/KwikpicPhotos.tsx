import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Camera, ExternalLink } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { sanitizeUrl } from '../utils/helpers';
import { FairyLights, GoldDivider } from './Ornaments';

interface KwikpicPhotosProps {
  photos: InvitationData['photos'];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const KwikpicPhotos: React.FC<KwikpicPhotosProps> = ({
  photos,
  palette,
  fontPair,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [qrError, setQrError] = useState(false);

  const safeKwikUrl = sanitizeUrl(photos.kwikUrl) || 'https://kwikpic.in';
  const safeQrUrl = sanitizeUrl(photos.qrImageUrl);

  return (
    <section
      id="photos"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-24 px-5 sm:px-8"
      style={{
        background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 50%, ${palette.bg} 100%)`,
      }}
    >
      <div className="absolute top-0 left-0 right-0 pointer-events-none opacity-75">
        <FairyLights color={palette.accent} />
      </div>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-3xl mx-auto text-center w-full"
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
          style={{
            backgroundColor: palette.accentSoft,
            color: palette.accent,
          }}
        >
          <Camera className="w-7 h-7" />
        </div>

        <p
          className="text-xs uppercase tracking-[0.26em] mb-2"
          style={{ color: palette.accent }}
        >
          Wedding Album
        </p>

        <h2
          className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          {photos.title || 'Get Your Photos & Videos'}
        </h2>

        <GoldDivider color={palette.accent} />

        <p
          className="text-base sm:text-lg leading-relaxed max-w-xl mx-auto mt-3 mb-9"
          style={{ color: palette.textMuted }}
        >
          {photos.description}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <a
            href={safeKwikUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] px-8 py-3.5 rounded-full text-sm font-medium inline-flex items-center gap-2.5 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
            style={{
              backgroundColor: palette.primary,
              color: palette.primaryText,
            }}
          >
            <Camera className="w-4 h-4" />
            <span>Get Your Photos &amp; Videos</span>
            <ExternalLink className="w-4 h-4 opacity-80" />
          </a>

          {safeQrUrl && !qrError && (
            <div
              className="p-2.5 rounded-2xl bg-white shadow-md"
              style={{ border: `1.5px solid ${palette.accent}88` }}
            >
              <img
                src={safeQrUrl}
                alt="Kwikpic event QR code"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setQrError(true)}
                className="w-28 h-28 object-contain"
              />
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
};
