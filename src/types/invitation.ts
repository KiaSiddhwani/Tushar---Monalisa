export type ThemeId =
  | 'royal-maroon'
  | 'ivory-sage'
  | 'blush-rose'
  | 'midnight-navy'
  | 'classic-cream';

export type BackgroundStyle = 'solid' | 'gradient' | 'pattern' | 'custom-image';

export type FontPairId =
  | 'playfair-jakarta'
  | 'cormorant-lora'
  | 'greatvibes-dmsans'
  | 'cinzel-poppins';

export type EventIconName = 'sun' | 'flower' | 'music' | 'flame' | 'sparkles' | 'wine';

export type FoilColorId = 'gold' | 'rose-gold' | 'silver' | 'maroon';

export type EventsLayoutMode = 'scenes' | 'carousel';

export type ImagePosition = 'top' | 'center' | 'bottom';

export type HostSide = 'groom' | 'bride';

export type AnimationLevel = 'full' | 'light' | 'off';

export interface WeddingEvent {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string; // HH:mm
  description: string;
  dressCode?: string;
  accentColor: string;
  iconName?: EventIconName;
  imageUrl?: string;
  imagePosition?: ImagePosition;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string;
}

export interface ScratchCardConfig {
  enabled: boolean;
  foilColor: FoilColorId;
  promptText: string;
  revealMessage: string;
}

export interface InvitationData {
  couple: {
    hostSide: HostSide;
    groomName: string;
    brideName: string;
    groomFullName: string;
    brideFullName: string;
    groomParents: string;
    brideParents: string;
    tagline: string;
    hashtag: string;
    heroImage: string;
    coverImage: string;
    coverGreeting: string;
  };
  wedding: {
    date: string; // YYYY-MM-DD
    time: string; // HH:mm
    celebrationStartNote: string;
    city: string;
    invocationText: string;
    welcomeHeading: string;
    mainVenueName: string;
    mainVenueAddress: string;
    mainVenueMapsLink: string;
  };
  scratchCard: ScratchCardConfig;
  eventsLayout: EventsLayoutMode;
  events: WeddingEvent[];
  gallery: GalleryImage[];
  photos: {
    title: string;
    description: string;
    kwikUrl: string;
    qrImageUrl: string;
  };
  gifts: {
    qrImageUrl: string;
    upiId: string;
    accountNote: string;
    message: string;
  };
  music: {
    mode: 'youtube' | 'ambient' | 'url' | 'upload';
    youtubeUrl: string;
    audioUrl: string;
    uploadedAudioDataUrl: string;
    trackTitle: string;
  };
  rsvp: {
    appsScriptUrl: string;
    sheetUrl: string;
    deadlineDate: string;
    showEventCheckboxes: boolean;
    confirmationNote: string;
  };
  theme: {
    presetId: ThemeId;
    backgroundStyle: BackgroundStyle;
    backgroundImageUrl: string;
    fontPairId: FontPairId;
    petalsEnabled: boolean;
    animationLevel: AnimationLevel;
  };
  settings: {
    previewMode: boolean;
    editPin: string;
  };
}
