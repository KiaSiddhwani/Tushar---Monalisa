/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Lock } from 'lucide-react';
import { AnimationProvider } from './components/animation';
import { Cover } from './components/Cover';
import { EditPanel } from './components/EditPanel';
import { Events } from './components/Events';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { KwikpicPhotos } from './components/KwikpicPhotos';
import { MusicControllerHandle, MusicPlayer } from './components/MusicPlayer';
import { RSVP } from './components/RSVP';
import { ScratchCard } from './components/ScratchCard';
import { StorySection } from './components/StorySection';
import { Venue } from './components/Venue';
import { DEFAULT_INVITATION_DATA } from './data/defaultData';
import { FONT_PAIRS, THEME_PALETTES } from './data/themes';
import { InvitationData } from './types/invitation';
import { formatReadableDate, getOrderedCouple, sanitizeUrl } from './utils/helpers';

const STORAGE_KEY = 'wedding_invitation_data_v2';
const REVEAL_STORAGE_KEY = 'wedding_date_revealed_v2';

function loadInitialData(): InvitationData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INVITATION_DATA;
    const parsed = JSON.parse(raw) as Partial<InvitationData>;
    const savedHeroImage = parsed.couple?.heroImage;
    const upgradedHeroImage =
      !savedHeroImage ||
      savedHeroImage.includes('couple_hero_') ||
      savedHeroImage.includes('Golden_Palace_Wedding_Embrace_132e7807')
        ? DEFAULT_INVITATION_DATA.couple.heroImage
        : savedHeroImage;
    const savedCoverImage = parsed.couple?.coverImage;
    const upgradedCoverImage =
      !savedCoverImage ||
      savedCoverImage.includes('cover-front') ||
      savedCoverImage.includes('Front_Background_41b52a37') ||
      savedCoverImage.includes('Romantic_Sunset_Garden_Portrait_3530816c')
        ? DEFAULT_INVITATION_DATA.couple.coverImage
        : savedCoverImage;
    const savedCoverGreeting = parsed.couple?.coverGreeting;
    const upgradedCoverGreeting =
      !savedCoverGreeting || savedCoverGreeting === 'Shubh Vivah · Wedding Invitation'
        ? DEFAULT_INVITATION_DATA.couple.coverGreeting
        : savedCoverGreeting;
    return {
      couple: {
        ...DEFAULT_INVITATION_DATA.couple,
        ...parsed.couple,
        heroImage: upgradedHeroImage,
        coverImage: upgradedCoverImage,
        coverGreeting: upgradedCoverGreeting,
      },
      wedding: { ...DEFAULT_INVITATION_DATA.wedding, ...parsed.wedding },
      scratchCard: { ...DEFAULT_INVITATION_DATA.scratchCard, ...parsed.scratchCard },
      eventsLayout: parsed.eventsLayout || DEFAULT_INVITATION_DATA.eventsLayout,
      events: Array.isArray(parsed.events)
        ? parsed.events.map((evt) => {
            const defaultEvt = DEFAULT_INVITATION_DATA.events.find((d) => d.id === evt.id);
            const savedEvtImg = evt.imageUrl || '';
            const isLegacyDefaultImg =
              !savedEvtImg ||
              (savedEvtImg.includes('/assets/') &&
                /(haldi|sangeet|barat|reception)/i.test(savedEvtImg) &&
                !savedEvtImg.includes('/assets/aistudio/'));
            return {
              ...evt,
              date:
                (evt.id === 'evt-haldi' || evt.id === 'evt-sangeet') && evt.date === '2027-01-20'
                  ? '2027-01-30'
                  : evt.date,
              dressCode:
                !evt.dressCode ||
                (evt.id === 'evt-haldi' && evt.dressCode === 'All Shades of Pink')
                  ? defaultEvt?.dressCode || ''
                  : evt.dressCode,
              imageUrl: isLegacyDefaultImg && defaultEvt ? defaultEvt.imageUrl : savedEvtImg,
              imagePosition:
                isLegacyDefaultImg && defaultEvt ? defaultEvt.imagePosition : evt.imagePosition,
            };
          })
        : DEFAULT_INVITATION_DATA.events,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_INVITATION_DATA.gallery,
      photos: { ...DEFAULT_INVITATION_DATA.photos, ...parsed.photos },
      gifts: { ...DEFAULT_INVITATION_DATA.gifts, ...parsed.gifts },
      music: { ...DEFAULT_INVITATION_DATA.music, ...parsed.music },
      rsvp: {
        ...DEFAULT_INVITATION_DATA.rsvp,
        ...parsed.rsvp,
        appsScriptUrl: parsed.rsvp?.appsScriptUrl || DEFAULT_INVITATION_DATA.rsvp.appsScriptUrl,
        sheetUrl: parsed.rsvp?.sheetUrl || DEFAULT_INVITATION_DATA.rsvp.sheetUrl,
      },
      theme: { ...DEFAULT_INVITATION_DATA.theme, ...parsed.theme },
      settings: { ...DEFAULT_INVITATION_DATA.settings, ...parsed.settings },
    };
  } catch {
    return DEFAULT_INVITATION_DATA;
  }
}

