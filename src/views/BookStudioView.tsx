import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ExternalLink,
  Moon,
  Play,
  Sun,
  User,
} from 'lucide-react';
import { api } from '../lib/api';
import type { BookOverviewRecord, BookUserState } from '../shared/types';
import { ChapterPresentationPlayer } from '../components/books/ChapterPresentationPlayer';
import { VisualMuseumGallery } from '../components/media/VisualMuseumGallery';

interface BookStudioViewProps {
  slug: string;
  titleHint?: string;
  authorHint?: string;
  savedState?: BookUserState;
  onSaveBookState: (
    slug: string,
    patch: Partial<Omit<BookUserState, 'bookSlug' | 'updatedAt'>>
  ) => Promise<void>;
  onNavigate: (path: string) => void;
}

export function BookStudioView({
  slug,
  titleHint,
  authorHint,
  savedState,
  onSaveBookState,
  onNavigate,
}: BookStudioViewProps) {
  const [book, setBook] = useState<BookOverviewRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightMode, setLightMode] = useState(false);

  const [activeChapterIdx, setActiveChapterIdx] = useState(
    savedState?.lastChapterIndex ?? 0
  );
  const [activeSlideIdx, setActiveSlideIdx] = useState(
    savedState?.lastSlideIndex ?? 0
  );
  const [noteText, setNoteText] = useState(savedState?.notes ?? '');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');
  const [coverFailed, setCoverFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    setNoteText(savedState?.notes ?? '');
  }, [savedState?.notes, slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setCoverFailed(false);
    setPortraitFailed(false);

    api
      .getBookStudio(slug, { title: titleHint, author: authorHint })
      .then((res) => {
        if (!active) return;
        setBook(res.book);
        const maxCh = Math.max(0, res.book.chapters.length - 1);
        const restoredCh = Math.min(savedState?.lastChapterIndex ?? 0, maxCh);
        const maxSl = Math.max(
          0,
          (res.book.chapters[restoredCh]?.slides.length ?? 1) - 1
        );
        const restoredSl = Math.min(savedState?.lastSlideIndex ?? 0, maxSl);
        setActiveChapterIdx(restoredCh);
        setActiveSlideIdx(restoredSl);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load Book Studio.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, titleHint, authorHint, retryNonce]);

  const pageShell = lightMode ? 'bg-[#FBF9F5] text-[#1C1917]' : 'bg-[#080912] text-[#ECEBF4]';
  const mutedCol = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const bodyCol = lightMode ? 'text-[#292524]' : 'text-[#D6D9EC]';
  const headingCol = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const cardBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const innerBg = lightMode ? 'bg-[#FBF9F5]' : 'bg-[#080912]/90';
  const accentCol = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-16 space-y-4">
        <p className="font-display text-2xl text-[#E3B55B]">
          Preparing Visual Book Learning Studio...
        </p>
        <p className="text-sm text-[#9DA2BE]">
          Retrieving archival cover editions, author media, and interactive chapter presentations.
        </p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-28 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#ECEBF4]">Book Studio Unavailable</h1>
        <p className="text-sm text-[#9DA2BE]">{error || 'Unable to load this book.'}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#E3B55B] text-[#05060B] cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/books')}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-[#ECEBF4] cursor-pointer"
          >
            Return to Books Library
          </button>
        </div>
      </div>
    );
  }

  const isBookmarked = Boolean(savedState?.bookmarked);
  const currentChapter = book.chapters[activeChapterIdx] ?? book.chapters[0];
  const hasResumeProgress =
    (savedState?.lastChapterIndex ?? 0) > 0 || (savedState?.lastSlideIndex ?? 0) > 0;

  const handleToggleBookmark = async () => {
    await onSaveBookState(book.slug, {
      title: book.title,
      author: book.author,
      bookmarked: !isBookmarked,
    });
  };

  const handleSlidePositionChange = (chapterIdx: number, slideIdx: number) => {
    setActiveChapterIdx(chapterIdx);
    setActiveSlideIdx(slideIdx);
    void onSaveBookState(book.slug, {
      title: book.title,
      author: book.author,
      lastChapterIndex: chapterIdx,
      lastSlideIndex: slideIdx,
    });
  };

  const handleSelectChapter = (chapterIdx: number) => {
    setActiveChapterIdx(chapterIdx);
    setActiveSlideIdx(0);
    void onSaveBookState(book.slug, {
      title: book.title,
      author: book.author,
      lastChapterIndex: chapterIdx,
      lastSlideIndex: 0,
    });
    document.getElementById('book-presentation-studio')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleQuizSolved = (quizId: string) => {
    void onSaveBookState(book.slug, {
      title: book.title,
      author: book.author,
      completedQuizIds: [quizId],
    });
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveBookState(book.slug, {
      title: book.title,
      author: book.author,
      notes: noteText.trim(),
    });
    setNoteSavedMsg('Book study notes saved');
    setTimeout(() => setNoteSavedMsg(''), 2500);
  };

  return (
    <div className={`${pageShell} transition-colors duration-200 pt-24 pb-16`}>
      <article className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/books')}
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedCol} hover:underline cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Books Library</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLightMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg cursor-pointer ${borderCol} ${mutedCol}`}
            >
              {lightMode ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cosmos Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Archival Ivory Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleBookmark}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg cursor-pointer ${
                isBookmarked
                  ? 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold'
                  : `${borderCol} ${mutedCol}`
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Book'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('book-presentation-studio')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {hasResumeProgress
                  ? `Resume Chapter ${(savedState?.lastChapterIndex ?? 0) + 1} · Slide ${(savedState?.lastSlideIndex ?? 0) + 1}`
                  : 'Start Presentation Studio'}
              </span>
            </button>
          </div>
        </div>

        {/* Hero Book Overview Card */}
        <header className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} grid grid-cols-1 md:grid-cols-12 gap-8 items-start`}>
          {/* Cover Display */}
          <div className="md:col-span-4 lg:col-span-3 space-y-2">
            <div className={`rounded-xl border overflow-hidden ${borderCol} ${innerBg}`}>
              {book.coverUrl && !coverFailed ? (
                <img
                  src={book.coverUrl}
                  alt={`Book cover for ${book.title}`}
                  onError={() => setCoverFailed(true)}
                  className="w-full aspect-[3/4] object-cover"
                />
              ) : (
                <div className="aspect-[3/4] p-6 flex flex-col justify-between bg-gradient-to-br from-[#141830] via-[#0B0E1E] to-[#1D1610] text-[#ECEBF4]">
                  <span className="text-xs font-mono-tabular text-[#E3B55B]">
                    {book.publicationYear}
                  </span>
                  <div className="space-y-2">
                    <p className="font-serif-display text-xl font-semibold leading-snug">
                      {book.title}
                    </p>
                    <p className="text-xs text-[#B5BAD4]">{book.author}</p>
                  </div>
                  <span className="text-[11px] text-[#9DA2BE]">{book.originalLanguage}</span>
                </div>
              )}
            </div>
            {book.coverAttribution && (
              <p className={`text-[11px] leading-snug ${mutedCol}`}>
                Cover: {book.coverAttribution}
              </p>
            )}
          </div>

          {/* Core Book Metadata & Narrative */}
          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div className={`text-xs flex flex-wrap items-center gap-2 ${mutedCol}`}>
              <span className={`font-medium ${accentCol}`}>Visual Book Learning Studio</span>
              <span aria-hidden="true">·</span>
              <span>{book.traditionOrDiscipline}</span>
              <span aria-hidden="true">·</span>
              <span>{book.publicationYear}</span>
              <span aria-hidden="true">·</span>
              <span>{book.readingLevel}</span>
            </div>

            <div>
              <h1 className={`font-serif-display text-3xl sm:text-5xl font-semibold tracking-tight ${headingCol}`}>
                {book.title}
              </h1>
              {book.originalTitle && (
                <p className={`text-sm italic mt-1 ${mutedCol}`}>
                  Original Title: {book.originalTitle} ({book.originalLanguage})
                </p>
              )}
            </div>

            {/* Author Portrait & Link */}
            <div className={`p-3.5 rounded-xl border ${borderCol} ${innerBg} flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-3">
                {book.authorPortraitUrl && !portraitFailed ? (
                  <img
                    src={book.authorPortraitUrl}
                    alt={`Historical portrait of ${book.author}`}
                    onError={() => setPortraitFailed(true)}
                    className="w-12 h-12 rounded-full object-cover border border-[#E3B55B]/40"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full border border-[#E3B55B]/40 flex items-center justify-center">
                    <User className={`w-5 h-5 ${accentCol}`} aria-hidden="true" />
                  </div>
                )}
                <div>
                  <p className={`text-[11px] ${mutedCol}`}>Author / Tradition</p>
                  <p className={`text-sm font-semibold ${headingCol}`}>{book.author}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  book.authorSlug
                    ? onNavigate(`/objects/${book.authorSlug}`)
                    : onNavigate(`/explore/topic?q=${encodeURIComponent(book.author)}`)
                }
                className={`text-xs font-semibold hover:underline cursor-pointer ${accentCol}`}
              >
                Explore Author Archive →
              </button>
            </div>

            <p className={`text-base leading-relaxed ${bodyCol}`}>{book.introduction}</p>

            {/* Primary Reading Links */}
            <div className="flex flex-wrap items-center gap-3">
              {book.publicDomainReadUrl && (
                <a
                  href={book.publicDomainReadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273]"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{book.publicDomainReadLabel || 'Read Public Domain Edition'}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
              {book.openLibraryUrl && (
                <a
                  href={book.openLibraryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs border ${borderCol} ${headingCol} hover:border-[#E3B55B]`}
                >
                  <span>Open Library Record</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>

            <p className={`text-xs ${mutedCol}`}>{book.copyrightNotice}</p>
          </div>
        </header>

        {/* Complete Book Overview Breakdown */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-label="Book Context and Central Argument">
          <div className={`p-5 rounded-2xl border ${borderCol} ${cardBg} space-y-2`}>
            <h2 className={`text-xs font-semibold ${accentCol}`}>Why the Author Wrote This Book</h2>
            <p className={`text-sm leading-relaxed ${bodyCol}`}>{book.whyAuthorWroteIt}</p>
            <h3 className={`text-xs font-semibold pt-2 ${accentCol}`}>Historical Context</h3>
            <p className={`text-sm leading-relaxed ${mutedCol}`}>{book.historicalContext}</p>
          </div>

          <div className={`p-5 rounded-2xl border ${borderCol} ${cardBg} space-y-2`}>
            <h2 className={`text-xs font-semibold ${accentCol}`}>Central Argument & Key Conclusions</h2>
            <p className={`text-sm leading-relaxed ${bodyCol}`}>{book.centralArgument}</p>
            <ul className={`list-disc pl-5 space-y-1 text-xs sm:text-sm pt-2 ${mutedCol}`}>
              {book.keyConclusions.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Major Themes & Influence */}
        <section className={`p-5 sm:p-6 rounded-2xl border ${borderCol} ${cardBg} space-y-4`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h2 className={`text-xs font-semibold ${accentCol}`}>Major Themes</h2>
              <ul className={`list-disc pl-5 space-y-1 text-sm ${bodyCol}`}>
                {book.majorThemes.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h2 className={`text-xs font-semibold ${accentCol}`}>Influence & Cultural Legacy</h2>
              <p className={`text-sm leading-relaxed ${bodyCol}`}>{book.influenceAndLegacy}</p>
            </div>
          </div>
        </section>

        {/* Chapter-by-Chapter Syllabus Selector */}
        <section className="space-y-4" aria-label="Chapter Presentation Selector">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={`font-serif-display text-2xl sm:text-3xl font-semibold ${headingCol}`}>
              01. Chapter-by-Chapter Visual Studio
            </h2>
            <span className={`text-xs ${mutedCol}`}>
              Select any chapter to launch its slide deck and interactive diagram
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {book.chapters.map((ch, idx) => {
              const isSelected = idx === activeChapterIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectChapter(idx)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`text-left p-5 rounded-2xl border transition-colors space-y-2 cursor-pointer ${
                    isSelected
                      ? lightMode
                        ? 'bg-[#EFE6D5] border-[#8A5A19]'
                        : 'bg-[#151A34] border-[#E3B55B]'
                      : `${cardBg} ${borderCol} hover:border-[#E3B55B]/60`
                  }`}
                >
                  <p className={`text-xs font-mono-tabular ${accentCol}`}>
                    Chapter {ch.chapterNumber} · {ch.slides.length} slides · {ch.estimatedMinutes} min
                  </p>
                  <h3 className={`font-serif-display text-lg font-semibold leading-snug ${headingCol}`}>
                    {ch.title}
                  </h3>
                  <p className={`text-xs line-clamp-2 ${mutedCol}`}>{ch.coreQuestion}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Chapter Presentation Studio */}
        {currentChapter && (
          <section id="book-presentation-studio" className="scroll-mt-24">
            <ChapterPresentationPlayer
              bookTitle={book.title}
              chapter={currentChapter}
              chapterIndex={activeChapterIdx}
              totalChapters={book.chapters.length}
              initialSlideIndex={activeSlideIdx}
              lightMode={lightMode}
              completedQuizIds={savedState?.completedQuizIds ?? []}
              onSlidePositionChange={handleSlidePositionChange}
              onSelectChapter={handleSelectChapter}
              onQuizSolved={handleQuizSolved}
            />
          </section>
        )}

        {/* Personal Study Notes */}
        <form
          onSubmit={handleSaveNote}
          className={`p-5 sm:p-6 rounded-2xl border ${borderCol} ${cardBg} space-y-3`}
        >
          <label htmlFor="book-studio-note" className={`block text-xs font-semibold ${accentCol}`}>
            Personal Study Notes for {book.title}
          </label>
          <textarea
            id="book-studio-note"
            rows={4}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Record chapter takeaways, counterarguments, or cross-references..."
            className={`w-full rounded-xl border p-3.5 text-sm leading-relaxed focus:outline-none focus:border-[#E3B55B] ${innerBg} ${borderCol}`}
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] cursor-pointer"
            >
              Save Study Notes
            </button>
            {noteSavedMsg && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{noteSavedMsg}</span>
              </span>
            )}
          </div>
        </form>

        {/* Visual Museum Archive for Editions, Manuscripts & Author */}
        <VisualMuseumGallery
          query={book.title}
          entityType="book"
          author={book.author}
          lightMode={lightMode}
          sectionTitle="02. Editions, Manuscripts & Visual Archive"
          preloadedItems={book.visualArchive.length > 0 ? book.visualArchive : undefined}
        />

        {/* Related Books, Thinkers & External Resources */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={`p-5 sm:p-6 rounded-2xl border ${borderCol} ${cardBg} space-y-3`}>
            <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
              Connected Thinkers & Further Reading
            </h2>
            <div className="space-y-2">
              {book.connectedThinkersAndTheories.map((ct, idx) => (
                <button
                  key={`${ct.title}-${idx}`}
                  type="button"
                  onClick={() =>
                    ct.slug
                      ? onNavigate(`/objects/${ct.slug}`)
                      : onNavigate(`/explore/topic?q=${encodeURIComponent(ct.title)}`)
                  }
                  className={`w-full text-left p-3 rounded-xl border ${borderCol} ${innerBg} hover:border-[#E3B55B] flex items-center justify-between gap-2 cursor-pointer`}
                >
                  <span className={`text-sm font-medium ${headingCol}`}>{ct.title}</span>
                  <span className={`text-xs ${accentCol}`}>{ct.relation}</span>
                </button>
              ))}
              {book.relatedBooks.map((rb) => (
                <button
                  key={rb.slug}
                  type="button"
                  onClick={() => onNavigate(`/books/${rb.slug}`)}
                  className={`w-full text-left p-3 rounded-xl border ${borderCol} ${innerBg} hover:border-[#E3B55B] space-y-0.5 cursor-pointer`}
                >
                  <span className={`text-sm font-semibold block ${headingCol}`}>
                    Book Studio: {rb.title}
                  </span>
                  <span className={`text-xs ${mutedCol}`}>{rb.reason}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`p-5 sm:p-6 rounded-2xl border ${borderCol} ${cardBg} space-y-3`}>
            <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
              External Editions, Lectures & Academic Sources
            </h2>
            <div className="space-y-2.5">
              {book.externalResources.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block p-3.5 rounded-xl border ${borderCol} ${innerBg} hover:border-[#E3B55B] space-y-1`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-medium ${accentCol}`}>
                      {res.sourceName} · {res.level}
                    </span>
                    <ExternalLink className={`w-3.5 h-3.5 ${accentCol}`} aria-hidden="true" />
                  </div>
                  <p className={`text-sm font-semibold ${headingCol}`}>{res.title}</p>
                  <p className={`text-xs ${mutedCol}`}>{res.description}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
