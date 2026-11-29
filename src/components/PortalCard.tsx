import { useState } from 'react';
import type { CivilizationSpec } from '../data/civilizations';
import { THEMES } from '../themes/themes';
import { ThemeOrnamentSvg } from '../themes/Ornaments';
import { PortalArtwork } from './artwork/OriginalArtwork';
import { useReducedMotion } from '../hooks/useDeviceCapabilities';

interface PortalCardProps {
  civilization: CivilizationSpec;
  onEnter: (
    civ: CivilizationSpec,
    origin: { x: number; y: number }
  ) => void;
}

// Architectural doorway frieze height variations (horizon skyline rhythm)
const DOORWAY_HEIGHT_CLS: Record<string, string> = {
  india: 'h-[310px] sm:h-[390px]',
  buddhist: 'h-[295px] sm:h-[355px]',
  greece: 'h-[305px] sm:h-[375px]',
  rome: 'h-[310px] sm:h-[385px]',
  egypt: 'h-[290px] sm:h-[350px]',
  china: 'h-[315px] sm:h-[395px]',
  japan: 'h-[290px] sm:h-[345px]',
  islamic: 'h-[305px] sm:h-[380px]',
  africa: 'h-[298px] sm:h-[365px]',
};

export function PortalCard({ civilization, onEnter }: PortalCardProps) {
  const reducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const theme = THEMES[civilization.themeId];
  const heightCls = DOORWAY_HEIGHT_CLS[civilization.slug] ?? 'h-[300px] sm:h-[370px]';

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -14, y: ny * -14 });
  };

  return (
    <a
      href={`/civilizations/${civilization.slug}`}
      data-cursor="enter"
      onClick={(e) => {
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        const ox = ((rect.left + rect.width / 2) / (window.innerWidth || 1)) * 100;
        const oy = ((rect.top + rect.height / 2) / (window.innerHeight || 1)) * 100;
        onEnter(civilization, { x: ox, y: oy });
      }}
      onMouseMove={handleMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className={`group relative shrink-0 snap-start w-[176px] sm:w-[208px] ${heightCls} rounded-none border border-[var(--rule)] hover:border-[var(--accent)] overflow-hidden select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]`}
      style={{ backgroundColor: 'var(--bg2)' }}
    >
      {/* Top architectural brass lintel rule */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[2px] z-20 opacity-70 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: theme.palette.accent }}
      />

      {/* Inner artwork with subtle depth parallax */}
      <div
        className="absolute inset-[-14px] transition-transform duration-500 ease-out"
        style={{
          transform: reducedMotion
            ? undefined
            : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      >
        <PortalArtwork slug={civilization.slug} name={civilization.name} />
      </div>

      {/* Top right engraved cultural ornament */}
      <div
        className="absolute top-4 right-3.5 z-10 transition-opacity duration-300"
        style={{ color: theme.palette.accent }}
      >
        <ThemeOrnamentSvg
          type={theme.ornament}
          animateStroke
          className="w-7 h-7 opacity-85"
        />
      </div>

      {/* Bottom doorway threshold lockup */}
      <div className="relative z-10 h-full flex flex-col justify-end p-4 text-left">
        <p
          className="text-xs tracking-wide mb-1"
          style={{
            fontFamily: theme.fonts.native ?? theme.fonts.display,
            color: theme.palette.accent,
          }}
        >
          {civilization.nativeName}
        </p>
        <h3
          className="text-xl sm:text-[22px] font-medium text-[#F4EFE4] leading-tight"
          style={{ fontFamily: theme.fonts.display }}
        >
          {civilization.name}
        </h3>
        <div className="mt-2 pt-2 border-t border-white/15 flex items-center justify-between gap-2">
          <p className="text-[11px] text-[#F4EFE4]/75 line-clamp-1">
            {civilization.descriptor}
          </p>
          <span
            aria-hidden="true"
            className="font-mono-tabular text-xs text-[#F4EFE4]/75 group-hover:text-[var(--accent)] transition-colors shrink-0"
          >
            ↗
          </span>
        </div>
      </div>
    </a>
  );
}
