import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Heart,
  Image as ImageIcon,
  Lock,
  Music,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../data/appsScriptTemplate';
import { EVENT_COLOR_PRESETS, FONT_PAIRS, THEME_PALETTES } from '../data/themes';
import {
  BackgroundStyle,
  EventIconName,
  EventsLayoutMode,
  FoilColorId,
  FontPairId,
  HostSide,
  ImagePosition,
  InvitationData,
  ThemeId,
  WeddingEvent,
} from '../types/invitation';
import {
  audioFileToDataUrl,
  extractYouTubeVideoId,
  fileToCompressedDataUrl,
  sanitizeUrl,
} from '../utils/helpers';
import { AnimationLevel, useWeddingAnimation } from './animation';

type TabId =
  | 'couple'
  | 'details'
  | 'events'
  | 'theme'
  | 'images'
  | 'photos'
  | 'gifts'
  | 'music'
  | 'rsvp'
  | 'backup';

interface EditPanelProps {
  isOpen: boolean;
  onClose: () => void;
  data: InvitationData;
  onChange: (next: InvitationData) => void;
  onSave: () => void;
  onReset: () => void;
  onEnablePreviewMode: () => void;
  onReplayScratchCard: () => void;
}

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'couple', label: 'Couple', icon: <Heart className="w-4 h-4" /> },
  { id: 'details', label: 'Details', icon: <FileText className="w-4 h-4" /> },
  { id: 'events', label: 'Events', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'theme', label: 'Theme', icon: <Palette className="w-4 h-4" /> },
  { id: 'images', label: 'Images', icon: <ImageIcon className="w-4 h-4" /> },
  { id: 'photos', label: 'Photos & Videos', icon: <Camera className="w-4 h-4" /> },
  { id: 'gifts', label: 'Gifts', icon: <Gift className="w-4 h-4" /> },
  { id: 'music', label: 'Music', icon: <Music className="w-4 h-4" /> },
  { id: 'rsvp', label: 'RSVP & Sheet', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'backup', label: 'Settings', icon: <Sliders className="w-4 h-4" /> },
];

const FOIL_CHOICES: { id: FoilColorId; label: string; swatch: string }[] = [
  { id: 'gold', label: 'Gold', swatch: 'linear-gradient(135deg, #B4832C, #F2D27A)' },
  { id: 'rose-gold', label: 'Rose Gold', swatch: 'linear-gradient(135deg, #B97A73, #F1C5BE)' },
  { id: 'silver', label: 'Silver', swatch: 'linear-gradient(135deg, #9CA3AF, #E5E7EB)' },
  { id: 'maroon', label: 'Maroon', swatch: 'linear-gradient(135deg, #5C1425, #8C2840)' },
];

const inputClass =
  'w-full min-h-[42px] px-3 py-2 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:outline-none focus:border-amber-700';
const labelClass = 'block text-xs font-medium text-stone-600 mb-1';

