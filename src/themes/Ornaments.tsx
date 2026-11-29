import type { OrnamentType } from './themes';

interface OrnamentProps {
  type: OrnamentType;
  className?: string;
  animateStroke?: boolean;
}

/**
 * Handcrafted Armillary Monogram for Eternal Philosophy Observatory
 */
export function BrandStarMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="18" cy="18" r="15.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <ellipse
        cx="18"
        cy="18"
        rx="15.5"
        ry="6.2"
        transform="rotate(-28 18 18)"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <ellipse
        cx="18"
        cy="18"
        rx="15.5"
        ry="6.2"
        transform="rotate(28 18 18)"
        stroke="currentColor"
        strokeOpacity="0.6"
        strokeWidth="0.9"
      />
      <path d="M18 2.5V33.5M2.5 18H33.5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.75" />
      <circle cx="18" cy="18" r="2.1" fill="currentColor" />
    </svg>
  );
}

/**
 * 12 Bespoke Engraved Astronomical / Architectural SVG Glyphs (1.15px stroke, zero cookie-cutter icon circles)
 */
export function DomainGlyphSvg({
  slug,
  className = 'w-9 h-9',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'philosophy':
      // Intersecting dual armillary rings & central point of inquiry
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="20" cy="20" rx="15" ry="5.5" transform="rotate(-30 20 20)" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="20" cy="20" rx="15" ry="5.5" transform="rotate(30 20 20)" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="20" cy="20" r="2" fill="currentColor" />
        </svg>
      );
    case 'religion-spirituality':
      // Eight-petal lotus / sacred axis
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle cx="20" cy="20" r="15.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M20 6C24 14 24 26 20 34C16 26 16 14 20 6Z" stroke="currentColor" strokeWidth="1.15" />
          <path d="M6 20C14 16 26 16 34 20C26 24 14 24 6 20Z" stroke="currentColor" strokeWidth="1.15" />
          <circle cx="20" cy="20" r="2" fill="currentColor" />
        </svg>
      );
    case 'science':
      // Orbital ellipse + planetary trajectory
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(42 20 20)" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(-42 20 20)" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="20" cy="20" r="3" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="30" cy="11" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'mathematics-logic':
      // Golden square inscribed + diagonal ratio arc
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <rect x="7" y="7" width="26" height="26" stroke="currentColor" strokeWidth="1.1" />
          <rect x="12" y="12" width="16" height="16" transform="rotate(45 20 20)" stroke="currentColor" strokeWidth="1.1" />
          <path d="M7 33A26 26 0 0 1 33 7" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" />
        </svg>
      );
    case 'history-civilization':
      // Classical meridian column & horizon plinth
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path d="M8 33H32M10 10H30M13 10V33M20 10V33M27 10V33" stroke="currentColor" strokeWidth="1.15" />
          <path d="M9 10L20 5L31 10" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case 'literature-arts':
      // Unfurled scroll / double folio spine
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path d="M7 9H19V31H7V9ZM21 9H33V31H21V9Z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M10 15H16M10 20H16M24 15H30M24 20H30" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
        </svg>
      );
    case 'psychology-mind':
      // Concentric awareness rings & inward axis
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="1.05" />
          <circle cx="20" cy="20" r="10" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.05" />
          <circle cx="20" cy="20" r="4.5" stroke="currentColor" strokeWidth="1.15" />
          <path d="M20 5V11M20 29V35" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case 'society-politics':
      // Balance beam of Ma'at & civic fulcrum
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path d="M20 7V33M13 33H27M7 13H33" stroke="currentColor" strokeWidth="1.15" />
          <path d="M7 13L11 22H3L7 13ZM33 13L37 22H29L33 13Z" stroke="currentColor" strokeWidth="1.05" />
        </svg>
      );
    case 'technology':
      // Astrolabe reticule & notched meridian quadrant
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.1" />
          <path d="M20 3V9M20 31V37M3 20H9M31 20H37" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 28L28 12" stroke="currentColor" strokeWidth="1.15" />
          <circle cx="20" cy="20" r="3" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case 'indigenous-knowledge':
      // Four cardinal directions & earth-horizon rings
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="1.05" />
          <path d="M5 20H35M20 5V35" stroke="currentColor" strokeWidth="1.05" />
          <circle cx="20" cy="20" r="6" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="20" cy="20" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'medicine-health':
      // Botanical rhythm wave & dual spiral pole
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path d="M20 5V35" stroke="currentColor" strokeWidth="1.1" />
          <path d="M12 10C28 14 28 20 20 20C12 20 12 26 28 30" stroke="currentColor" strokeWidth="1.15" />
          <path d="M28 10C12 14 12 20 20 20C28 20 28 26 12 30" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.1" />
        </svg>
      );
    case 'education-learning':
    default:
      // Stepped Nalanda/Socratic inquiry pyramid & flame point
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <polygon points="20,7 34,32 6,32" stroke="currentColor" strokeWidth="1.1" />
          <path d="M11 24H29M15 17H25" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1" />
          <circle cx="20" cy="7" r="1.8" fill="currentColor" />
        </svg>
      );
  }
}

