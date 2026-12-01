import { InvitationData, WeddingEvent } from '../types/invitation';

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('data:audio/') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  return '';
}

export function getOrderedCouple(couple: InvitationData['couple']) {
  const isGroomHost = couple.hostSide !== 'bride';
  const firstName = isGroomHost ? couple.groomName : couple.brideName;
  const secondName = isGroomHost ? couple.brideName : couple.groomName;
  const firstParents = isGroomHost ? couple.groomParents : couple.brideParents;
  const secondParents = isGroomHost ? couple.brideParents : couple.groomParents;

  const fInit = (firstName || 'T').trim().charAt(0).toUpperCase();
  const sInit = (secondName || 'M').trim().charAt(0).toUpperCase();

  return {
    isGroomHost,
    firstName,
    secondName,
    firstParents,
    secondParents,
    label: `${firstName} & ${secondName}`,
    initials: `${fInit} & ${sInit}`,
  };
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getDateParts(dateStr: string): {
  weekday: string;
  day: string;
  monthShort: string;
  monthLong: string;
  year: string;
} {
  if (!dateStr) {
    return { weekday: '', day: '', monthShort: '', monthLong: '', year: '' };
  }
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return { weekday: '', day: dateStr, monthShort: '', monthLong: '', year: '' };
  }
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return {
    weekday: date.toLocaleDateString('en-IN', { weekday: 'long' }),
    day: String(d).padStart(2, '0'),
    monthShort: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    monthLong: date.toLocaleDateString('en-IN', { month: 'long' }),
    year: String(y),
  };
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr;
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (isNaN(h) || isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const cleaned = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleaned)) {
    return cleaned;
  }
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = cleaned.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

export function buildMapsDirectionsUrl(mapsLink: string, venueName: string, address: string): string {
  const safeLink = sanitizeUrl(mapsLink);
  if (safeLink) return safeLink;
  const query = encodeURIComponent([venueName, address].filter(Boolean).join(', '));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildMapsEmbedUrl(mapsLink: string, venueName: string, address: string): string {
  const trimmed = (mapsLink || '').trim();
  if (trimmed.includes('output=embed') || trimmed.includes('google.com/maps/embed')) {
    return sanitizeUrl(trimmed);
  }
  try {
    if (trimmed.startsWith('http')) {
      const u = new URL(trimmed);
      const q = u.searchParams.get('q') || u.searchParams.get('query');
      if (q) {
        return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
      }
    }
  } catch {
    // Fallback to venue + address
  }
  const query = encodeURIComponent([venueName, address].filter(Boolean).join(', ') || 'Gaurison Hotel & Resort Ujjain');
  return `https://www.google.com/maps?q=${query}&output=embed`;
}

function toIcsTimestamp(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split('-');
  const [hh, mm] = (timeStr || '12:00').split(':');
  return `${y}${m}${d}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

export function downloadEventIcs(
  event: WeddingEvent,
  coupleLabel: string,
  venueName: string,
  venueAddress: string
): void {
  const start = toIcsTimestamp(event.date, event.time);
  const endHour = event.endTime
    ? event.endTime
    : `${String((Number(event.time.split(':')[0] || 18) + 3) % 24).padStart(2, '0')}:${
        event.time.split(':')[1] || '00'
      }`;
  const end = toIcsTimestamp(event.date, endHour);
  const location = [venueName, venueAddress].filter(Boolean).join(', ');
  const description = [event.description, event.dressCode ? `Dress Code: ${event.dressCode}` : '']
    .filter(Boolean)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@weddinginvite`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event.name} — ${coupleLabel}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarUrl(
  event: WeddingEvent,
  coupleLabel: string,
  venueName: string,
  venueAddress: string
): string {
  const start = toIcsTimestamp(event.date, event.time);
  const endHour = event.endTime
    ? event.endTime
    : `${String((Number(event.time.split(':')[0] || 18) + 3) % 24).padStart(2, '0')}:${
        event.time.split(':')[1] || '00'
      }`;
  const end = toIcsTimestamp(event.date, endHour);
  const details = [event.description, event.dressCode ? `Dress Code: ${event.dressCode}` : '']
    .filter(Boolean)
    .join('\n');
  const location = [venueName, venueAddress].filter(Boolean).join(', ');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.name} — ${coupleLabel}`,
    dates: `${start}/${end}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export async function fileToCompressedDataUrl(
  file: File,
  options: { maxWidth?: number; quality?: number; preserveTransparency?: boolean } = {}
): Promise<string> {
  const { maxWidth = 1200, quality = 0.8, preserveTransparency = false } = options;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const result = reader.result as string;
      if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = preserveTransparency && file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function audioFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read audio file'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

export function playRevealChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  } catch {
    // ignore audio errors
  }
}
