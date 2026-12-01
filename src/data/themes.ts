import { FontPairId, ThemeId } from '../types/invitation';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  isDark: boolean;
  bg: string;
  bgSecondary: string;
  surface: string;
  surfaceHover: string;
  primary: string;
  primaryText: string;
  accent: string;
  accentSoft: string;
  text: string;
  textMuted: string;
  border: string;
  coverBg: string;
  coverText: string;
  petalColors: [string, string, string];
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  'royal-maroon': {
    id: 'royal-maroon',
    name: 'Royal Maroon & Gold',
    isDark: false,
    bg: '#FBF8F3',
    bgSecondary: '#F4EDE2',
    surface: '#FFFFFF',
    surfaceHover: '#FDFBF7',
    primary: '#6B1D2F',
    primaryText: '#FFFFFF',
    accent: '#B8863B',
    accentSoft: 'rgba(184, 134, 59, 0.14)',
    text: '#241619',
    textMuted: '#635054',
    border: 'rgba(184, 134, 59, 0.28)',
    coverBg: '#4A101E',
    coverText: '#F9F3E9',
    petalColors: ['#D97706', '#9F1239', '#F59E0B'],
  },
  'ivory-sage': {
    id: 'ivory-sage',
    name: 'Ivory & Sage',
    isDark: false,
    bg: '#F9FAF7',
    bgSecondary: '#EFF2EC',
    surface: '#FFFFFF',
    surfaceHover: '#FBFDF9',
    primary: '#2D4A3E',
    primaryText: '#FFFFFF',
    accent: '#A98750',
    accentSoft: 'rgba(169, 135, 80, 0.14)',
    text: '#1B2621',
    textMuted: '#54645C',
    border: 'rgba(45, 74, 62, 0.2)',
    coverBg: '#21382F',
    coverText: '#F5F7F2',
    petalColors: ['#D4A373', '#E9C46A', '#E76F51'],
  },
  'blush-rose': {
    id: 'blush-rose',
    name: 'Blush Rose',
    isDark: false,
    bg: '#FCF7F7',
    bgSecondary: '#F5EBEB',
    surface: '#FFFFFF',
    surfaceHover: '#FFFBFB',
    primary: '#8A384A',
    primaryText: '#FFFFFF',
    accent: '#BD8E64',
    accentSoft: 'rgba(189, 142, 100, 0.15)',
    text: '#2B191E',
    textMuted: '#6C535A',
    border: 'rgba(138, 56, 74, 0.2)',
    coverBg: '#5C2230',
    coverText: '#FDF6F6',
    petalColors: ['#E11D48', '#FB7185', '#F59E0B'],
  },
  'midnight-navy': {
    id: 'midnight-navy',
    name: 'Midnight Navy & Gold',
    isDark: true,
    bg: '#0E1525',
    bgSecondary: '#152036',
    surface: '#19253E',
    surfaceHover: '#202E4C',
    primary: '#D4AF37',
    primaryText: '#0E1525',
    accent: '#E2C267',
    accentSoft: 'rgba(212, 175, 55, 0.16)',
    text: '#F7F3EA',
    textMuted: '#B8C0D0',
    border: 'rgba(212, 175, 55, 0.28)',
    coverBg: '#090E1A',
    coverText: '#F7F3EA',
    petalColors: ['#F59E0B', '#E11D48', '#FBBF24'],
  },
  'classic-cream': {
    id: 'classic-cream',
    name: 'Classic Cream',
    isDark: false,
    bg: '#FAF6EE',
    bgSecondary: '#F1E9DA',
    surface: '#FFFEFA',
    surfaceHover: '#FBF7EE',
    primary: '#4A3121',
    primaryText: '#FFFDF8',
    accent: '#A47832',
    accentSoft: 'rgba(164, 120, 50, 0.14)',
    text: '#221811',
    textMuted: '#615246',
    border: 'rgba(164, 120, 50, 0.28)',
    coverBg: '#362317',
    coverText: '#FAF6EE',
    petalColors: ['#D97706', '#B45309', '#BE123C'],
  },
};

export interface FontPair {
  id: FontPairId;
  label: string;
  headingFont: string;
  scriptFont: string;
  bodyFont: string;
}

export const FONT_PAIRS: Record<FontPairId, FontPair> = {
  'playfair-jakarta': {
    id: 'playfair-jakarta',
    label: 'Playfair Display & Jakarta Sans',
    headingFont: '"Playfair Display", Georgia, serif',
    scriptFont: '"Great Vibes", cursive',
    bodyFont: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  'cormorant-lora': {
    id: 'cormorant-lora',
    label: 'Cormorant Garamond & Lora',
    headingFont: '"Cormorant Garamond", Georgia, serif',
    scriptFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: '"Lora", Georgia, serif',
  },
  'greatvibes-dmsans': {
    id: 'greatvibes-dmsans',
    label: 'Great Vibes & DM Sans',
    headingFont: '"Playfair Display", Georgia, serif',
    scriptFont: '"Great Vibes", cursive',
    bodyFont: '"DM Sans", system-ui, sans-serif',
  },
  'cinzel-poppins': {
    id: 'cinzel-poppins',
    label: 'Cinzel Royal & Poppins',
    headingFont: '"Cinzel", Georgia, serif',
    scriptFont: '"Great Vibes", cursive',
    bodyFont: '"Poppins", system-ui, sans-serif',
  },
};

export const EVENT_COLOR_PRESETS = [
  { name: 'Haldi Marigold', color: '#D97706' },
  { name: 'Mehendi Emerald', color: '#2F6F4E' },
  { name: 'Sangeet Plum', color: '#6D28D9' },
  { name: 'Royal Maroon', color: '#7F1D2E' },
  { name: 'Antique Gold', color: '#B48332' },
  { name: 'Rosewood', color: '#9D3B53' },
  { name: 'Midnight Teal', color: '#115E59' },
];
