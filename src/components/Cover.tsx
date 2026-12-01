import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ThemePalette, FontPair } from '../data/themes';
import { sanitizeUrl } from '../utils/helpers';
import {
  FloralCluster,
  GoldDivider,
  MandalaCrest,
  MarigoldToran,
} from './Ornaments';

interface CoverProps {
  firstName: string;
  secondName: string;
  initials?: string;
  coverGreeting: string;
  coverImage: string;
  city?: string;
  palette: ThemePalette;
  fontPair: FontPair;
  onOpen: () => void;
}

export const Cover: React.FC<CoverProps> = ({
  firstName,
  secondName,
  coverGreeting,
  coverImage,
  fontPair,
  onOpen,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [imgError, setImgError] = useState(false);
  const safeCoverUrl = sanitizeUrl(coverImage);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -36, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }
      }
      className="fixed inset-0 z-50 flex flex-col items-center justify-start pt-10 sm:pt-12 pb-8 px-5 sm:px-8 overflow-y-auto"
      style={{
        backgroundColor: '#FBECE2',
        color: '#4B0E1B',
        fontFamily: fontPair.bodyFont,
      }}
    >
      {/* Full-screen edge-to-edge cover background image */}
      <img
        src={(!imgError && safeCoverUrl) || '/assets/aistudio/Front_Background_41b52a37.png'}
        alt={`${firstName} and ${secondName} wedding cover`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="absolute inset-0 z-0 w-full h-full object-cover object-bottom sm:object-[center_80%]"
      />

      {/* Delicate warm vignette keeping the illustration vivid and bright */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,248,238,0.16) 0%, rgba(255,248,238,0) 44%, rgba(30,10,16,0.16) 100%)',
        }}
      />

      {/* Hanging Marigold Toran along the top */}
      <div className="absolute top-0 left-0 right-0 z-10">
        <MarigoldToran goldColor="#C9972C" />
      </div>

      {/* Floral clusters */}
      <FloralCluster
        accentColor="#C9972C"
        className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 left-0 -rotate-90 pointer-events-none opacity-65 z-10"
      />
      <FloralCluster
        accentColor="#C9972C"
        className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-65 z-10"
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md px-5 py-5 mt-2 sm:mt-4 text-center flex flex-col items-center"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,248,238,0.78) 0%, rgba(255,248,238,0.42) 56%, rgba(255,248,238,0) 82%)',
        }}
      >
        <MandalaCrest color="#9E7216" className="w-12 h-12 mb-2.5 opacity-90" />

        <p className="text-xs font-medium tracking-[0.2em] mb-3.5 text-[#7A1C2E]">
          {coverGreeting || 'invite_vid_ · Wedding Invitation'}
        </p>

        <h1
          className="text-4xl sm:text-5xl font-normal tracking-tight mb-1 text-balance text-[#4B0E1B]"
          style={{ fontFamily: fontPair.scriptFont }}
        >
          {firstName} <span className="text-[#B4821E]">&amp;</span> {secondName}
        </h1>

        <GoldDivider color="#B4821E" />

        <button
          type="button"
          onClick={onOpen}
          className="w-full sm:w-auto min-h-[46px] px-9 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{
            background: 'linear-gradient(135deg, #D4AF37 0%, #F1D37A 100%)',
            color: '#221208',
            border: '1px solid rgba(158, 114, 22, 0.45)',
          }}
        >
          Open Invitation
        </button>
      </motion.div>
    </motion.div>
  );
};
