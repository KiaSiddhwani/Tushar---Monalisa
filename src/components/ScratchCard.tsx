import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { FontPair, ThemePalette } from '../data/themes';
import { FoilColorId, ScratchCardConfig } from '../types/invitation';
import { formatTime12h, getDateParts, playRevealChime } from '../utils/helpers';
import { FireworkBurst, GlowSpaceText, useWeddingAnimation } from './animation';
import { FloralCluster, GoldDivider, MandalaCrest } from './Ornaments';

interface ScratchCardProps {
  weddingDate: string;
  weddingTime: string;
  celebrationStartNote: string;
  city: string;
  coupleLabel: string;
  config: ScratchCardConfig;
  palette: ThemePalette;
  fontPair: FontPair;
  musicEnabled: boolean;
  onComplete: () => void;
}

const FOIL_STYLES: Record<
  FoilColorId,
  { stops: [string, string, string]; stroke: string; text: string }
> = {
  gold: {
    stops: ['#B4832C', '#F2D27A', '#A87424'],
    stroke: 'rgba(110, 68, 12, 0.25)',
    text: '#4B2D0B',
  },
  'rose-gold': {
    stops: ['#B97A73', '#F1C5BE', '#A3635C'],
    stroke: 'rgba(98, 46, 42, 0.24)',
    text: '#4A211E',
  },
  silver: {
    stops: ['#9CA3AF', '#E5E7EB', '#8A919E'],
    stroke: 'rgba(55, 65, 81, 0.24)',
    text: '#1F2937',
  },
  maroon: {
    stops: ['#5C1425', '#8C2840', '#4A0F1D'],
    stroke: 'rgba(243, 211, 130, 0.3)',
    text: '#F9E7BA',
  },
};

