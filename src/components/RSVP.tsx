import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Check, Loader2, Minus, Plus, Send } from 'lucide-react';
import { ThemePalette, FontPair } from '../data/themes';
import { InvitationData, WeddingEvent } from '../types/invitation';
import { formatShortDate, sanitizeUrl } from '../utils/helpers';
import { GlowSpaceText, LotusBloom, useSafeReveal, useWeddingAnimation } from './animation';
import { FloralCluster, GoldDivider, MarigoldToran } from './Ornaments';

interface RSVPProps {
  rsvp: InvitationData['rsvp'];
  events: WeddingEvent[];
  coupleLabel: string;
  palette: ThemePalette;
  fontPair: FontPair;
}

const PetalBurstCelebration: React.FC<{ accent: string; primary: string }> = ({
  accent,
  primary,
}) => {
  const { canAmbient, isOff, prefersReducedMotion } = useWeddingAnimation();
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <div className="relative w-28 h-28 mx-auto mb-5 flex items-center justify-center" aria-hidden="true">
      {canAmbient &&
        !isOff &&
        !prefersReducedMotion &&
        petals.map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          return (
            <motion.span
              key={`burst-${angle}`}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{
                x: Math.cos(rad) * 58,
                y: Math.sin(rad) * 58,
                opacity: 0,
                scale: 1.1,
              }}
              transition={{ duration: 1.1, ease: 'easeOut', delay: i * 0.03 }}
              className="absolute w-3 h-3 rounded-full"
              style={{ backgroundColor: i % 2 === 0 ? accent : '#F59E0B' }}
            />
          );
        })}

      <motion.svg
        viewBox="0 0 100 100"
        className="w-20 h-20"
        initial={prefersReducedMotion ? false : { scale: 0.5, rotate: -25, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        {petals.map((angle, i) => (
          <motion.ellipse
            key={angle}
            cx="50"
            cy="24"
            rx="9"
            ry="18"
            fill={i % 2 === 0 ? accent : primary}
            fillOpacity={0.85}
            transform={`rotate(${angle} 50 50)`}
            initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.85 }}
            transition={{ delay: 0.04 * i, duration: 0.45 }}
          />
        ))}
        <circle cx="50" cy="50" r="11" fill="#FDE68A" />
      </motion.svg>
    </div>
  );
};

