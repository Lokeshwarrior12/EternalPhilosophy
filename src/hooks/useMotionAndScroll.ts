import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { useAppStore } from '../store/useAppStore';
import { MOTION_TOKENS } from '../themes/tokens';
import { useReducedMotion } from './useDeviceCapabilities';

export function useLenisSmoothScroll() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const lenis = new Lenis({
      lerp: MOTION_TOKENS.lenisLerp,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion]);
}

export function useThemeSync() {
  const activeThemeId = useAppStore((s) => s.activeThemeId);
  const domainAccent = useAppStore((s) => s.domainAccent);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = activeThemeId;
    if (domainAccent) {
      root.style.setProperty('--accent', domainAccent);
    } else {
      root.style.removeProperty('--accent');
    }
  }, [activeThemeId, domainAccent]);
}

export function useScrollProgress() {
  const [scrollY, setScrollY] = useState(0);
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const vh = window.innerHeight || 900;
      setScrollY(y);
      setRatio(Math.min(1, Math.max(0, y / vh)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return { scrollY, ratio };
}
