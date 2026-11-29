import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CivilizationSpec } from '../data/civilizations';
import { getCivilizationBySlug } from '../data/civilizations';
import { TOPICS_ENCYCLOPEDIA } from '../data/topicsDirectory';
import { THEMES } from '../themes/themes';
import {
  IslamicLatticeStrip,
  JapanEnsoSvg,
  OrnamentDivider,
  ThemeOrnamentSvg,
} from '../themes/Ornaments';
import { BookCoverArt } from '../components/artwork/OriginalArtwork';
import { StaticScenePoster } from '../components/three/StaticScenePoster';

const CultureWorldCanvas = lazy(() => import('../components/three/CultureWorldCanvas'));

interface CivilizationViewProps {
  civilization: CivilizationSpec;
  onNavigate: (path: string) => void;
  onEnterCivilization: (civ: CivilizationSpec, origin: { x: number; y: number }) => void;
}

export function CivilizationView({
  civilization,
  onNavigate,
  onEnterCivilization,
}: CivilizationViewProps) {
  const theme = THEMES[civilization.themeId];
  const [listMode, setListMode] = useState(false);

  const relatedTopics = TOPICS_ENCYCLOPEDIA.filter(
    (g) => g.civilizationSlug === civilization.slug
  );

  const tid = civilization.themeId;

  // Culture-specific architectural grid modifiers
  const pillarsLayoutCls =
    tid === 'greece'
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--rule)]'
      : tid === 'egypt'
      ? 'flex flex-col border-t border-[var(--rule)]'
      : tid === 'japan'
      ? 'grid grid-cols-1 md:grid-cols-12 gap-y-6 gap-x-8'
      : tid === 'africa'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[var(--rule)]';

  const sectionSpacingCls =
    tid === 'buddhist' || tid === 'japan' ? 'py-20 sm:py-24' : 'py-12 sm:py-16';

  return (
    <div className="relative">
      {/* Visible 12-column architectural grid */}
      <div
        aria-hidden="true"
        className="obs-grid-overlay pointer-events-none fixed inset-0 z-[2] max-w-[1440px] mx-auto border-x border-[var(--grid-line)]"
      />

      {/* SECTION 1 — Themed 100svh Hero with Signature 3D Scene */}
      <section
        aria-label={`${civilization.name} Hero`}
        className="relative min-h-[100svh] flex flex-col justify-between px-5 sm:px-8 pt-24 pb-10 overflow-hidden"
      >
        {!listMode ? (
          <Suspense fallback={<StaticScenePoster themeId={civilization.themeId} />}>
            <CultureWorldCanvas
              kind={civilization.slug}
              themeId={civilization.themeId}
            />
          </Suspense>
        ) : (
          <StaticScenePoster themeId={civilization.themeId} />
        )}

        {/* Restrained contrast radial vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: theme.isLight
              ? 'radial-gradient(ellipse 74% 64% at 50% 48%, rgba(235,229,216,0.12) 0%, rgba(235,229,216,0.34) 62%, rgba(235,229,216,0.72) 100%)'
              : 'radial-gradient(ellipse 74% 64% at 50% 48%, rgba(8,10,18,0.10) 0%, rgba(8,10,18,0.32) 62%, rgba(8,10,18,0.68) 100%)',
          }}
        />

        {/* Top bar controls inside Hero */}
        <div className="relative z-10 max-w-[1240px] w-full mx-auto flex items-center justify-between gap-3 border-b border-[var(--rule)] pb-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[2px] border border-[var(--rule)] bg-[var(--bg)]/60 text-xs font-mono-tabular uppercase tracking-[0.12em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Universe</span>
          </a>

          <span className="ep-label text-[var(--muted)] hidden sm:inline">
            {theme.label} · {theme.cursor.label}
          </span>

          <button
            type="button"
            onClick={() => setListMode((v) => !v)}
            className="px-3.5 py-1.5 rounded-[2px] border border-[var(--rule)] bg-[var(--bg)]/60 text-xs font-mono-tabular uppercase tracking-[0.12em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            {listMode ? 'Show 3D World' : '2D Plate Mode'}
          </button>
        </div>

        {/* Center Hero Lockup */}
        <div className="relative z-10 max-w-3xl mx-auto text-center my-auto py-8 px-6 sm:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 -z-10"
            style={{
              background: theme.isLight
                ? 'radial-gradient(ellipse at center, rgba(235,229,216,0.92) 0%, rgba(235,229,216,0.68) 48%, transparent 80%)'
                : 'radial-gradient(ellipse at center, rgba(8,10,18,0.72) 0%, rgba(8,10,18,0.38) 52%, transparent 80%)',
            }}
          />

          {/* Culture-specific hero motif */}
          <div className="flex items-center justify-center mb-4 text-[var(--accent)]">
            {tid === 'japan' ? (
              <JapanEnsoSvg className="w-16 h-16 opacity-85" />
            ) : (
              <ThemeOrnamentSvg type={theme.ornament} className="w-12 h-12 opacity-85" />
            )}
          </div>

          <p className="ep-label text-[var(--accent)] hero-text-shadow">
            Civilization Atlas · {theme.label}
          </p>
          <p className="font-native text-2xl sm:text-3xl text-[var(--accent)] mt-3 hero-text-shadow">
            {civilization.nativeName}
          </p>
          <h1 className="font-display text-[clamp(44px,6.4vw,88px)] font-medium text-[var(--ink)] leading-[1.0] mt-2 hero-text-shadow">
            {civilization.name}
          </h1>
          <p className="text-base sm:text-lg text-[var(--muted)] max-w-[44ch] mx-auto mt-4 leading-relaxed hero-text-shadow">
            {civilization.promise}
          </p>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              data-cursor="enter"
              onClick={() => {
                document
                  .getElementById('civ-pillars')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-4 px-7 py-3.5 rounded-[2px] border border-[var(--accent)] bg-[var(--bg)]/75 text-xs sm:text-sm font-mono-tabular uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-[#080A12] transition-colors duration-300 cursor-pointer"
            >
              <span>{civilization.atlasButtonLabel}</span>
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="relative z-10 max-w-[1240px] w-full mx-auto flex items-center justify-between border-t border-[var(--rule)] pt-3">
          <span className="ep-label text-[var(--muted)]">
            {civilization.timeline.length} Epochs · {civilization.pillars.length} Pillars
          </span>
          <span className="ep-label text-[var(--muted)]">
            {listMode ? 'Static Cultural Backdrop' : 'Drag Canvas to Orbit'}
          </span>
        </div>
      </section>

      {/* Culture-specific geometric transition divider */}
      {tid === 'islamic' && (
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-6 text-[var(--accent)]">
          <IslamicLatticeStrip />
        </div>
      )}

      {/* SECTION 2 — Chronological Timeline (Adapted structurally per culture) */}
      <section aria-labelledby="civ-timeline-heading" className={`relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 ${sectionSpacingCls}`}>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--rule)] pb-5 mb-8">
          <div>
            <p className="ep-label text-[var(--accent)]">
              {tid === 'india'
                ? 'Palm-Leaf Folio · Chronology'
                : tid === 'egypt'
                ? 'Tomb Register · Chronology'
                : tid === 'china'
                ? 'Scroll Annals · Chronology'
                : 'Chronology'}
            </p>
            <h2 id="civ-timeline-heading" className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-1.5">
              Historical Continuum
            </h2>
          </div>

          {tid === 'china' && (
            <span
              aria-hidden="true"
              className="px-2.5 py-1 border border-[var(--accent)] text-[var(--accent)] font-native text-sm tracking-widest"
            >
              印 · {civilization.nativeName.slice(0, 2)}
            </span>
          )}
        </div>

        {tid === 'india' ? (
          /* Pothi horizontal palm-leaf ledger strips */
          <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {civilization.timeline.map((m, idx) => (
              <div
                key={m.period + m.title}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <span className="md:col-span-3 font-mono-tabular text-xs text-[var(--accent)]">
                  0{idx + 1} · {m.period}
                </span>
                <h3 className="md:col-span-4 font-display text-xl text-[var(--ink)]">
                  {m.title}
                </h3>
                <p className="md:col-span-5 text-sm text-[var(--muted)] leading-relaxed">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[var(--rule)]">
            {civilization.timeline.map((m) => (
              <div
                key={m.period + m.title}
                className="p-5 border-r border-b border-[var(--rule)] space-y-2.5"
                style={{ backgroundColor: 'var(--card-bg)' }}
              >
                <p className="font-mono-tabular text-xs text-[var(--accent)]">{m.period}</p>
                <h3 className="font-display text-lg font-medium text-[var(--ink)] leading-snug">
                  {m.title}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{m.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 3 — Pillars (Structurally distinct per culture) */}
      <section id="civ-pillars" aria-labelledby="civ-pillars-heading" className={`relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 ${sectionSpacingCls}`}>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="ep-label text-[var(--accent)]">
              {tid === 'greece'
                ? 'Stoa Bays · Core Traditions'
                : tid === 'japan'
                ? 'Ma · Asymmetric Canons'
                : tid === 'buddhist'
                ? 'Śūnyatā · Contemplative Canons'
                : 'Core Traditions & Canons'}
            </p>
            <h2 id="civ-pillars-heading" className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-1.5">
              Pillars of {civilization.name}
            </h2>
          </div>
          {tid === 'buddhist' && (
            <span className="ep-label text-[var(--muted)]">Stillness & Interdependence</span>
          )}
        </div>

        <div className={pillarsLayoutCls}>
          {civilization.pillars.map((pillar, idx) => {
            const japanColSpan =
              tid === 'japan'
                ? idx % 2 === 0
                  ? 'md:col-span-7'
                  : 'md:col-span-5 md:mt-6'
                : '';

            const boxClasses =
              tid === 'egypt'
                ? 'group py-6 px-5 border-b border-[var(--rule)] grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-[var(--bg2)] transition-colors'
                : tid === 'africa'
                ? `group p-6 border border-[var(--rule)] ${idx % 2 === 1 ? 'md:translate-y-4' : ''} flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-colors`
                : tid === 'japan'
                ? `${japanColSpan} group p-6 border-t border-[var(--rule)] flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-colors`
                : 'group p-6 border-r border-b border-[var(--rule)] flex flex-col justify-between gap-5 hover:bg-[var(--bg2)] transition-colors';

            return (
              <a
                key={pillar.title}
                href={pillar.linkPath}
                data-cursor="enter"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(pillar.linkPath);
                }}
                className={boxClasses}
                style={tid === 'africa' ? { backgroundColor: 'var(--card-bg)' } : undefined}
              >
                {tid === 'egypt' ? (
                  <>
                    <div className="md:col-span-4">
                      <span className="ep-label text-[var(--muted)]">
                        Register 0{idx + 1}
                      </span>
                      <h3 className="font-display text-2xl text-[var(--ink)] mt-1 group-hover:text-[var(--accent)] transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[var(--accent)] mt-0.5">{pillar.subtitle}</p>
                    </div>
                    <ul className="md:col-span-6 space-y-1 text-xs text-[var(--muted)]">
                      {pillar.items.map((item) => (
                        <li key={item} className="leading-relaxed">
                          — {item}
                        </li>
                      ))}
                    </ul>
                    <div className="md:col-span-2 flex justify-end">
                      <span className="ep-label text-[var(--accent)] inline-flex items-center gap-1">
                        Open <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono-tabular text-[11px] text-[var(--muted)]">
                          0{idx + 1}
                        </span>
                        <ArrowUpRight
                          className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-normal text-[var(--ink)] mt-2 group-hover:text-[var(--accent)] transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[var(--accent)] mt-1">{pillar.subtitle}</p>
                      <ul className="mt-4 space-y-1.5 text-xs text-[var(--muted)]">
                        {pillar.items.map((item) => (
                          <li key={item} className="leading-relaxed">
                            — {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <span className="ep-label text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors">
                      Open Section →
                    </span>
                  </>
                )}
              </a>
            );
          })}
        </div>
      </section>

      {/* SECTION 4 — Featured Texts & Thinkers Rail with Editorial Book Cover Plates */}
      <section aria-labelledby="civ-works-heading" className={`relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 ${sectionSpacingCls}`}>
        <div className="border-t border-[var(--rule)] pt-10 mb-8">
          <p className="ep-label text-[var(--accent)]">Primary Manuscripts & Voices</p>
          <h2 id="civ-works-heading" className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-1.5">
            Featured Works & Thinkers
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {civilization.featuredWorks.map((book) => (
            <a
              key={book.title}
              href={book.route}
              data-cursor="enter"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(book.route);
              }}
              className="group flex flex-col gap-3.5 transition-transform duration-300 hover:-translate-y-1"
            >
              <BookCoverArt book={book} />
              <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-3">
                {book.summary}
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Detailed Topics Encyclopedia for this Civilization */}
      {relatedTopics.length > 0 && (
        <section aria-labelledby="civ-topics-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-10">
          <div className="border-t border-[var(--rule)] pt-10 mb-6">
            <p className="ep-label text-[var(--accent)]">Detailed Topic Directory</p>
            <h2 id="civ-topics-heading" className="font-display text-3xl font-normal text-[var(--ink)] mt-1.5">
              Complete Conceptual Index
            </h2>
          </div>
          <div className="space-y-8">
            {relatedTopics.map((group) => (
              <div key={group.id} className="obs-plate p-6 sm:p-8 space-y-5">
                <div className="border-b border-[var(--rule)] pb-4">
                  <h3 className="font-display text-2xl font-normal text-[var(--ink)]">
                    {group.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{group.description}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.items.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        if (item.linkSlug) onNavigate(`/objects/${item.linkSlug}`);
                        else if (item.queryPrompt)
                          onNavigate(`/questions?q=${encodeURIComponent(item.queryPrompt)}`);
                      }}
                      className="text-left p-4 border border-[var(--rule)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                      style={{ backgroundColor: 'var(--bg)' }}
                    >
                      <p className="font-display text-lg font-medium text-[var(--ink)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--accent)] mt-0.5">{item.subtitle}</p>
                      <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
                        {item.detail}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 5 — Five Enduring Questions */}
      <section aria-labelledby="civ-questions-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
        <div className="obs-plate p-6 sm:p-8">
          <p className="ep-label text-[var(--accent)] mb-2">Ask the Archive</p>
          <h2 id="civ-questions-heading" className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)] mb-6">
            Five Enduring Questions
          </h2>
          <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {civilization.bigQuestions.map((q, idx) => (
              <button
                key={q}
                type="button"
                data-cursor="enter"
                onClick={() => onNavigate(`/questions?q=${encodeURIComponent(q)}`)}
                className="w-full text-left py-4 px-2 hover:bg-[var(--bg2)] flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-mono-tabular text-xs text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <span className="text-sm sm:text-base text-[var(--ink)]">{q}</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — Cross-Civilizational Bridges */}
      <section aria-labelledby="civ-connections-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
        <p className="ep-label text-[var(--accent)]">Global Dialogues</p>
        <h2 id="civ-connections-heading" className="font-display text-3xl font-normal text-[var(--ink)] mt-1.5 mb-6">
          Cross-Civilizational Bridges
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--rule)]">
          {civilization.connections.map((conn) => {
            const targetCiv = getCivilizationBySlug(conn.targetSlug);
            return (
              <button
                key={conn.targetSlug}
                type="button"
                data-cursor="enter"
                onClick={(e) => {
                  if (targetCiv) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onEnterCivilization(targetCiv, {
                      x: ((rect.left + rect.width / 2) / (window.innerWidth || 1)) * 100,
                      y: ((rect.top + rect.height / 2) / (window.innerHeight || 1)) * 100,
                    });
                  }
                }}
                className="text-left p-6 border-r border-b border-[var(--rule)] hover:bg-[var(--bg2)] space-y-2.5 transition-colors cursor-pointer"
                style={{ backgroundColor: 'var(--card-bg)' }}
              >
                <p className="ep-label text-[var(--accent)]">{conn.relation}</p>
                <h3 className="font-display text-2xl font-normal text-[var(--ink)]">
                  {conn.targetName}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{conn.note}</p>
                <p className="ep-label text-[var(--accent)] pt-2">
                  Enter {conn.targetName} →
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 7 — Theme Ornament Divider */}
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {tid === 'islamic' ? (
          <div className="py-6 text-[var(--accent)]">
            <IslamicLatticeStrip />
          </div>
        ) : (
          <OrnamentDivider type={theme.ornament} label={civilization.nativeName} />
        )}
      </div>
    </div>
  );
}