export const RSVP: React.FC<RSVPProps> = ({
  rsvp,
  events,
  coupleLabel,
  palette,
  fontPair,
}) => {
  const { canReveal, canAmbient, isOff, prefersReducedMotion, isMobileViewport } =
    useWeddingAnimation();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const { isRevealed, isForced } = useSafeReveal(contentRef);
  const [name, setName] = useState('');

  const successFlowers = useMemo(() => {
    const count = isMobileViewport ? 12 : 18;
    const colors = [palette.accent, '#F59E0B', palette.primary, '#FB7185'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: 6 + ((i * 88) / Math.max(1, count - 1)),
      delay: (i % 5) * 0.11,
      drift: ((i % 3) - 1) * 24,
      color: colors[i % colors.length],
    }));
  }, [isMobileViewport, palette.accent, palette.primary]);
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState<'Yes' | 'No'>('Yes');
  const [guests, setGuests] = useState<number>(2);
  const [guestsText, setGuestsText] = useState<string>('2');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(() =>
    events.map((e) => e.name)
  );
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedLocallyOnly, setSavedLocallyOnly] = useState(false);

  const toggleEvent = (eventName: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventName) ? prev.filter((item) => item !== eventName) : [...prev, eventName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      setStatus('error');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Please enter your phone number so the family can reach you.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');
    setSavedLocallyOnly(false);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      attending,
      guests: attending === 'Yes' ? Math.max(1, guests) : 0,
      events: attending === 'Yes' && rsvp.showEventCheckboxes ? selectedEvents : [],
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };

    const scriptUrl = sanitizeUrl(rsvp.appsScriptUrl);

    if (!scriptUrl) {
      try {
        const existing = JSON.parse(localStorage.getItem('wedding_rsvp_preview_log') || '[]');
        existing.push(payload);
        localStorage.setItem('wedding_rsvp_preview_log', JSON.stringify(existing));
      } catch {
        // ignore storage quota
      }
      setSavedLocallyOnly(true);
      setStatus('success');
      return;
    }

    try {
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok && res.type !== 'opaque') {
        throw new Error(`Server returned ${res.status}`);
      }

      if (res.type !== 'opaque') {
        const resData = (await res.json().catch(() => null)) as {
          status?: string;
          message?: string;
        } | null;
        if (resData?.status === 'error') {
          setErrorMsg(resData.message || 'Could not save your RSVP to the Google Sheet.');
          setStatus('error');
          return;
        }
      }

      setStatus('success');
    } catch {
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload),
        });
        setStatus('success');
      } catch {
        setErrorMsg(
          'Could not submit your RSVP right now. Please check your internet connection or try again.'
        );
        setStatus('error');
      }
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setAttending('Yes');
    setGuests(2);
    setGuestsText('2');
    setSelectedEvents(events.map((e) => e.name));
    setMessage('');
    setStatus('idle');
    setErrorMsg('');
  };

  return (
    <section
      id="rsvp"
      className="scene-section relative overflow-hidden flex flex-col justify-center py-20 sm:py-28 px-5 sm:px-8"
      style={{
        background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 55%, ${palette.bg} 100%)`,
      }}
    >
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-40 sm:h-40 absolute top-0 right-0 rotate-90 pointer-events-none opacity-65"
      />

      <motion.div
        ref={contentRef}
        initial={isOff || isForced ? false : { opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
        animate={isRevealed || isForced ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl mx-auto w-full"
        style={isForced || isOff ? { opacity: 1, transform: 'none' } : undefined}
      >
        <div className="text-center mb-10">
          <GlowSpaceText
            as="p"
            className="text-xs uppercase tracking-[0.26em] mb-2"
            finalLetterSpacing="0.26em"
            style={{ color: palette.accent }}
          >
            Kindly Respond
          </GlowSpaceText>
          <GlowSpaceText
            as="h2"
            delay={0.08}
            className="text-4xl sm:text-5xl font-medium tracking-tight text-balance"
            style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
          >
            RSVP
          </GlowSpaceText>
          <GoldDivider color={palette.accent} />
          <p className="text-sm sm:text-base mt-3" style={{ color: palette.textMuted }}>
            {rsvp.confirmationNote}
            {rsvp.deadlineDate && (
              <span className="block mt-1 font-medium" style={{ color: palette.text }}>
                Please respond by {formatShortDate(rsvp.deadlineDate)}
              </span>
            )}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div
              key="success"
              initial={isOff ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative overflow-hidden text-center py-10 px-4 rounded-3xl"
            >
              {/* Garland drop from top */}
              {canReveal && !isOff && !prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 right-0"
                  initial={{ y: -68, opacity: 0 }}
                  animate={{ y: 0, opacity: 0.95 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MarigoldToran goldColor={palette.accent} />
                </motion.div>
              )}

              {/* Celebration flower shower */}
              {canAmbient && !prefersReducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  {successFlowers.map((fl) => (
                    <motion.span
                      key={fl.id}
                      className="absolute -top-4 w-2.5 h-3.5 rounded-full"
                      style={{
                        left: `${fl.left}%`,
                        backgroundColor: fl.color,
                        borderRadius: '60% 40% 70% 30%',
                      }}
                      initial={{ y: 0, x: 0, opacity: 0, rotate: 0 }}
                      animate={{
                        y: 360,
                        x: fl.drift,
                        opacity: [0, 0.85, 0],
                        rotate: 220,
                      }}
                      transition={{ duration: 2.2, delay: fl.delay, ease: 'easeIn' }}
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10 pt-8">
                <PetalBurstCelebration accent={palette.accent} primary={palette.primary} />
                {(() => {
                  const thankYouText =
                    attending === 'Yes'
                      ? `We can't wait to celebrate with you, ${name}!`
                      : `Thank you for your warm wishes, ${name}`;
                  return (
                    <h3
                      className="text-3xl sm:text-4xl font-normal mb-2"
                      style={{ fontFamily: fontPair.scriptFont, color: palette.primary }}
                    >
                      {canReveal && !isOff && !prefersReducedMotion ? (
                        <span aria-label={thankYouText}>
                          {thankYouText.split('').map((ch, idx) => (
                            <motion.span
                              key={idx}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.14, delay: 0.25 + idx * 0.022 }}
                            >
                              {ch}
                            </motion.span>
                          ))}
                        </span>
                      ) : (
                        thankYouText
                      )}
                    </h3>
                  );
                })()}
                <p className="text-sm sm:text-base max-w-md mx-auto mb-6" style={{ color: palette.textMuted }}>
                  {attending === 'Yes'
                    ? `Your RSVP for ${guests} ${guests === 1 ? 'guest' : 'guests'} has been recorded with love from ${coupleLabel}.`
                    : 'You will be warmly remembered and missed at the celebrations.'}
                </p>
              </div>

              {savedLocallyOnly && (
                <p
                  className="text-xs max-w-md mx-auto mb-6 px-4 py-2.5 rounded-full"
                  style={{
                    backgroundColor: palette.accentSoft,
                    color: palette.textMuted,
                  }}
                >
                  Preview mode: Add your Apps Script URL in Edit → RSVP &amp; Sheet for live Google
                  Sheet sync.
                </p>
              )}

              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: palette.accentSoft,
                  color: palette.text,
                }}
              >
                Submit Another Response
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8"
            >
              {status === 'error' && errorMsg && (
                <div
                  role="alert"
                  className="flex items-center justify-center gap-2 p-3 rounded-full text-sm"
                  style={{
                    backgroundColor: 'rgba(185, 28, 28, 0.1)',
                    color: palette.isDark ? '#FCA5A5' : '#991B1B',
                  }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {/* Underline input with floating-style label */}
                <div className="relative">
                  <label
                    htmlFor="rsvp-name"
                    className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-1"
                    style={{ color: palette.accent }}
                  >
                    Full Name *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya & Rohan Verma"
                    className="w-full min-h-[44px] py-2 bg-transparent border-b-2 text-base outline-none transition-colors placeholder:opacity-45"
                    style={{
                      color: palette.text,
                      borderColor: palette.border,
                    }}
                  />
                </div>

                <div className="relative">
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-1"
                    style={{ color: palette.accent }}
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full min-h-[44px] py-2 bg-transparent border-b-2 text-base outline-none transition-colors placeholder:opacity-45"
                    style={{
                      color: palette.text,
                      borderColor: palette.border,
                    }}
                  />
                </div>
              </div>

              {/* Attending & Guest Count */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-end">
                <div>
                  <span
                    className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-2.5"
                    style={{ color: palette.accent }}
                  >
                    Will you attend?
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {(['Yes', 'No'] as const).map((choice) => {
                      const active = attending === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setAttending(choice)}
                          className="min-h-[44px] px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer"
                          style={{
                            backgroundColor: active ? palette.primary : palette.accentSoft,
                            color: active ? palette.primaryText : palette.text,
                          }}
                        >
                          {choice === 'Yes' ? 'Joyfully Accepts' : 'Regretfully Declines'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {attending === 'Yes' && (
                  <div>
                    <label
                      htmlFor="rsvp-guests"
                      className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-2.5"
                      style={{ color: palette.accent }}
                    >
                      Number of Guests
                    </label>
                    <div
                      className="inline-flex items-center rounded-full p-1 gap-1"
                      style={{
                        backgroundColor: palette.accentSoft,
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Decrease number of guests"
                        disabled={guests <= 1}
                        onClick={() => {
                          const next = Math.max(1, guests - 1);
                          setGuests(next);
                          setGuestsText(String(next));
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: palette.bg,
                          color: palette.text,
                        }}
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <input
                        id="rsvp-guests"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        aria-label="Number of Guests"
                        value={guestsText}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '');
                          setGuestsText(raw);
                          if (raw !== '') {
                            setGuests(Math.min(20, Math.max(1, Number(raw))));
                          }
                        }}
                        onBlur={() => {
                          const clamped = Math.min(20, Math.max(1, Number(guestsText) || 1));
                          setGuests(clamped);
                          setGuestsText(String(clamped));
                        }}
                        className="w-12 min-h-[40px] bg-transparent text-center text-base font-medium tabular-nums outline-none"
                        style={{ color: palette.text }}
                      />

                      <button
                        type="button"
                        aria-label="Increase number of guests"
                        disabled={guests >= 20}
                        onClick={() => {
                          const next = Math.min(20, guests + 1);
                          setGuests(next);
                          setGuestsText(String(next));
                        }}
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-opacity disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: palette.bg,
                          color: palette.text,
                        }}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Pill-shaped choice chips for events */}
              {attending === 'Yes' && rsvp.showEventCheckboxes && events.length > 0 && (
                <div>
                  <span
                    className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-3"
                    style={{ color: palette.accent }}
                  >
                    Events You&apos;ll Attend
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {events.map((evt) => {
                      const checked = selectedEvents.includes(evt.name);
                      return (
                        <button
                          key={evt.id}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => toggleEvent(evt.name)}
                          className="min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer"
                          style={{
                            backgroundColor: checked ? palette.primary : palette.accentSoft,
                            color: checked ? palette.primaryText : palette.text,
                          }}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                          <span>{evt.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-[11px] font-medium uppercase tracking-[0.2em] mb-1"
                  style={{ color: palette.accent }}
                >
                  Blessings or Dietary Note (Optional)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a warm wish for the couple..."
                  className="w-full py-2 bg-transparent border-b-2 text-base outline-none resize-y placeholder:opacity-45"
                  style={{
                    color: palette.text,
                    borderColor: palette.border,
                  }}
                />
              </div>

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="min-h-[50px] px-10 py-3 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 shadow-lg transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  style={{
                    backgroundColor: palette.primary,
                    color: palette.primaryText,
                  }}
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending RSVP...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Confirm RSVP</span>
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <LotusBloom color={palette.accent} className="mt-10" />
      </motion.div>
    </section>
  );
};
