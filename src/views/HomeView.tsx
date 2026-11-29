import { lazy, Suspense, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { KNOWLEDGE_DOMAINS } from '../data/domains';
import { CIVILIZATIONS, type CivilizationSpec } from '../data/civilizations';
import { useAppStore } from '../store/useAppStore';
import { DomainButton } from '../components/DomainButton';
import { PortalCard } from '../components/PortalCard';
import { StaticScenePoster } from '../components/three/StaticScenePoster';
import { useScrollProgress } from '../hooks/useMotionAndScroll';
import { useReducedMotion } from '../hooks/useDeviceCapabilities';
import { MOTION_TOKENS } from '../themes/tokens';
import { DomainGlyphSvg } from '../themes/Ornaments';

const CosmicMandalaField = lazy(() => import('../components/three/CosmicMandalaField'));

interface HomeViewProps {
  onNavigate: (path: string) => void;
  onEnterCivilization: (civ: CivilizationSpec, origin: { x: number; y: number }) => void;
}

function getAstronomicalDateMeta(loc: 'default' | 'athens' | 'ujjain') {
  const now = new Date();
  const julianDay = Math.floor(now.getTime() / 86400000 + 2440587.5);
  const dateStr = now.toISOString().slice(0, 10);
  if (loc === 'athens') {
    return {
      coord: '37°58′N · 23°43′E · ATHENS STOA',
      meta: `${dateStr} · JDN ${julianDay}`,
    };
  }
  if (loc === 'ujjain') {
    return {
      coord: '23°10′N · 75°47′E · UJJAIN MERIDIAN',
      meta: `${dateStr} · JDN ${julianDay}`,
    };
  }
  return {
    coord: 'α 14h 52m · δ +19°08′',
    meta: `${dateStr} · JDN ${julianDay}`,
  };
}

export function HomeView({ onNavigate, onEnterCivilization }: HomeViewProps) {
  const { ratio } = useScrollProgress();
  const reducedMotion = useReducedMotion();
  const setDiving = useAppStore((s) => s.setDiving);
  const setHeroCtaHovered = useAppStore((s) => s.setHeroCtaHovered);
  const observatoryLatitude = useAppStore((s) => s.observatoryLatitude);
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const astroMeta = useMemo(() => getAstronomicalDateMeta(observatoryLatitude), [observatoryLatitude]);

  const handleDiveClick = () => {
    const target = document.getElementById('domains');
    if (reducedMotion) {
      target?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    setDiving(true);
    window.setTimeout(() => {
      target?.scrollIntoView({ behavior: 'smooth' });
    }, 360);
    window.setTimeout(() => {
      setDiving(false);
    }, MOTION_TOKENS.durationDiveMs);
  };

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 340, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      {/* Persistent 3D Observatory Orrery behind Screens 1–3 */}
      <Suspense fallback={<StaticScenePoster themeId="cosmos" />}>
        <CosmicMandalaField scrollRatio={ratio} onNavigate={onNavigate} />
      </Suspense>

      {/* Visible 12-Column Architectural Hairline Grid */}
      <div
        aria-hidden="true"
        className="obs-grid-overlay pointer-events-none fixed inset-0 z-[2] max-w-[1440px] mx-auto border-x border-[var(--grid-line)]"
      />

      {/* SCREEN 1 — THE OBSERVATORY HERO (Asymmetric Left-Third Copy + Right Two-Thirds 3D Orrery) */}
      <section
        aria-label="Universe Hero"
        className="relative z-10 min-h-[100svh] flex flex-col justify-between max-w-[1440px] mx-auto px-5 sm:px-8 pt-24 pb-8"
      >
        {/* Top edge calibration tick */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)] pb-3">
          <p className="ep-label text-[var(--accent)]">
            EP—0001 · An Atlas of Human Thought
          </p>
          <p className="ep-label text-[var(--muted)] hidden sm:block">
            {astroMeta.coord}
          </p>
        </div>

        {/* Left-third editorial column; right two-thirds open to 3D brass armillary */}
        <div className="relative my-auto py-8 sm:py-12 max-w-[660px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-6 -z-10"
            style={{
              background:
                'radial-gradient(ellipse at 36% 52%, rgba(8,10,18,0.82) 0%, rgba(8,10,18,0.48) 54%, transparent 82%)',
            }}
          />
          <h1 className="font-display font-normal tracking-[-0.03em] leading-[0.95] text-[clamp(52px,7.8vw,130px)] text-[var(--ink)] hero-text-shadow">
            <span className="block overflow-hidden">
              <span className="masked-reveal-line">One universe.</span>
            </span>
            <span className="block overflow-hidden mt-1">
              <span
                className="masked-reveal-line italic text-[var(--accent)]"
                style={{ animationDelay: '130ms' }}
              >
                Every idea.
              </span>
            </span>
          </h1>

          <p className="mt-7 text-base sm:text-lg text-[var(--muted)] max-w-[38ch] leading-relaxed hero-text-shadow">
            Philosophy, scripture, science and story from every civilization, mapped as one connected place.
          </p>

          {/* ONE Primary Bone Pill Hero Button ("Knowledge Universe") */}
          <div className="mt-10">
            <button
              type="button"
              data-cursor="enter"
              onClick={handleDiveClick}
              onMouseEnter={() => setHeroCtaHovered(true)}
              onMouseLeave={() => setHeroCtaHovered(false)}
              onFocus={() => setHeroCtaHovered(true)}
              onBlur={() => setHeroCtaHovered(false)}
              className="group relative inline-flex items-center justify-between gap-6 w-[min(88vw,420px)] h-[60px] sm:h-[72px] rounded-full px-7 sm:px-8 bg-[var(--ink)] text-[var(--void)] cursor-pointer transition-transform duration-300 hover:scale-[1.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {/* Orbiting ring of brass light confined to perimeter */}
              <span
                aria-hidden="true"
                className="capsule-orbit-ring pointer-events-none absolute -inset-[2px] rounded-full opacity-90"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, #D7AE5A 42deg, transparent 96deg, transparent 360deg)',
                }}
              />

              <span className="relative z-10 font-display italic text-[22px] sm:text-[28px] font-normal tracking-[-0.01em] leading-none">
                Knowledge Universe
              </span>

              <span
                aria-hidden="true"
                className="relative z-10 font-mono-tabular text-lg font-medium transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </button>
          </div>
        </div>

        {/* Bottom coordinate bar & quiet scroll cue */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--rule)] pt-3">
          <span className="ep-label text-[var(--muted)] truncate">
            12 Domains · 9 Worlds · 250+ Thinkers
          </span>
          <a
            href="#domains"
            onClick={(e) => {
              e.preventDefault();
              handleDiveClick();
            }}
            className="ep-label text-[var(--muted)] hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Index Below</span>
            <span aria-hidden="true">↓</span>
          </a>
          <span className="ep-label text-[var(--muted)] hidden md:inline whitespace-nowrap">
            {astroMeta.meta}
          </span>
        </div>
      </section>

      {/* SCREEN 2 — THE INDEX (12 Domains as Two-Column Editorial Ledger) */}
      <section
        id="domains"
        aria-labelledby="domains-heading"
        className="relative z-10 py-24 sm:py-32 max-w-[1440px] mx-auto px-5 sm:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div>
            <p className="ep-label text-[var(--accent)]">The Index · 12 Domains</p>
            <h2
              id="domains-heading"
              className="font-display font-normal text-[clamp(34px,4.4vw,60px)] text-[var(--ink)] mt-2.5 leading-[1.04]"
            >
              Choose where to begin.
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-[36ch]">
            Select any branch below—or click a tilted ring on the astronomical sphere above—to open its archive.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 border-b border-[var(--rule)]">
          {KNOWLEDGE_DOMAINS.map((domain) => (
            <DomainButton
              key={domain.id}
              domain={domain}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      {/* SCREEN 3 — ENTERING BY CIVILIZATION (9 Architectural Doorway Portals) */}
      <section
        id="civilizations"
        aria-labelledby="civilizations-heading"
        className="relative z-10 py-20 sm:py-28 max-w-[1440px] mx-auto px-5 sm:px-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12 border-t border-[var(--rule)] pt-10">
          <div>
            <p className="ep-label text-[var(--accent)]">The Nine Worlds</p>
            <h2
              id="civilizations-heading"
              className="font-display font-normal text-[clamp(32px,4vw,54px)] text-[var(--ink)] mt-2 leading-[1.06]"
            >
              Every culture has its own world.
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll civilizations left"
              className="w-10 h-10 rounded-[2px] border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll civilizations right"
              className="w-10 h-10 rounded-[2px] border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          data-cursor="drag"
          onMouseDown={(e) => {
            if (!railRef.current) return;
            dragState.current = {
              active: true,
              startX: e.pageX - railRef.current.offsetLeft,
              scrollLeft: railRef.current.scrollLeft,
              moved: false,
            };
          }}
          onMouseMove={(e) => {
            if (!dragState.current.active || !railRef.current) return;
            const x = e.pageX - railRef.current.offsetLeft;
            const walk = x - dragState.current.startX;
            if (Math.abs(walk) > 6) dragState.current.moved = true;
            railRef.current.scrollLeft = dragState.current.scrollLeft - walk;
          }}
          onMouseUp={() => {
            dragState.current.active = false;
          }}
          onMouseLeave={() => {
            dragState.current.active = false;
          }}
          className="flex items-end gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-6 border-b border-[var(--rule)]"
        >
          {CIVILIZATIONS.map((civ) => (
            <PortalCard
              key={civ.slug}
              civilization={civ}
              onEnter={(c, origin) => {
                if (!dragState.current.moved) {
                  onEnterCivilization(c, origin);
                }
              }}
            />
          ))}
        </div>
      </section>

      {/* SCREEN 4 — OBSERVATORY INSTRUMENTS & ARCHIVAL STUDIOS */}
      <section
        aria-labelledby="universe-studios-heading"
        className="relative z-10 py-16 sm:py-24 border-t border-[var(--rule)]"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="ep-label text-[var(--accent)]">
                Observatory Instruments
              </p>
              <h2
                id="universe-studios-heading"
                className="font-display font-normal text-[clamp(30px,3.8vw,48px)] text-[var(--ink)] mt-2 leading-tight"
              >
                Explore the Knowledge Universe
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/questions?q=What%20is%20consciousness%3F')}
              className="ep-label text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-2"
            >
              <span>Ask Philosophical Questions</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--rule)]">
            {[
              {
                code: 'INST—01',
                title: '3D Philosophy Room',
                subtitle: 'Spatial Museum & Topic Buffet',
                desc: 'Enter a lighted 3D hall of architectural monuments, bound texts, and guided random discovery.',
                path: '/philosophy-room',
                glyphSlug: 'philosophy',
              },
              {
                code: 'INST—02',
                title: '250+ Global Thinkers',
                subtitle: '25 Regional & Thematic Collections',
                desc: 'Search philosophers, scientists, mathematicians, and contemplative sages across all continents and eras.',
                path: '/thinkers',
                glyphSlug: 'history-civilization',
              },
              {
                code: 'INST—03',
                title: 'Living Illustrations',
                subtitle: '6 Interactive Thought Experiments',
                desc: 'Inspect Plato’s Cave, Schrödinger’s Cat, the Chariot Analogy, Pañca Kośa, Spacetime, and Consciousness.',
                path: '/illustrations',
                glyphSlug: 'science',
              },
              {
                code: 'INST—04',
                title: 'Visual Book Studio',
                subtitle: 'Chapter Slide Decks & Primary Texts',
                desc: 'Study landmark works through structured chapters, conceptual diagrams, vocabulary terms, and reading quizzes.',
                path: '/books',
                glyphSlug: 'literature-arts',
              },
              {
                code: 'INST—05',
                title: 'Knowledge Integrity Lab',
                subtitle: 'Baseline vs. Citation-Grounded Audit',
                desc: 'Inspect claims sorted into Established Fact, Scientific Theory, Philosophical Argument, and Open Hypothesis.',
                path: '/integrity-lab',
                glyphSlug: 'society-politics',
              },
              {
                code: 'INST—06',
                title: '3D Knowledge Graph',
                subtitle: 'Cross-Tradition Influence Web',
                desc: 'Trace influences, agreements, and critiques connecting schools, scriptures, and modern thinkers.',
                path: '/graph',
                glyphSlug: 'technology',
              },
              {
                code: 'INST—07',
                title: 'The Tree of Human Wisdom',
                subtitle: '6-Layer Living Botanical Atlas',
                desc: 'Navigate 10 roots, 10 trunk disciplines, 9 global branches, 90+ school profiles, 40 concepts, and 11 applied fruits.',
                path: '/wisdom-tree',
                glyphSlug: 'philosophy',
              },
            ].map((plate) => (
              <button
                key={plate.path}
                type="button"
                data-cursor="enter"
                onClick={() => onNavigate(plate.path)}
                className="group text-left p-7 border-r border-b border-[var(--rule)] hover:bg-[var(--bg2)] transition-colors flex flex-col justify-between gap-6 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="ep-label text-[var(--accent)]">
                      {plate.code} · {plate.subtitle}
                    </span>
                    <span className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors">
                      <DomainGlyphSvg slug={plate.glyphSlug} className="w-7 h-7" />
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-[26px] font-normal text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {plate.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{plate.desc}</p>
                </div>
                <span className="ep-label text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors inline-flex items-center gap-2">
                  <span>Open Instrument</span>
                  <span aria-hidden="true">↗</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
