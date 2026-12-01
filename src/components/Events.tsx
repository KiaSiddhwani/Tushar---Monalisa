import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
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

  const objectPositionClass =
    evt.imagePosition === 'top'
      ? 'object-top'
      : evt.imagePosition === 'bottom'
        ? 'object-bottom'
        : 'object-center';

  const hasPhoto = Boolean(safeImg && !imgError);

  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[340px]">
      <FloralCluster
        accentColor={accent}
        className="w-20 h-20 absolute -top-5 -left-5 z-20 pointer-events-none opacity-85"
      />
      <FloralCluster
        accentColor={accent}
        className="w-20 h-20 absolute -bottom-4 -right-5 rotate-180 z-20 pointer-events-none opacity-80"
      />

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
            <img
              src={safeImg}
              alt={evt.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover ${objectPositionClass}`}
            />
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
  const prefersReducedMotion = useReducedMotion();
  const [openCalendarId, setOpenCalendarId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const targetEventIdRef = useRef<string | null>(null);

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

  const renderEventDetails = (evt: WeddingEvent, alignCenter = false) => {
    const accent = evt.accentColor || palette.accent;
    const dateParts = getDateParts(evt.date);
    const gcalUrl = buildGoogleCalendarUrl(evt, coupleLabel, mainVenueName, mainVenueAddress);
    const isCalOpen = openCalendarId === evt.id;
    const hasDressCode = Boolean(evt.dressCode && evt.dressCode.trim());

    return (
      <div className={alignCenter ? 'text-center' : 'text-center md:text-left'}>
        <div
          className={`inline-flex items-baseline gap-2.5 mb-2 ${
            alignCenter ? 'justify-center' : 'justify-center md:justify-start'
          }`}
        >
          <span
            className="text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight"
            style={{ fontFamily: fontPair.headingFont, color: accent }}
          >
            {dateParts.day} / {dateParts.monthShort}
          </span>
          <span
            className="text-xs sm:text-sm uppercase tracking-[0.2em]"
            style={{ color: palette.textMuted }}
          >
            {dateParts.weekday}
          </span>
        </div>

        <h3
          className="text-4xl sm:text-5xl lg:text-6xl font-normal leading-tight mb-3 text-balance"
          style={{ fontFamily: fontPair.scriptFont, color: palette.text }}
        >
          {evt.name}
        </h3>

        <p
          className={`inline-flex items-center gap-2 text-sm sm:text-base font-medium tabular-nums mb-4 ${
            alignCenter ? 'justify-center' : 'justify-center md:justify-start'
          }`}
          style={{ color: accent }}
        >
          <Clock className="w-4 h-4" />
          <span>
            {formatTime12h(evt.time)}
            {evt.endTime ? ` – ${formatTime12h(evt.endTime)}` : ''}
          </span>
        </p>

        {evt.description && (
          <p
            className={`text-sm sm:text-base leading-relaxed mb-4 max-w-lg ${
              alignCenter ? 'mx-auto' : 'mx-auto md:mx-0'
            }`}
            style={{ color: palette.textMuted }}
          >
            {evt.description}
          </p>
        )}

        {mainVenueName && (
          <p
            className={`text-sm sm:text-base font-medium flex items-center gap-2 mb-5 ${
              alignCenter ? 'justify-center' : 'justify-center md:justify-start'
            }`}
            style={{ color: palette.text }}
          >
            <MapPin className="w-4 h-4 shrink-0" style={{ color: accent }} />
            <span>{mainVenueName}</span>
          </p>
        )}

        {hasDressCode && (
          <div
            className={`inline-flex items-center gap-2 text-xs sm:text-sm mb-6 ${
              alignCenter ? 'justify-center' : 'justify-center md:justify-start'
            }`}
            style={{ color: palette.text }}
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
          </div>
        )}

        <div
          className={`flex flex-wrap items-center gap-3 relative ${
            alignCenter ? 'justify-center' : 'justify-center md:justify-start'
          }`}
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
        </div>
      </div>
    );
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
        <p
          className="text-xs uppercase tracking-[0.26em] mb-2"
          style={{ color: palette.accent }}
        >
          Celebrations
        </p>
        <h2
          className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          The Wedding Festivities
        </h2>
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
                className="snap-center shrink-0 w-[88vw] sm:w-[460px] rounded-[2rem] p-6 sm:p-8 flex flex-col items-center justify-between"
                style={{
                  background: `radial-gradient(circle at 50% 25%, ${accent}24 0%, ${palette.bg} 95%)`,
                }}
              >
                <div className="mb-6 w-full">
                  <MehrabArchFrame
                    evt={evt}
                    previewMode={previewMode}
                    onUploadClick={handleUploadTrigger}
                  />
                </div>
                {renderEventDetails(evt, true)}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute left-1/2 top-0 bottom-0 -translate-x-1/2 z-10"
          >
            <div
              className="w-px h-full border-l-2 border-dotted opacity-45"
              style={{ borderColor: palette.accent }}
            />
          </div>

          {events.map((evt, index) => {
            const accent = evt.accentColor || palette.accent;
            const isEven = index % 2 === 0;
            const tintBg = palette.isDark
              ? `radial-gradient(circle at ${isEven ? '25%' : '75%'} 45%, ${accent}32 0%, ${palette.bg} 72%)`
              : `radial-gradient(circle at ${isEven ? '25%' : '75%'} 45%, ${accent}22 0%, ${palette.bg} 72%)`;

            return (
              <article
                key={evt.id}
                className="relative min-h-[90svh] flex items-center py-16 sm:py-24 px-5 sm:px-10"
                style={{ background: tintBg, scrollSnapAlign: 'start' }}
              >
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute left-1/2 top-12 -translate-x-1/2 z-20 w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: palette.bg }}
                >
                  <DiyaMarker color={accent} className="w-8 h-8" />
                </div>

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-center"
                >
                  <div
                    className={`md:col-span-5 ${
                      isEven ? 'md:order-1' : 'md:order-2'
                    }`}
                  >
                    <MehrabArchFrame
                      evt={evt}
                      previewMode={previewMode}
                      onUploadClick={handleUploadTrigger}
                    />
                  </div>

                  <div
                    className={`md:col-span-7 ${
                      isEven ? 'md:order-2' : 'md:order-1'
                    }`}
                  >
                    {renderEventDetails(evt, false)}
                  </div>
                </motion.div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