function loadDateRevealed(): boolean {
  try {
    return localStorage.getItem(REVEAL_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [data, setData] = useState<InvitationData>(loadInitialData);
  const [isOpened, setIsOpened] = useState(false);
  const [dateRevealed, setDateRevealed] = useState<boolean>(loadDateRevealed);
  const [showScratchCard, setShowScratchCard] = useState(false);
  const [petalBurstCount, setPetalBurstCount] = useState(0);
  const [nameRevealActive, setNameRevealActive] = useState(false);
  const [nameRevealKey, setNameRevealKey] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [pinPromptOpen, setPinPromptOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const musicControllerRef = useRef<MusicControllerHandle | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, previewMode: true },
      }));
    } else if (params.get('edit') === '1') {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, previewMode: false },
      }));
      setIsOpened(true);
      setNameRevealActive(true);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setData((prev) => ({
          ...prev,
          settings: { ...prev.settings, previewMode: false },
        }));
        setIsOpened(true);
        setNameRevealActive(true);
        setIsEditOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      setToastMessage('Storage limit reached — try using smaller images or image URLs.');
    }
  }, [data]);

  const ordered = getOrderedCouple(data.couple);
  const effectiveDateVisible = !data.scratchCard.enabled || dateRevealed;

  useEffect(() => {
    const base = `${ordered.label} — Wedding Invitation`;
    document.title = effectiveDateVisible
      ? `${base} · ${formatReadableDate(data.wedding.date)}`
      : base;
  }, [ordered.label, data.wedding.date, effectiveDateVisible]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const palette = THEME_PALETTES[data.theme.presetId] || THEME_PALETTES['royal-maroon'];
  const fontPair = FONT_PAIRS[data.theme.fontPairId] || FONT_PAIRS['playfair-jakarta'];

  const handleOpenInvitation = () => {
    setIsOpened(true);
    setIsMusicPlaying(true);
    setPetalBurstCount((c) => c + 1);
    // Start YouTube/Audio immediately inside user tap gesture
    musicControllerRef.current?.startFromUserGesture();
    if (data.scratchCard.enabled && !dateRevealed) {
      setShowScratchCard(true);
    } else {
      setNameRevealActive(true);
      setNameRevealKey((k) => k + 1);
    }
  };

  const handleScratchComplete = () => {
    setDateRevealed(true);
    setShowScratchCard(false);
    setPetalBurstCount((c) => c + 1);
    setNameRevealActive(true);
    setNameRevealKey((k) => k + 1);
    try {
      localStorage.setItem(REVEAL_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayScratchCard = () => {
    setDateRevealed(false);
    try {
      localStorage.removeItem(REVEAL_STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsOpened(true);
    setIsEditOpen(false);
    setShowScratchCard(true);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === data.settings.editPin.trim()) {
      setPinPromptOpen(false);
      setIsEditOpen(true);
    } else {
      setPinError(true);
    }
  };

  const handleManualSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      showToast('Could not save to browser storage — try exporting JSON backup.');
    }
  };

  const handleReset = () => {
    setData(DEFAULT_INVITATION_DATA);
    setDateRevealed(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(REVEAL_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('Invitation reset to default details.');
  };

  const handleEnablePreviewMode = () => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, previewMode: true },
    }));
    setIsEditOpen(false);
    showToast('Preview Mode enabled. Press Ctrl+Shift+E or add ?edit=1 to edit again.');
  };

  const handleUpdateEventImage = (eventId: string, imageUrl: string) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, imageUrl } : e)),
    }));
  };

  const safeCustomBg = sanitizeUrl(data.theme.backgroundImageUrl);
  const pageBackgroundStyle: React.CSSProperties = {
    backgroundColor: palette.bg,
    color: palette.text,
    fontFamily: fontPair.bodyFont,
  };

  if (data.theme.backgroundStyle === 'gradient') {
    pageBackgroundStyle.backgroundImage = `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSecondary} 50%, ${palette.bg} 100%)`;
  } else if (data.theme.backgroundStyle === 'custom-image' && safeCustomBg) {
    pageBackgroundStyle.backgroundImage = `linear-gradient(${
      palette.isDark ? 'rgba(14,21,37,0.82)' : 'rgba(251,248,243,0.84)'
    }, ${
      palette.isDark ? 'rgba(14,21,37,0.88)' : 'rgba(251,248,243,0.88)'
    }), url(${safeCustomBg})`;
    pageBackgroundStyle.backgroundSize = 'cover';
    pageBackgroundStyle.backgroundAttachment = 'fixed';
    pageBackgroundStyle.backgroundPosition = 'center';
  }

  return (
    <AnimationProvider>
      <div className="min-h-screen relative" style={pageBackgroundStyle}>
      {data.theme.backgroundStyle === 'pattern' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-[0.045]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='96' height='96' viewBox='0 0 96 96' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='${encodeURIComponent(
              palette.accent
            )}' stroke-width='1'%3E%3Ccircle cx='48' cy='48' r='26'/%3E%3Ccircle cx='48' cy='48' r='10'/%3E%3Cpath d='M48 6 C54 18 54 24 48 30 C42 24 42 18 48 6 Z M48 90 C54 78 54 72 48 66 C42 72 42 78 48 90 Z M6 48 C18 42 24 42 30 48 C24 54 18 54 6 48 Z M90 48 C78 42 72 42 66 48 C72 54 78 54 90 48 Z'/%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* 1. Opening Cover Screen */}
      <AnimatePresence>
        {!isOpened && (
          <Cover
            firstName={ordered.firstName}
            secondName={ordered.secondName}
            initials={ordered.initials}
            coverGreeting={data.couple.coverGreeting}
            coverImage={data.couple.coverImage}
            city={data.wedding.city}
            palette={palette}
            fontPair={fontPair}
            onOpen={handleOpenInvitation}
          />
        )}
      </AnimatePresence>

      {/* 1.5 Scratch Card to Reveal Wedding Date */}
      <AnimatePresence>
        {isOpened && showScratchCard && (
          <ScratchCard
            weddingDate={data.wedding.date}
            weddingTime={data.wedding.time}
            celebrationStartNote={data.wedding.celebrationStartNote}
            city={data.wedding.city}
            coupleLabel={ordered.label}
            config={data.scratchCard}
            palette={palette}
            fontPair={fontPair}
            musicEnabled={isMusicPlaying}
            onComplete={handleScratchComplete}
          />
        )}
      </AnimatePresence>

      {/* Main Single-Page Immersive Invitation */}
      <main className="relative z-10">
        {/* 2. Hero */}
        <Hero
          couple={data.couple}
          wedding={data.wedding}
          petalsEnabled={data.theme.petalsEnabled && isOpened}
          isDateRevealed={effectiveDateVisible}
          onReplayScratchCard={handleReplayScratchCard}
          burstTrigger={petalBurstCount}
          nameRevealActive={nameRevealActive}
          nameRevealKey={nameRevealKey}
          palette={palette}
          fontPair={fontPair}
        />

        {/* 3. Formal Invitation & Blessings */}
        <StorySection
          couple={data.couple}
          wedding={data.wedding}
          palette={palette}
          fontPair={fontPair}
        />

        {/* 4. Events (Haldi, Sangeet, Baraat, Reception) */}
        <Events
          events={data.events}
          eventsLayout={data.eventsLayout}
          coupleLabel={ordered.label}
          mainVenueName={data.wedding.mainVenueName}
          mainVenueAddress={data.wedding.mainVenueAddress}
          previewMode={data.settings.previewMode}
          onUpdateEventImage={handleUpdateEventImage}
          palette={palette}
          fontPair={fontPair}
        />

        {/* 5. Single Venue & Map */}
        <Venue wedding={data.wedding} palette={palette} fontPair={fontPair} />

        {/* 6. Get Your Photos & Videos (Kwikpic) */}
        <KwikpicPhotos photos={data.photos} palette={palette} fontPair={fontPair} />

        {/* 7. RSVP Form */}
        <RSVP
          rsvp={data.rsvp}
          events={data.events}
          coupleLabel={ordered.label}
          palette={palette}
          fontPair={fontPair}
        />
      </main>

      {/* 10. Footer with H2O Events & InviteVid logos */}
      <div className="relative z-10">
        <Footer
          couple={data.couple}
          wedding={data.wedding}
          isDateRevealed={effectiveDateVisible}
          palette={palette}
          fontPair={fontPair}
        />
      </div>

      {/* Hidden YouTube Player + Floating Toggle */}
      <MusicPlayer
        music={data.music}
        isPlaying={isMusicPlaying}
        onToggle={() => setIsMusicPlaying((prev) => !prev)}
        palette={palette}
        visible={isOpened}
        controllerRef={musicControllerRef}
      />

      <AnimatePresence>
        {pinPromptOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <form
              onSubmit={handlePinSubmit}
              className="w-full max-w-xs rounded-2xl bg-white text-stone-900 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2 text-stone-900 font-semibold">
                <Lock className="w-4 h-4 text-amber-800" />
                <span>Enter Edit PIN</span>
              </div>
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="PIN"
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-amber-800"
              />
              {pinError && <p className="text-xs text-red-600">Incorrect PIN. Please try again.</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPinPromptOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-medium cursor-pointer"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        )}
      </AnimatePresence>

      <EditPanel
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        data={data}
        onChange={setData}
        onSave={handleManualSave}
        onReset={handleReset}
        onEnablePreviewMode={handleEnablePreviewMode}
        onReplayScratchCard={handleReplayScratchCard}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] px-4 py-3 rounded-xl bg-stone-900 text-white text-xs text-center shadow-xl"
        >
          {toastMessage}
        </div>
      )}
      </div>
    </AnimationProvider>
  );
}
