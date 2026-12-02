import React, { createContext, useContext, useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export type AnimationLevel = 'full' | 'light' | 'off';

const ANIMATION_LEVEL_STORAGE_KEY = 'wedding_animation_level';
const INVOCATION_STORAGE_KEY = 'wedding_invocation_text';
export const DEFAULT_INVOCATION_TEXT = 'Shree Ganeshaya Namah';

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

function loadSavedAnimationLevel(): AnimationLevel {
  try {
    const saved = localStorage.getItem(ANIMATION_LEVEL_STORAGE_KEY);
    if (saved === 'full' || saved === 'light' || saved === 'off') {
      return saved;
    }
  } catch {
    // ignore
  }
  return getDefaultAnimationLevel();
}

function loadSavedInvocationText(): string {
  try {
    const saved = localStorage.getItem(INVOCATION_STORAGE_KEY);
    if (typeof saved === 'string' && saved.trim()) {
      return saved;
    }
  } catch {
    // ignore
  }
  return DEFAULT_INVOCATION_TEXT;
}

interface AnimationContextValue {
  animationLevel: AnimationLevel;
  setAnimationLevel: (next: AnimationLevel) => void;
  invocationText: string;
  setInvocationText: (next: string) => void;
  prefersReducedMotion: boolean;
  isOff: boolean;
  canReveal: boolean;
  canAmbient: boolean;
  isMobileViewport: boolean;
}

const AnimationContext = createContext<AnimationContextValue>({
  animationLevel: 'full',
  setAnimationLevel: () => {},
  invocationText: DEFAULT_INVOCATION_TEXT,
  setInvocationText: () => {},
  prefersReducedMotion: false,
  isOff: false,
  canReveal: true,
  canAmbient: true,
  isMobileViewport: false,
});

export const AnimationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [animationLevel, setAnimationLevelState] = useState<AnimationLevel>(loadSavedAnimationLevel);
  const [invocationText, setInvocationTextState] = useState<string>(loadSavedInvocationText);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const setAnimationLevel = (next: AnimationLevel) => {
    setAnimationLevelState(next);
    try {
      localStorage.setItem(ANIMATION_LEVEL_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const setInvocationText = (next: string) => {
    setInvocationTextState(next);
    try {
      localStorage.setItem(INVOCATION_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const isOff = prefersReducedMotion || animationLevel === 'off';
  const canReveal = !isOff && (animationLevel === 'full' || animationLevel === 'light');
  const canAmbient = !isOff && animationLevel === 'full';

  return (
    <AnimationContext.Provider
      value={{
        animationLevel,
        setAnimationLevel,
        invocationText,
        setInvocationText,
        prefersReducedMotion,
        isOff,
        canReveal,
        canAmbient,
        isMobileViewport,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
};

export function useWeddingAnimation(): AnimationContextValue {
  return useContext(AnimationContext);
}

/**
 * Tracks whether a section/element is currently visible in the viewport so
 * looping or canvas animations pause/unmount when off-screen.
 */
export function useElementOnScreen(
  ref: React.RefObject<Element | null>,
  rootMargin = '100px 0px'
): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsOnScreen(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsOnScreen(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return isOnScreen;
}

/**
 * Global Safety Rule reveal hook:
 * - Returns immediate visible/forced state when animationLevel is 'off' or prefersReducedMotion is true.
 * - Uses IntersectionObserver with low threshold (0.04 <= 0.1) so tall elements on phones always trigger once.
 * - Starts a <= 2.4s failsafe timer once entered (plus a fallback mount timer if observer never triggers)
 *   so no element can ever stay hidden, clipped, blurred, or stuck on initial digits.
 */
export function useSafeReveal(
  ref: React.RefObject<Element | null>,
  delayMs = 0
): { isRevealed: boolean; isForced: boolean } {
  const { canReveal, isOff, prefersReducedMotion } = useWeddingAnimation();
  const skipAnimation = isOff || !canReveal || prefersReducedMotion;

  const [entered, setEntered] = useState<boolean>(skipAnimation);
  const [forced, setForced] = useState<boolean>(skipAnimation);

  useEffect(() => {
    if (skipAnimation) {
      setEntered(true);
      setForced(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      const t = window.setTimeout(() => setForced(true), Math.min(2400, 1200 + delayMs));
      return () => window.clearTimeout(t);
    }

    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && !triggered) {
          triggered = true;
          setEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: '40px 0px', threshold: 0.04 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, skipAnimation, delayMs]);

  useEffect(() => {
    if (skipAnimation || !entered || forced) return;
    const timer = window.setTimeout(() => {
      setForced(true);
    }, Math.min(2400, 1600 + delayMs));
    return () => window.clearTimeout(timer);
  }, [skipAnimation, entered, forced, delayMs]);

  return {
    isRevealed: skipAnimation || entered,
    isForced: skipAnimation || forced,
  };
}