interface ConfettiDot {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({
  weddingDate,
  weddingTime,
  celebrationStartNote,
  city,
  coupleLabel,
  config,
  palette,
  fontPair,
  musicEnabled,
  onComplete,
}) => {
  const { canAmbient, isOff, prefersReducedMotion, isMobileViewport } = useWeddingAnimation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const clearedRef = useRef(false);
  const completedOnceRef = useRef(false);
  const [isCleared, setIsCleared] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [confetti, setConfetti] = useState<ConfettiDot[]>([]);

  const dateParts = getDateParts(weddingDate);
  const foil = FOIL_STYLES[config.foilColor] || FOIL_STYLES.gold;

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || clearedRef.current) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, foil.stops[0]);
    grad.addColorStop(0.5, foil.stops[1]);
    grad.addColorStop(1, foil.stops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)';
      const sx = Math.random() * rect.width;
      const sy = Math.random() * rect.height;
      ctx.fillRect(sx, sy, 2, 2);
    }

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    ctx.strokeStyle = foil.stroke;
    ctx.lineWidth = 1.2;
    [52, 82, 112].forEach((r, idx) => {
      ctx.beginPath();
      if (idx === 1) ctx.setLineDash([4, 5]);
      else ctx.setLineDash([]);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.fillStyle = foil.stroke;
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      const hx = cx + Math.cos(ang) * 96;
      const hy = cy + Math.sin(ang) * 96;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = foil.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    const label = config.promptText || 'Scratch to reveal the date ✨';
    ctx.fillText(label, cx, cy, rect.width - 40);
  }, [config.promptText, foil]);

  useEffect(() => {
    paintFoil();
    const onResize = () => paintFoil();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [paintFoil]);

  const handleContinue = useCallback(() => {
    if (completedOnceRef.current) return;
    completedOnceRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!isCleared) return;
    const timer = window.setTimeout(() => {
      handleContinue();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [isCleared, handleContinue]);

  const triggerRevealCelebration = useCallback(() => {
    if (clearedRef.current) return;
    clearedRef.current = true;
    setIsCleared(true);
    setScratchPercent(100);
    if (musicEnabled) {
      playRevealChime();
    }
    if (!canAmbient || isOff || prefersReducedMotion) {
      setConfetti([]);
      return;
    }
    const burstColors = ['#F59E0B', '#BE123C', '#FDE68A', '#FB7185', '#FFFFFF'];
    const count = isMobileViewport ? 16 : 26;
    setConfetti(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 320,
        y: (Math.random() - 0.65) * 320,
        color: burstColors[i % burstColors.length],
        size: 5 + Math.random() * 6,
      }))
    );
  }, [musicEnabled, canAmbient, isOff, prefersReducedMotion, isMobileViewport]);

  const checkScratchedPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    if (!width || !height) return;

    const imageData = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;
    let total = 0;
    for (let i = 3; i < imageData.length; i += 48) {
      total += 1;
      if (imageData[i] < 40) transparent += 1;
    }
    const pct = total > 0 ? Math.round((transparent / total) * 100) : 0;
    setScratchPercent(pct);
    if (pct >= 52) {
      triggerRevealCelebration();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = canvas.width / rect.width;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 52;

    ctx.beginPath();
    if (lastPosRef.current) {
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    } else {
      ctx.moveTo(x - 0.5, y - 0.5);
    }
    ctx.lineTo(x, y);
    ctx.stroke();

    const grad = ctx.createRadialGradient(x, y, 10, x, y, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.95)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    lastPosRef.current = { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (clearedRef.current) return;
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || clearedRef.current) return;
    scratchAt(e.clientX, e.clientY);
    if (Math.random() < 0.25) {
      checkScratchedPercentage();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPosRef.current = null;
    checkScratchedPercentage();
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center p-5 sm:p-8 overflow-y-auto"
      style={{
        background: `radial-gradient(circle at 50% 35%, ${palette.bgSecondary} 0%, ${palette.bg} 75%)`,
        color: palette.text,
        fontFamily: fontPair.bodyFont,
      }}
    >
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-36 sm:h-36 absolute top-0 left-0 pointer-events-none opacity-80"
      />
      <FloralCluster
        accentColor={palette.accent}
        className="w-28 h-28 sm:w-36 sm:h-36 absolute bottom-0 right-0 rotate-180 pointer-events-none opacity-80"
      />

      <div className="relative z-10 w-full max-w-md text-center">
        <p
          className="text-xs uppercase tracking-[0.24em] mb-2"
          style={{ color: palette.accent }}
        >
          {coupleLabel}
        </p>

        <GlowSpaceText
          as="h2"
          className="text-3xl sm:text-4xl font-medium mb-2 text-balance"
          style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
        >
          {isCleared ? config.revealMessage || 'Save the date!' : 'An Auspicious Date Awaits'}
        </GlowSpaceText>

        <GoldDivider color={palette.accent} />

        <div
          ref={containerRef}
          className="relative mx-auto mt-5 w-full max-w-sm aspect-[4/4.3] rounded-[2rem] overflow-hidden flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${palette.surface} 0%, ${palette.bgSecondary} 100%)`,
            border: `1.5px solid ${palette.accent}70`,
            boxShadow: `0 22px 55px ${palette.isDark ? 'rgba(0,0,0,0.45)' : 'rgba(107,29,47,0.12)'}`,
          }}
        >
          <div className="relative z-0 px-6 py-8 flex flex-col items-center justify-center text-center select-none">
            <MandalaCrest color={palette.accent} className="w-12 h-12 mb-3 opacity-80" />
            <p
              className="text-xs uppercase tracking-[0.24em] mb-2"
              style={{ color: palette.accent }}
            >
              {dateParts.weekday}
            </p>
            <div
              className="text-6xl sm:text-7xl font-semibold tabular-nums leading-none mb-2"
              style={{ fontFamily: fontPair.headingFont, color: palette.primary }}
            >
              {dateParts.day}
            </div>
            <p
              className="text-xl sm:text-2xl tracking-wide mb-2"
              style={{ fontFamily: fontPair.headingFont, color: palette.text }}
            >
              {dateParts.monthLong} {dateParts.year}
            </p>
            <p className="text-xs sm:text-sm" style={{ color: palette.textMuted }}>
              {formatTime12h(weddingTime)}
              {city ? ` · ${city}` : ''}
            </p>
            {celebrationStartNote && (
              <p className="mt-2.5 text-xs font-medium" style={{ color: palette.accent }}>
                {celebrationStartNote}
              </p>
            )}
          </div>

          <FireworkBurst trigger={isCleared} />

          {isCleared &&
            canAmbient &&
            !prefersReducedMotion &&
            confetti.map((dot) => (
              <motion.span
                key={dot.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: dot.x, y: dot.y, scale: [0, 1.2, 0.7], opacity: [1, 1, 0] }}
                transition={{ duration: 1.15, ease: 'easeOut' }}
                className="pointer-events-none absolute z-20 rounded-full"
                style={{
                  width: dot.size,
                  height: dot.size,
                  backgroundColor: dot.color,
                }}
              />
            ))}

          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label={config.promptText || 'Scratch to reveal the wedding date'}
            className={`absolute inset-0 z-10 w-full h-full touch-none cursor-crosshair transition-opacity duration-700 ${
              isCleared ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>

        <div className="mt-7 min-h-[68px] flex flex-col items-center justify-center gap-3">
          {isCleared ? (
            <motion.button
              type="button"
              initial={isOff || prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleContinue}
              className="min-h-[48px] px-8 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2 shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: palette.primary,
                color: palette.primaryText,
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span>Continue to Invitation</span>
              <ArrowDown className="w-4 h-4" />
            </motion.button>
          ) : (
            <>
              <p className="text-xs" style={{ color: palette.textMuted }}>
                {scratchPercent > 5
                  ? `Revealing... ${Math.min(100, Math.round((scratchPercent / 52) * 100))}%`
                  : 'Rub gently across the foil with your finger or mouse'}
              </p>
              <button
                type="button"
                onClick={handleContinue}
                className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100 py-1 px-3 cursor-pointer"
                style={{ color: palette.textMuted }}
              >
                Skip for now
              </button>
            </>
          )}
        </div>
      </div>
    </motion.section>
  );
};
