export const MOTION_TOKENS = {
  easeEntrance: [0.22, 1, 0.36, 1] as const,
  easeTransition: [0.76, 0, 0.18, 1] as const,
  easeEntranceCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeTransitionCss: 'cubic-bezier(0.76, 0, 0.18, 1)',
  durationMicroMs: 320,
  durationRevealMs: 1100,
  durationStaggerMs: 65,
  durationDiveMs: 1350,
  durationThemeSwapMs: 1100,
  durationTransitionMs: 1400,
  reducedTransitionMs: 280,
  lenisLerp: 0.1,
  cursorSmoothing: 16,
  pointerParallaxRate: 3.5,
  pointerParallaxMaxUnits: 0.32,
  cardMaxTiltDeg: 0,
  magneticRadiusPx: 90,
  magneticMaxShiftPx: 10,
} as const;

export const LAYOUT_TOKENS = {
  topBarHeightPx: 72,
  topBarScrollThresholdPx: 36,
  maxContentWidthPx: 1240,
  domainButtonMinHeightPx: 104,
  domainButtonRadiusPx: 0,
  portalWidthDesktopPx: 196,
  portalHeightDesktopPx: 380,
  portalWidthMobilePx: 176,
  portalHeightMobilePx: 310,
  capsuleMinWidthExpr: 'min(88vw, 440px)',
  capsuleHeightDesktopPx: 72,
  capsuleHeightMobilePx: 60,
} as const;

export type QualityTier = 'high' | 'medium' | 'low';

export const QUALITY_BUDGETS: Record<
  QualityTier,
  { particleFactor: number; starCount: number; grainEnabled: boolean; bloomEnabled: boolean; dprMax: number }
> = {
  high: { particleFactor: 1, starCount: 1150, grainEnabled: true, bloomEnabled: true, dprMax: 1.75 },
  medium: { particleFactor: 0.5, starCount: 820, grainEnabled: true, bloomEnabled: true, dprMax: 1.25 },
  low: { particleFactor: 0.2, starCount: 480, grainEnabled: false, bloomEnabled: false, dprMax: 1 },
};
