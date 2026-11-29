import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { THEMES } from '../themes/themes';
import { MOTION_TOKENS } from '../themes/tokens';
import { useReducedMotion } from '../hooks/useDeviceCapabilities';

function formatAstroCoord(x: number, y: number, w: number, h: number): string {
  const nx = Math.max(0, Math.min(1, x / (w || 1440)));
  const ny = Math.max(0, Math.min(1, y / (h || 900)));
  const raHours = Math.floor(nx * 24);
  const raMin = Math.floor(((nx * 24) % 1) * 60);
  const decDeg = Math.round((0.5 - ny) * 140);
  const decSign = decDeg >= 0 ? '+' : '';
  return `α ${String(raHours).padStart(2, '0')}h ${String(raMin).padStart(2, '0')}m · δ ${decSign}${decDeg}°`;
}

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const activeThemeId = useAppStore((s) => s.activeThemeId);
  const domainAccent = useAppStore((s) => s.domainAccent);
  const theme = THEMES[activeThemeId];

  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState<'default' | 'enter' | 'drag'>('default');

  const ringRef = useRef<HTMLDivElement | null>(null);
  const crosshairRef = useRef<HTMLDivElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const targetPos = useRef({ x: -120, y: -120 });
  const currentPos = useRef({ x: -120, y: -120 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      setEnabled(false);
      document.body.classList.remove('custom-cursor-active');
      return;
    }
    const fineMq = window.matchMedia('(pointer: fine)');
    const update = () => {
      const ok = fineMq.matches && !reducedMotion;
      setEnabled(ok);
      document.body.classList.toggle('custom-cursor-active', ok);
    };
    update();
    fineMq.addEventListener('change', update);
    return () => {
      fineMq.removeEventListener('change', update);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      if (currentPos.current.x < 0) {
        currentPos.current.x = e.clientX;
        currentPos.current.y = e.clientY;
      }

      if (coordRef.current) {
        coordRef.current.textContent = formatAstroCoord(
          e.clientX,
          e.clientY,
          window.innerWidth,
          window.innerHeight
        );
      }

      const el = e.target as HTMLElement | null;
      if (!el) return;
      const customTarget = el.closest('[data-cursor]');
      if (customTarget) {
        const mode = customTarget.getAttribute('data-cursor');
        setCursorMode(mode === 'drag' ? 'drag' : 'enter');
        return;
      }
      if (el.closest('canvas')) {
        setCursorMode('drag');
        return;
      }
      if (el.closest('a, button, [role="button"], select, summary')) {
        setCursorMode('enter');
        return;
      }
      setCursorMode('default');
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const alpha = 1 - Math.exp(-MOTION_TOKENS.cursorSmoothing * dt);
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * alpha;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * alpha;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (crosshairRef.current) {
        crosshairRef.current.style.transform = `translate3d(${targetPos.current.x}px, ${targetPos.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const accentColor = domainAccent ?? theme.cursor.ring;
  const expanded = cursorMode !== 'default';
  const size = expanded ? 68 : 26;
  const label = cursorMode === 'drag' ? 'DRAG' : theme.cursor.label;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      {/* Precision brass ring / expanded instrument verb */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 rounded-full flex items-center justify-center transition-[width,height,background-color,border-color] duration-200"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: `1px solid ${accentColor}`,
          backgroundColor: expanded
            ? `color-mix(in srgb, ${accentColor} 14%, transparent)`
            : 'transparent',
        }}
      >
        {expanded && (
          <span
            className="font-mono-tabular text-[9px] font-medium tracking-[0.18em] uppercase"
            style={{ color: accentColor }}
          >
            {label}
          </span>
        )}
      </div>

      {/* Center hairline crosshair + astronomical coordinate readout */}
      <div ref={crosshairRef} className="fixed top-0 left-0">
        <div
          className="w-[10px] h-px -translate-x-1/2 -translate-y-1/2"
          style={{ backgroundColor: accentColor }}
        />
        <div
          className="w-px h-[10px] -translate-x-1/2 -translate-y-1/2"
          style={{ backgroundColor: accentColor }}
        />
        {!expanded && (
          <span
            ref={coordRef}
            className="hidden xl:block absolute left-3 top-2.5 font-mono-tabular text-[9px] tracking-[0.12em] whitespace-nowrap opacity-60"
            style={{ color: accentColor }}
          >
            α 14h 52m · δ +19°
          </span>
        )}
      </div>
    </div>
  );
}
