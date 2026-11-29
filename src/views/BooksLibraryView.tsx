import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { api } from '../lib/api';
import type { BookSummaryCard, BookUserState } from '../shared/types';

interface BooksLibraryViewProps {
  bookStates: Record<string, BookUserState>;
  onNavigate: (path: string) => void;
}

const SUGGESTED_BOOK_QUERIES = [
  'Friedrich Nietzsche',
  'Bhagavad Gita',
  'Plato Republic',
  'Albert Einstein',
  'Immanuel Kant',
  'Marcus Aurelius',
];

function BookCoverPlate({ card }: { card: BookSummaryCard }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const showImage = Boolean(card.coverUrl && !imgFailed);

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-br from-[#141830] via-[#0B0E1E] to-[#1D1610] border-b border-white/10">
      <div className="absolute inset-0 p-5 flex flex-col justify-between">
        <p className="text-[11px] font-mono-tabular text-[#E3B55B]">
          {card.publicationYear}
        </p>
        <div className="space-y-2">
          <p className="font-serif-display text-lg font-semibold text-[#ECEBF4] leading-snug line-clamp-3">
            {card.title}
          </p>
          <p className="text-xs text-[#B5BAD4] line-clamp-2">{card.author}</p>
        </div>
        <p className="text-[11px] text-[#9DA2BE] truncate">{card.traditionOrDiscipline}</p>
      </div>

      {showImage && (
        <img
          src={card.coverUrl}
          alt={`Cover of ${card.title}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={`relative z-10 w-full h-full object-cover object-center transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}

export function BooksLibraryView({ bookStates, onNavigate }: BooksLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [curated, setCurated] = useState<BookSummaryCard[]>([]);
  const [discovered, setDiscovered] = useState<BookSummaryCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [levelFilter, setLevelFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getBooks(activeQuery || undefined)
      .then((res) => {
        if (!active) return;
        setCurated(res.curated);
        setDiscovered(res.discovered);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load book catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeQuery, retryNonce]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(query.trim());
  };

  const openBookStudio = (card: BookSummaryCard) => {
    const qs = new URLSearchParams();
    qs.set('title', card.title);
    if (card.author) qs.set('author', card.author);
    onNavigate(`/books/${card.slug}?${qs.toString()}`);
  };

  const filteredCurated =
    levelFilter === 'all'
      ? curated
      : curated.filter((c) => c.readingLevel === levelFilter);

  const recentStates = Object.values(bookStates).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-16 space-y-10">
      <header className="space-y-4">
        <p className="ep-label text-[#E3B55B] tracking-[0.22em]">
          Visual Book Learning Studio
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#ECEBF4]">
          Books Transformed Into Interactive Visual Studios
        </h1>
        <p className="text-sm sm:text-base text-[#B5BAD4] max-w-3xl leading-relaxed">
          Open any foundational work—or search Open Library for any book worldwide—to explore its central argument, authentic archival editions, chapter-by-chapter slide decks, interactive diagrams, and study notes.
        </p>
      </header>

      {/* Search & Level Filter Bar */}
      <form
        onSubmit={handleSubmit}
        className="glass rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#E3B55B] absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="books-search-input" className="sr-only">
              Search books by title, author, or theme
            </label>
            <input
              id="books-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search curated works or discover any book via Open Library (e.g., Critique of Pure Reason, Meditations)..."
              className="w-full bg-[#080912] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-sm text-[#ECEBF4] placeholder-[#7B809D] focus:outline-none focus:border-[#E3B55B]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Search Books</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#9DA2BE] mr-1">Try:</span>
            {SUGGESTED_BOOK_QUERIES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setQuery(preset);
                  setActiveQuery(preset);
                }}
                className="px-3 py-1 rounded-lg text-xs border border-white/12 bg-[#080912] text-[#C6CBE0] hover:border-[#E3B55B] cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Filter curated books by difficulty">
            {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                aria-pressed={levelFilter === lvl}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                  levelFilter === lvl
                    ? 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold'
                    : 'bg-[#080912] text-[#C6CBE0] border-white/12 hover:border-[#E3B55B]/60'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Continue Reading Strip (when user has saved progress) */}
      {recentStates.length > 0 && !activeQuery && (
        <section className="space-y-3" aria-label="Resume Book Study">
          <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
            Continue Where You Left Off
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentStates.slice(0, 3).map((st) => (
              <button
                key={st.bookSlug}
                type="button"
                onClick={() => onNavigate(`/books/${st.bookSlug}`)}
                className="text-left p-4 rounded-xl border border-white/12 bg-[#0F1224] hover:border-[#E3B55B] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#ECEBF4] truncate">
                    {st.title || st.bookSlug}
                  </p>
                  <p className="text-xs text-[#9DA2BE] mt-0.5">
                    Chapter {st.lastChapterIndex + 1} · Slide {st.lastSlideIndex + 1}
                    {st.bookmarked ? ' · Bookmarked' : ''}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#E3B55B] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="h-96 rounded-2xl border border-white/10 bg-[#0F1224] animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="p-6 rounded-2xl border border-[#D97757]/50 bg-[#0F1224] text-sm text-[#F4C4B6] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-4 py-1.5 rounded-lg bg-[#E3B55B] text-[#05060B] text-xs font-semibold cursor-pointer"
          >
            Retry Books Library
          </button>
        </div>
      )}

      {/* Curated Book Studios */}
      {!loading && !error && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#ECEBF4]">
              {activeQuery ? `Curated Studios Matching "${activeQuery}"` : 'Curated Interactive Book Studios'}
            </h2>
            <span className="text-xs font-mono-tabular text-[#9DA2BE]">
              {filteredCurated.length} {filteredCurated.length === 1 ? 'book' : 'books'}
            </span>
          </div>

          {filteredCurated.length === 0 ? (
            <p className="text-sm text-[#9DA2BE]">
              No curated studio matched your exact filter—check the Open Library discoveries below or launch any title directly.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredCurated.map((card) => (
                <article
                  key={card.slug}
                  className="group rounded-2xl border border-white/12 bg-[#0F1224] overflow-hidden flex flex-col justify-between hover:border-[#E3B55B]/70 transition-colors"
                >
                  <BookCoverPlate card={card} />
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <p className="text-[11px] text-[#E3B55B]">
                        {card.readingLevel} · {card.chaptersCount}{' '}
                        {card.chaptersCount === 1 ? 'Chapter' : 'Chapters'} · {card.publicationYear}
                      </p>
                      <h3 className="font-serif-display text-lg font-semibold text-[#ECEBF4] leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-xs text-[#9DA2BE]">{card.author}</p>
                      <p className="text-xs text-[#C6CBE0] line-clamp-3 leading-relaxed">
                        {card.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBookStudio(card)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] cursor-pointer"
                    >
                      <span>Open Visual Book Studio</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Open Library Discovered Books */}
      {!loading && discovered.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-white/10">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#ECEBF4]">
                Discovered Editions via Open Library
              </h2>
              <p className="text-xs text-[#9DA2BE] mt-1">
                Open any historical or contemporary book below to automatically build a structured overview and chapter presentation studio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {discovered.map((card) => (
              <article
                key={`${card.slug}-${card.openLibraryWorkUrl}`}
                className="group rounded-2xl border border-white/12 bg-[#0B0E1E] overflow-hidden flex flex-col justify-between hover:border-[#E3B55B]/70 transition-colors"
              >
                <BookCoverPlate card={card} />
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-[#E3B55B]">
                      Open Library · {card.publicationYear}
                    </p>
                    <h3 className="font-serif-display text-lg font-semibold text-[#ECEBF4] leading-snug line-clamp-2">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#9DA2BE]">{card.author}</p>
                    <p className="text-xs text-[#C6CBE0] line-clamp-3 leading-relaxed">
                      {card.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBookStudio(card)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[#E3B55B]/60 text-[#E3B55B] hover:bg-[#E3B55B] hover:text-[#05060B] transition-colors cursor-pointer"
                  >
                    <span>Generate Book Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
