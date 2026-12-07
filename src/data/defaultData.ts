import galleryHaldiImg from '../assets/images/gallery_haldi_1796114099430.jpg';
import galleryMehendiImg from '../assets/images/gallery_mehendi_1796114099108.jpg';
import gallerySangeetImg from '../assets/images/gallery_sangeet_1796114100331.jpg';
import galleryMandapImg from '../assets/images/gallery_mandap_1796114100941.jpg';
import { AnimationLevel, InvitationData } from '../types/invitation';

export function getDefaultAnimationLevel(): AnimationLevel {
  if (typeof window === 'undefined') return 'full';
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
    const verySmallScreen = window.innerWidth < 400;
    if (lowMemory || verySmallScreen) return 'light';
  } catch {
    // ignore
  }
  return 'full';
}

export const DEFAULT_INVITATION_DATA: InvitationData = {
  couple: {
    hostSide: 'groom',
    groomName: 'Tushar',
    brideName: 'Monalisa',
    groomFullName: 'Tushar Kudal',
    brideFullName: 'Monalisa Suntwal',
    groomParents: 'Mr. Mahendra Kudal & Mrs. Sunita Kudal',
    brideParents: 'Mr. Sreenivasa Suntwal & Mrs. Lalitha Suntwal',
    tagline: 'We are getting married',
    hashtag: '#TusharWedsMonalisa',
    heroImage: '/assets/aistudio/Warm_Embrace_in_an_Ornate_Courtyard_0daf3602.png',
    coverImage: '/assets/aistudio/Lakeside_Temple_Wedding_Portrait_8fb5dd92.png',
    coverGreeting: 'invite_vid_ · Wedding Invitation',
  },
  wedding: {
    date: '2027-01-31',
    time: '10:00',
    celebrationStartNote: 'Celebrations begin 20 January 2027',
    city: 'Ujjain, Madhya Pradesh',
    invocationText: 'Shree Ganeshaya Namah',
    welcomeHeading: 'With Blessings & Joy',
    mainVenueName: 'Gaurison Hotel & Resort',
    mainVenueAddress:
      'Indore Road, Daudkhedi, Near Hatkeshwar Vihar, Ujjain, Madhya Pradesh',
    mainVenueMapsLink:
      'https://www.google.com/maps/search/?api=1&query=Gaurison+Hotel+%26+Resort+Ujjain',
  },
  scratchCard: {
    enabled: true,
    foilColor: 'gold',
    promptText: 'Scratch to reveal the date ✨',
    revealMessage: 'Save the date! Two hearts, one forever.',
  },
  eventsLayout: 'scenes',
  events: [
    {
      id: 'evt-haldi',
      name: 'Haldi',
      date: '2027-01-30',
      time: '13:30',
      endTime: '16:30',
      description:
        'An afternoon bathed in golden turmeric blessings, marigold showers, and joyful family warmth.',
      dressCode: 'Any Shades of Pink',
      accentColor: '#F2B705',
      iconName: 'sun',
      imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_1.48.41_PM_ea0acca2.jpeg',
      imagePosition: 'center',
    },
    {
      id: 'evt-sangeet',
      name: 'Sangeet',
      date: '2027-01-30',
      time: '18:30',
      endTime: '23:00',
      description:
        'A vibrant evening of music, choreographed dances, and heartfelt celebration under the stars.',
      dressCode: 'Dress Code - Glitter & Glam',
      accentColor: '#C2185B',
      iconName: 'music',
      imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_1.48.41_PM__1__32b3467c.jpeg',
      imagePosition: 'top',
    },
    {
      id: 'evt-baraat',
      name: 'Baraat',
      date: '2027-01-31',
      time: '10:00',
      endTime: '14:00',
      description:
        'The groom’s joyful wedding procession arriving to music, dhol, and sacred pheras.',
      dressCode: 'Dress Theme: No Restrictions – Dress Your Way!',
      accentColor: '#8B1E2D',
      iconName: 'flame',
      imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_1.48.41_PM__2__08ceb952.jpeg',
      imagePosition: 'top',
    },
    {
      id: 'evt-reception',
      name: 'Reception',
      date: '2027-01-31',
      time: '19:00',
      endTime: '23:30',
      description:
        'An elegant evening of dining, blessings, and warm toasts to celebrate the newlyweds.',
      dressCode: 'Dress Theme: No Restrictions – Dress Your Way!',
      accentColor: '#1F3A5F',
      iconName: 'sparkles',
      imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_1.48.40_PM_aff8b8a1.jpeg',
      imagePosition: 'top',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      url: galleryHaldiImg,
      caption: 'Golden Haldi Moments',
    },
    {
      id: 'gal-2',
      url: galleryMehendiImg,
      caption: 'Mehendi & Jasmine',
    },
    {
      id: 'gal-3',
      url: gallerySangeetImg,
      caption: 'Sangeet Courtyard',
    },
    {
      id: 'gal-4',
      url: galleryMandapImg,
      caption: 'The Wedding Mandap',
    },
  ],
  photos: {
    title: 'Get Your Photos & Videos',
    description:
      'After the celebrations, find all your photos and videos from the wedding. Take a quick selfie on Kwikpic and get only the photos you are in.',
    kwikUrl: 'https://kwikpic.in',
    qrImageUrl: '',
  },
  gifts: {
    qrImageUrl: '',
    upiId: 'tushar.monalisa@okicici',
    accountNote: 'Tushar Kudal & Monalisa Suntwal',
    message:
      'Your presence, prayers, and warm wishes are the greatest gifts we could ever ask for. Should you wish to bless us with a shagun token, you may scan or copy the UPI details below.',
  },
  music: {
    mode: 'youtube',
    youtubeUrl: 'https://www.youtube.com/watch?v=tdGLInZJF9I',
    audioUrl: '',
    uploadedAudioDataUrl: '',
    trackTitle: 'Wedding Celebration Melody',
  },
  rsvp: {
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycbyK33-0Dvx0s_XW1oVbRPmWWGvwIMIygqc9ybKf65n6B8RoF3yZo2DayT_46rDWIVJneQ/exec',
    sheetUrl: '',
    deadlineDate: '2027-01-10',
    showEventCheckboxes: true,
    confirmationNote: 'Kindly confirm your presence so we can prepare a warm welcome for you.',
  },
  theme: {
    presetId: 'royal-maroon',
    backgroundStyle: 'pattern',
    backgroundImageUrl: '',
    fontPairId: 'playfair-jakarta',
    petalsEnabled: true,
    animationLevel: getDefaultAnimationLevel(),
  },
  settings: {
    previewMode: false,
    editPin: '',
  },
};
