import React, { useRef, useState } from 'react';
import { motion, useScroll } from 'motion/react';
import {
  CalendarPlus,
  Clock,
  Flame,
  Flower2,
  MapPin,
  Music,
  Plus,
  Sparkles,
  Sun,
  Wine,
} from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { EventIconName, EventsLayoutMode, WeddingEvent } from '../types/invitation';
import {
  buildGoogleCalendarUrl,
  downloadEventIcs,
  fileToCompressedDataUrl,
  formatTime12h,
  getDateParts,
  sanitizeUrl,
} from '../utils/helpers';
import {
  DrawPath,
  EventAmbient,
  FlipDigits,
  GlowSpaceText,
  LotusBloom,
  useSafeReveal,
  useWeddingAnimation,
} from './animation';
import { DiyaMarker, FloralCluster, GoldDivider } from './Ornaments';

interface EventsProps {
  events: WeddingEvent[];
  eventsLayout: EventsLayoutMode;
  coupleLabel: string;
  mainVenueName: string;
  mainVenueAddress: string;
  previewMode: boolean;
  onUpdateEventImage: (eventId: string, imageUrl: string) => void;
  palette: ThemePalette;
  fontPair: FontPair;
}

function renderEventIcon(iconName: EventIconName | undefined, color: string, sizeClass = 'w-10 h-10') {
  const props = { className: sizeClass, style: { color } };
  switch (iconName) {
    case 'sun':
      return <Sun {...props} />;
    case 'flower':
      return <Flower2 {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'flame':
      return <Flame {...props} />;
    case 'wine':
      return <Wine {...props} />;
    case 'sparkles':
    default:
      return <Sparkles {...props} />;
  }
}

interface ArchFrameProps {
  evt: WeddingEvent;
  previewMode: boolean;
  onUploadClick: (eventId: string) => void;
}

const MehrabArchFrame: React.FC<ArchFrameProps> = ({ evt, previewMode, onUploadClick }) => {
  const accent = evt.accentColor || '#B8863B';
  const safeImg = sanitizeUrl(evt.imageUrl || '');
  const [imgError, setImgError] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(frameRef);
  const skipAnim = isOff || !canReveal || prefersReducedMotion;

  const objectPositionClass =
    evt.imagePosition === 'top'
      ? 'object-top'
      : evt.imagePosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  const hasPhoto = Boolean(safeImg && !imgError);

  return (
    <div
      ref={frameRef}
      className="relative mx-auto w-full max-w-[300px] sm:max-w-[330px] md:max-w-[290px] lg:max-w-[340px]"
    >
      <FloralCluster
        accentColor={accent}
        className="w-20 h-20 absolute -top-5 -left-5 z-20 pointer-events-none opacity-85"
      />
      <FloralCluster
        accentColor={accent}
        className="w-20 h-20 absolute -bottom-4 -right-5 rotate-180 z-20 pointer-events-none opacity-80"
      />

      {/* Arch frame, gold border & inner backdrop always stay visible */}
      <div
        className="relative p-2.5 rounded-t-[180px] rounded-b-[28px]"
        style={{
          border: `1.5px solid ${accent}88`,
          background: `linear-gradient(180deg, ${accent}14 0%, transparent 100%)`,
        }}
      >
        <div
          className="relative aspect-[3/4] w-full rounded-t-[170px] rounded-b-[20px] overflow-hidden flex items-center justify-center"
          style={{
            border: hasPhoto ? `1px solid ${accent}55` : `1.5px dashed ${accent}80`,
            background: hasPhoto
              ? undefined
              : `radial-gradient(circle at 50% 40%, ${accent}28 0%, ${accent}0D 75%, transparent 100%)`,
          }}
        >
          {hasPhoto ? (
            skipAnim ? (
              <img
                src={safeImg}
                alt={evt.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover ${objectPositionClass}`}
              />
            ) : (
              <motion.div
                className="w-full h-full"
                initial={
                  isForced
                    ? false
                    : { clipPath: 'inset(100% 0 0 0)', opacity: 0.6 }
                }
                animate={
                  isRevealed || isForced
                    ? { clipPath: 'inset(0% 0 0 0)', opacity: 1 }
                    : undefined
                }
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                style={isForced ? { clipPath: 'none', opacity: 1 } : undefined}
              >
                <motion.img
                  src={safeImg}
                  alt={evt.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  initial={{ scale: 1 }}
                  animate={isRevealed || isForced ? { scale: 1.06 } : { scale: 1 }}
                  transition={{ duration: 10, ease: 'easeOut' }}
                  className={`w-full h-full object-cover will-change-transform ${objectPositionClass}`}
                />
              </motion.div>
            )
          ) : !previewMode ? (
            <button
              type="button"
              onClick={() => onUploadClick(evt.id)}
              className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 group cursor-pointer transition-transform hover:scale-[1.02]"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center transition-transform group-hover:scale-110"
                style={{
                  backgroundColor: `${accent}20`,
                  border: `1px solid ${accent}55`,
                }}
              >
                {renderEventIcon(evt.iconName, accent, 'w-8 h-8')}
              </div>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide px-3.5 py-1.5 rounded-full"
                style={{
                  backgroundColor: `${accent}20`,
                  color: accent,
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add event photo</span>
              </span>
            </button>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: `${accent}22`,
                  border: `1px solid ${accent}45`,
                }}
              >
                {renderEventIcon(evt.iconName, accent, 'w-10 h-10')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface EventDetailsBlockProps {
  evt: WeddingEvent;
  palette: ThemePalette;
  fontPair: FontPair;
  coupleLabel: string;
  mainVenueName: string;
  mainVenueAddress: string;
  openCalendarId: string | null;
  setOpenCalendarId: React.Dispatch<React.SetStateAction<string | null>>;
  alignCenter?: boolean;
  slideFrom?: number;
}

const EventDetailsBlock: React.FC<EventDetailsBlockProps> = ({
  evt,
  palette,
  fontPair,
  coupleLabel,
  mainVenueName,
  mainVenueAddress,
  openCalendarId,
  setOpenCalendarId,
  alignCenter = false,
  slideFrom = 0,
}) => {
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(detailsRef);

  const accent = evt.accentColor || palette.accent;
  const dateParts = getDateParts(evt.date);
  const gcalUrl = buildGoogleCalendarUrl(evt, coupleLabel, mainVenueName, mainVenueAddress);
  const isCalOpen = openCalendarId === evt.id;
  const hasDressCode = Boolean(evt.dressCode && evt.dressCode.trim());
  const skipAnim = isOff || !canReveal || prefersReducedMotion;
  const visible = skipAnim || isRevealed || isForced;
  const forcedStyle = isForced || skipAnim ? { opacity: 1, transform: 'none' } : undefined;

  return (
    <div ref={detailsRef} className={alignCenter ? 'text-center' : 'text-center md:text-left'}>
      <div
        className={`inline-flex items-baseline gap-2.5 mb-2 ${
          alignCenter ? 'justify-center' : 'justify-center md:justify-start'
        }`}
      >
        <span
          className="text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight"
          style={{ fontFamily: fontPair.headingFont, color: accent }}
        >
          <FlipDigits value={dateParts.day} mode="enter" /> / {dateParts.monthShort}
        </span>
        <span
          className="text-xs sm:text-sm uppercase tracking-[0.2em]"
          style={{ color: palette.textMuted }}
        >
          {dateParts.weekday}
        </span>
      </div>

      <motion.h3
        initial={skipAnim || isForced ? false : { opacity: 0, x: slideFrom }}
        animate={visible ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="text-4xl sm:text-5xl lg:text-6xl font-normal leading-tight mb-3 text-balance"
        style={{ fontFamily: fontPair.scriptFont, color: palette.text, ...forcedStyle }}
      >
        {evt.name}
      </motion.h3>

      <motion.p
        initial={skipAnim || isForced ? false : { opacity: 0, y: 12 }}
        animate={visible ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-flex items-center gap-2 text-sm sm:text-base font-medium tabular-nums mb-4 ${
          alignCenter ? 'justify-center' : 'justify-center md:justify-start'
        }`}
        style={{ color: accent, ...forcedStyle }}
      >
        <Clock className="w-4 h-4" />
        <span>
          {formatTime12h(evt.time)}
          {evt.endTime ? ` – ${formatTime12h(evt.endTime)}` : ''}
        </span>
      </motion.p>

      {evt.description && (
        <motion.p
          initial={skipAnim || isForced ? false : { opacity: 0, y: 12 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className={`text-sm sm:text-base leading-relaxed mb-4 max-w-lg ${
            alignCenter ? 'mx-auto' : 'mx-auto md:mx-0'
          }`}
          style={{ color: palette.textMuted, ...forcedStyle }}
        >
          {evt.description}
        </motion.p>
      )}

      {mainVenueName && (
        <motion.p
          initial={skipAnim || isForced ? false : { opacity: 0, y: 12 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className={`text-sm sm:text-base font-medium flex items-center gap-2 mb-5 ${
            alignCenter ? 'justify-center' : 'justify-center md:justify-start'
          }`}
          style={{ color: palette.text, ...forcedStyle }}
        >
          <MapPin className="w-4 h-4 shrink-0" style={{ color: accent }} />
          <span>{mainVenueName}</span>
        </motion.p>
      )}

      {hasDressCode && (
        <motion.div
          initial={skipAnim || isForced ? false : { opacity: 0, y: 12 }}
          animate={visible ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center gap-2 text-xs sm:text-sm mb-6 ${
            alignCenter ? 'justify-center' : 'justify-center md:justify-start'
          }`}
          style={{ color: palette.text, ...forcedStyle }}
        >
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full inline-block shrink-0"
            style={{
              backgroundColor: accent,
              boxShadow: '0 0 0 2px rgba(255,255,255,0.65)',
            }}
          />
          <span>Dress Code: {evt.dressCode}</span>
        </motion.div>
      )}

      <motion.div
        initial={skipAnim || isForced ? false : { opacity: 0, y: 12 }}
        animate={visible ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className={`flex flex-wrap items-center gap-3 relative ${
          alignCenter ? 'justify-center' : 'justify-center md:justify-start'
        }`}
        style={forcedStyle}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenCalendarId(isCalOpen ? null : evt.id)}
            className="min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-transform hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: `${accent}20`,
              color: palette.isDark ? '#FFFDF7' : accent,
            }}
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Add to Calendar</span>
          </button>

          {isCalOpen && (
            <div
              className="absolute left-0 bottom-12 z-30 w-52 rounded-2xl p-1.5 shadow-xl text-left"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.border}`,
              }}
            >
              <a
                href={gcalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpenCalendarId(null)}
                className="block w-full px-3.5 py-2.5 rounded-xl text-xs font-medium hover:opacity-80"
                style={{ color: palette.text }}
              >
                Google Calendar
              </a>
              <button
                type="button"
                onClick={() => {
                  downloadEventIcs(evt, coupleLabel, mainVenueName, mainVenueAddress);
                  setOpenCalendarId(null);
                }}
                className="block w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium hover:opacity-80 cursor-pointer"
                style={{ color: palette.text }}
              >
                Download .ics (Apple / Outlook)
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

interface EventSceneArticleProps {
  evt: WeddingEvent;
  index: number;
  palette: ThemePalette;
  fontPair: FontPair;
  coupleLabel: string;
  mainVenueName: string;
  mainVenueAddress: string;
  previewMode: boolean;
  openCalendarId: string | null;
  setOpenCalendarId: React.Dispatch<React.SetStateAction<string | null>>;
  onUploadTrigger: (eventId: string) => void;
}

const EventSceneArticle: React.FC<EventSceneArticleProps> = ({
  evt,
  index,
  palette,
  fontPair,
  coupleLabel,
  mainVenueName,
  mainVenueAddress,
  previewMode,
  openCalendarId,
  setOpenCalendarId,
  onUploadTrigger,
}) => {
  const articleRef = useRef<HTMLElement | null>(null);
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const { isRevealed, isForced } = useSafeReveal(articleRef);
  const skipAnim = isOff || !canReveal || prefersReducedMotion;

  const accent = evt.accentColor || palette.accent;
  const isEven = index % 2 === 0;
  const tintBg = palette.isDark
    ? `radial-gradient(circle at ${isEven ? '25%' : '75%'} 45%, ${accent}32 0%, ${palette.bg} 72%)`
    : `radial-gradient(circle at ${isEven ? '25%' : '75%'} 45%, ${accent}22 0%, ${palette.bg} 72%)`;

  return (
    <article
      ref={articleRef}
      className="relative overflow-hidden min-h-[90svh] flex items-center py-16 sm:py-24 px-5 sm:px-10"
      style={{ background: tintBg, scrollSnapAlign: 'start' }}
    >
      <EventAmbient eventName={evt.name} accentColor={accent} />

      <motion.div
        aria-hidden="true"
        initial={skipAnim || isForced ? false : { scale: 0.72, opacity: 0.45 }}
        animate={isRevealed || isForced ? { scale: 1, opacity: 1 } : undefined}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="hidden md:flex absolute left-1/2 top-12 -translate-x-1/2 z-20 w-10 h-10 rounded-full items-center justify-center"
        style={{
          backgroundColor: palette.bg,
          ...(isForced || skipAnim ? { opacity: 1, transform: 'none' } : {}),
        }}
      >
        {!skipAnim && (
          <motion.svg
            viewBox="0 0 40 40"
            className="absolute inset-0 w-full h-full pointer-events-none"
            initial={isForced ? false : { rotate: -25, scale: 0.5, opacity: 0 }}
            animate={isRevealed || isForced ? { rotate: 0, scale: 1, opacity: 0.7 } : undefined}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="20"
                cy="5.5"
                rx="2.3"
                ry="4.2"
                fill={accent}
                fillOpacity="0.32"
                transform={`rotate(${deg} 20 20)`}
              />
            ))}
          </motion.svg>
        )}
        <DiyaMarker color={accent} className="w-8 h-8 relative z-10" />
      </motion.div>

      <div className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-x-20 lg:gap-x-32 items-center">
        <div className={`min-w-0 ${isEven ? 'md:order-1' : 'md:order-2'}`}>
          <MehrabArchFrame
            evt={evt}
            previewMode={previewMode}
            onUploadClick={onUploadTrigger}
          />
        </div>

        <div className={`min-w-0 ${isEven ? 'md:order-2' : 'md:order-1'}`}>
          <EventDetailsBlock
            evt={evt}
            palette={palette}
            fontPair={fontPair}
            coupleLabel={coupleLabel}
            mainVenueName={mainVenueName}
            mainVenueAddress={mainVenueAddress}
            openCalendarId={openCalendarId}
            setOpenCalendarId={setOpenCalendarId}
            alignCenter={false}
            slideFrom={isEven ? 34 : -34}
          />
        </div>
      </div>
    </article>
  );
};

export const Events: React.FC<EventsProps> = ({
  events,
  eventsLayout,
  coupleLabel,
  mainVenueName,
  mainVenueAddress,
  previewMode,
  onUpdateEventImage,
  palette,
  fontPair,
}) => {
  const { canReveal, isOff } = useWeddingAnimation();
  const [openCalendarId, setOpenCalendarId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const targetEventIdRef = useRef<string | null>(null);
  const scenesRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: vineScrollProgress } = useScroll({
    target: scenesRef,
    offset: ['start 0.72', 'end 0.78'],
  });

  if (events.length === 0) {
    return null;
  }

  const handleUploadTrigger = (eventId: string) => {
    targetEventIdRef.current = eventId;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const eventId = targetEventIdRef.current;
    e.target.value = '';
    if (!file || !eventId) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file, { maxWidth: 1200, quality: 0.8 });
      onUpdateEventImage(eventId, dataUrl);
    } catch {
      // ignore read failure
    }
  };

  return (
    <section id="events" className="relative overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div
        className="pt-20 pb-10 px-5 text-center"
        style={{
          background: `linear-gradient(180deg, ${palette.bgSecondary} 0%, ${palette.bg} 100%)`,
        }}
      >
        <GlowSpaceText
          as="p"
          className="text-xs uppercase tracking-[0.26em] mb-2"
          finalLetterSpacing="0.26em"
          style={{ color: palette.accent }}
        >
          Celebrations
        </GlowSpaceText>
        <GlowSpaceText
          as="h2"
          delay={0.08}
          className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          The Wedding Festivities
        </GlowSpaceText>
        <GoldDivider color={palette.accent} />
      </div>

      {eventsLayout === 'carousel' ? (
        <div
          className="py-10 pb-20 px-4 sm:px-8 overflow-x-auto snap-x snap-mandatory flex gap-6 sm:gap-10"
          style={{ backgroundColor: palette.bg }}
        >
          {events.map((evt) => {
            const accent = evt.accentColor || palette.accent;
            return (
              <div
                key={evt.id}
                className="relative overflow-hidden snap-center shrink-0 w-[88vw] sm:w-[460px] rounded-[2rem] p-6 sm:p-8 flex flex-col items-center justify-between"
                style={{
                  background: `radial-gradient(circle at 50% 25%, ${accent}24 0%, ${palette.bg} 95%)`,
                }}
              >
                <EventAmbient eventName={evt.name} accentColor={accent} />
                <div className="relative z-10 mb-6 w-full">
                  <MehrabArchFrame
                    evt={evt}
                    previewMode={previewMode}
                    onUploadClick={handleUploadTrigger}
                  />
                </div>
                <div className="relative z-10 w-full">
                  <EventDetailsBlock
                    evt={evt}
                    palette={palette}
                    fontPair={fontPair}
                    coupleLabel={coupleLabel}
                    mainVenueName={mainVenueName}
                    mainVenueAddress={mainVenueAddress}
                    openCalendarId={openCalendarId}
                    setOpenCalendarId={setOpenCalendarId}
                    alignCenter
                    slideFrom={0}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div ref={scenesRef} className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute left-1/2 top-0 bottom-0 -translate-x-1/2 z-10"
          >
            <div
              className="w-px h-full border-l-2 border-dotted opacity-45"
              style={{ borderColor: palette.accent }}
            />
            {canReveal && !isOff && (
              <svg
                viewBox="0 0 24 800"
                preserveAspectRatio="none"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-full pointer-events-none"
              >
                <DrawPath
                  d="M12 0 C18 70 6 140 12 210 C18 280 6 350 12 420 C18 490 6 560 12 630 C18 700 6 755 12 800"
                  stroke={palette.accent}
                  strokeWidth={1.6}
                  strokeOpacity={0.72}
                  scrollProgress={vineScrollProgress}
                />
              </svg>
            )}
          </div>

          {events.map((evt, index) => (
            <EventSceneArticle
              key={evt.id}
              evt={evt}
              index={index}
              palette={palette}
              fontPair={fontPair}
              coupleLabel={coupleLabel}
              mainVenueName={mainVenueName}
              mainVenueAddress={mainVenueAddress}
              previewMode={previewMode}
              openCalendarId={openCalendarId}
              setOpenCalendarId={setOpenCalendarId}
              onUploadTrigger={handleUploadTrigger}
            />
          ))}
        </div>
      )}

      <div className="py-2" style={{ backgroundColor: palette.bg }}>
        <LotusBloom color={palette.accent} />
      </div>
    </section>
  );
};
