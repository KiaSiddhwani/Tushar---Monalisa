import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ThemePalette, FontPair } from '../data/themes';
import { sanitizeUrl } from '../utils/helpers';
import { useWeddingAnimation } from './animation';
import {
  DiyaMarker,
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
  const { canReveal, canAmbient, isOff, prefersReducedMotion, isMobileViewport } =
    useWeddingAnimation();
  const [imgError, setImgError] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const safeCoverUrl = sanitizeUrl(coverImage);
  const resolvedSrc = (!imgError && safeCoverUrl) || '/assets/aistudio/Lakeside_Temple_Wedding_Portrait_8fb5dd92.png';

  const doorPetals = useMemo(() => {
    const count = isMobileViewport ? 14 : 22;
    const colors = ['#F59E0B', '#9F1239', '#FFFBEB', '#FB7185'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: 8 + ((i * 84) / Math.max(1, count - 1)),
      xDrift: ((i % 5) - 2) * 28,
      rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 55),
      delay: (i % 6) * 0.06,
      size: 8 + (i % 3) * 3,
      color: colors[i % colors.length],
    }));
  }, [isMobileViewport]);

  const handleOpenClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    onOpen();
  };

  const simpleFadeOnly = isOff || !canReveal || prefersReducedMotion;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={
        simpleFadeOnly
          ? { opacity: 0, transition: { duration: 0.35 } }
          : {
              opacity: [1, 1, 0],
              transition: { duration: 1.2, times: [0, 0.85, 1], ease: 'easeOut' },
            }
      }
      className="fixed inset-0 z-50 flex flex-col items-center justify-start pt-10 sm:pt-12 pb-8 px-5 sm:px-8 overflow-hidden"
      style={{
        perspective: '1400px',
        color: '#4B0E1B',
        fontFamily: fontPair.bodyFont,
        pointerEvents: isOpening ? 'none' : 'auto',
      }}
    >
      {/* Closed state: ONE continuous, seamless full-bleed background image with zero center seam */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.02 } }}
        className="pointer-events-none absolute inset-0 z-0"
        style={{ backgroundColor: '#FBECE2' }}
      >
        <img
          src={resolvedSrc}
          alt={`${firstName} and ${secondName} wedding cover`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-bottom sm:object-[center_80%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,248,238,0.16) 0%, rgba(255,248,238,0) 44%, rgba(30,10,16,0.18) 100%)',
          }}
        />
        <FloralCluster
          accentColor="#C9972C"
          className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 left-0 -rotate-90 pointer-events-none opacity-65"
        />
        <FloralCluster
          accentColor="#C9972C"
          className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-65"
        />
      </motion.div>

      {/* Opening doors (left & right clipped halves overlapping center by 3px, active ONLY on exit) */}
      {!simpleFadeOnly && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, rotateY: 0, x: '0%' }}
            exit={{
              opacity: 1,
              rotateY: -78,
              x: '-100%',
              transition: {
                opacity: { duration: 0.01 },
                rotateY: { duration: 1.2, ease: 'easeOut' },
                x: { duration: 1.2, ease: 'easeOut' },
              },
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
            style={{
              clipPath: 'inset(0 calc(50% - 3px) 0 0)',
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
          >
            <img
              src={resolvedSrc}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-bottom sm:object-[center_80%]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,248,238,0.16) 0%, rgba(255,248,238,0) 44%, rgba(30,10,16,0.18) 100%)',
              }}
            />
            {/* Edge gold highlight & inner door shadow shown only while swinging open */}
            <div
              className="absolute inset-y-0 left-0 w-1/2"
              style={{
                borderRight: '2px solid rgba(201, 151, 44, 0.6)',
                boxShadow: 'inset -18px 0 28px rgba(75, 14, 27, 0.16)',
              }}
            />
            <FloralCluster
              accentColor="#C9972C"
              className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 left-0 -rotate-90 pointer-events-none opacity-65"
            />
            <div className="absolute bottom-6 left-[calc(50%-48px)]">
              <DiyaMarker color="#D4AF37" className="w-9 h-9" />
            </div>
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, rotateY: 0, x: '0%' }}
            exit={{
              opacity: 1,
              rotateY: 78,
              x: '100%',
              transition: {
                opacity: { duration: 0.01 },
                rotateY: { duration: 1.2, ease: 'easeOut' },
                x: { duration: 1.2, ease: 'easeOut' },
              },
            }}
            className="pointer-events-none absolute inset-0 z-0 will-change-transform"
            style={{
              clipPath: 'inset(0 0 0 calc(50% - 3px))',
              transformOrigin: 'right center',
              transformStyle: 'preserve-3d',
            }}
          >
            <img
              src={resolvedSrc}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-bottom sm:object-[center_80%]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,248,238,0.16) 0%, rgba(255,248,238,0) 44%, rgba(30,10,16,0.18) 100%)',
              }}
            />
            <div
              className="absolute inset-y-0 right-0 w-1/2"
              style={{
                borderLeft: '2px solid rgba(201, 151, 44, 0.6)',
                boxShadow: 'inset 18px 0 28px rgba(75, 14, 27, 0.16)',
              }}
            />
            <FloralCluster
              accentColor="#C9972C"
              className="w-28 h-28 sm:w-40 sm:h-40 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-65"
            />
            <div className="absolute bottom-6 left-[calc(50%+12px)]">
              <DiyaMarker color="#D4AF37" className="w-9 h-9" />
            </div>
          </motion.div>
        </>
      )}

      {/* Petal shower on door split */}
      {!simpleFadeOnly && canAmbient && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
          {doorPetals.map((petal) => (
            <motion.span
              key={petal.id}
              className="absolute -top-6 rounded-full"
              style={{
                left: `${petal.left}%`,
                width: petal.size,
                height: petal.size * 1.28,
                backgroundColor: petal.color,
                borderRadius: '65% 35% 70% 30%',
                opacity: 0,
              }}
              initial={{ y: -20, x: 0, opacity: 0, rotate: 0 }}
              exit={{
                y: '95vh',
                x: petal.xDrift,
                opacity: [0, 0.9, 0.75, 0],
                rotate: petal.rotate,
              }}
              transition={{ duration: 1.15, delay: petal.delay, ease: 'easeIn' }}
            />
          ))}
        </div>
      )}

      {/* Hanging Marigold Toran along the top with gentle pendulum motion */}
      <motion.div
        className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
        style={{ transformOrigin: 'top center' }}
        animate={
          canAmbient && !prefersReducedMotion
            ? { rotate: [-1.1, 1.1, -1.1] }
            : undefined
        }
        exit={simpleFadeOnly ? { opacity: 0 } : { y: -30, opacity: 0, transition: { duration: 0.45 } }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <MarigoldToran goldColor="#C9972C" />
      </motion.div>

      <motion.div
        initial={simpleFadeOnly ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={
          simpleFadeOnly
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.94, transition: { duration: 0.45, ease: 'easeOut' } }
        }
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

        <div className="relative inline-flex items-center justify-center w-full sm:w-auto">
          {canReveal && !isOff && !prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{ border: '2px solid rgba(212, 175, 55, 0.75)' }}
              animate={{ scale: [1, 1.14, 1], opacity: [0.65, 0, 0.65] }}
              transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <button
            type="button"
            onClick={handleOpenClick}
            className="relative w-full sm:w-auto min-h-[46px] px-9 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #F1D37A 100%)',
              color: '#221208',
              border: '1px solid rgba(158, 114, 22, 0.45)',
            }}
          >
            Open Invitation
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
