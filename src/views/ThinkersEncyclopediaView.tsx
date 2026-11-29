import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Filter,
  Globe,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../lib/api';
import type {
  GlobalThinkerCollection,
  GlobalThinkerSeed,
  ThinkerEraBucket,
  ThinkerRoleLabel,
} from '../shared/types';

interface ThinkersEncyclopediaViewProps {
  initialQuery?: string;
  onNavigate: (path: string) => void;
}

const REGION_FILTERS = [
  'all',
  'South Asia',
  'East Asia',
  'Ancient Mediterranean & Europe',
  'Modern Europe',
  'Islamic World & Central Asia',
  'Africa',
  'Americas & Indigenous',
  'Southeast Asia',
  'Global Modern & Science',
] as const;

const ERA_OPTIONS: { value: ThinkerEraBucket | 'all'; label: string }[] = [
  { value: 'all', label: 'All Eras' },
  { value: 'ancient', label: 'Ancient (Before 500 BCE)' },
  { value: 'classical', label: 'Classical (500 BCE – 500 CE)' },
  { value: 'medieval', label: 'Medieval & Post-Classical (500 – 1500)' },
  { value: 'modern', label: 'Early Modern & 19th C. (1500 – 1900)' },
  { value: 'contemporary', label: '20th & 21st Century' },
];

const ROLE_OPTIONS: (ThinkerRoleLabel | 'all')[] = [
  'all',
  'Philosopher',
  'Spiritual Teacher',
  'Scientist',
  'Mathematician & Logician',
  'Psychologist & Mind Researcher',
  'Political & Economic Thinker',
  'Feminist & Social Theorist',
  'Literary & Cultural Thinker',
  'Elder & Oral Intellectual',
];

const LINEAGE_CHAINS: {
  id: string;
  title: string;
  subtitle: string;
  steps: { name: string; slug: string; era: string }[];
}[] = [
  {
    id: 'greek-islamic-europe',
    title: 'Mediterranean & Islamic Rational Transmission',
    subtitle: 'From Athenian dialectic through Baghdad and Córdoba to European Enlightenment',
    steps: [
      { name: 'Socrates', slug: 'socrates', era: '5th c. BCE' },
      { name: 'Plato', slug: 'plato', era: '428–348 BCE' },
      { name: 'Aristotle', slug: 'aristotle', era: '384–322 BCE' },
      { name: 'Ibn Sīnā', slug: 'ibn-sina', era: '980–1037 CE' },
      { name: 'Ibn Rushd', slug: 'ibn-rushd', era: '1126–1198 CE' },
      { name: 'Baruch Spinoza', slug: 'baruch-spinoza', era: '1632–1677 CE' },
    ],
  },
  {
    id: 'vedanta-lineage',
    title: 'Upaniṣadic & Vedāntic Inquiry',
    subtitle: 'Dialogue on self, non-duality, devotion, and modern contemplative synthesis',
    steps: [
      { name: 'Yājñavalkya', slug: 'yajnavalkya', era: 'c. 8th–7th c. BCE' },
      { name: 'Gārgī Vācaknavī', slug: 'gargi-vachaknavi', era: 'c. 8th–7th c. BCE' },
      { name: 'Ādi Śaṅkarācārya', slug: 'adi-shankara', era: 'c. 8th c. CE' },
      { name: 'Rāmānujācārya', slug: 'ramanuja', era: '1017–1137 CE' },
      { name: 'Madhvācārya', slug: 'madhvacharya', era: '1238–1317 CE' },
      { name: 'Swami Vivekananda', slug: 'swami-vivekananda', era: '1863–1902 CE' },
    ],
  },
  {
    id: 'buddhist-asian',
    title: 'Buddhist Dependent Origination Across Asia',
    subtitle: 'From Magadha to Madhyamaka, Yogācāra, Tiantai, and Sōtō Zen',
    steps: [
      { name: 'Gautama Buddha', slug: 'gautama-buddha', era: 'c. 5th c. BCE' },
      { name: 'Nāgārjuna', slug: 'nagarjuna', era: 'c. 150–250 CE' },
      { name: 'Vasubandhu', slug: 'vasubandhu', era: 'c. 4th–5th c. CE' },
      { name: 'Dharmakīrti', slug: 'dharmakirti', era: 'c. 7th c. CE' },
      { name: 'Dōgen Zenji', slug: 'dogen', era: '1200–1253 CE' },
      { name: 'Nishida Kitarō', slug: 'nishida-kitaro', era: '1870–1945 CE' },
    ],
  },
];

