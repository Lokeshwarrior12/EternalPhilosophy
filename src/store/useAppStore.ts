import { create } from 'zustand';
import type { ThemeId, TransitionType } from '../themes/themes';
import type { QualityTier } from '../themes/tokens';

interface TransitionState {
  active: boolean;
  type: TransitionType;
  targetTheme: ThemeId;
  targetPath: string;
  originX: number;
  originY: number;
}

interface AppStoreState {
  activeThemeId: ThemeId;
  domainAccent: string | null;
  hoveredDomainId: string | null;
  heroCtaHovered: boolean;
  observatoryLatitude: 'default' | 'athens' | 'ujjain';
  diving: boolean;
  qualityTier: QualityTier;
  transition: TransitionState | null;

  setTheme: (themeId: ThemeId, domainAccent?: string | null) => void;
  setDomainAccent: (accent: string | null) => void;
  setHoveredDomainId: (id: string | null) => void;
  setHeroCtaHovered: (hovered: boolean) => void;
  setObservatoryLatitude: (loc: 'default' | 'athens' | 'ujjain') => void;
  setDiving: (diving: boolean) => void;
  setQualityTier: (tier: QualityTier) => void;
  stepDownQualityTier: () => void;
  startTransition: (payload: Omit<TransitionState, 'active'>) => void;
  clearTransition: () => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  activeThemeId: 'cosmos',
  domainAccent: null,
  hoveredDomainId: null,
  heroCtaHovered: false,
  observatoryLatitude: 'default',
  diving: false,
  qualityTier: 'high',
  transition: null,

  setTheme: (themeId, domainAccent = null) =>
    set({ activeThemeId: themeId, domainAccent }),

  setDomainAccent: (accent) => set({ domainAccent: accent }),

  setHoveredDomainId: (id) => set({ hoveredDomainId: id }),

  setHeroCtaHovered: (hovered) => set({ heroCtaHovered: hovered }),

  setObservatoryLatitude: (loc) => set({ observatoryLatitude: loc }),

  setDiving: (diving) => set({ diving }),

  setQualityTier: (tier) => set({ qualityTier: tier }),

  stepDownQualityTier: () =>
    set((s) => ({
      qualityTier: s.qualityTier === 'high' ? 'medium' : 'low',
    })),

  startTransition: (payload) =>
    set({
      transition: {
        ...payload,
        active: true,
      },
    }),

  clearTransition: () => set({ transition: null }),
}));
