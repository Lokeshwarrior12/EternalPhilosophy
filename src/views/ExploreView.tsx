import { useEffect, useState } from 'react';
import {
  BookOpenText,
  ChevronDown,
  ChevronUp,
  Compass,
  GitCompare,
  GraduationCap,
  HelpCircle,
  Network,
  Quote as QuoteIcon,
  Search,
  Sparkles,
  Timer,
} from 'lucide-react';
import { CIVILIZATIONS } from '../data/civilizations';
import { TOPICS_ENCYCLOPEDIA } from '../data/topicsDirectory';
import type { Domain, KnowledgeObject, LibraryEntry, ObjectType, Region } from '../shared/types';
import { api } from '../lib/api';

interface ExploreViewProps {
  domains: Domain[];
  libraries: LibraryEntry[];
  regions: Region[];
  initialDomain?: string;
  initialRegion?: string;
  initialType?: ObjectType | 'all';
  initialQuery?: string;
  onNavigate: (path: string) => void;
}

const OBJECT_TYPES: { value: ObjectType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Types' },
  { value: 'school', label: 'Schools' },
  { value: 'tradition', label: 'Traditions' },
  { value: 'thinker', label: 'Thinkers' },
  { value: 'text', label: 'Texts' },
  { value: 'concept', label: 'Concepts' },
  { value: 'theory', label: 'Theories' },
  { value: 'practice', label: 'Practices' },
];

const WORKSPACE_INSTRUMENTS = [
  { label: 'AI Topic Explorer', path: '/explore/topic', icon: Sparkles },
  { label: 'Sacred Text Reader', path: '/texts', icon: BookOpenText },
  { label: 'Question Explorer', path: '/questions', icon: HelpCircle },
  { label: '3D Knowledge Graph', path: '/graph', icon: Network },
  { label: 'Global Atlas', path: '/atlas', icon: Compass },
  { label: 'Timeline', path: '/timeline', icon: Timer },
  { label: 'Compare Ideas', path: '/compare', icon: GitCompare },
  { label: 'Learning Paths', path: '/paths', icon: GraduationCap },
  { label: 'Quote Archive', path: '/quotes', icon: QuoteIcon },
  { label: 'Saved & Notes', path: '/account', icon: Sparkles },
];

