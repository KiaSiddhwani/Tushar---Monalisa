import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData } from '../types/invitation';
import { getOrderedCouple } from '../utils/helpers';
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
  const prefersReducedMotion = useReducedMotion();
  const ordered = getOrderedCouple(couple);

  const sectionBg = palette.isDark
    ? `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 55%, ${palette.bg} 100%)`
    : `linear-gradient(180deg, ${palette.bg} 0%, #FDF2F0 50%, ${palette.bgSecondary} 100%)`;

  return (
    <section
      id="story"
      className="scene-section relative overflow-hidden flex flex-col justify-center items-center py-20 sm:py-28 px-5 sm:px-8"
      style={{ background: sectionBg }}
    >
      <div className="absolute top-0 left-0 right-0 -translate-y-[1px] rotate-180 pointer-events-none">
        <WaveDivider fill="rgba(22,7,12,0.92)" />
      </div>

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
        initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl mx-auto text-center"
      >
        <div className="flex justify-center mb-5">
          <KalashCrest color={palette.accent} className="w-20 h-20 opacity-90" />
        </div>

        <p
          className="text-xs uppercase tracking-[0.26em] mb-3"
          style={{ color: palette.accent }}
        >
          {wedding.welcomeHeading || 'With Blessings & Joy'}
        </p>

        {/* Host Parents */}
        <h2
          className="text-2xl sm:text-4xl font-medium tracking-tight mb-3 text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          {ordered.firstParents}
        </h2>

        <p
          className="text-base sm:text-lg leading-relaxed mb-6"
          style={{ color: palette.textMuted }}
        >
          request the pleasure of your presence at the wedding of their{' '}
          {ordered.isGroomHost ? 'son' : 'daughter'}
        </p>

        <GoldDivider color={palette.accent} />

        {/* Couple Names in Large Script */}
        <div className="my-6 space-y-2">
          <p
            className="text-5xl sm:text-6xl font-normal leading-tight"
            style={{ fontFamily: fontPair.scriptFont, color: palette.primary }}
          >
            {ordered.firstName}
          </p>

          <p
            className="text-sm sm:text-base italic tracking-widest uppercase"
            style={{ color: palette.accent }}
          >
            with
          </p>

          <p
            className="text-5xl sm:text-6xl font-normal leading-tight"
            style={{ fontFamily: fontPair.scriptFont, color: palette.primary }}
          >
            {ordered.secondName}
          </p>
        </div>

        {ordered.secondParents && (
          <p
            className="text-2xl sm:text-4xl font-medium tracking-tight text-balance mt-4"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          >
            {ordered.isGroomHost ? 'D/o' : 'S/o'} {ordered.secondParents}
          </p>
        )}
      </motion.div>
    </section>
  );
};
