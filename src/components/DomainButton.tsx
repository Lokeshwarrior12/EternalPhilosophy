import type { DomainSpec } from '../data/domains';
import { useAppStore } from '../store/useAppStore';
import { DomainGlyphSvg } from '../themes/Ornaments';

interface DomainButtonProps {
  domain: DomainSpec;
  onNavigate: (path: string) => void;
}

export function DomainButton({ domain, onNavigate }: DomainButtonProps) {
  const setHoveredDomainId = useAppStore((s) => s.setHoveredDomainId);

  return (
    <a
      href={`/domains/${domain.slug}`}
      data-cursor="enter"
      onClick={(e) => {
        e.preventDefault();
        onNavigate(`/domains/${domain.slug}`);
      }}
      onMouseEnter={() => setHoveredDomainId(domain.id)}
      onFocus={() => setHoveredDomainId(domain.id)}
      onBlur={() => setHoveredDomainId(null)}
      onMouseLeave={() => setHoveredDomainId(null)}
      className="group relative block border-t border-[var(--rule)] py-7 sm:py-8 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
    >
      {/* Top hairline turns brushed brass smoothly on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-[var(--accent)] scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
      />

      <div className="flex items-center justify-between gap-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3">
        <div className="flex items-baseline gap-5 sm:gap-7 min-w-0">
          <span className="font-mono-tabular text-xs sm:text-sm tracking-[0.14em] text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors shrink-0">
            {domain.index}
          </span>

          <div className="min-w-0">
            <h3 className="font-display text-[clamp(26px,2.7vw,38px)] font-normal text-[var(--ink)] leading-[1.12] tracking-[-0.02em] group-hover:text-[var(--accent)] transition-colors">
              {domain.title}
            </h3>
            <p className="text-sm text-[var(--muted)] mt-1.5 leading-snug">
              {domain.descriptor}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors">
          <span className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90">
            <DomainGlyphSvg slug={domain.slug} className="w-8 h-8 sm:w-9 sm:h-9" />
          </span>
          <span className="font-mono-tabular text-sm transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
        </div>
      </div>
    </a>
  );
}
