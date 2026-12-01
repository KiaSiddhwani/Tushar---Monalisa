import React from 'react';

interface MotifProps {
  color: string;
  className?: string;
}

export const CornerMotif: React.FC<MotifProps> = ({ color, className = '' }) => (
  <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
    <path
      d="M4 76V26C4 13.85 13.85 4 26 4H76"
      stroke={color}
      strokeWidth="1.2"
      strokeOpacity="0.55"
    />
    <path
      d="M12 76V30C12 20.06 20.06 12 30 12H76"
      stroke={color}
      strokeWidth="0.8"
      strokeOpacity="0.35"
    />
    <path
      d="M22 22C22 14.5 29.5 11 33 15C36.5 19 31 28 24 27C22.2 26.7 22 24.5 22 22Z"
      stroke={color}
      strokeWidth="1"
      strokeOpacity="0.65"
    />
    <circle cx="16" cy="16" r="2.2" fill={color} fillOpacity="0.6" />
    <circle cx="29" cy="16" r="1.2" fill={color} fillOpacity="0.45" />
    <circle cx="16" cy="29" r="1.2" fill={color} fillOpacity="0.45" />
  </svg>
);

export const GoldDivider: React.FC<MotifProps> = ({ color, className = '' }) => (
  <div className={`flex items-center justify-center gap-3 my-4 ${className}`} aria-hidden="true">
    <span
      className="h-px w-16 sm:w-28 opacity-45"
      style={{ background: `linear-gradient(to left, ${color}, transparent)` }}
    />
    <svg width="28" height="18" viewBox="0 0 28 18" fill="none">
      <path
        d="M14 2L17.2 7.5L23 9L17.2 10.5L14 16L10.8 10.5L5 9L10.8 7.5L14 2Z"
        stroke={color}
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <circle cx="14" cy="9" r="1.7" fill={color} fillOpacity="0.8" />
      <circle cx="2.5" cy="9" r="1" fill={color} fillOpacity="0.5" />
      <circle cx="25.5" cy="9" r="1" fill={color} fillOpacity="0.5" />
    </svg>
    <span
      className="h-px w-16 sm:w-28 opacity-45"
      style={{ background: `linear-gradient(to right, ${color}, transparent)` }}
    />
  </div>
);

