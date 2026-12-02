import React, { useEffect, useState } from 'react';
import { ThemePalette, FontPair } from '../data/themes';
import { FlipDigits } from './animation';

interface CountdownProps {
  targetDate: string;
  targetTime: string;
  palette: ThemePalette;
  fontPair: FontPair;
  onHeroOverlay?: boolean;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateTimeLeft(dateStr: string, timeStr: string): TimeRemaining {
  if (!dateStr) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '18:00';
  const target = new Date(`${dateStr}T${safeTime}:00`).getTime();
  if (isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export const Countdown: React.FC<CountdownProps> = ({
  targetDate,
  targetTime,
  palette,
  fontPair,
  onHeroOverlay = false,
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    calculateTimeLeft(targetDate, targetTime)
  );

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetDate, targetTime));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate, targetTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate, targetTime]);

  if (timeLeft.isPast) {
    return (
      <p
        className="mt-6 text-base sm:text-lg italic"
        style={{
          fontFamily: fontPair.headingFont,
          color: onHeroOverlay ? '#FDE68A' : palette.primary,
        }}
      >
        Happily Celebrated &amp; Forever Together
      </p>
    );
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <div
      className="mt-6 flex items-center justify-center gap-4 sm:gap-8 max-w-md mx-auto"
      aria-label="Countdown to the wedding"
    >
      {units.map((unit, idx) => (
        <React.Fragment key={unit.label}>
          <div className="text-center min-w-[56px]">
            <div
              className="text-3xl sm:text-4xl font-semibold tabular-nums leading-none mb-1"
              style={{
                fontFamily: fontPair.headingFont,
                color: onHeroOverlay ? '#FFFDF7' : palette.primary,
              }}
            >
              <FlipDigits value={String(unit.value).padStart(2, '0')} mode="change" />
            </div>
            <div
              className="text-[10px] sm:text-xs uppercase tracking-[0.2em]"
              style={{
                color: onHeroOverlay ? 'rgba(255, 243, 214, 0.78)' : palette.textMuted,
              }}
            >
              {unit.label}
            </div>
          </div>
          {idx < units.length - 1 && (
            <span
              aria-hidden="true"
              className="text-xl opacity-45 pb-4"
              style={{ color: onHeroOverlay ? '#FCD34D' : palette.accent }}
            >
              ·
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
