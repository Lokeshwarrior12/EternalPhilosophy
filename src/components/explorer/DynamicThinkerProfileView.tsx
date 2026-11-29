import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  ExternalLink,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';
import type { DynamicThinkerProfile } from '../../shared/types';
import { normalizeBookSlug } from '../../shared/bookStudioLogic';
import { VisualMuseumGallery } from '../media/VisualMuseumGallery';
import { TopicExplorerSection } from './TopicExplorerSection';

interface DynamicThinkerProfileViewProps {
  profile: DynamicThinkerProfile;
  isBookmarked: boolean;
  existingNote?: string;
  lightMode: boolean;
  onToggleLightMode: () => void;
  onToggleBookmark: (slug: string, title: string, type: string) => Promise<void>;
  onSaveNote: (slug: string, title: string, content: string) => Promise<void>;
  onNavigate: (path: string) => void;
}

export function DynamicThinkerProfileView({
  profile,
  isBookmarked,
  existingNote = '',
  lightMode,
  onToggleLightMode,
  onToggleBookmark,
  onSaveNote,
  onNavigate,
}: DynamicThinkerProfileViewProps) {
  const { seed, synthesizedSections, openLibraryWorks, sources, mode, thumbnailUrl, wikipediaUrl } = profile;
  const [noteText, setNoteText] = useState(existingNote);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  const pageShell = lightMode ? 'bg-[#FBF9F5] text-[#1C1917]' : 'bg-[#080912] text-[#ECEBF4]';
  const mutedText = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const cardBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const headingCol = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const accentText = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';

  const modeLabel =
    mode === 'wikipedia-grounded'
      ? 'Wikipedia-Grounded Reference'
      : mode === 'gemini-synthesized'
        ? 'Gemini Editorial Synthesis'
        : 'Curated Encyclopedia Record';

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await onSaveNote(seed.slug, seed.name, noteText.trim());
    setNoteSavedMsg('Saved to your notes');
    setTimeout(() => setNoteSavedMsg(''), 2500);
  };

  return (
    <div className={`${pageShell} transition-colors duration-200 py-10`}>
      <article className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        {/* Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/thinkers')}
            className={`inline-flex items-center gap-1.5 text-sm font-medium ${mutedText} hover:underline cursor-pointer`}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to 250+ Global Thinkers</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleLightMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs border rounded-md cursor-pointer ${borderCol} ${mutedText}`}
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
              onClick={() => onToggleBookmark(seed.slug, seed.name, 'thinker')}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs border rounded-md cursor-pointer ${
                isBookmarked
                  ? 'bg-[#D4A359] text-[#080912] border-[#D4A359] font-semibold'
                  : `${borderCol} ${mutedText}`
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>
        </div>

        {/* Hero Header */}
        <header className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} flex flex-col md:flex-row gap-6 items-start`}>
          {thumbnailUrl && (
            <img
              src={thumbnailUrl}
              alt={`Archival portrait of ${seed.name}`}
              className="w-32 h-40 object-cover rounded-xl border border-white/15 shrink-0"
            />
          )}

          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`px-2.5 py-0.5 rounded border font-mono-tabular ${borderCol} ${accentText}`}>
                {seed.primaryRole}
              </span>
              <span className={`px-2.5 py-0.5 rounded border font-mono-tabular ${borderCol} ${mutedText}`}>
                {seed.periodLabel}
              </span>
              <span className={`px-2.5 py-0.5 rounded border font-mono-tabular ${borderCol} ${mutedText}`}>
                {modeLabel}
              </span>
            </div>

            <h1 className={`font-display text-4xl sm:text-5xl font-semibold tracking-tight ${headingCol}`}>
              {seed.name}
            </h1>

            {seed.nativeName && (
              <p className={`text-lg ${accentText}`}>{seed.nativeName}</p>
            )}

            <p className="text-base leading-relaxed max-w-3xl">{seed.summary}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              {seed.regions.map((reg) => (
                <span
                  key={reg}
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${borderCol} ${mutedText}`}
                >
                  <Globe className="w-3 h-3" aria-hidden="true" />
                  <span>{reg}</span>
                </span>
              ))}
              {seed.schoolsAndTraditions.map((sch) => (
                <span
                  key={sch}
                  className={`text-xs px-2.5 py-1 rounded-full border ${borderCol} ${accentText}`}
                >
                  {sch}
                </span>
              ))}
            </div>

            {seed.uncertainAttributionNote && (
              <p className={`text-xs p-3 rounded-lg border ${borderCol} ${mutedText} mt-2`}>
                <strong className={accentText}>Historical Dating & Attribution Note: </strong>
                {seed.uncertainAttributionNote}
              </p>
            )}
          </div>
        </header>

        {/* Main Content + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <section className="space-y-2.5">
              <h2 className={`font-display text-2xl font-semibold ${headingCol}`}>
                01. Overview
              </h2>
              <p className="text-base leading-relaxed">{synthesizedSections.overview}</p>
            </section>

            <section className="space-y-2.5">
              <h2 className={`font-display text-2xl font-semibold ${headingCol}`}>
                02. Biography & Historical Context
              </h2>
              <p className="text-base leading-relaxed">{synthesizedSections.biography}</p>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                {synthesizedSections.historicalContext}
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className={`font-display text-2xl font-semibold ${headingCol}`}>
                03. Philosophy, Ideology & Core Concepts
              </h2>
              <p className="text-base leading-relaxed">{synthesizedSections.philosophyAndIdeology}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {synthesizedSections.coreConcepts.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onNavigate(`/explore/topic?q=${encodeURIComponent(c)}`)}
                    className={`px-3 py-1.5 rounded-full text-xs border hover:underline cursor-pointer ${borderCol} ${accentText}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2.5">
              <h2 className={`font-display text-2xl font-semibold ${headingCol}`}>
                04. Legacy, Debates & Critical Perspectives
              </h2>
              <p className="text-base leading-relaxed">{synthesizedSections.legacyAndRelevance}</p>
              {synthesizedSections.debatesAndCriticisms.length > 0 && (
                <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
                  {synthesizedSections.debatesAndCriticisms.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              )}
            </section>

            {/* Primary Works & Open Library Editions */}
            <section className="space-y-3">
              <h2 className={`font-display text-2xl font-semibold ${headingCol}`}>
                05. Notable Works & Study Decks
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {seed.keyWorks.map((w) => {
                  const targetSlug = w.bookSlug || normalizeBookSlug(w.title);
                  return (
                    <button
                      key={w.title}
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/books/${encodeURIComponent(targetSlug)}?title=${encodeURIComponent(
                            w.title
                          )}&author=${encodeURIComponent(seed.name)}`
                        )
                      }
                      className={`text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${borderCol} ${cardBg} hover:border-[#D4A359]`}
                    >
                      <div>
                        <span className={`text-xs font-semibold block ${accentText}`}>
                          Open in Book Studio
                        </span>
                        <span className="text-sm font-medium">{w.title}</span>
                      </div>
                      <BookOpen className={`w-4 h-4 shrink-0 ${accentText}`} aria-hidden="true" />
                    </button>
                  );
                })}
                {openLibraryWorks.map((ow, idx) => (
                  <a
                    key={`${ow.title}-${idx}`}
                    href={ow.url || `https://openlibrary.org/search?q=${encodeURIComponent(ow.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${borderCol} ${cardBg} hover:border-[#D4A359]`}
                  >
                    <div>
                      <span className={`text-xs block ${mutedText}`}>
                        Open Library Catalog {ow.year ? `(${ow.year})` : ''}
                      </span>
                      <span className="text-sm font-medium">{ow.title}</span>
                    </div>
                    <ExternalLink className={`w-4 h-4 shrink-0 ${accentText}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {seed.connections.length > 0 && (
              <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                  Cross-Regional Connections
                </h3>
                <ul className="space-y-2.5">
                  {seed.connections.map((conn) => (
                    <li key={`${conn.slug}-${conn.relation}`}>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/thinkers/${encodeURIComponent(conn.slug)}`)}
                        className={`w-full text-left p-2.5 rounded-lg border ${borderCol} hover:border-[#D4A359] flex items-center justify-between gap-2 cursor-pointer`}
                      >
                        <div>
                          <span className="text-sm font-medium block">{conn.name}</span>
                          <span className={`text-xs ${mutedText}`}>{conn.relation}</span>
                        </div>
                        <ArrowRight className={`w-3.5 h-3.5 ${accentText}`} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Verified Reference Links
              </h3>
              <ul className="space-y-2">
                {sources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs hover:underline flex items-center justify-between gap-2"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${accentText}`} aria-hidden="true" />
                    </a>
                  </li>
                ))}
                {wikipediaUrl && (
                  <li>
                    <a
                      href={wikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-xs font-medium hover:underline inline-flex items-center gap-1 ${accentText}`}
                    >
                      <span>Read Full Wikipedia Entry</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <form
              onSubmit={handleSaveNote}
              className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}
            >
              <label htmlFor="dynamic-thinker-note" className={`block text-xs font-semibold ${accentText}`}>
                Personal Study Note
              </label>
              <textarea
                id="dynamic-thinker-note"
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={`Record notes on ${seed.name}...`}
                className={`w-full rounded-lg border p-3 text-xs leading-relaxed focus:outline-none ${
                  lightMode
                    ? 'bg-[#FBF9F5] border-[#DFD8CA] text-[#1C1917]'
                    : 'bg-[#080912] border-white/15 text-[#ECEBF4]'
                }`}
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg cursor-pointer"
                >
                  Save Note
                </button>
                {noteSavedMsg && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#4EA89B]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{noteSavedMsg}</span>
                  </span>
                )}
              </div>
            </form>
          </aside>
        </div>

        {/* Visual Museum Gallery */}
        <VisualMuseumGallery
          query={seed.name}
          entityType="thinker"
          lightMode={lightMode}
          compact
          sectionTitle={`Visual Archive & Portraits for ${seed.name}`}
        />

        {/* Topic Explorer */}
        <TopicExplorerSection
          topic={seed.name}
          slug={seed.slug}
          lightMode={lightMode}
          onNavigate={onNavigate}
        />
      </article>
    </div>
  );
}