export const MandalaCrest: React.FC<MotifProps> = ({ color, className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
    <circle cx="50" cy="50" r="44" stroke={color} strokeWidth="0.9" strokeOpacity="0.35" />
    <circle cx="50" cy="50" r="36" stroke={color} strokeWidth="0.75" strokeDasharray="3 4" strokeOpacity="0.45" />
    <circle cx="50" cy="50" r="18" stroke={color} strokeWidth="1" strokeOpacity="0.5" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 50 50)`}>
        <path
          d="M50 8C53.5 16 53.5 22 50 28C46.5 22 46.5 16 50 8Z"
          stroke={color}
          strokeWidth="0.95"
          strokeOpacity="0.6"
        />
        <circle cx="50" cy="33" r="1.3" fill={color} fillOpacity="0.55" />
      </g>
    ))}
  </svg>
);

/** Sacred Kalash + Lotus Mandala crest for Story & Blessings */
export const KalashCrest: React.FC<MotifProps> = ({ color, className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
    <circle cx="60" cy="60" r="54" stroke={color} strokeWidth="0.8" strokeDasharray="2 4" strokeOpacity="0.4" />
    {/* Mango leaves & coconut top */}
    <path
      d="M60 22C54 22 49 27 49 33C49 38 53 42 60 42C67 42 71 38 71 33C71 27 66 22 60 22Z"
      stroke={color}
      strokeWidth="1.2"
      strokeOpacity="0.75"
    />
    <path d="M48 34C39 28 33 32 30 38C38 40 44 39 48 37" stroke={color} strokeWidth="1.1" strokeOpacity="0.65" />
    <path d="M72 34C81 28 87 32 90 38C82 40 76 39 72 37" stroke={color} strokeWidth="1.1" strokeOpacity="0.65" />
    <path d="M60 15V22" stroke={color} strokeWidth="1.2" strokeOpacity="0.7" />
    {/* Kalash pot */}
    <path
      d="M46 44H74L70 50C80 56 83 68 77 79C73 86 67 90 60 90C53 90 47 86 43 79C37 68 40 56 50 50L46 44Z"
      stroke={color}
      strokeWidth="1.3"
      strokeOpacity="0.85"
    />
    {/* Swastik / Lotus dot */}
    <circle cx="60" cy="69" r="5" stroke={color} strokeWidth="1" strokeOpacity="0.75" />
    <circle cx="60" cy="69" r="1.8" fill={color} fillOpacity="0.8" />
    {/* Base stand */}
    <path d="M47 96H73" stroke={color} strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />
  </svg>
);

/** Hanging Marigold & Mango-leaf Garland (Toran) across the top of Hero & Cover */
export const MarigoldToran: React.FC<{ className?: string; goldColor?: string }> = ({
  className = '',
  goldColor = '#D4AF37',
}) => {
  const swags = [0, 1, 2, 3, 4, 5];
  return (
    <div
      className={`pointer-events-none w-full overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 96"
        preserveAspectRatio="none"
        className="w-full h-14 sm:h-20 block"
        fill="none"
      >
        {swags.map((i) => {
          const x0 = i * 200;
          const xm = x0 + 100;
          const x1 = x0 + 200;
          return (
            <g key={i}>
              {/* Garland swag cord */}
              <path
                d={`M${x0} 4 Q${xm} 64 ${x1} 4`}
                stroke={goldColor}
                strokeWidth="1.6"
                strokeOpacity="0.75"
              />
              {/* Mango leaf accents */}
              <path
                d={`M${x0 + 42} 22 Q${x0 + 36} 34 ${x0 + 44} 38 Q${x0 + 50} 32 ${x0 + 42} 22Z`}
                fill="#2F6F4E"
                fillOpacity="0.75"
              />
              <path
                d={`M${x0 + 158} 22 Q${x0 + 152} 34 ${x0 + 160} 38 Q${x0 + 166} 32 ${x0 + 158} 22Z`}
                fill="#2F6F4E"
                fillOpacity="0.75"
              />
              {/* Marigold blossoms along the swag */}
              <circle cx={x0 + 24} cy="15" r="7" fill="#F59E0B" fillOpacity="0.88" />
              <circle cx={x0 + 62} cy="29" r="8" fill="#D97706" fillOpacity="0.9" />
              <circle cx={xm} cy="36" r="10" fill="#FBBF24" fillOpacity="0.95" />
              <circle cx={xm} cy="36" r="4.5" fill="#B45309" fillOpacity="0.85" />
              <circle cx={x0 + 138} cy="29" r="8" fill="#D97706" fillOpacity="0.9" />
              <circle cx={x0 + 176} cy="15" r="7" fill="#F59E0B" fillOpacity="0.88" />
              {/* Jasmine & brass bell drop */}
              <line x1={xm} y1="46" x2={xm} y2="66" stroke={goldColor} strokeWidth="1.1" strokeOpacity="0.7" />
              <circle cx={xm} cy="56" r="3" fill="#FFFBEB" fillOpacity="0.9" />
              <path
                d={`M${xm - 5} 68 Q${xm} 63 ${xm + 5} 68 L${xm + 6} 75 H${xm - 6} Z`}
                fill={goldColor}
                fillOpacity="0.85"
              />
              <circle cx={xm} cy="77" r="2" fill="#9F1239" fillOpacity="0.85" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** Delicate Floral Corner Cluster (Marigold, Rose, Jasmine) */
export const FloralCluster: React.FC<{
  className?: string;
  accentColor?: string;
}> = ({ className = '', accentColor = '#B8863B' }) => (
  <svg viewBox="0 0 140 140" fill="none" aria-hidden="true" className={className}>
    {/* Leaves */}
    <path d="M18 46C34 38 48 44 52 54C38 58 26 54 18 46Z" fill="#3A6B4C" fillOpacity="0.45" />
    <path d="M48 16C58 26 58 42 48 50C40 38 40 24 48 16Z" fill="#3A6B4C" fillOpacity="0.4" />
    <path d="M62 28C74 24 86 30 88 38C76 42 66 38 62 28Z" fill="#4D7C5F" fillOpacity="0.35" />
    {/* Rose bloom */}
    <circle cx="32" cy="30" r="14" fill="#9F1239" fillOpacity="0.65" />
    <circle cx="32" cy="30" r="9" fill="#BE123C" fillOpacity="0.65" />
    <circle cx="32" cy="30" r="4" fill="#FDA4AF" fillOpacity="0.7" />
    {/* Marigold bloom */}
    <circle cx="56" cy="48" r="11" fill="#D97706" fillOpacity="0.65" />
    <circle cx="56" cy="48" r="6" fill="#FBBF24" fillOpacity="0.75" />
    {/* Jasmine buds */}
    <circle cx="20" cy="60" r="4.5" fill="#FFFBEB" fillOpacity="0.85" stroke={accentColor} strokeWidth="0.6" />
    <circle cx="72" cy="22" r="4" fill="#FFFBEB" fillOpacity="0.8" stroke={accentColor} strokeWidth="0.6" />
    <circle cx="42" cy="68" r="3.5" fill={accentColor} fillOpacity="0.55" />
  </svg>
);

/** Glowing Fairy-Light String for celebratory atmosphere */
export const FairyLights: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = '#FCD34D',
}) => (
  <svg
    viewBox="0 0 800 56"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none w-full h-10 sm:h-14 ${className}`}
  >
    <path
      d="M0 10 Q200 46 400 12 Q600 46 800 10"
      stroke={color}
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    {[60, 140, 220, 310, 400, 490, 580, 660, 740].map((cx, i) => {
      const cy = i === 4 ? 14 : i % 2 === 0 ? 22 : 28;
      return (
        <g key={cx}>
          <circle cx={cx} cy={cy} r="7" fill={color} fillOpacity="0.18" />
          <circle cx={cx} cy={cy} r="2.6" fill="#FFFBEB" fillOpacity="0.85" />
        </g>
      );
    })}
  </svg>
);

/** Glowing Diya icon for timeline markers */
export const DiyaMarker: React.FC<{ color: string; className?: string }> = ({
  color,
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
    <circle cx="18" cy="11" r="7" fill="#FBBF24" fillOpacity="0.28" className="diya-glow" />
    <path
      d="M18 5C20.5 9 21.5 12 18 15C14.5 12 15.5 9 18 5Z"
      fill="#F59E0B"
    />
    <path d="M18 8.5C19.2 10.5 19.4 12 18 13.5C16.6 12 16.8 10.5 18 8.5Z" fill="#FEF3C7" />
    <path
      d="M7 20C7 25.5 11.8 29 18 29C24.2 29 29 25.5 29 20H7Z"
      fill={color}
      stroke="#D4AF37"
      strokeWidth="1"
    />
  </svg>
);

/** Organic scalloped / curved wave section divider */
export const WaveDivider: React.FC<{
  fill: string;
  flip?: boolean;
  className?: string;
}> = ({ fill, flip = false, className = '' }) => (
  <div
    aria-hidden="true"
    className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
      flip ? 'rotate-180' : ''
    } ${className}`}
  >
    <svg
      viewBox="0 0 1440 72"
      preserveAspectRatio="none"
      className="w-full h-9 sm:h-14 block"
    >
      <path
        d="M0,32 C240,72 480,0 720,34 C960,68 1200,4 1440,36 L1440,72 L0,72 Z"
        fill={fill}
      />
    </svg>
  </div>
);