export function ThinkersEncyclopediaView({
  initialQuery = '',
  onNavigate,
}: ThinkersEncyclopediaViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [collection, setCollection] = useState<string>('all');
  const [region, setRegion] = useState<string>('all');
  const [era, setEra] = useState<ThinkerEraBucket | 'all'>('all');
  const [role, setRole] = useState<ThinkerRoleLabel | 'all'>('all');
  const [page, setPage] = useState(1);
  const [showAllCollections, setShowAllCollections] = useState(false);

  const [items, setItems] = useState<GlobalThinkerSeed[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCatalogCount, setTotalCatalogCount] = useState(0);
  const [collections, setCollections] = useState<(GlobalThinkerCollection & { count: number })[]>([]);
  const [featuredThinkers, setFeaturedThinkers] = useState<GlobalThinkerSeed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    setQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getEncyclopediaThinkers({
        q: query.trim() || undefined,
        collection,
        region,
        era,
        role,
        page,
        limit: 24,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setTotalCatalogCount(res.totalCatalogCount);
        setCollections(res.collections);
        setFeaturedThinkers(res.featuredThinkers);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load thinkers encyclopedia.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, collection, region, era, role, page, retryNonce]);

  const openThinker = (t: GlobalThinkerSeed) => {
    const targetSlug = t.archiveSlug || t.slug;
    onNavigate(`/thinkers/${encodeURIComponent(targetSlug)}`);
  };

  const resetFilters = () => {
    setQuery('');
    setCollection('all');
    setRegion('all');
    setEra('all');
    setRole('all');
    setPage(1);
  };

  const visibleCollections = useMemo(
    () => (showAllCollections ? collections : collections.slice(0, 10)),
    [collections, showAllCollections]
  );

  const activeCollectionObj = useMemo(
    () => collections.find((c) => c.id === collection),
    [collections, collection]
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-12">
      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="ep-label text-[var(--accent)] tracking-[0.22em]">
              Global Thinkers & Philosophers Encyclopedia
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[var(--ink)] leading-tight">
              {totalCatalogCount > 0 ? `${totalCatalogCount}+` : '250+'} Global Thinkers Across All Traditions
            </h1>
            <p className="text-base text-[var(--muted)] max-w-3xl leading-relaxed">
              Explore philosophers, spiritual teachers, scientists, mathematicians, and oral intellectuals across 25 regional and thematic collections. Regional tags act as discovery filters—never rigid walls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/philosophy-room')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] text-sm font-medium bg-[var(--card-bg)] border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Enter 3D Philosophy Room</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/compare')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] text-sm font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
            >
              <span>Compare Thinkers</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Featured Thinkers Spotlight */}
      {featuredThinkers.length > 0 && collection === 'all' && !query && region === 'all' && era === 'all' && role === 'all' && (
        <section aria-labelledby="featured-thinkers-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="featured-thinkers-heading" className="font-display text-2xl font-normal text-[var(--ink)]">
                Featured Global Thinkers
              </h2>
            </div>
            <span className="text-xs font-mono-tabular text-[var(--muted)]">
              Curated cross-tradition highlights
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {featuredThinkers.slice(0, 8).map((ft) => (
              <button
                key={ft.slug}
                type="button"
                onClick={() => openThinker(ft)}
                className="text-left p-4 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--accent)] transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-tabular text-[var(--accent)]">{ft.primaryRole}</span>
                  <span className="text-xs text-[var(--muted)]">{ft.periodLabel}</span>
                </div>
                <h3 className="font-display text-xl font-normal text-[var(--ink)] leading-snug">
                  {ft.name}
                </h3>
                <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                  {ft.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ft.regions.slice(0, 2).map((reg) => (
                    <span
                      key={reg}
                      className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-[var(--muted)]"
                    >
                      {reg}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 25 Collection Selector Cards */}
      <section aria-labelledby="collections-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="collections-heading" className="font-display text-2xl font-normal text-[var(--ink)]">
              25 Curated Regional & Thematic Collections
            </h2>
            <p className="text-sm text-[var(--muted)] mt-0.5">
              Select a collection to filter thinkers, or combine with era, role, and keyword search below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllCollections((v) => !v)}
            className="px-3.5 py-2 rounded-[2px] text-xs font-mono-tabular border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            {showAllCollections ? 'Show Fewer Collections' : `Show All ${collections.length} Collections`}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {visibleCollections.map((col) => {
            const active = collection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCollection(active ? 'all' : col.id);
                  setPage(1);
                }}
                className={`text-left p-3.5 rounded-none border transition-colors space-y-1.5 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg2)] border-[var(--accent)] text-[var(--ink)]'
                    : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-tabular text-[var(--accent)]">
                    Collection {String(col.number).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-mono-tabular px-2 py-0.5 rounded-[2px] bg-[var(--bg2)] text-[var(--muted)]">
                    {col.count}
                  </span>
                </div>
                <h3 className="text-sm font-semibold leading-snug">{col.title}</h3>
                <p className="text-xs text-[var(--muted)] line-clamp-2">{col.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Multi-Facet Filter Bar */}
      <section aria-label="Search and Filter Thinkers" className="p-5 sm:p-6 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-5">
            <label htmlFor="thinkers-search-input" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Search Thinkers, Schools, Concepts, or Works
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="thinkers-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search e.g. Yajnavalkya, Hypatia, Nāgārjuna, Spinoza, Quantum..."
                className="w-full pl-10 pr-4 py-2.5 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="thinkers-region-select" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Region Filter
            </label>
            <select
              id="thinkers-region-select"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            >
              {REGION_FILTERS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg === 'all' ? 'All World Regions' : reg}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="thinkers-era-select" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Historical Era
            </label>
            <select
              id="thinkers-era-select"
              value={era}
              onChange={(e) => {
                setEra(e.target.value as ThinkerEraBucket | 'all');
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            >
              {ERA_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="thinkers-role-select" className="block text-xs font-medium text-[var(--muted)] mb-1.5">
              Discipline / Role
            </label>
            <select
              id="thinkers-role-select"
              value={role}
              onChange={(e) => {
                setRole(e.target.value as ThinkerRoleLabel | 'all');
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? 'All Disciplines' : opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[var(--muted)]">
            <Filter className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>
              Showing <strong className="text-[var(--ink)]">{total}</strong> matching thinkers
              {activeCollectionObj ? ` in "${activeCollectionObj.title}"` : ''}
            </span>
          </div>

          {(query || collection !== 'all' || region !== 'all' || era !== 'all' || role !== 'all') && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-1 rounded-[2px] border border-[var(--rule)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </section>

      {/* Results Directory */}
      <section aria-labelledby="thinkers-directory-heading" className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="thinkers-directory-heading" className="font-display text-2xl font-normal text-[var(--ink)]">
            Thinker Directory
          </h2>
          {totalPages > 1 && (
            <span className="text-xs font-mono-tabular text-[var(--muted)]">
              Page {page} of {totalPages}
            </span>
          )}
        </div>

        {loading && (
          <div className="p-8 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] text-sm text-[var(--muted)]">
            Loading thinkers directory...
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="p-6 rounded-none border border-rose-500/30 bg-[var(--card-bg)] text-sm text-rose-400 flex flex-wrap items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="px-4 py-1.5 rounded-[2px] bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="p-8 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] text-center space-y-3">
            <p className="text-base text-[var(--ink)] font-medium">
              No thinkers matched your current filters.
            </p>
            <p className="text-sm text-[var(--muted)]">
              Try clearing a region or role filter, or search without diacritics (e.g. "Nagarjuna" or "Sankara").
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
            >
              Show All Thinkers
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((t) => (
              <article
                key={t.slug}
                className="rounded-none border border-[var(--rule)] bg-[var(--card-bg)] hover:border-[var(--accent)]/70 transition-colors p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-[2px] bg-[var(--bg2)] border border-[var(--accent)]/35 text-[var(--accent)] font-mono-tabular">
                      {t.primaryRole}
                    </span>
                    <span className="font-mono-tabular text-[var(--muted)]">{t.periodLabel}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-normal text-[var(--ink)] leading-snug">
                      <button
                        type="button"
                        onClick={() => openThinker(t)}
                        className="text-left hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {t.name}
                      </button>
                    </h3>
                    {t.nativeName && (
                      <p className="text-xs text-[var(--accent)]/90 mt-0.5">{t.nativeName}</p>
                    )}
                  </div>

                  <p className="text-sm text-[var(--muted)] leading-relaxed line-clamp-3">
                    {t.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {t.regions.slice(0, 2).map((reg) => (
                      <span
                        key={reg}
                        className="inline-flex items-center gap-1 text-[11px] font-mono-tabular px-2 py-0.5 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-[var(--muted)]"
                      >
                        <Globe className="w-3 h-3" aria-hidden="true" />
                        <span>{reg}</span>
                      </span>
                    ))}
                    {t.schoolsAndTraditions.slice(0, 2).map((sch) => (
                      <span
                        key={sch}
                        className="text-[11px] px-2 py-0.5 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-[var(--muted)]"
                      >
                        {sch}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--muted)] truncate">
                    {t.keyWorks[0] ? `Key work: ${t.keyWorks[0].title}` : 'Open scholarly profile'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openThinker(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] shrink-0 cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-mono-tabular border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-mono-tabular text-[var(--muted)]">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-mono-tabular border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Cross-Regional Lineage Explorer */}
      <section aria-labelledby="lineage-heading" className="space-y-5 pt-6 border-t border-[var(--rule)]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="ep-label text-[var(--accent)] tracking-[0.2em]">
              Cross-Regional Intellectual Lineages
            </p>
            <h2 id="lineage-heading" className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)] mt-1">
              Trace Ideas Across Continents & Centuries
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/graph')}
            className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Open Full 3D Knowledge Graph</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {LINEAGE_CHAINS.map((chain) => (
            <div key={chain.id} className="p-5 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
              <div>
                <h3 className="font-display text-xl font-normal text-[var(--ink)]">{chain.title}</h3>
                <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">{chain.subtitle}</p>
              </div>
              <ol className="space-y-2">
                {chain.steps.map((step, idx) => (
                  <li key={step.slug}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/thinkers/${step.slug}`)}
                      className="w-full text-left px-3 py-2 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-medium text-[var(--ink)]">
                        <span className="text-xs font-mono-tabular text-[var(--accent)] mr-2">
                          0{idx + 1}
                        </span>
                        {step.name}
                      </span>
                      <span className="text-xs font-mono-tabular text-[var(--muted)]">{step.era}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Book Studio Cross-Link */}
      <section className="p-6 rounded-none border border-[var(--rule)] bg-[var(--bg2)] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-normal text-[var(--ink)]">
            Study Their Original Works Visually
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Open the Visual Book Learning Studio for chapter-by-chapter slide decks, diagrams, and primary-text comparisons.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/books')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-sm font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Open Book Studio Library</span>
        </button>
      </section>
    </div>
  );
}
