import { useEffect, useState } from 'react';
import { BookOpen, Moon, Sun } from 'lucide-react';
import { api } from '../lib/api';
import type { SacredTextCollection, SourceRecord, TextVerse } from '../shared/types';

interface VerseReaderViewProps {
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

export function VerseReaderView({ selectedSlug, onNavigate }: VerseReaderViewProps) {
  const [collections, setCollections] = useState<SacredTextCollection[]>([]);
  const [activeCollection, setActiveCollection] = useState<SacredTextCollection | null>(null);
  const [verses, setVerses] = useState<TextVerse[]>([]);
  const [source, setSource] = useState<SourceRecord | null>(null);
  const [showTranslit, setShowTranslit] = useState(true);
  const [readingIvory, setReadingIvory] = useState(true);
  const [selectedSchoolByVerse, setSelectedSchoolByVerse] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  const loadCollection = (slug: string) => {
    setLoading(true);
    setError(null);
    api
      .getTextVerses(slug)
      .then((res) => {
        setActiveCollection(res.collection);
        setVerses(res.verses);
        setSource(res.source);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load text passages.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getTexts()
      .then((res) => {
        if (!active) return;
        setCollections(res.collections);
        const target = selectedSlug || res.collections[0]?.slug;
        if (target) {
          loadCollection(target);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load sacred texts.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedSlug, retryNonce]);

  const shell = readingIvory ? 'bg-[#FBF9F5] text-[#1C1917]' : 'bg-[#080912] text-[#ECEBF4]';
  const card = readingIvory ? 'bg-[#F3EFE6] border-[#DFD8CA]' : 'bg-[#0F1224] border-white/10';
  const muted = readingIvory ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const accent = readingIvory ? 'text-[#8A5A19]' : 'text-[#D4A359]';

  return (
    <div className={`${shell} transition-colors py-10`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className={`text-xs font-medium ${accent}`}>
              Śruti · Itihāsa · Śāstra & Sūtra · Global Scriptures
            </p>
            <h1 className="font-serif-display text-4xl font-semibold mt-1">
              Sacred Text Library & Verse Reader
            </h1>
            <p className={`text-sm mt-1.5 max-w-2xl ${muted}`}>
              Read foundational passages in original script alongside IAST or Pinyin transliteration, verified translations, and multi-school commentaries.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowTranslit((v) => !v)}
              className={`px-3 py-1.5 text-xs border rounded-md cursor-pointer ${
                readingIvory ? 'border-[#DFD8CA]' : 'border-white/15'
              }`}
            >
              {showTranslit ? 'Hide Transliteration' : 'Show Transliteration'}
            </button>
            <button
              type="button"
              onClick={() => setReadingIvory((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md cursor-pointer ${
                readingIvory ? 'border-[#DFD8CA]' : 'border-white/15'
              }`}
            >
              {readingIvory ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cosmos Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Archival Ivory</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl border border-[#D97757]/50 bg-[#D97757]/10 text-sm text-[#D97757] flex flex-wrap items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="px-3.5 py-1.5 rounded bg-[#D4A359] text-[#080912] text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Text Collection Sidebar */}
          <aside className="lg:col-span-4 space-y-3">
            <p className={`text-xs font-semibold ${muted}`}>Scriptural Collections</p>
            <div className="space-y-2.5">
              {collections.map((col) => {
                const active = activeCollection?.slug === col.slug;
                return (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => {
                      onNavigate(`/texts/${col.slug}`);
                      loadCollection(col.slug);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D4A359] bg-[#D4A359]/10'
                        : `${card} hover:border-[#D4A359]/50`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-mono-tabular ${accent}`}>
                        {col.category}
                      </span>
                      <span className={`text-[11px] ${muted}`}>{col.periodLabel}</span>
                    </div>
                    <h2 className="font-serif-display text-xl font-semibold mt-1">{col.title}</h2>
                    <p className={`font-devanagari text-sm ${accent} mt-0.5`}>
                      {col.titleNative}
                    </p>
                    <p className={`text-xs mt-1.5 leading-relaxed ${muted}`}>{col.summary}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Verse Reader Canvas */}
          <div className="lg:col-span-8 space-y-6">
            {loading ? (
              <p className={`text-sm ${muted}`}>Loading scripture verses...</p>
            ) : activeCollection ? (
              <>
                <div className={`p-6 rounded-xl border ${card} space-y-2`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-xs font-mono-tabular ${accent}`}>
                      {activeCollection.tradition} · {activeCollection.language}
                    </span>
                    {source && (
                      <span className={`inline-flex items-center gap-1.5 text-xs ${muted}`}>
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{source.title}</span>
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif-display text-3xl font-semibold">
                    {activeCollection.title}
                  </h2>
                  <p className={`text-sm leading-relaxed ${muted}`}>
                    {activeCollection.summary}
                  </p>
                </div>

                {verses.map((verse) => {
                  const activeTab = selectedSchoolByVerse[verse.id] ?? 0;
                  const activeCommentary = verse.commentaries[activeTab];

                  return (
                    <section
                      key={verse.id}
                      className={`p-6 sm:p-7 rounded-xl border ${card} space-y-5`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                        <span className={accent}>
                          Chapter {verse.chapter} · Verse {verse.verseNo}
                        </span>
                        <span className={muted}>
                          Trans. {verse.translator} · {verse.license}
                        </span>
                      </div>

                      <p className="font-devanagari text-xl sm:text-2xl leading-relaxed whitespace-pre-line">
                        {verse.scriptText}
                      </p>

                      {showTranslit && (
                        <p className={`text-sm italic leading-relaxed whitespace-pre-line ${muted}`}>
                          {verse.transliteration}
                        </p>
                      )}

                      <p className="font-serif-display text-xl sm:text-2xl leading-relaxed">
                        {verse.translation}
                      </p>

                      {verse.commentaries.length > 0 && (
                        <div className={`border-t pt-4 space-y-3 ${readingIvory ? 'border-[#DFD8CA]' : 'border-white/10'}`}>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {verse.commentaries.map((comm, idx) => (
                              <button
                                key={comm.school}
                                type="button"
                                onClick={() =>
                                  setSelectedSchoolByVerse((prev) => ({
                                    ...prev,
                                    [verse.id]: idx,
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  activeTab === idx
                                    ? 'bg-[#D4A359] text-[#080912] font-semibold'
                                    : readingIvory
                                      ? 'bg-[#EAE3D5] text-[#57534E] hover:text-[#1C1917]'
                                      : 'bg-[#171C36] text-[#9DA2BE] hover:text-[#ECEBF4]'
                                }`}
                              >
                                {comm.school}
                              </button>
                            ))}
                          </div>

                          {activeCommentary && (
                            <div className="text-sm leading-relaxed space-y-1">
                              <p className={`text-xs font-medium ${accent}`}>
                                {activeCommentary.author}
                              </p>
                              <p>{activeCommentary.body}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