export function ExploreView({
  domains,
  libraries,
  regions,
  initialDomain = 'all',
  initialRegion = 'all',
  initialType = 'all',
  initialQuery = '',
  onNavigate,
}: ExploreViewProps) {
  const [type, setType] = useState<ObjectType | 'all'>(initialType);
  const [domain, setDomain] = useState<string>(initialDomain);
  const [region, setRegion] = useState<string>(initialRegion);
  const [library, setLibrary] = useState<string>('all');
  const [era, setEra] = useState<string>('all');
  const [query, setQuery] = useState<string>(initialQuery);
  const [items, setItems] = useState<KnowledgeObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [showAllLibraries, setShowAllLibraries] = useState(false);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);

  useEffect(() => {
    setType(initialType);
  }, [initialType]);

  useEffect(() => {
    setDomain(initialDomain);
  }, [initialDomain]);

  useEffect(() => {
    setRegion(initialRegion);
  }, [initialRegion]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getObjects({ type, domain, region, library, era, q: query })
      .then((res) => {
        if (active) setItems(res.items);
      })
      .catch((err) => {
        if (active) {
          setItems([]);
          setError(err instanceof Error ? err.message : 'Unable to load knowledge entries.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type, domain, region, library, era, query, retryNonce]);

  const resetFilters = () => {
    setType('all');
    setDomain('all');
    setRegion('all');
    setLibrary('all');
    setEra('all');
    setQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="ep-label text-[var(--accent)] tracking-[0.22em]">Knowledge Archive</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#ECEBF4] mt-1">
            Explore the Universe
          </h1>
          <p className="text-sm text-[#9DA2BE] mt-1.5 max-w-2xl">
            Verified objects across 12 domains, 45 Master Libraries, and 9 civilization worlds.
          </p>
        </div>
        <div className="font-mono-tabular text-xs text-[#E3B55B]">
          {loading
            ? 'Loading...'
            : error
            ? 'Archive unavailable'
            : `${items.length} verified entries`}
        </div>
      </div>

      {/* Research Instruments Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {WORKSPACE_INSTRUMENTS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.path}
              type="button"
              onClick={() => onNavigate(tool.path)}
              className="glass inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs text-[#ECEBF4] hover:text-[#E3B55B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-[#E3B55B]" aria-hidden="true" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Civilization Portals Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="ep-label text-[10px] text-[#9DA2BE] mr-1">Worlds:</span>
        {CIVILIZATIONS.map((civ) => (
          <button
            key={civ.slug}
            type="button"
            onClick={() => onNavigate(`/civilizations/${civ.slug}`)}
            className="px-3 py-1 rounded-full text-xs border border-white/12 bg-[#0F1224] text-[#C6CBE0] hover:border-[#E3B55B]/60 hover:text-[#E3B55B] transition-colors cursor-pointer"
          >
            {civ.name}
          </button>
        ))}
      </div>

      {/* Filter Controls */}
      <div className="glass rounded-[24px] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#9DA2BE] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="explore-search" className="sr-only">
              Filter knowledge objects by keyword
            </label>
            <input
              id="explore-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title, Sanskrit term, thinker, or keyword..."
              className="w-full bg-[#080912] border border-white/15 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[#ECEBF4] placeholder-[#7B809D] focus:outline-none focus:border-[#E3B55B]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="explore-domain" className="sr-only">
              Filter by Domain
            </label>
            <select
              id="explore-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full bg-[#080912] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-[#ECEBF4] focus:outline-none focus:border-[#E3B55B]"
            >
              <option value="all">All 12 Domains</option>
              {domains.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="explore-region" className="sr-only">
              Filter by Region
            </label>
            <select
              id="explore-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full bg-[#080912] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-[#ECEBF4] focus:outline-none focus:border-[#E3B55B]"
            >
              <option value="all">All Regions</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="explore-era" className="sr-only">
              Filter by Era
            </label>
            <select
              id="explore-era"
              value={era}
              onChange={(e) => setEra(e.target.value)}
              className="w-full bg-[#080912] border border-white/15 rounded-xl px-3 py-2.5 text-sm text-[#ECEBF4] focus:outline-none focus:border-[#E3B55B]"
            >
              <option value="all">All Eras</option>
              <option value="ancient">Ancient (&lt; 500 BCE)</option>
              <option value="classical">Classical (500 BCE – 500 CE)</option>
              <option value="medieval">Post-Classical (500 – 1500 CE)</option>
              <option value="modern">Modern (1500 CE – present)</option>
            </select>
          </div>
        </div>

        {/* Segmented Type Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {OBJECT_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setType(t.value)}
                className={`px-3 py-1.5 text-xs rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  type === t.value
                    ? 'bg-[#E3B55B] text-[#05060B] font-semibold'
                    : 'bg-[#141830] text-[#C6CBE0] hover:text-[#ECEBF4]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowEncyclopedia((v) => !v)}
              aria-expanded={showEncyclopedia}
              className="inline-flex items-center gap-1.5 text-xs text-[#4FD1E8] hover:underline cursor-pointer"
            >
              <span>Complete Topics Directory</span>
              {showEncyclopedia ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowAllLibraries((v) => !v)}
              aria-expanded={showAllLibraries}
              className="inline-flex items-center gap-1.5 text-xs text-[#E3B55B] hover:underline cursor-pointer"
            >
              <span>45 Libraries Index</span>
              {showAllLibraries ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#9DA2BE] hover:text-[#ECEBF4] cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {showAllLibraries && (
          <div className="border-t border-white/10 pt-4">
            <p className="text-xs text-[#9DA2BE] mb-2.5">
              Master Library Inventory (select any library to filter):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 max-h-56 overflow-y-auto pr-1">
              {libraries.map((lib) => {
                const selected = library === lib.slug;
                return (
                  <button
                    key={lib.slug}
                    type="button"
                    onClick={() => setLibrary(selected ? 'all' : lib.slug)}
                    className={`text-left px-2.5 py-1.5 rounded text-xs transition-colors truncate cursor-pointer ${
                      selected
                        ? 'bg-[#E3B55B] text-[#05060B] font-semibold'
                        : 'bg-[#080912] text-[#B5BAD4] hover:text-[#ECEBF4] border border-white/8'
                    }`}
                    title={`${lib.number} ${lib.name}`}
                  >
                    <span className="font-mono-tabular opacity-70 mr-1.5">{lib.number}</span>
                    <span>{lib.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showEncyclopedia && (
          <div className="border-t border-white/10 pt-4 space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {TOPICS_ENCYCLOPEDIA.map((group) => (
              <div key={group.id} className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#E3B55B]">
                  {group.title}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {group.items.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        if (item.linkSlug) onNavigate(`/objects/${item.linkSlug}`);
                        else onNavigate(`/explore/topic?q=${encodeURIComponent(item.name)}`);
                      }}
                      className="text-left p-3 rounded-xl bg-[#080912]/80 border border-white/10 hover:border-[#E3B55B]/55 cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#ECEBF4]">{item.name}</p>
                      <p className="text-[11px] text-[#E3B55B]">{item.subtitle}</p>
                      <p className="text-xs text-[#9DA2BE] mt-1">{item.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 rounded-[22px] border border-white/10 bg-[#0F1224]/60" />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="glass rounded-[24px] p-10 text-center space-y-4 border border-[#D97757]/50"
        >
          <p className="font-display text-2xl text-[#ECEBF4]">Unable to Load Knowledge Archive</p>
          <p className="text-sm text-[#F4C4B6] max-w-xl mx-auto">{error}</p>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-5 py-2 text-xs font-semibold bg-[#E3B55B] text-[#05060B] rounded-full cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-[24px] p-10 text-center space-y-3">
          <p className="font-display text-2xl text-[#ECEBF4]">No matching entries found</p>
          <p className="text-sm text-[#9DA2BE]">
            Try clearing a regional or library filter, or ask your question in the Question Explorer.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-semibold bg-[#E3B55B] text-[#05060B] rounded-full cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/explore/topic?q=${encodeURIComponent(query || 'Consciousness')}`)
              }
              className="px-4 py-2 text-xs font-semibold border border-[#E3B55B] rounded-full text-[#E3B55B] cursor-pointer"
            >
              Explore "{query || 'Consciousness'}" with AI
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(`/questions?q=${encodeURIComponent(query || 'What is consciousness?')}`)
              }
              className="px-4 py-2 text-xs border border-white/15 rounded-full text-[#ECEBF4] cursor-pointer"
            >
              Ask Question Explorer
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((obj) => (
            <button
              key={obj.slug}
              type="button"
              onClick={() => onNavigate(`/objects/${obj.slug}`)}
              className="glass text-left p-6 rounded-[24px] hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <p className="text-xs text-[#9DA2BE]">
                  {obj.type} · {obj.periodLabel} · {obj.language}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#ECEBF4] mt-1.5">
                  {obj.title}
                </h2>
                {obj.titleNative && (
                  <p className="font-devanagari text-sm text-[#E3B55B] mt-0.5">
                    {obj.titleNative}
                  </p>
                )}
                <p className="text-sm text-[#B5BAD4] mt-2.5 leading-relaxed line-clamp-3">
                  {obj.summary}
                </p>
              </div>
              <div className="border-t border-white/8 pt-3 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#9DA2BE]">
                <span>{obj.claimType.replace(/_/g, ' ')}</span>
                <span>{obj.sourceLevel}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