/**
 * Engraved Lost-Star Astronomical Chart for 404 View
 */
export function LostStarChartSvg({ className = 'w-56 h-56' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" aria-hidden="true" className={className}>
      <circle cx="110" cy="110" r="96" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <circle cx="110" cy="110" r="68" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="3 4" strokeWidth="1" />
      <circle cx="110" cy="110" r="38" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
      <path d="M14 110H206M110 14V206" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.9" />
      <path d="M44 44L176 176M176 44L44 176" stroke="currentColor" strokeOpacity="0.1" strokeWidth="0.8" />
      {/* Charted nearby stars */}
      <circle cx="66" cy="72" r="2" fill="currentColor" fillOpacity="0.65" />
      <circle cx="154" cy="64" r="1.6" fill="currentColor" fillOpacity="0.5" />
      <circle cx="164" cy="148" r="2" fill="currentColor" fillOpacity="0.6" />
      <circle cx="60" cy="158" r="1.5" fill="currentColor" fillOpacity="0.45" />
      {/* Uncharted missing coordinate */}
      <circle cx="128" cy="92" r="9" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1.2" />
      <path d="M124 88L132 96M132 88L124 96" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Islamic & Persian geometric star lattice strip
 */
export function IslamicLatticeStrip({ className = 'w-full h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 24" fill="none" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path
        d="M0 12H480M20 12L32 4L44 12L32 20L20 12ZM80 12L92 4L104 12L92 20L80 12ZM140 12L152 4L164 12L152 20L140 12ZM200 12L212 4L224 12L212 20L200 12ZM260 12L272 4L284 12L272 20L260 12ZM320 12L332 4L344 12L332 20L320 12ZM380 12L392 4L404 12L392 20L380 12ZM440 12L452 4L464 12L452 20L440 12Z"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Japanese self-drawing ensō brush ring
 */
export function JapanEnsoSvg({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
      <path
        d="M44 10C62.8 10 78 25.2 78 44C78 62.8 62.8 78 44 78C25.2 78 10 62.8 10 44C10 29.8 18.7 17.6 31.2 12.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="enso-draw"
      />
    </svg>
  );
}

export function ThemeOrnamentSvg({
  type,
  className = 'w-14 h-14',
  animateStroke = false,
}: OrnamentProps) {
  const strokeCls = animateStroke
    ? 'transition-all duration-700 [stroke-dasharray:260] [stroke-dashoffset:260] group-hover:[stroke-dashoffset:0]'
    : '';

  switch (type) {
    case 'mandala':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="1" className={strokeCls} />
          <polygon points="40,10 66,56 14,56" stroke="currentColor" strokeWidth="1" className={strokeCls} />
          <polygon points="40,70 14,24 66,24" stroke="currentColor" strokeWidth="1" className={strokeCls} />
          <circle cx="40" cy="40" r="14" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.8" />
          <circle cx="40" cy="40" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'lotus':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path
            d="M40 12C48 26 48 44 40 58C32 44 32 26 40 12Z"
            stroke="currentColor"
            strokeWidth="1.1"
            className={strokeCls}
          />
          <path
            d="M40 58C24 52 16 38 18 22C28 28 36 42 40 58Z"
            stroke="currentColor"
            strokeWidth="1"
            className={strokeCls}
          />
          <path
            d="M40 58C56 52 64 38 62 22C52 28 44 42 40 58Z"
            stroke="currentColor"
            strokeWidth="1"
            className={strokeCls}
          />
          <path d="M12 63H68" stroke="currentColor" strokeWidth="1" strokeOpacity="0.65" />
          <circle cx="40" cy="68" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'meander':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 24H36V44H24V34H30M44 24H68V56H12V48H60V32H44V56"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="square"
            className={strokeCls}
          />
          <circle cx="40" cy="40" r="35" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.4" />
        </svg>
      );
    case 'laurel':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path
            d="M36 66C19 58 14 38 22 18M44 66C61 58 66 38 58 18"
            stroke="currentColor"
            strokeWidth="1.2"
            className={strokeCls}
          />
          <path
            d="M24 22L16 26L23 32L14 38L23 44L17 52L27 56M56 22L64 26L57 32L66 38L57 44L63 52L53 56"
            stroke="currentColor"
            strokeWidth="1"
            className={strokeCls}
          />
          <circle cx="40" cy="14" r="3" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case 'hieroglyph':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="40" cy="24" rx="10" ry="13" stroke="currentColor" strokeWidth="1.2" className={strokeCls} />
          <path d="M40 37V66M22 44H58" stroke="currentColor" strokeWidth="1.3" className={strokeCls} />
          <circle cx="40" cy="24" r="3" fill="currentColor" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M40 8V18M28 18H52M28 60H52M40 60V72" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="40" cy="39" rx="18" ry="21" stroke="currentColor" strokeWidth="1.2" className={strokeCls} />
          <ellipse cx="40" cy="39" rx="8" ry="21" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
          <path d="M22 39H58" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.6" />
        </svg>
      );
    case 'torii':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 22C26 26 54 26 68 22M18 32H62M26 24V66M54 24V66M40 24V32"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            className={strokeCls}
          />
          <circle cx="40" cy="48" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="68 18" />
        </svg>
      );
    case 'arabesque':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <rect
            x="20"
            y="20"
            width="40"
            height="40"
            stroke="currentColor"
            strokeWidth="1.1"
            className={strokeCls}
          />
          <rect
            x="20"
            y="20"
            width="40"
            height="40"
            transform="rotate(45 40 40)"
            stroke="currentColor"
            strokeWidth="1.1"
            className={strokeCls}
          />
          <circle cx="40" cy="40" r="8" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="40" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'adinkra':
      return (
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <circle cx="40" cy="40" r="28" stroke="currentColor" strokeWidth="1.1" className={strokeCls} />
          <circle cx="40" cy="40" r="16" stroke="currentColor" strokeWidth="1.1" className={strokeCls} />
          <path d="M40 12V68M12 40H68" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="40" r="4" fill="currentColor" />
        </svg>
      );
    case 'stars':
    default:
      return <BrandStarMark className={className} />;
  }
}

export function OrnamentDivider({
  type,
  label,
}: {
  type: OrnamentType;
  label?: string;
}) {
  return (
    <div className="w-full py-10 flex items-center justify-center gap-5" aria-hidden="true">
      <div className="h-px flex-1 max-w-[240px] bg-gradient-to-r from-transparent to-[var(--accent)]/45" />
      <div className="flex items-center gap-3 text-[var(--accent)]">
        <ThemeOrnamentSvg type={type} className="w-6 h-6 opacity-85" />
        {label && (
          <span className="ep-label text-[var(--muted)]">{label}</span>
        )}
      </div>
      <div className="h-px flex-1 max-w-[240px] bg-gradient-to-l from-transparent to-[var(--accent)]/45" />
    </div>
  );
}
