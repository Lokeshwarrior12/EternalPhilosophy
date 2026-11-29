import { useAppStore } from '../store/useAppStore';
import { THEMES } from '../themes/themes';
import { QUALITY_BUDGETS } from '../themes/tokens';

export function FilmGrainVignette() {
  const qualityTier = useAppStore((s) => s.qualityTier);
  const activeThemeId = useAppStore((s) => s.activeThemeId);
  const budget = QUALITY_BUDGETS[qualityTier];
  const isLight = THEMES[activeThemeId].isLight;

  return (
    <>
      {budget.grainEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 mix-blend-overlay"
          style={{
            opacity: isLight ? 0.035 : 0.06,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 45%, transparent 58%, rgba(26, 29, 36, 0.14) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(0, 0, 0, 0.45) 100%)',
        }}
      />
    </>
  );
}
