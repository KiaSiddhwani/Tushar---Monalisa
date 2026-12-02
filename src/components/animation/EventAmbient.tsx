import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { useElementOnScreen, useWeddingAnimation } from './AnimationContext';

type EventFlavor = 'haldi' | 'sangeet' | 'baraat' | 'reception' | 'default';

interface EventAmbientProps {
  eventName: string;
  accentColor: string;
}

function detectFlavor(name: string): EventFlavor {
  const lower = name.toLowerCase();
  if (lower.includes('haldi')) return 'haldi';
  if (lower.includes('sangeet') || lower.includes('mehendi')) return 'sangeet';
  if (lower.includes('baraat') || lower.includes('barat') || lower.includes('wedding') || lower.includes('phera')) {
    return 'baraat';
  }
  if (lower.includes('reception')) return 'reception';
  return 'default';
}

const ReceptionSkyCanvas: React.FC<{ accentColor: string; active: boolean; isMobile: boolean }> = ({
  accentColor,
  active,
  isMobile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = isMobile ? 14 : 20;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * (width || 400),
      y: Math.random() * (height || 600) * 0.78,
      r: 0.9 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.025 + Math.random() * 0.03,
    }));

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
    }

    let sparks: Spark[] = [];
    let nextBurstAt = 24;
    let tick = 0;

    const spawnBurst = () => {
      const cx = (0.18 + Math.random() * 0.64) * (width || 400);
      const cy = (0.14 + Math.random() * 0.34) * (height || 500);
      const count = isMobile ? 14 : 20;
      const palette = ['#FCD34D', '#FDE68A', accentColor, '#FFFFFF'];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const speed = 1.2 + Math.random() * 2.1;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 46 + Math.random() * 22,
          color: palette[i % palette.length],
        });
      }
      if (sparks.length > 36) sparks = sparks.slice(-36);
    };

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + ((Math.sin(s.phase) + 1) / 2) * 0.55;
        ctx.fillStyle = '#FDE68A';
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (tick >= nextBurstAt) {
        spawnBurst();
        nextBurstAt = tick + (isMobile ? 125 : 95);
      }

      sparks = sparks.filter((p) => p.life < p.maxLife);
      for (const p of sparks) {
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.032;
        p.vx *= 0.98;
        const progress = p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, (1 - progress) * 0.85);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, accentColor, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
};

