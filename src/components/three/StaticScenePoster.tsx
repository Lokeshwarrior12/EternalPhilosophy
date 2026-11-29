import type { ThemeId } from '../../themes/themes';
import { THEMES } from '../../themes/themes';
import { ThemeOrnamentSvg } from '../../themes/Ornaments';
import { CLEAN_WORLD_IMAGE_URLS } from './sceneMaterials';

interface StaticScenePosterProps {
  themeId: ThemeId;
  accentColor?: string;
  label?: string;
}

export function StaticScenePoster({
  themeId,
  accentColor,
  label,
}: StaticScenePosterProps) {
  const theme = THEMES[themeId];
  const accent = accentColor ?? theme.palette.accent;
  const imageUrl = CLEAN_WORLD_IMAGE_URLS[themeId];

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      style={{
        background: `radial-gradient(ellipse 75% 60% at 50% 42%, color-mix(in srgb, ${accent} 20%, ${theme.palette.bg2}) 0%, ${theme.palette.bg} 78%)`,
      }}
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: theme.isLight ? 0.48 : 0.48 }}
        />
      )}

      {/* Atmospheric vignette ensuring strong contrast in reduced-motion / 2D fallback mode */}
      <div
        className="absolute inset-0"
        style={{
          background: theme.isLight
            ? `radial-gradient(circle at 50% 45%, rgba(237,231,218,0.28) 0%, ${theme.palette.bg} 88%)`
            : `radial-gradient(circle at 50% 45%, rgba(5,6,11,0.18) 0%, ${theme.palette.bg} 88%)`,
        }}
      />

      <div className="absolute inset-0 flex items-center justify-center opacity-22">
        <div
          className="w-[min(78vw,560px)] h-[min(78vw,560px)] rounded-full border flex items-center justify-center"
          style={{ borderColor: accent }}
        >
          <div
            className="w-[72%] h-[72%] rounded-full border border-dashed flex items-center justify-center"
            style={{ borderColor: theme.palette.accent2 }}
          >
            <ThemeOrnamentSvg type={theme.ornament} className="w-36 h-36 opacity-70" />
          </div>
        </div>
      </div>
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
