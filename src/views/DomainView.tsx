import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { DomainSpec } from '../data/domains';
import { CIVILIZATIONS } from '../data/civilizations';
import { TOPICS_ENCYCLOPEDIA } from '../data/topicsDirectory';
import type { KnowledgeObject, Region } from '../shared/types';
import { StaticScenePoster } from '../components/three/StaticScenePoster';
import { DomainGlyphSvg } from '../themes/Ornaments';

const CultureWorldCanvas = lazy(() => import('../components/three/CultureWorldCanvas'));

interface DomainViewProps {
  domain: DomainSpec;
  allObjects: KnowledgeObject[];
  regions: Region[];
  onNavigate: (path: string) => void;
}

export function DomainView({
  domain,
  allObjects,
  regions,
  onNavigate,
}: DomainViewProps) {
  const [listMode, setListMode] = useState(false);

  const matchingObjects = allObjects.filter((o) =>
    o.domainIds.includes(domain.id)
  );
  const matchingTopics = TOPICS_ENCYCLOPEDIA.filter(
    (g) => g.domainId === domain.id
  );

  const regionGroups = regions
    .map((reg) => ({
      region: reg,
      items: matchingObjects.filter((o) => o.originRegionId === reg.id),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="obs-grid-overlay pointer-events-none fixed inset-0 z-[2] max-w-[1440px] mx-auto border-x border-[var(--grid-line)]"
      />

      {/* Domain Hero */}
      <section
        aria-label={`${domain.title} Domain Hero`}
        className="relative min-h-[78svh] flex flex-col justify-between px-5 sm:px-8 pt-24 pb-10 overflow-hidden"
      >
        {!listMode ? (
          <Suspense
            fallback={
              <StaticScenePoster themeId="cosmos" accentColor={domain.accent} />
            }
          >
            <CultureWorldCanvas
              kind={domain.heroKind}
              themeId="cosmos"
              accentColor={domain.accent}
            />
          </Suspense>
        ) : (
          <StaticScenePoster themeId="cosmos" accentColor={domain.accent} />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(8,10,18,0.12) 0%, rgba(8,10,18,0.68) 84%)',
          }}
        />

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

          <button
            type="button"
            onClick={() => setListMode((v) => !v)}
            className="px-3.5 py-1.5 rounded-[2px] border border-[var(--rule)] bg-[var(--bg)]/60 text-xs font-mono-tabular uppercase tracking-[0.12em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            {listMode ? 'Show 3D Sculpture' : '2D Plate Mode'}
          </button>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center my-auto py-8">
          <div className="flex justify-center mb-4" style={{ color: domain.accent }}>
            <DomainGlyphSvg slug={domain.slug} className="w-12 h-12 opacity-90" />
          </div>
          <p
            className="ep-label hero-text-shadow"
            style={{ color: domain.accent }}
          >
            Domain {domain.index} · Observatory Index
          </p>
          <h1 className="font-display text-[clamp(42px,6vw,78px)] font-normal text-[var(--ink)] leading-[1.02] mt-3 hero-text-shadow">
            {domain.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--muted)] mt-3 max-w-2xl mx-auto hero-text-shadow">
            {domain.descriptor}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(`/explore?domain=${domain.id}`)}
              className="px-6 py-3 rounded-[2px] border border-[var(--accent)] bg-[var(--bg)]/75 text-xs font-mono-tabular uppercase tracking-[0.16em] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-[#080A12] transition-colors cursor-pointer"
            >
              Browse {matchingObjects.length} Archive Entries ↗
            </button>
          </div>
        </div>

        <div className="relative z-10 max-w-[1240px] w-full mx-auto flex items-center justify-between border-t border-[var(--rule)] pt-3">
          <span className="ep-label text-[var(--muted)]">
            {domain.branches.length} Branches
          </span>
          <span className="ep-label text-[var(--muted)]">
            {regionGroups.length} World Regions
          </span>
        </div>
      </section>

      {/* Branches Ledger Grid */}
      <section aria-labelledby="domain-branches-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-14">
        <p className="ep-label text-[var(--accent)]">Disciplines</p>
        <h2 id="domain-branches-heading" className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-1.5 mb-8">
          Branches of {domain.title}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--rule)]">
          {domain.branches.map((branch, idx) => (
            <button
              key={branch.name}
              type="button"
              onClick={() =>
                onNavigate(`/questions?q=${encodeURIComponent(branch.question)}`)
              }
              className="group text-left p-6 border-r border-b border-[var(--rule)] hover:bg-[var(--bg2)] flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              style={{ backgroundColor: 'var(--card-bg)' }}
            >
              <div>
                <span className="font-mono-tabular text-[11px] text-[var(--muted)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-xl font-medium text-[var(--ink)] mt-1.5 group-hover:text-[var(--accent)] transition-colors">
                  {branch.name}
                </h3>
                <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">{branch.focus}</p>
              </div>
              <p className="text-xs font-mono-tabular text-[var(--accent)] pt-3 border-t border-[var(--rule)]">
                Ask: {branch.question} →
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Detailed Topics Encyclopedia for this Domain */}
      {matchingTopics.length > 0 && (
        <section aria-labelledby="domain-topics-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-10">
          <p className="ep-label text-[var(--accent)]">Encyclopedia Directory</p>
          <h2 id="domain-topics-heading" className="font-display text-3xl font-normal text-[var(--ink)] mt-1.5 mb-6">
            Detailed Topics & Traditions
          </h2>
          <div className="space-y-6">
            {matchingTopics.map((group) => (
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
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-lg font-medium text-[var(--ink)]">
                          {item.name}
                        </p>
                        {item.evidenceNote && (
                          <span className="text-[10px] font-mono-tabular text-[var(--accent)] shrink-0">
                            {item.evidenceNote}
                          </span>
                        )}
                      </div>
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

      {/* Traditions by Region */}
      <section aria-labelledby="domain-regions-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
        <p className="ep-label text-[var(--accent)]">Regional Scholarship</p>
        <h2 id="domain-regions-heading" className="font-display text-3xl font-normal text-[var(--ink)] mt-1.5 mb-6">
          Traditions & Entries Across Regions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {regionGroups.map(({ region, items }) => (
            <div key={region.id} className="obs-plate p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
                <h3 className="font-display text-xl font-medium text-[var(--ink)]">
                  {region.name}
                </h3>
                <span className="font-mono-tabular text-xs text-[var(--accent)]">
                  {items.length} entries
                </span>
              </div>
              <div className="divide-y divide-[var(--rule)]">
                {items.map((obj) => (
                  <a
                    key={obj.slug}
                    href={`/objects/${obj.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/objects/${obj.slug}`);
                    }}
                    className="flex items-center justify-between gap-2 py-2.5 hover:text-[var(--accent)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--ink)] truncate">
                        {obj.title}
                      </p>
                      <p className="text-[11px] font-mono-tabular text-[var(--muted)] truncate">
                        {obj.type} · {obj.periodLabel}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Link across related Culture Worlds */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[var(--rule)] pt-6">
          <span className="ep-label text-[var(--muted)] mr-2">Explore Civilizations:</span>
          {CIVILIZATIONS.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => onNavigate(`/civilizations/${c.slug}`)}
              className="px-3 py-1.5 rounded-[2px] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {/* Big Questions */}
      <section aria-labelledby="domain-questions-heading" className="relative z-10 max-w-[1240px] mx-auto px-5 sm:px-8 py-10">
        <div className="obs-plate p-6 sm:p-8">
          <h2 id="domain-questions-heading" className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)] mb-5">
            Big Questions in {domain.title}
          </h2>
          <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {domain.bigQuestions.map((q, idx) => (
              <button
                key={q}
                type="button"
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
    </div>
  );
}
