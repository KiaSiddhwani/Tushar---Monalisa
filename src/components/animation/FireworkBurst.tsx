import React, { useEffect, useRef } from 'react';
import { useElementOnScreen, useWeddingAnimation } from './AnimationContext';

interface FireworkBurstProps {
  trigger: boolean | number;
  colors?: string[];
  className?: string;
}

/**
 * Lightweight short gold firework burst on HTML5 Canvas.
 * Active only in 'full' mode and paused off-screen.
 */
export const FireworkBurst: React.FC<FireworkBurstProps> = ({
  trigger,
  colors = ['#FDE68A', '#F59E0B', '#D4AF37', '#FFFBEB'],
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isOnScreen = useElementOnScreen(canvasRef, '40px 0px');
  const { canAmbient, isMobileViewport } = useWeddingAnimation();

  useEffect(() => {
    if (!trigger || !canAmbient || !isOnScreen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    const width = parent?.clientWidth || 340;
    const height = parent?.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width / 2;
    const cy = height / 2;
    const sparkCount = isMobileViewport ? 20 : 32;

    const sparks = Array.from({ length: sparkCount }, (_, i) => {
      const angle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const velocity = 2.2 + Math.random() * 3.4;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 0.6,
        radius: 1.8 + Math.random() * 1.8,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 48 + Math.random() * 22,
      };
    });

    let rafId = 0;

    const frame = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const s of sparks) {
        if (s.life >= s.maxLife) continue;
        alive = true;
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.075;
        s.vx *= 0.965;

        const t = s.life / s.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (alive) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [trigger, canAmbient, isOnScreen, isMobileViewport, colors]);

  if (!canAmbient || !trigger) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full z-20 ${className}`}
    />
  );
};
