import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { KNOWLEDGE_DOMAINS } from '../data/domains';
import { CIVILIZATIONS } from '../data/civilizations';
import { TOPICS_ENCYCLOPEDIA } from '../data/topicsDirectory';
import type { KnowledgeObject } from '../shared/types';
import { searchKnowledgeObjects } from '../shared/logic';

interface SearchViewProps {
  initialQuery?: string;
  allObjects: KnowledgeObject[];
  onNavigate: (path: string) => void;
}

export function SearchView({
  initialQuery = '',
  allObjects,
  onNavigate,
}: SearchViewProps) {
  const [query, setQuery] = useState(initialQuery);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const domains = KNOWLEDGE_DOMAINS.filter(
      (d) =>
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.descriptor.toLowerCase().includes(q)
    );
    const civilizations = CIVILIZATIONS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.descriptor.toLowerCase().includes(q) ||
        c.promise.toLowerCase().includes(q)
    );
    const objectHits = searchKnowledgeObjects(allObjects, query, 30).map(
      (h) => h.object
    );
    const thinkers = objectHits.filter((o) => o.type === 'thinker');
    const texts = objectHits.filter((o) => o.type === 'text');
    const concepts = objectHits.filter(
      (o) => o.type !== 'thinker' && o.type !== 'text'
    );
    const topicItems = TOPICS_ENCYCLOPEDIA.flatMap((g) =>
      g.items
        .filter(
          (i) =>
            !q ||
            i.name.toLowerCase().includes(q) ||
            i.subtitle.toLowerCase().includes(q) ||
            i.detail.toLowerCase().includes(q)
        )
        .map((i) => ({ ...i, category: g.title }))
    ).slice(0, 12);

    return { domains, civilizations, thinkers, texts, concepts, topicItems };
  }, [query, allObjects]);

  return (
    <div className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-28 pb-16 space-y-10">
      <div>
        <p className="ep-label text-[var(--accent)] tracking-[0.22em]">Global Archive Search</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink)] mt-2">
          Search the Knowledge Universe
        </h1>
      </div>

      <div className="glass rounded-full px-5 py-3.5 flex items-center gap-3">
        <Search className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
        <label htmlFor="search-page-input" className="sr-only">
          Search across domains, civilizations, thinkers, texts, and concepts
        </label>
        <input
          id="search-page-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask anything: What is consciousness? Advaita, Kant, Ma'at, Stoicism..."
          className="w-full bg-transparent text-base text-[var(--ink)] placeholder-[var(--muted)] focus:outline-none"
        />
        {query.trim() && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(`/explore/topic?q=${encodeURIComponent(query.trim())}`)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#E3B55B] text-[#05060B] shrink-0 cursor-pointer"
            >
              AI Topic Explorer →
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/questions?q=${encodeURIComponent(query.trim())}`)}
              className="glass px-4 py-1.5 rounded-full text-xs font-medium text-[var(--accent)] shrink-0 cursor-pointer"
            >
              Question Explorer →
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Domains */}
        {grouped.domains.length > 0 && (
          <section className="glass rounded-[24px] p-5 space-y-3">
            <h2 className="ep-label text-[var(--accent)]">Domains ({grouped.domains.length})</h2>
            <div className="space-y-2">
              {grouped.domains.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onNavigate(`/domains/${d.slug}`)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">{d.index} · {d.title}</p>
                    <p className="text-xs text-[var(--muted)]">{d.descriptor}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Civilizations */}
        {grouped.civilizations.length > 0 && (
          <section className="glass rounded-[24px] p-5 space-y-3">
            <h2 className="ep-label text-[var(--accent)]">Civilizations ({grouped.civilizations.length})</h2>
            <div className="space-y-2">
              {grouped.civilizations.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => onNavigate(`/civilizations/${c.slug}`)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      {c.name} <span className="font-native text-xs text-[var(--accent)] ml-1">{c.nativeName}</span>
                    </p>
                    <p className="text-xs text-[var(--muted)]">{c.descriptor}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Thinkers */}
        {grouped.thinkers.length > 0 && (
          <section className="glass rounded-[24px] p-5 space-y-3">
            <h2 className="ep-label text-[var(--accent)]">Thinkers ({grouped.thinkers.length})</h2>
            <div className="space-y-2">
              {grouped.thinkers.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => onNavigate(`/objects/${t.slug}`)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">{t.title}</p>
                    <p className="text-xs text-[var(--muted)]">{t.periodLabel} · {t.language}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Texts */}
        {grouped.texts.length > 0 && (
          <section className="glass rounded-[24px] p-5 space-y-3">
            <h2 className="ep-label text-[var(--accent)]">Texts & Scriptures ({grouped.texts.length})</h2>
            <div className="space-y-2">
              {grouped.texts.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => onNavigate(`/objects/${t.slug}`)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">{t.title}</p>
                    <p className="text-xs text-[var(--muted)]">{t.periodLabel} · {t.language}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Concepts, Schools & Topics */}
      {grouped.concepts.length > 0 && (
        <section className="glass rounded-[24px] p-6 space-y-3">
          <h2 className="ep-label text-[var(--accent)]">
            Concepts, Schools & Frameworks ({grouped.concepts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {grouped.concepts.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => onNavigate(`/objects/${c.slug}`)}
                className="text-left p-4 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
              >
                <p className="text-sm font-semibold text-[var(--ink)]">{c.title}</p>
                <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">{c.summary}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {grouped.topicItems.length > 0 && (
        <section className="glass rounded-[24px] p-6 space-y-3">
          <h2 className="ep-label text-[var(--accent)]">
            Encyclopedia Topic Directory Matches
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {grouped.topicItems.map((item) => (
              <button
                key={`${item.category}-${item.name}`}
                type="button"
                onClick={() => {
                  if (item.linkSlug) onNavigate(`/objects/${item.linkSlug}`);
                  else onNavigate(`/explore/topic?q=${encodeURIComponent(item.name)}`);
                }}
                className="text-left p-4 rounded-xl border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
              >
                <p className="ep-label text-[9px] text-[var(--accent)]">{item.category}</p>
                <p className="text-sm font-semibold text-[var(--ink)] mt-1">{item.name}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{item.detail}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
