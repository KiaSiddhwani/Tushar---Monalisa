import React, { useEffect, useRef } from 'react';
import { useElementOnScreen, useWeddingAnimation } from './animation';

interface PetalAnimationProps {
  enabled: boolean;
  colors?: [string, string, string];
  burstTrigger?: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  swayOffset: number;
  swayAmp: number;
  color: string;
  opacity: number;
  shape: 'rose' | 'marigold' | 'jasmine';
}

export const PetalAnimation: React.FC<PetalAnimationProps> = ({
  enabled,
  colors = ['#F59E0B', '#9F1239', '#FFFBEB'],
  burstTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const { canAmbient, prefersReducedMotion, isMobileViewport } = useWeddingAnimation();
  const isOnScreen = useElementOnScreen(canvasRef, '80px 0px');
  const shouldRun = enabled && canAmbient && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldRun || !isOnScreen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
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

    const shapes: ('rose' | 'marigold' | 'jasmine')[] = ['rose', 'marigold', 'jasmine'];
    const paletteSet = [colors[0], colors[1], '#FFF8E7', '#FB7185', '#FBBF24'];
    const petalCount = isMobileViewport || width < 640 ? 15 : 28;

    petalsRef.current = Array.from({ length: petalCount }, (_, idx) => {
      const shape = shapes[idx % shapes.length];
      return {
        x: Math.random() * (width || 400),
        y: Math.random() * (height || 700),
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.42 + Math.random() * 0.72,
        size: shape === 'jasmine' ? 4 + Math.random() * 3.5 : 5.5 + Math.random() * 6.5,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.025,
        swayOffset: Math.random() * Math.PI * 2,
        swayAmp: 0.28 + Math.random() * 0.38,
        color: shape === 'jasmine' ? '#FFFDF5' : paletteSet[idx % paletteSet.length],
        opacity: shape === 'jasmine' ? 0.65 : 0.4 + Math.random() * 0.42,
        shape,
      };
    });

    let time = 0;
    const render = () => {
      time += 0.018;
      ctx.clearRect(0, 0, width, height);

      for (const p of petalsRef.current) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(time + p.swayOffset) * p.swayAmp;
        p.rotation += p.vr;

        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
          p.vy = 0.42 + Math.random() * 0.72;
          p.vx = (Math.random() - 0.5) * 0.35;
        }
        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'rose') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(
            p.size * 0.95,
            -p.size * 0.45,
            p.size * 0.85,
            p.size * 0.65,
            0,
            p.size * 0.85
          );
          ctx.bezierCurveTo(
            -p.size * 0.85,
            p.size * 0.65,
            -p.size * 0.95,
            -p.size * 0.45,
            0,
            -p.size
          );
          ctx.fill();
        } else if (p.shape === 'marigold') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.55, p.size * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // 5-petal jasmine star
          for (let k = 0; k < 5; k++) {
            ctx.save();
            ctx.rotate((k * Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -p.size * 0.55, p.size * 0.25, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [shouldRun, isOnScreen, isMobileViewport, colors]);

  // Trigger extra petal shower burst when burstTrigger increments
  useEffect(() => {
    if (!burstTrigger || !shouldRun) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.parentElement?.clientWidth || 400;
    const shapes: ('rose' | 'marigold' | 'jasmine')[] = ['rose', 'marigold', 'jasmine'];
    const burstColors = [colors[0], colors[1], '#FBBF24', '#FFFDF5'];
    const burstCount = isMobileViewport ? 12 : 18;

    for (let i = 0; i < burstCount; i++) {
      const shape = shapes[i % shapes.length];
      petalsRef.current.push({
        x: width * (0.2 + Math.random() * 0.6),
        y: -10 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.1 + Math.random() * 1.4,
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.06,
        swayOffset: Math.random() * Math.PI * 2,
        swayAmp: 0.45,
        color: shape === 'jasmine' ? '#FFFDF5' : burstColors[i % burstColors.length],
        opacity: 0.85,
        shape,
      });
    }
    const maxTotal = isMobileViewport ? 28 : 52;
    if (petalsRef.current.length > maxTotal) {
      petalsRef.current = petalsRef.current.slice(-maxTotal);
    }
  }, [burstTrigger, shouldRun, isMobileViewport, colors]);

  if (!shouldRun) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
};