export const EditPanel: React.FC<EditPanelProps> = ({
  isOpen,
  onClose,
  data,
  onChange,
  onSave,
  onReset,
  onEnablePreviewMode,
  onReplayScratchCard,
}) => {
  const { animationLevel, setAnimationLevel, invocationText, setInvocationText } =
    useWeddingAnimation();
  const [activeTab, setActiveTab] = useState<TabId>('couple');
  const [expandedEventId, setExpandedEventId] = useState<string | null>(
    data.events[0]?.id ?? null
  );
  const [scratchAccordionOpen, setScratchAccordionOpen] = useState(true);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const updateCouple = (patch: Partial<InvitationData['couple']>) =>
    onChange({ ...data, couple: { ...data.couple, ...patch } });

  const updateWedding = (patch: Partial<InvitationData['wedding']>) =>
    onChange({ ...data, wedding: { ...data.wedding, ...patch } });

  const updateScratchCard = (patch: Partial<InvitationData['scratchCard']>) =>
    onChange({ ...data, scratchCard: { ...data.scratchCard, ...patch } });

  const updateTheme = (patch: Partial<InvitationData['theme']>) =>
    onChange({ ...data, theme: { ...data.theme, ...patch } });

  const updatePhotos = (patch: Partial<InvitationData['photos']>) =>
    onChange({ ...data, photos: { ...data.photos, ...patch } });

  const updateGifts = (patch: Partial<InvitationData['gifts']>) =>
    onChange({ ...data, gifts: { ...data.gifts, ...patch } });

  const updateMusic = (patch: Partial<InvitationData['music']>) =>
    onChange({ ...data, music: { ...data.music, ...patch } });

  const updateRsvp = (patch: Partial<InvitationData['rsvp']>) =>
    onChange({ ...data, rsvp: { ...data.rsvp, ...patch } });

  const updateSettings = (patch: Partial<InvitationData['settings']>) =>
    onChange({ ...data, settings: { ...data.settings, ...patch } });

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void,
    preserveTransparency = false
  ) => {
    if (!file) return;
    setUploadError('');
    try {
      const dataUrl = await fileToCompressedDataUrl(file, {
        maxWidth: 1200,
        quality: 0.8,
        preserveTransparency,
      });
      onDone(dataUrl);
    } catch {
      setUploadError('Could not process that image. Please try another file.');
    }
  };

  const handleAudioUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    if (file.size > 4 * 1024 * 1024) {
      setUploadError(
        'Audio file is larger than 4 MB and may exceed browser storage. Consider pasting an MP3 URL instead.'
      );
    }
    try {
      const url = await audioFileToDataUrl(file);
      updateMusic({
        mode: 'upload',
        uploadedAudioDataUrl: url,
        trackTitle: file.name.replace(/\.[^/.]+$/, ''),
      });
    } catch {
      setUploadError('Could not read audio file.');
    }
  };

  const handleAddEvent = () => {
    const newEvt: WeddingEvent = {
      id: `evt-${Date.now()}`,
      name: 'New Ceremony',
      date: data.wedding.date,
      time: '17:00',
      endTime: '20:00',
      description: 'Join us for blessings, music, and celebration.',
      dressCode: '',
      accentColor: '#B48332',
      iconName: 'sparkles',
      imageUrl: '',
      imagePosition: 'center',
    };
    onChange({ ...data, events: [...data.events, newEvt] });
    setExpandedEventId(newEvt.id);
  };

  const handleUpdateEvent = (id: string, patch: Partial<WeddingEvent>) => {
    onChange({
      ...data,
      events: data.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const handleRemoveEvent = (id: string) => {
    onChange({
      ...data,
      events: data.events.filter((e) => e.id !== id),
    });
  };

  const handleMoveEvent = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= data.events.length) return;
    const copy = [...data.events];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, item);
    onChange({ ...data, events: copy });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.couple.groomName}-${data.couple.brideName}-invitation.json`
      .toLowerCase()
      .replace(/[^a-z0-9.-]+/g, '-');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.couple || !parsed.wedding || !Array.isArray(parsed.events)) {
          throw new Error('Invalid format');
        }
        onChange(parsed);
      } catch {
        setUploadError('Invalid JSON settings file.');
      }
    };
    reader.readAsText(file);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleSaveClick = () => {
    onSave();
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 1800);
  };

  const ytPreviewId = extractYouTubeVideoId(data.music.youtubeUrl);
  const safeHostSheetUrl = sanitizeUrl(data.rsvp.sheetUrl);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ y: '100%', x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            aria-label="Customize Invitation"
            className="fixed bottom-0 left-0 right-0 sm:left-auto sm:top-0 sm:bottom-0 sm:w-full sm:max-w-xl z-50 bg-[#FAF8F5] text-stone-900 rounded-t-3xl sm:rounded-none sm:rounded-l-2xl shadow-2xl flex flex-col max-h-[88vh] sm:max-h-screen border-t sm:border-t-0 sm:border-l border-stone-200"
          >
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
              <span className="w-10 h-1.5 rounded-full bg-stone-300" />
            </div>

            <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-stone-900">Customize Invitation</h2>
                <p className="text-xs text-stone-500">Live preview updates automatically</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveClick}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-stone-900 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-800 cursor-pointer"
                >
                  {saveFeedback ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saveFeedback ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close edit panel"
                  className="w-9 h-9 rounded-full border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3 py-2 border-b border-stone-200 flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0 bg-white">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-900 text-white'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {uploadError && (
              <div className="mx-5 mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {uploadError}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
              {/* 1. COUPLE TAB */}
              {activeTab === 'couple' && (
                <div className="space-y-4">
                  {/* Host Side Toggle */}
                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-2">
                    <label className="block text-xs font-medium text-stone-700">
                      Invitation Hosted By
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'groom', label: "Groom's Family (Tushar & Monalisa)" },
                          { id: 'bride', label: "Bride's Family (Monalisa & Tushar)" },
                        ] as { id: HostSide; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateCouple({ hostSide: opt.id })}
                          className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            data.couple.hostSide === opt.id
                              ? 'border-amber-800 bg-amber-900 text-white'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Groom Name</label>
                      <input
                        type="text"
                        value={data.couple.groomName}
                        onChange={(e) => updateCouple({ groomName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Bride Name</label>
                      <input
                        type="text"
                        value={data.couple.brideName}
                        onChange={(e) => updateCouple({ brideName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Groom&apos;s Parents</label>
                    <input
                      type="text"
                      value={data.couple.groomParents}
                      onChange={(e) => updateCouple({ groomParents: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Bride&apos;s Parents</label>
                    <input
                      type="text"
                      value={data.couple.brideParents}
                      onChange={(e) => updateCouple({ brideParents: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Hero Tagline</label>
                    <input
                      type="text"
                      value={data.couple.tagline}
                      onChange={(e) => updateCouple({ tagline: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Cover Screen Greeting</label>
                      <input
                        type="text"
                        value={data.couple.coverGreeting}
                        onChange={(e) => updateCouple({ coverGreeting: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Wedding Hashtag</label>
                      <input
                        type="text"
                        value={data.couple.hashtag}
                        onChange={(e) => updateCouple({ hashtag: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Cover Background Image</label>
                    <div className="flex items-center gap-3">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-stone-50 shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], (url) =>
                              updateCouple({ coverImage: url })
                            )
                          }
                        />
                      </label>
                      <input
                        type="url"
                        value={data.couple.coverImage.startsWith('data:') ? '' : data.couple.coverImage}
                        onChange={(e) => updateCouple({ coverImage: e.target.value })}
                        placeholder="Or paste cover image URL..."
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Hero Couple Photo (Full-Screen Backdrop)</label>
                    <div className="flex items-center gap-3">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:bg-stone-50 shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], (url) =>
                              updateCouple({ heroImage: url })
                            )
                          }
                        />
                      </label>
                      <input
                        type="url"
                        value={data.couple.heroImage.startsWith('data:') ? '' : data.couple.heroImage}
                        onChange={(e) => updateCouple({ heroImage: e.target.value })}
                        placeholder="Or paste image URL..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 2. WEDDING DETAILS & SCRATCH CARD ACCORDION TAB */}
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Wedding Date (for Scratch &amp; Countdown)</label>
                      <input
                        type="date"
                        value={data.wedding.date}
                        onChange={(e) => updateWedding({ date: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Wedding Time</label>
                      <input
                        type="time"
                        value={data.wedding.time}
                        onChange={(e) => updateWedding({ time: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Celebration Start Note (under date)</label>
                    <input
                      type="text"
                      value={data.wedding.celebrationStartNote}
                      onChange={(e) => updateWedding({ celebrationStartNote: e.target.value })}
                      placeholder="Celebrations begin 20 January 2027"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>City &amp; State</label>
                    <input
                      type="text"
                      value={data.wedding.city}
                      onChange={(e) => updateWedding({ city: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Welcome Heading</label>
                    <input
                      type="text"
                      value={data.wedding.welcomeHeading}
                      onChange={(e) => updateWedding({ welcomeHeading: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Auspicious Invocation (Above Kalash)</label>
                    <input
                      type="text"
                      value={invocationText}
                      onChange={(e) => setInvocationText(e.target.value)}
                      placeholder="Shree Ganeshaya Namah"
                      className={inputClass}
                    />
                  </div>

                  {/* Scratch Card Accordion */}
                  <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setScratchAccordionOpen(!scratchAccordionOpen)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left bg-stone-50 hover:bg-stone-100 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium text-stone-900">
                        <Sparkles className="w-4 h-4 text-amber-700" />
                        <span>Scratch Card</span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-stone-500 transition-transform ${
                          scratchAccordionOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {scratchAccordionOpen && (
                      <div className="p-4 space-y-3 border-t border-stone-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-stone-900">
                              Enable Date Reveal Scratch Card
                            </p>
                            <p className="text-xs text-stone-500">
                              Hides wedding date until guest scratches foil
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={data.scratchCard.enabled}
                            onClick={() =>
                              updateScratchCard({ enabled: !data.scratchCard.enabled })
                            }
                            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                              data.scratchCard.enabled ? 'bg-amber-800' : 'bg-stone-300'
                            }`}
                          >
                            <span
                              className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                                data.scratchCard.enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        <div>
                          <label className={labelClass}>Foil Colour</label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {FOIL_CHOICES.map((fc) => (
                              <button
                                key={fc.id}
                                type="button"
                                onClick={() => updateScratchCard({ foilColor: fc.id })}
                                className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer ${
                                  data.scratchCard.foilColor === fc.id
                                    ? 'border-amber-800 bg-amber-50 text-stone-900'
                                    : 'border-stone-200 bg-white text-stone-700'
                                }`}
                              >
                                <span
                                  className="w-4 h-4 rounded-full shrink-0 border border-stone-300"
                                  style={{ background: fc.swatch }}
                                />
                                <span>{fc.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>Scratch Foil Prompt Text</label>
                          <input
                            type="text"
                            value={data.scratchCard.promptText}
                            onChange={(e) => updateScratchCard({ promptText: e.target.value })}
                            placeholder="Scratch to reveal the date ✨"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Message After Reveal</label>
                          <input
                            type="text"
                            value={data.scratchCard.revealMessage}
                            onChange={(e) => updateScratchCard({ revealMessage: e.target.value })}
                            placeholder="Save the date!"
                            className={inputClass}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={onReplayScratchCard}
                          className="w-full min-h-[40px] px-4 py-2 rounded-lg border border-amber-700/40 bg-amber-50 text-amber-950 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-amber-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Replay Scratch Card</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Single Venue Section */}
                  <div className="pt-3 border-t border-stone-200 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Venue &amp; Map (All Events)
                    </h3>
                    <div>
                      <label className={labelClass}>Venue Name</label>
                      <input
                        type="text"
                        value={data.wedding.mainVenueName}
                        onChange={(e) => updateWedding({ mainVenueName: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Full Address</label>
                      <input
                        type="text"
                        value={data.wedding.mainVenueAddress}
                        onChange={(e) => updateWedding({ mainVenueAddress: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Google Maps Link</label>
                      <input
                        type="url"
                        value={data.wedding.mainVenueMapsLink}
                        onChange={(e) => updateWedding({ mainVenueMapsLink: e.target.value })}
                        placeholder="https://www.google.com/maps/search/?api=1&query=..."
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. EVENTS TAB (no per-event venue/address/maps) */}
              {activeTab === 'events' && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl border border-stone-200 bg-white space-y-2">
                    <label className="block text-xs font-medium text-stone-700">
                      Events Layout Style
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'scenes', label: 'Scenes (scroll)' },
                          { id: 'carousel', label: 'Swipe carousel' },
                        ] as { id: EventsLayoutMode; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ ...data, eventsLayout: opt.id })}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            data.eventsLayout === opt.id
                              ? 'border-amber-800 bg-amber-900 text-white'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-stone-600">
                      {data.events.length} {data.events.length === 1 ? 'event' : 'events'} configured
                    </p>
                    <button
                      type="button"
                      onClick={handleAddEvent}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-amber-900 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Event</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.events.map((evt, idx) => {
                      const isExpanded = expandedEventId === evt.id;
                      return (
                        <div
                          key={evt.id}
                          className="rounded-xl border border-stone-200 bg-white overflow-hidden"
                        >
                          <div className="px-4 py-3 flex items-center justify-between gap-2 bg-stone-50">
                            <button
                              type="button"
                              onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                              className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0"
                                style={{ backgroundColor: evt.accentColor }}
                              />
                              <span className="text-sm font-medium text-stone-900 truncate">
                                {evt.name || 'Untitled Event'}
                              </span>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveEvent(idx, -1)}
                                aria-label="Move event up"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === data.events.length - 1}
                                onClick={() => handleMoveEvent(idx, 1)}
                                aria-label="Move event down"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveEvent(evt.id)}
                                aria-label="Delete event"
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 space-y-3 border-t border-stone-200">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className={labelClass}>Event Name</label>
                                  <input
                                    type="text"
                                    value={evt.name}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { name: e.target.value })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Icon</label>
                                  <select
                                    value={evt.iconName || 'sparkles'}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, {
                                        iconName: e.target.value as EventIconName,
                                      })
                                    }
                                    className={inputClass}
                                  >
                                    <option value="sun">Sun (Haldi)</option>
                                    <option value="flower">Flower (Mehendi)</option>
                                    <option value="music">Music (Sangeet)</option>
                                    <option value="flame">Sacred Fire (Baraat / Wedding)</option>
                                    <option value="wine">Toast</option>
                                    <option value="sparkles">Sparkles (Reception)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2.5">
                                <label className={labelClass}>Event Arch Photo</label>
                                {evt.imageUrl && (
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={evt.imageUrl}
                                      alt={evt.name}
                                      className="w-14 h-16 rounded-t-full rounded-b-md object-cover border border-stone-300"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateEvent(evt.id, { imageUrl: '' })}
                                      className="px-3 py-1.5 rounded-lg border border-red-200 bg-white text-red-600 text-xs font-medium cursor-pointer"
                                    >
                                      Remove Photo
                                    </button>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <label className="min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>Upload</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) =>
                                        handleImageUpload(e.target.files?.[0], (url) =>
                                          handleUpdateEvent(evt.id, { imageUrl: url })
                                        )
                                      }
                                    />
                                  </label>
                                  <input
                                    type="url"
                                    value={evt.imageUrl?.startsWith('data:') ? '' : evt.imageUrl || ''}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { imageUrl: e.target.value })
                                    }
                                    placeholder="Or paste photo URL..."
                                    className={inputClass}
                                  />
                                </div>

                                <div>
                                  <label className={labelClass}>Image Position (Crop)</label>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {(['top', 'center', 'bottom'] as ImagePosition[]).map((pos) => (
                                      <button
                                        key={pos}
                                        type="button"
                                        onClick={() =>
                                          handleUpdateEvent(evt.id, { imagePosition: pos })
                                        }
                                        className={`py-1.5 rounded-md border text-xs capitalize cursor-pointer ${
                                          (evt.imagePosition || 'center') === pos
                                            ? 'border-amber-800 bg-amber-900 text-white'
                                            : 'border-stone-200 bg-white text-stone-700'
                                        }`}
                                      >
                                        {pos}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className={labelClass}>Date</label>
                                  <input
                                    type="date"
                                    value={evt.date}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { date: e.target.value })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>Start Time</label>
                                  <input
                                    type="time"
                                    value={evt.time}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { time: e.target.value })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                                <div>
                                  <label className={labelClass}>End Time</label>
                                  <input
                                    type="time"
                                    value={evt.endTime || ''}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { endTime: e.target.value })
                                    }
                                    className={inputClass}
                                  />
                                </div>
                              </div>

                              <div>
                                <label className={labelClass}>Description</label>
                                <textarea
                                  rows={2}
                                  value={evt.description}
                                  onChange={(e) =>
                                    handleUpdateEvent(evt.id, { description: e.target.value })
                                  }
                                  className={inputClass}
                                />
                              </div>

                              <div>
                                <label className={labelClass}>
                                  Dress Code (Optional — leave blank to hide)
                                </label>
                                <input
                                  type="text"
                                  value={evt.dressCode || ''}
                                  onChange={(e) =>
                                    handleUpdateEvent(evt.id, { dressCode: e.target.value })
                                  }
                                  placeholder="Leave blank if not needed"
                                  className={inputClass}
                                />
                              </div>

                              <div>
                                <label className={labelClass}>Scene Accent Colour</label>
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="color"
                                    value={evt.accentColor}
                                    onChange={(e) =>
                                      handleUpdateEvent(evt.id, { accentColor: e.target.value })
                                    }
                                    className="w-10 h-9 rounded border border-stone-200 cursor-pointer"
                                  />
                                  {EVENT_COLOR_PRESETS.map((preset) => (
                                    <button
                                      key={preset.color}
                                      type="button"
                                      title={preset.name}
                                      onClick={() =>
                                        handleUpdateEvent(evt.id, { accentColor: preset.color })
                                      }
                                      className="w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110"
                                      style={{
                                        backgroundColor: preset.color,
                                        borderColor:
                                          evt.accentColor.toLowerCase() ===
                                          preset.color.toLowerCase()
                                            ? '#1C1917'
                                            : '#FFFFFF',
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. THEME TAB */}
              {activeTab === 'theme' && (
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Colour Palette Preset</label>
                    <div className="grid grid-cols-1 gap-2">
                      {(Object.keys(THEME_PALETTES) as ThemeId[]).map((tid) => {
                        const t = THEME_PALETTES[tid];
                        const selected = data.theme.presetId === tid;
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => updateTheme({ presetId: tid })}
                            className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${
                              selected
                                ? 'border-amber-800 bg-amber-50/70'
                                : 'border-stone-200 bg-white hover:bg-stone-50'
                            }`}
                          >
                            <span className="text-sm font-medium text-stone-900">{t.name}</span>
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-5 h-5 rounded-full border border-stone-300"
                                style={{ backgroundColor: t.bg }}
                              />
                              <span
                                className="w-5 h-5 rounded-full border border-stone-300"
                                style={{ backgroundColor: t.primary }}
                              />
                              <span
                                className="w-5 h-5 rounded-full border border-stone-300"
                                style={{ backgroundColor: t.accent }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Background Style</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'solid', label: 'Clean Solid' },
                          { id: 'gradient', label: 'Soft Gradient' },
                          { id: 'pattern', label: 'Paisley & Mandala' },
                          { id: 'custom-image', label: 'Custom Image' },
                        ] as { id: BackgroundStyle; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateTheme({ backgroundStyle: opt.id })}
                          className={`min-h-[40px] px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                            data.theme.backgroundStyle === opt.id
                              ? 'border-amber-800 bg-amber-900 text-white'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Typography Pair</label>
                    <select
                      value={data.theme.fontPairId}
                      onChange={(e) => updateTheme({ fontPairId: e.target.value as FontPairId })}
                      className={inputClass}
                    >
                      {(Object.keys(FONT_PAIRS) as FontPairId[]).map((fid) => (
                        <option key={fid} value={fid}>
                          {FONT_PAIRS[fid].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-stone-200 bg-white">
                    <div>
                      <p className="text-sm font-medium text-stone-900">Falling Flower Petals</p>
                      <p className="text-xs text-stone-500">
                        Marigold, rose &amp; jasmine petals in Hero
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={data.theme.petalsEnabled}
                      onClick={() => updateTheme({ petalsEnabled: !data.theme.petalsEnabled })}
                      className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                        data.theme.petalsEnabled ? 'bg-amber-800' : 'bg-stone-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          data.theme.petalsEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl border border-stone-200 bg-white space-y-2.5">
                    <div>
                      <p className="text-sm font-medium text-stone-900">Animation Level</p>
                      <p className="text-xs text-stone-500">
                        Full: doors, ambient &amp; fireworks · Light: text &amp; reveals · Off: static
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'full', label: 'Full' },
                          { id: 'light', label: 'Light' },
                          { id: 'off', label: 'Off' },
                        ] as { id: AnimationLevel; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAnimationLevel(opt.id)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            animationLevel === opt.id
                              ? 'border-amber-800 bg-amber-900 text-white'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 5. IMAGES TAB */}
              {activeTab === 'images' && (
                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Cover Background Image</label>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Upload Cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], (url) =>
                              updateCouple({ coverImage: url })
                            )
                          }
                        />
                      </label>
                      {data.couple.coverImage && (
                        <button
                          type="button"
                          onClick={() => updateCouple({ coverImage: '' })}
                          className="min-h-[40px] px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Page Background Texture / Custom Image</label>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Upload Background</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], (url) =>
                              updateTheme({
                                backgroundImageUrl: url,
                                backgroundStyle: 'custom-image',
                              })
                            )
                          }
                        />
                      </label>
                      {data.theme.backgroundImageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateTheme({ backgroundImageUrl: '', backgroundStyle: 'pattern' })
                          }
                          className="min-h-[40px] px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Gallery Photos ({data.gallery.length})
                      </label>
                      <label className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-amber-900 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Upload Photos</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={async (e) => {
                            const files = Array.from(e.target.files || []);
                            const added = [];
                            for (const f of files) {
                              const url = await fileToCompressedDataUrl(f, {
                                maxWidth: 1200,
                                quality: 0.8,
                              });
                              added.push({
                                id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                                url,
                                caption: f.name.replace(/\.[^/.]+$/, ''),
                              });
                            }
                            onChange({ ...data, gallery: [...data.gallery, ...added] });
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newGalleryUrl}
                        onChange={(e) => setNewGalleryUrl(e.target.value)}
                        placeholder="Or paste an image URL..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newGalleryUrl.trim()) return;
                          onChange({
                            ...data,
                            gallery: [
                              ...data.gallery,
                              {
                                id: `gal-${Date.now()}`,
                                url: newGalleryUrl.trim(),
                                caption: 'Wedding Moment',
                              },
                            ],
                          });
                          setNewGalleryUrl('');
                        }}
                        className="px-3.5 rounded-lg bg-stone-900 text-white text-xs font-medium shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {data.gallery.map((img) => (
                        <div
                          key={img.id}
                          className="flex items-center gap-3 p-2.5 rounded-xl border border-stone-200 bg-white"
                        >
                          <img
                            src={img.url}
                            alt={img.caption}
                            className="w-12 h-16 rounded-lg object-cover bg-stone-100 shrink-0"
                          />
                          <input
                            type="text"
                            value={img.caption}
                            onChange={(e) =>
                              onChange({
                                ...data,
                                gallery: data.gallery.map((g) =>
                                  g.id === img.id ? { ...g, caption: e.target.value } : g
                                ),
                              })
                            }
                            placeholder="Caption..."
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-stone-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                gallery: data.gallery.filter((g) => g.id !== img.id),
                              })
                            }
                            aria-label="Remove gallery photo"
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 6. PHOTOS & VIDEOS (KWIKPIC) TAB */}
              {activeTab === 'photos' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Kwikpic Event Link</label>
                    <input
                      type="url"
                      value={data.photos.kwikUrl}
                      onChange={(e) => updatePhotos({ kwikUrl: e.target.value })}
                      placeholder="https://kwikpic.in/..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Section Title</label>
                    <input
                      type="text"
                      value={data.photos.title}
                      onChange={(e) => updatePhotos({ title: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      value={data.photos.description}
                      onChange={(e) => updatePhotos({ description: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Kwikpic Event QR Code (Optional)</label>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Upload Kwikpic QR</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(
                              e.target.files?.[0],
                              (url) => updatePhotos({ qrImageUrl: url }),
                              true
                            )
                          }
                        />
                      </label>
                      {data.photos.qrImageUrl && (
                        <button
                          type="button"
                          onClick={() => updatePhotos({ qrImageUrl: '' })}
                          className="min-h-[40px] px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs cursor-pointer"
                        >
                          Remove QR
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 7. GIFTS TAB */}
              {activeTab === 'gifts' && (
                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>UPI ID</label>
                    <input
                      type="text"
                      value={data.gifts.upiId}
                      onChange={(e) => updateGifts({ upiId: e.target.value })}
                      placeholder="name@okicici"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Account Holder Name</label>
                    <input
                      type="text"
                      value={data.gifts.accountNote}
                      onChange={(e) => updateGifts({ accountNote: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Blessings Message</label>
                    <textarea
                      rows={3}
                      value={data.gifts.message}
                      onChange={(e) => updateGifts({ message: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>UPI QR Code Image</label>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Upload QR Code</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(
                              e.target.files?.[0],
                              (url) => updateGifts({ qrImageUrl: url }),
                              true
                            )
                          }
                        />
                      </label>
                      {data.gifts.qrImageUrl && (
                        <button
                          type="button"
                          onClick={() => updateGifts({ qrImageUrl: '' })}
                          className="min-h-[40px] px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs cursor-pointer"
                        >
                          Remove QR
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 8. MUSIC TAB */}
              {activeTab === 'music' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Music Source</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'youtube', label: 'YouTube' },
                          { id: 'ambient', label: 'Ambience' },
                          { id: 'url', label: 'Audio URL' },
                          { id: 'upload', label: 'Upload MP3' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateMusic({ mode: m.id })}
                          className={`min-h-[40px] px-2.5 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                            data.music.mode === m.id
                              ? 'border-amber-800 bg-amber-900 text-white'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {data.music.mode === 'youtube' && (
                    <div>
                      <label className={labelClass}>YouTube Link or Video ID</label>
                      <input
                        type="text"
                        value={data.music.youtubeUrl}
                        onChange={(e) => updateMusic({ youtubeUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=tdGLInZJF9I"
                        className={inputClass}
                      />
                      <p className="text-[11px] text-stone-500 mt-1">
                        {ytPreviewId
                          ? `Detected video ID: ${ytPreviewId} (auto-loops; falls back gently if embedding is blocked)`
                          : 'Paste any youtube.com or youtu.be link'}
                      </p>
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Track Name</label>
                    <input
                      type="text"
                      value={data.music.trackTitle}
                      onChange={(e) => updateMusic({ trackTitle: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  {data.music.mode === 'url' && (
                    <div>
                      <label className={labelClass}>Direct Audio URL (.mp3 / .ogg / .wav)</label>
                      <input
                        type="url"
                        value={data.music.audioUrl}
                        onChange={(e) => updateMusic({ audioUrl: e.target.value })}
                        placeholder="https://example.com/wedding-shehnai.mp3"
                        className={inputClass}
                      />
                    </div>
                  )}

                  {data.music.mode === 'upload' && (
                    <div>
                      <label className={labelClass}>Upload Audio File</label>
                      <label className="min-h-[44px] px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>
                          {data.music.uploadedAudioDataUrl
                            ? 'Replace Audio File'
                            : 'Choose MP3 / Audio File'}
                        </span>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => handleAudioUpload(e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}

              {/* 9. RSVP & GOOGLE SHEET GUIDE TAB */}
              {activeTab === 'rsvp' && (
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Google Apps Script Web App URL</label>
                    <input
                      type="url"
                      value={data.rsvp.appsScriptUrl}
                      onChange={(e) => updateRsvp({ appsScriptUrl: e.target.value })}
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className={inputClass}
                    />
                  </div>

                  {/* Host-only Google Sheet Link + Open RSVP Sheet button */}
                  <div className="p-3.5 rounded-xl border border-stone-200 bg-white space-y-2.5">
                    <label className={labelClass}>Google Sheet link (for hosts)</label>
                    <input
                      type="url"
                      value={data.rsvp.sheetUrl}
                      onChange={(e) => updateRsvp({ sheetUrl: e.target.value })}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className={inputClass}
                    />
                    {safeHostSheetUrl ? (
                      <a
                        href={safeHostSheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-amber-900 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-amber-800"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open RSVP Sheet</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-stone-100 text-stone-400 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open RSVP Sheet</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>RSVP Deadline Date</label>
                    <input
                      type="date"
                      value={data.rsvp.deadlineDate}
                      onChange={(e) => updateRsvp({ deadlineDate: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>RSVP Prompt Note</label>
                    <input
                      type="text"
                      value={data.rsvp.confirmationNote}
                      onChange={(e) => updateRsvp({ confirmationNote: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-stone-200 bg-white">
                    <div>
                      <p className="text-sm font-medium text-stone-900">
                        Event Attendance Checkboxes
                      </p>
                      <p className="text-xs text-stone-500">
                        Let guests select which ceremonies they&apos;ll attend
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={data.rsvp.showEventCheckboxes}
                      onClick={() =>
                        updateRsvp({ showEventCheckboxes: !data.rsvp.showEventCheckboxes })
                      }
                      className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                        data.rsvp.showEventCheckboxes ? 'bg-amber-800' : 'bg-stone-300'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          data.rsvp.showEventCheckboxes ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowSetupGuide(!showSetupGuide)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between text-sm font-medium text-stone-900 hover:bg-stone-50 cursor-pointer"
                    >
                      <span>Google Sheets Setup Guide</span>
                      <span className="text-xs text-amber-800">
                        {showSetupGuide ? 'Hide' : 'Show Steps & Script'}
                      </span>
                    </button>

                    {showSetupGuide && (
                      <div className="p-4 pt-0 space-y-3 border-t border-stone-100 text-xs text-stone-700 leading-relaxed">
                        <ol className="list-decimal pl-4 space-y-1.5 pt-3">
                          <li>
                            Create a new <strong>Google Sheet</strong> (e.g. &quot;Wedding
                            RSVPs&quot;).
                          </li>
                          <li>
                            Click <strong>Extensions → Apps Script</strong>.
                          </li>
                          <li>Delete any existing code and paste the script below.</li>
                          <li>
                            Click <strong>Deploy → New deployment</strong>, choose{' '}
                            <strong>Web app</strong>.
                          </li>
                          <li>
                            Set <em>Execute as</em> to <strong>Me</strong> and{' '}
                            <em>Who has access</em> to <strong>Anyone</strong>.
                          </li>
                          <li>
                            Authorize and copy the <strong>Web App URL</strong>, then paste it into
                            the field above.
                          </li>
                        </ol>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={handleCopyScript}
                            className="mb-2 min-h-[34px] px-3 py-1 rounded-lg bg-stone-900 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedScript ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied Script</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Apps Script Code</span>
                              </>
                            )}
                          </button>
                          <pre className="p-3 rounded-lg bg-stone-900 text-stone-100 text-[11px] overflow-x-auto max-h-56">
                            {GOOGLE_APPS_SCRIPT_CODE}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 10. SETTINGS & BACKUP TAB */}
              {activeTab === 'backup' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
                    <div>
                      <p className="text-sm font-medium text-stone-900">Shareable Preview Mode</p>
                      <p className="text-xs text-stone-500">
                        Hides the floating Edit button so guests see a clean card. Press{' '}
                        <kbd className="px-1.5 py-0.5 bg-stone-100 rounded border">
                          Ctrl+Shift+E
                        </kbd>{' '}
                        or add <code className="px-1 bg-stone-100 rounded">?edit=1</code> to the
                        URL to reopen editing anytime.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onEnablePreviewMode}
                      className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-amber-900 text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Enter Preview Mode (Hide Edit Button)</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-2">
                    <label className="text-sm font-medium text-stone-900 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-stone-500" />
                      <span>Edit Panel PIN (Optional)</span>
                    </label>
                    <p className="text-xs text-stone-500">
                      Set a simple PIN so guests exploring your link cannot accidentally open the
                      editor.
                    </p>
                    <input
                      type="text"
                      value={data.settings.editPin}
                      onChange={(e) => updateSettings({ editPin: e.target.value })}
                      placeholder="Leave blank for no PIN"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-stone-50 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-stone-50 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Import JSON</span>
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => handleImportJson(e.target.files?.[0])}
                    />
                  </div>

                  <div className="pt-3 border-t border-stone-200">
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-red-50 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Reset All Content to Default</span>
                      </button>
                    ) : (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2 text-center">
                        <p className="text-xs text-red-800 font-medium">
                          Reset all wedding details, events, and photos back to defaults?
                        </p>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onReset();
                              setConfirmReset(false);
                            }}
                            className="px-4 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                          >
                            Yes, Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="px-4 py-1.5 rounded-lg bg-white border border-stone-200 text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
