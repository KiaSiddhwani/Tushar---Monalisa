import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { GalleryImage } from '../types/invitation';
import { sanitizeUrl } from '../utils/helpers';
import { FloralCluster, GoldDivider } from './Ornaments';

interface GalleryProps {
  images: GalleryImage[];
  palette: ThemePalette;
  fontPair: FontPair;
}

export const Gallery: React.FC<GalleryProps> = ({ images, palette, fontPair }) => {
  const prefersReducedMotion = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const validImages = images.filter((img) => sanitizeUrl(img.url));

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % validImages.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + validImages.length) % validImages.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, validImages.length]);

  if (validImages.length === 0) {
    return null;
  }

  const scrollByTile = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <section
      id="gallery"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-28 px-5 sm:px-8"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${palette.accentSoft} 0%, ${palette.bg} 78%)`,
      }}
    >
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-40 sm:h-40 absolute top-4 right-0 rotate-90 pointer-events-none opacity-60"
      />

      <div className="relative z-10 max-w-6xl mx-auto w-full">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-10 sm:mb-14"
        >
          <p
            className="text-xs uppercase tracking-[0.26em] mb-2"
            style={{ color: palette.accent }}
          >
            Captured Moments
          </p>
          <h2
            className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          >
            Moments &amp; Memories
          </h2>
          <GoldDivider color={palette.accent} />
        </motion.div>

        <div className="relative">
          {validImages.length > 4 && (
            <>
              <button
                type="button"
                onClick={() => scrollByTile(-1)}
                aria-label="Scroll gallery left"
                className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
                style={{
                  backgroundColor: palette.surface,
                  color: palette.primary,
                  border: `1px solid ${palette.border}`,
                }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByTile(1)}
                aria-label="Scroll gallery right"
                className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
                style={{
                  backgroundColor: palette.surface,
                  color: palette.primary,
                  border: `1px solid ${palette.border}`,
                }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Vertical stack on mobile (no horizontal scroll); single horizontal row on laptop/desktop */}
          <div
            ref={scrollRef}
            className={`flex flex-col items-center gap-6 md:flex-row md:items-stretch md:gap-5 md:overflow-x-auto md:snap-x md:snap-mandatory md:pb-4 custom-scrollbar ${
              validImages.length <= 4 ? 'lg:justify-center' : ''
            }`}
          >
            {validImages.map((img, idx) => {
              const safeUrl = sanitizeUrl(img.url);
              const hasFailed = failedIds[img.id];

              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="w-full max-w-[300px] md:max-w-none md:snap-start md:shrink-0 md:w-[250px] text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <div
                    className="aspect-[3/4] w-full rounded-2xl overflow-hidden relative transition-transform duration-300 group-hover:scale-[1.02]"
                    style={{
                      backgroundColor: palette.bgSecondary,
                      border: `1px solid ${palette.border}`,
                    }}
                  >
                    {safeUrl && !hasFailed ? (
                      <img
                        src={safeUrl}
                        alt={img.caption || `Wedding gallery photo ${idx + 1}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedIds((prev) => ({ ...prev, [img.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4">
                        <ImageIcon
                          className="w-8 h-8 opacity-40 mb-1"
                          style={{ color: palette.accent }}
                        />
                        <span className="text-xs opacity-60" style={{ color: palette.textMuted }}>
                          {img.caption || 'Memory'}
                        </span>
                      </div>
                    )}
                  </div>
                  {img.caption && (
                    <p
                      className="mt-2.5 text-center text-sm truncate px-1"
                      style={{ color: palette.textMuted }}
                    >
                      {img.caption}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && validImages[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Gallery photo lightbox"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {validImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex - 1 + validImages.length) % validImages.length);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % validImages.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              className="max-w-4xl max-h-[85vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={sanitizeUrl(validImages[lightboxIndex].url)}
                alt={validImages[lightboxIndex].caption || 'Gallery image'}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain"
              />
              {validImages[lightboxIndex].caption && (
                <p
                  className="mt-3 text-xl text-white/90 text-center"
                  style={{ fontFamily: fontPair.scriptFont }}
                >
                  {validImages[lightboxIndex].caption}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
