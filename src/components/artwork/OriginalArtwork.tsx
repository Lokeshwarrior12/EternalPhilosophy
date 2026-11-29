import type { FeaturedBookItem } from '../../data/civilizations';
import type { ThemeId } from '../../themes/themes';
import { CLEAN_WORLD_IMAGE_URLS } from '../three/sceneMaterials';

interface PortalArtworkProps {
  slug: Exclude<ThemeId, 'cosmos'>;
  name: string;
}

const PORTAL_PALETTES: Record<
  Exclude<ThemeId, 'cosmos'>,
  { bgTop: string; bgMid: string; bgBot: string; accent: string; glow: string; objectPosition?: string }
> = {
  india: { bgTop: '#1A0F4A', bgMid: '#3B2378', bgBot: '#120828', accent: '#F28C28', glow: '#E3B55B', objectPosition: 'center center' },
  buddhist: { bgTop: '#06154E', bgMid: '#183396', bgBot: '#050C2B', accent: '#FFC85A', glow: '#F2A33A', objectPosition: 'center 42%' },
  greece: { bgTop: '#244A73', bgMid: '#A8B7C4', bgBot: '#1E2530', accent: '#2F6DA8', glow: '#F7F1E3', objectPosition: 'center 35%' },
  rome: { bgTop: '#4A0F14', bgMid: '#7D191E', bgBot: '#1D0608', accent: '#D4A537', glow: '#F6EFE2', objectPosition: 'center 40%' },
  egypt: { bgTop: '#1F180D', bgMid: '#4A3818', bgBot: '#0E0A05', accent: '#C9A24A', glow: '#2BB3A6', objectPosition: '76% 35%' },
  china: { bgTop: '#2A1813', bgMid: '#5A2117', bgBot: '#140D0A', accent: '#F07A2B', glow: '#3E8E6B', objectPosition: '28% 45%' },
  japan: { bgTop: '#160B0B', bgMid: '#361412', bgBot: '#080606', accent: '#D9301F', glow: '#F4E7D3' },
  islamic: { bgTop: '#0B163C', bgMid: '#1C3F94', bgBot: '#060B21', accent: '#D8AE4A', glow: '#27B4B0', objectPosition: '72% 40%' },
  africa: { bgTop: '#2D160B', bgMid: '#6E3217', bgBot: '#150B06', accent: '#E5A93C', glow: '#E0572B', objectPosition: 'center 42%' },
};

export function PortalArtwork({ slug, name }: PortalArtworkProps) {
  const p = PORTAL_PALETTES[slug];
  const imageUrl = CLEAN_WORLD_IMAGE_URLS[slug];

  if (imageUrl) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <img
          src={imageUrl}
          alt={`${name} atmospheric artwork`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          style={{ objectPosition: p.objectPosition ?? 'center center' }}
        />
        {/* Clean bottom-only legibility scrim so upper artwork shows at full vibrancy */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, transparent 0%, transparent 48%, rgba(5,6,11,0.52) 74%, rgba(5,6,11,0.92) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 35%, transparent 58%, ${p.bgBot}55 100%)`,
          }}
        />
      </div>
    );
  }

  // Watermark-free atmospheric illustration for Buddhist World & Japan
  return (
    <svg
      viewBox="0 0 260 380"
      role="img"
      aria-label={`${name} atmospheric illustration`}
      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
    >
      <defs>
        <linearGradient id={`grad-${slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.bgTop} />
          <stop offset="56%" stopColor={p.bgMid} />
          <stop offset="100%" stopColor={p.bgBot} />
        </linearGradient>
        <radialGradient id={`rad-${slug}`} cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor={p.glow} stopOpacity="0.52" />
          <stop offset="65%" stopColor={p.accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fade-${slug}`} x1="0" y1="0.45" x2="0" y2="1">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="100%" stopColor="#05060B" stopOpacity="0.94" />
        </linearGradient>
      </defs>

      <rect width="260" height="380" fill={`url(#grad-${slug})`} />
      <rect width="260" height="380" fill={`url(#rad-${slug})`} />

      {slug === 'buddhist' && (
        <g opacity="0.94">
          <circle cx="130" cy="136" r="64" fill={p.glow} fillOpacity="0.22" stroke={p.accent} strokeWidth="1" />
          <circle cx="130" cy="136" r="42" fill={p.accent} fillOpacity="0.18" />
          <path d="M130 232 V132 M130 175 Q98 148 80 120 M130 162 Q162 138 182 114" stroke="#081030" strokeWidth="4.8" strokeLinecap="round" fill="none" />
          <ellipse cx="130" cy="272" rx="102" ry="14" stroke={p.accent} strokeOpacity="0.55" fill="none" />
          <ellipse cx="130" cy="296" rx="72" ry="9" stroke={p.glow} strokeOpacity="0.38" fill="none" />
          <path d="M0 245 Q130 230 260 245 L260 380 L0 380 Z" fill="#03081C" fillOpacity="0.82" />
        </g>
      )}

      {slug === 'japan' && (
        <g>
          <circle cx="130" cy="136" r="58" fill={p.accent} fillOpacity="0.36" stroke={p.glow} strokeWidth="1.5" strokeOpacity="0.55" />
          <path d="M0 250 Q72 204 138 236 T260 218 L260 380 L0 380 Z" fill="#14090A" fillOpacity="0.72" />
          <path d="M62 174 C96 184 164 184 198 174 M78 196 H182 M96 178 V288 M164 178 V288" stroke="#0B0707" strokeWidth="7.5" strokeLinecap="round" fill="none" />
          <rect x="0" y="286" width="260" height="94" fill="#060404" fillOpacity="0.92" />
        </g>
      )}

      <rect width="260" height="380" fill={`url(#fade-${slug})`} />
    </svg>
  );
}

export function BookCoverArt({ book }: { book: FeaturedBookItem }) {
  return (
    <div
      className="relative w-full aspect-[3/4] rounded-none overflow-hidden border border-[var(--rule)] group-hover:border-[var(--accent)] transition-colors flex flex-col justify-between p-5 select-none"
      style={{
        background:
          'linear-gradient(160deg, color-mix(in srgb, var(--accent) 12%, var(--bg2)) 0%, var(--bg) 78%)',
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-mono-tabular uppercase tracking-widest text-[var(--muted)]">
        <span>{book.period}</span>
        <span className="text-[var(--accent)]">{book.motif}</span>
      </div>

      {/* Central engraved geometric emblem */}
      <div className="my-auto flex items-center justify-center py-3">
        <svg viewBox="0 0 80 80" className="w-16 h-16 text-[var(--accent)] opacity-85" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.45" />
          <circle cx="40" cy="40" r="20" stroke="currentColor" strokeWidth="1.1" />
          <polygon points="40,14 62,54 18,54" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.7" />
          <circle cx="40" cy="40" r="2.5" fill="currentColor" />
        </svg>
      </div>

      <div className="border-t border-[var(--rule)] pt-3">
        {book.nativeTitle && (
          <p className="font-native text-xs text-[var(--accent)] truncate">{book.nativeTitle}</p>
        )}
        <p className="font-display text-lg font-normal text-[var(--ink)] leading-snug line-clamp-2 mt-0.5">
          {book.title}
        </p>
        <p className="text-[11px] font-mono-tabular text-[var(--muted)] mt-1 truncate">{book.author}</p>
      </div>
    </div>
  );
}
