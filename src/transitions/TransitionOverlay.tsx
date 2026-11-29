import { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { THEMES } from '../themes/themes';
import { ThemeOrnamentSvg } from '../themes/Ornaments';
import { MOTION_TOKENS } from '../themes/tokens';
import { useReducedMotion } from '../hooks/useDeviceCapabilities';

export function TransitionOverlay() {
  const transition = useAppStore((s) => s.transition);
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle');

  useEffect(() => {
    if (!transition?.active) {
      setPhase('idle');
      return;
    }
    setPhase('in');
    const midMs = reducedMotion ? 160 : 650;
    const t = window.setTimeout(() => setPhase('out'), midMs);
    return () => window.clearTimeout(t);
  }, [transition, reducedMotion]);

  if (!transition?.active) return null;

  const targetTheme = THEMES[transition.targetTheme];
  const duration = reducedMotion
    ? MOTION_TOKENS.reducedTransitionMs
    : MOTION_TOKENS.durationTransitionMs / 2;

  const getClipOrTransform = () => {
    if (reducedMotion) {
      return {
        opacity: phase === 'in' ? 1 : 0,
      };
    }

    const ox = `${transition.originX}%`;
    const oy = `${transition.originY}%`;

    switch (transition.type) {
      case 'lotus-bloom':
        return {
          clipPath:
            phase === 'in'
              ? `circle(145% at ${ox} ${oy})`
              : `circle(0% at ${ox} ${oy})`,
          opacity: 1,
        };
      case 'ink-wash':
        return {
          clipPath:
            phase === 'in'
              ? `ellipse(150% 150% at ${ox} ${oy})`
              : `ellipse(0% 0% at ${ox} ${oy})`,
          filter: phase === 'in' ? 'blur(0px)' : 'blur(12px)',
          opacity: phase === 'in' ? 1 : 0,
        };
      case 'marble-slide':
        return {
          transform: phase === 'in' ? 'translateY(0%)' : 'translateY(-100%)',
          opacity: 1,
        };
      case 'sand-wipe':
        return {
          clipPath:
            phase === 'in'
              ? 'inset(0% 0% 0% 0%)'
              : 'inset(0% 0% 0% 100%)',
          opacity: 1,
        };
      case 'tessellate':
        return {
          transform: phase === 'in' ? 'scale(1)' : 'scale(1.06)',
          opacity: phase === 'in' ? 0.98 : 0,
        };
      case 'drum-ripple':
        return {
          clipPath:
            phase === 'in'
              ? 'circle(145% at 50% 50%)'
              : 'circle(0% at 50% 50%)',
          opacity: 1,
        };
      case 'warp':
      default:
        return {
          opacity: phase === 'in' ? 0.96 : 0,
        };
    }
  };

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[80] pointer-events-none flex items-center justify-center"
      style={{
        backgroundColor: targetTheme.palette.bg,
        color: targetTheme.palette.accent,
        transition: `all ${duration}ms ${MOTION_TOKENS.easeTransitionCss}`,
        ...getClipOrTransform(),
      }}
    >
      {/* Subtle pattern layer for sand/tessellate/drum variants */}
      {transition.type === 'drum-ripple' && (
        <div
          className="absolute w-72 h-72 rounded-full border animate-ping opacity-30"
          style={{ borderColor: targetTheme.palette.accent }}
        />
      )}
      {transition.type === 'tessellate' && (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(${targetTheme.palette.accent} 1px, transparent 1px)`,
            backgroundSize: '28px 28px',
          }}
        />
      )}

      <div className="relative flex flex-col items-center gap-4">
        <ThemeOrnamentSvg type={targetTheme.ornament} className="w-20 h-20" />
        <span
          className="ep-label tracking-[0.26em]"
          style={{ color: targetTheme.palette.ink }}
        >
          {targetTheme.label}
        </span>
      </div>
    </div>
  );
}