export const EventAmbient: React.FC<EventAmbientProps> = ({ eventName, accentColor }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isOnScreen = useElementOnScreen(containerRef, '80px 0px');
  const { canAmbient, isMobileViewport } = useWeddingAnimation();

  const flavor = detectFlavor(eventName);
  const particleCount = isMobileViewport ? 12 : 18;

  const particles = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        id: i,
        left: 4 + ((i * 92) / Math.max(1, particleCount - 1)),
        duration: 6.5 + (i % 5) * 1.4,
        delay: (i * 0.48) % 4.5,
        size: 7 + (i % 4) * 3,
        sway: i % 2 === 0 ? 18 : -18,
      })),
    [particleCount]
  );

  const baraatConfetti = useMemo(
    () =>
      Array.from({ length: isMobileViewport ? 14 : 20 }, (_, i) => ({
        id: i,
        x: (i / 19 - 0.5) * 260,
        y: -40 - (i % 5) * 34,
        color: i % 3 === 0 ? '#F59E0B' : i % 3 === 1 ? accentColor : '#FDE68A',
      })),
    [isMobileViewport, accentColor]
  );

  if (!canAmbient) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {isOnScreen && flavor === 'haldi' && (
        <>
          <motion.div
            className="absolute -top-12 right-10 w-64 h-64 rounded-full blur-3xl"
            style={{ backgroundColor: accentColor }}
            animate={{ opacity: [0.08, 0.16, 0.08], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute -top-6 rounded-full will-change-transform"
              style={{
                left: `${p.left}%`,
                width: p.id % 3 === 0 ? p.size * 0.55 : p.size,
                height: p.id % 3 === 0 ? p.size * 0.55 : p.size * 1.3,
                backgroundColor: p.id % 2 === 0 ? '#FBBF24' : accentColor,
                borderRadius: p.id % 3 === 0 ? '9999px' : '60% 40% 70% 30%',
              }}
              initial={{ y: '-5%', x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: ['0vh', '95vh'],
                x: [0, p.sway, -p.sway * 0.5, 0],
                opacity: [0, 0.55, 0.45, 0],
                rotate: [0, 140, 280],
              }}
              transition={{
                duration: p.duration + 1.5,
                delay: p.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </>
      )}

      {isOnScreen && flavor === 'sangeet' && (
        <>
          <motion.svg
            viewBox="0 0 64 64"
            className="absolute bottom-8 right-6 w-16 h-16 opacity-20"
            animate={{ rotate: [-6, 6, -6], y: [0, -6, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="14" y="10" width="4" height="44" rx="2" transform="rotate(28 16 32)" fill={accentColor} />
            <rect x="44" y="10" width="4" height="44" rx="2" transform="rotate(-28 46 32)" fill="#F59E0B" />
          </motion.svg>

          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute -bottom-6 select-none will-change-transform font-serif"
              style={{
                left: `${p.left}%`,
                fontSize: `${12 + (p.id % 3) * 5}px`,
                color: p.id % 2 === 0 ? accentColor : '#F59E0B',
              }}
              initial={{ y: 0, x: 0, opacity: 0 }}
              animate={{
                y: ['0vh', '-85vh'],
                x: [0, p.sway, 0],
                opacity: [0, 0.52, 0],
              }}
              transition={{
                duration: p.duration + 1.2,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              {p.id % 3 === 0 ? '✦' : p.id % 2 === 0 ? '♪' : '♫'}
            </motion.span>
          ))}
        </>
      )}

      {flavor === 'baraat' && (
        <>
          <div className="absolute inset-x-0 top-1/3 flex justify-center">
            {baraatConfetti.map((c) => (
              <motion.span
                key={c.id}
                className="absolute w-2 h-2 rounded-full"
                style={{ backgroundColor: c.color }}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                whileInView={{
                  x: c.x,
                  y: c.y,
                  opacity: [0, 0.85, 0],
                  scale: [0.5, 1.1, 0.7],
                }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 1.4, ease: 'easeOut', delay: (c.id % 5) * 0.04 }}
              />
            ))}
          </div>

          <motion.div
            className="absolute bottom-3 left-0 flex items-end gap-4 opacity-20"
            initial={{ x: '-20vw', opacity: 0 }}
            whileInView={{ x: '88vw', opacity: [0, 0.26, 0.26, 0] }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 7.5, ease: 'easeInOut' }}
          >
            <svg width="34" height="32" viewBox="0 0 36 32" fill={accentColor}>
              <ellipse cx="18" cy="18" rx="12" ry="8" />
              <line x1="9" y1="12" x2="27" y2="24" stroke="#FDE68A" strokeWidth="1.4" />
              <line x1="27" y1="12" x2="9" y2="24" stroke="#FDE68A" strokeWidth="1.4" />
            </svg>
            <svg width="58" height="48" viewBox="0 0 64 52" fill={accentColor}>
              <path d="M16 32 C18 24 28 22 36 22 L42 12 C44 9 48 9 50 12 L54 15 L50 18 L46 17 L44 26 L47 44 H42 L40 32 H26 L23 44 H18 L20 33 C14 34 11 31 10 27 C13 28 15 30 16 32 Z" />
              <path d="M41 9 L44 4 L46 9 Z" fill="#F59E0B" />
            </svg>
          </motion.div>
        </>
      )}

      {flavor === 'reception' && (
        <ReceptionSkyCanvas
          accentColor={accentColor}
          active={isOnScreen}
          isMobile={isMobileViewport}
        />
      )}

      {isOnScreen && flavor === 'default' && (
        <>
          {particles.slice(0, 10).map((p) => (
            <motion.span
              key={p.id}
              className="absolute bottom-0 text-xs select-none will-change-transform"
              style={{ left: `${p.left}%`, color: accentColor }}
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: ['0vh', '-75vh'], opacity: [0, 0.45, 0] }}
              transition={{
                duration: p.duration + 2,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              ✦
            </motion.span>
          ))}
        </>
      )}
    </div>
  );
};
