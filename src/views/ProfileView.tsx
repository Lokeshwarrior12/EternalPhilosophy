import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Bookmark, Check, Flag, GitCompare, Network, Sun, Moon } from 'lucide-react';
import { api, ApiError, type ProfilePayload, type ThinkerArchivePayload } from '../lib/api';
import {
  CitationPopover,
  EvidenceMetadataStrip,
  SensitivityNotice,
  formatAttributionConfidence,
} from '../components/CredibilityMeta';
import { DynamicThinkerProfileView } from '../components/explorer/DynamicThinkerProfileView';
import { ThinkerProfileView } from '../components/explorer/ThinkerProfileView';
import { TopicExplorerSection } from '../components/explorer/TopicExplorerSection';
import { VisualMuseumGallery } from '../components/media/VisualMuseumGallery';
import type { DynamicThinkerProfile } from '../shared/types';

interface ProfileViewProps {
  slug: string;
  isKnownObject?: boolean;
  isBookmarked: boolean;
  existingNote?: string;
  onToggleBookmark: (slug: string, title: string, type: string) => Promise<void>;
  onSaveNote: (slug: string, title: string, content: string) => Promise<void>;
  onNavigate: (path: string) => void;
}

export function ProfileView({
  slug,
  isKnownObject = true,
  isBookmarked,
  existingNote = '',
  onToggleBookmark,
  onSaveNote,
  onNavigate,
}: ProfileViewProps) {
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [thinkerArchive, setThinkerArchive] = useState<ThinkerArchivePayload | null>(null);
  const [dynamicThinker, setDynamicThinker] = useState<DynamicThinkerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFoundError, setIsNotFoundError] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [readingMode, setReadingMode] = useState(true);

  const [noteText, setNoteText] = useState(existingNote);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');
  const [noteErrorMsg, setNoteErrorMsg] = useState<string | null>(null);

  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [issueType, setIssueType] = useState('citation');
  const [corrDesc, setCorrDesc] = useState('');
  const [corrSource, setCorrSource] = useState('');
  const [corrSubmitted, setCorrSubmitted] = useState(false);
  const [corrError, setCorrError] = useState<string | null>(null);

  useEffect(() => {
    setNoteText(existingNote);
  }, [existingNote, slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setIsNotFoundError(false);
    setData(null);
    setThinkerArchive(null);
    setDynamicThinker(null);

    const isTrueNotFound = (err: unknown): boolean =>
      err instanceof ApiError &&
      err.status === 404 &&
      err.code !== 'ENDPOINT_NOT_FOUND';

    const load = async () => {
      if (!isKnownObject) {
        try {
          const dyn = await api.getDynamicThinkerProfile(slug);
          if (active && dyn) {
            if (dyn.seed.archiveSlug) {
              const objRes = await api.getObjectBySlug(dyn.seed.archiveSlug);
              if (active) {
                setData(objRes);
                if (objRes.object.type === 'thinker') {
                  try {
                    const archiveRes = await api.getThinkerArchive(dyn.seed.archiveSlug);
                    if (active) setThinkerArchive(archiveRes);
                  } catch {
                    // keep standard profile
                  }
                }
              }
              return;
            }
            setDynamicThinker(dyn);
            return;
          }
        } catch {
          // fall through to getObjectBySlug
        }
      }

      try {
        const res = await api.getObjectBySlug(slug);
        if (!active) return;
        setData(res);
        if (res.object.type === 'thinker') {
          try {
            const archiveRes = await api.getThinkerArchive(slug);
            if (active) setThinkerArchive(archiveRes);
          } catch {
            // fallback to standard ProfileView if archive call fails
          }
        }
      } catch (err) {
        let dynErr: unknown = null;
        try {
          const dyn = await api.getDynamicThinkerProfile(slug);
          if (active && dyn) {
            setDynamicThinker(dyn);
            return;
          }
        } catch (e2) {
          dynErr = e2;
        }
        if (active) {
          const primaryNotFound = isTrueNotFound(err) && isTrueNotFound(dynErr);
          setIsNotFoundError(primaryNotFound);
          setError(err instanceof Error ? err.message : 'Unable to load profile');
        }
      }
    };

    load().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug, isKnownObject, retryNonce]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <p className="text-sm text-[#9DA2BE]">Loading scholarly profile...</p>
      </div>
    );
  }

  if (dynamicThinker) {
    return (
      <DynamicThinkerProfileView
        profile={dynamicThinker}
        isBookmarked={isBookmarked}
        existingNote={existingNote}
        lightMode={readingMode}
        onToggleLightMode={() => setReadingMode((v) => !v)}
        onToggleBookmark={onToggleBookmark}
        onSaveNote={onSaveNote}
        onNavigate={onNavigate}
      />
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-serif-display text-3xl text-[#ECEBF4]">
          {isNotFoundError ? 'Entry Not Found' : 'Profile Service Unavailable'}
        </h1>
        <p className="text-sm text-[#9DA2BE]">
          {error ?? 'The requested knowledge object could not be located.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {!isNotFoundError && (
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className="px-4 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg cursor-pointer"
            >
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/thinkers')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              isNotFoundError
                ? 'bg-[#D4A359] text-[#080912]'
                : 'border border-white/15 text-[#ECEBF4]'
            }`}
          >
            Browse 250+ Global Thinkers
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="px-4 py-2 text-xs font-medium border border-white/15 text-[#ECEBF4] rounded-lg cursor-pointer"
          >
            Return to Knowledge Explorer
          </button>
        </div>
      </div>
    );
  }

  const { object, region, domains, libraries, citations, related, quotes } = data;
  const light = readingMode;

  if (object.type === 'thinker' && thinkerArchive) {
    return (
      <ThinkerProfileView
        data={thinkerArchive}
        isBookmarked={isBookmarked}
        existingNote={existingNote}
        lightMode={light}
        onToggleLightMode={() => setReadingMode((v) => !v)}
        onToggleBookmark={onToggleBookmark}
        onSaveNote={onSaveNote}
        onNavigate={onNavigate}
      />
    );
  }

  const pageShell = light
    ? 'bg-[#FBF9F5] text-[#1C1917]'
    : 'bg-[#080912] text-[#ECEBF4]';
  const mutedText = light ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const borderCol = light ? 'border-[#DFD8CA]' : 'border-white/10';
  const cardBg = light ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const headingCol = light ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const accentText = light ? 'text-[#8A5A19]' : 'text-[#D4A359]';

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setNoteErrorMsg(null);
    try {
      await onSaveNote(object.slug, object.title, noteText.trim());
      setNoteSavedMsg('Saved to your notes');
      setTimeout(() => setNoteSavedMsg(''), 2500);
    } catch (err) {
      setNoteErrorMsg(err instanceof Error ? err.message : 'Unable to save note.');
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!corrDesc.trim()) return;
    setCorrError(null);
    try {
      await api.submitCorrection({
        objectSlug: object.slug,
        issueType,
        description: corrDesc.trim(),
        suggestedSource: corrSource.trim() || undefined,
      });
      setCorrSubmitted(true);
      setCorrDesc('');
      setCorrSource('');
    } catch (err) {
      setCorrError(err instanceof Error ? err.message : 'Unable to submit correction report.');
    }
  };

  return (
    <div className={`${pageShell} transition-colors duration-200 py-10`}>
      <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedText} hover:underline cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Knowledge Explorer</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReadingMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md transition-colors cursor-pointer ${borderCol} ${mutedText}`}
            >
              {light ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cosmos Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Archival Ivory Reading Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(object.slug, object.title, object.type)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-[#D4A359] text-[#080912] border-[#D4A359] font-semibold'
                  : `${borderCol} ${mutedText}`
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/graph?center=${object.slug}`)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md ${borderCol} ${mutedText} cursor-pointer`}
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Graph Neighborhood</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/compare?ids=${object.slug},advaita-vedanta`)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md ${borderCol} ${mutedText} cursor-pointer`}
            >
              <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare</span>
            </button>

            {object.type === 'text' && (
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    `/books/${object.slug}?title=${encodeURIComponent(object.title)}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-md hover:bg-[#E0B36B] cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Launch Visual Book Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Title & Mandatory Metadata */}
        <header className="space-y-4">
          <div className={`text-xs ${mutedText} flex flex-wrap items-center gap-2`}>
            <span>{object.type}</span>
            <span aria-hidden="true">·</span>
            <span>{region?.name ?? object.originRegionId}</span>
            <span aria-hidden="true">·</span>
            <span>{object.periodLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{object.language}</span>
          </div>

          <h1 className={`font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight ${headingCol}`}>
            {object.title}
          </h1>

          {(object.titleNative || object.transliteration) && (
            <p className={`text-lg ${accentText}`}>
              {object.titleNative && (
                <span className="font-devanagari mr-3">{object.titleNative}</span>
              )}
              {object.transliteration && (
                <span className="italic font-serif-display">{object.transliteration}</span>
              )}
            </p>
          )}

          <p className={`text-lg leading-relaxed max-w-3xl ${light ? 'text-[#292524]' : 'text-[#D6D9EC]'}`}>
            {object.summary}
          </p>

          <EvidenceMetadataStrip
            claimType={object.claimType}
            evidenceStatus={object.evidenceStatus}
            sourceLevel={object.sourceLevel}
            preservation={object.preservation}
            lastReviewedAt={object.lastReviewedAt}
            reviewer={object.reviewer}
            lightMode={light}
          />

          <SensitivityNotice
            sensitivity={object.sensitivity}
            communityNote={object.communityAttributionNote}
            medicalNotice={object.body.medicalNotice}
            lightMode={light}
          />
        </header>

        {/* Two-Column Editorial Reading Layout (70% narrative / 30% margin notes & graph links) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-9 leading-relaxed">
            <section className="space-y-3">
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                01. Overview & Terminology
              </h2>
              <p className="text-base leading-relaxed">{object.body.overview}</p>
              <p className={`text-base leading-relaxed ${mutedText}`}>
                {object.body.definitionAndTerminology}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                02. Origin, History & Geography
              </h2>
              <p className="text-base leading-relaxed">{object.body.originAndHistory}</p>
              <p className={`text-sm ${mutedText}`}>
                Geographic transmission: {object.body.geography}
                {object.translationInfo ? ` · Translations: ${object.translationInfo}` : ''}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                03. Core Principles
              </h2>
              <ul className="space-y-2.5 list-disc pl-5">
                {object.body.mainPrinciples.map((principle, i) => (
                  <li key={i} className="text-base leading-relaxed">
                    {principle}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                04. Arguments, Debates & Alternative Readings
              </h2>
              <ul className="space-y-2.5 list-disc pl-5">
                {object.body.argumentsAndDebates.map((debate, i) => (
                  <li key={i} className="text-base leading-relaxed">
                    {debate}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                05. Modern Interpretations & Cross-Disciplinary Dialogue
              </h2>
              <p className="text-base leading-relaxed">{object.body.modernInterpretations}</p>
            </section>

            {quotes.length > 0 && (
              <section className="space-y-4">
                <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                  06. Verified Quotes
                </h2>
                <div className="space-y-4">
                  {quotes.map((q) => (
                    <div key={q.id} className={`p-5 rounded-lg border ${borderCol} ${cardBg} space-y-2`}>
                      {q.originalText !== q.translation && (
                        <p className="font-devanagari text-lg">{q.originalText}</p>
                      )}
                      {q.transliteration && (
                        <p className={`text-xs italic ${mutedText}`}>{q.transliteration}</p>
                      )}
                      <p className="font-serif-display italic text-xl">“{q.translation}”</p>
                      <p className={`text-xs ${mutedText}`}>
                        {q.sourceLocation} · {formatAttributionConfidence(q.attributionConfidence)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* References & Interactive Citations */}
            <section className={`border-t ${borderCol} pt-6 space-y-3`}>
              <h2 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
                07. Verified Citations & Sources
              </h2>
              <div className="flex flex-wrap gap-2">
                {citations.map((c, idx) => (
                  <CitationPopover
                    key={idx}
                    locator={c.locator}
                    excerpt={c.excerpt}
                    source={c.source}
                    lightMode={light}
                  />
                ))}
              </div>
            </section>
          </div>

          {/* Margin Sidebar: Thinkers, Classifications, Related Graph Nodes, Notes */}
          <aside className="lg:col-span-4 space-y-6">
            <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-4`}>
              <div>
                <h3 className={`text-xs font-semibold ${accentText} mb-2`}>Key Thinkers & Figures</h3>
                <ul className="space-y-1 text-sm">
                  {object.body.keyThinkers.map((t) => (
                    <li key={t}>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/explore/topic?q=${encodeURIComponent(t)}`)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`border-t ${borderCol} pt-4`}>
                <h3 className={`text-xs font-semibold ${accentText} mb-2`}>
                  Multi-Classification (Domains & Libraries)
                </h3>
                <p className={`text-xs ${mutedText} leading-relaxed`}>
                  {domains.map((d) => d.name).join(' · ')}
                </p>
                <p className={`text-xs ${mutedText} mt-1.5 leading-relaxed`}>
                  Libraries: {libraries.map((l) => `${l.number} ${l.name}`).join(' · ')}
                </p>
              </div>
            </div>

            {related.length > 0 && (
              <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}>
                <h3 className={`text-xs font-semibold ${accentText}`}>
                  Knowledge Graph Connections
                </h3>
                <ul className="space-y-3">
                  {related.map(({ edge, object: other }) => (
                    <li key={edge.id} className={`border-b ${borderCol} last:border-b-0 pb-2.5 last:pb-0`}>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/objects/${other.slug}`)}
                        className="text-sm font-medium hover:underline text-left cursor-pointer"
                      >
                        {other.title}
                      </button>
                      <p className={`text-[11px] font-mono-tabular ${accentText} mt-0.5`}>
                        {edge.relationshipClass} ({edge.relationType.replace(/_/g, ' ')})
                      </p>
                      <p className={`text-xs ${mutedText} mt-1 leading-relaxed`}>
                        {edge.justification}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Personal Scholarly Notes */}
            <form
              onSubmit={handleSaveNote}
              className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}
            >
              <label
                htmlFor="profile-note-textarea"
                className={`block text-xs font-semibold ${accentText}`}
              >
                Personal Study Note
              </label>
              <textarea
                id="profile-note-textarea"
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record comparative observations, verse references, or questions..."
                className={`w-full rounded-lg border p-3 text-xs leading-relaxed focus:outline-none ${
                  light
                    ? 'bg-[#FBF9F5] border-[#DFD8CA] text-[#1C1917]'
                    : 'bg-[#080912] border-white/15 text-[#ECEBF4]'
                }`}
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] cursor-pointer"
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
              {noteErrorMsg && (
                <p role="alert" className="text-xs text-[#D97757]">
                  {noteErrorMsg}
                </p>
              )}
            </form>

            {/* Report Citation / Correction */}
            <div className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}>
              <button
                type="button"
                onClick={() => setCorrectionOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedText} hover:underline cursor-pointer`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Report a Citation or Accuracy Correction</span>
              </button>

              {correctionOpen && (
                <form onSubmit={handleCorrectionSubmit} className="space-y-2.5 pt-1">
                  {corrSubmitted ? (
                    <p className="text-xs text-[#4EA89B]">
                      Correction report logged for editorial review. Thank you.
                    </p>
                  ) : (
                    <>
                      <select
                        value={issueType}
                        onChange={(e) => setIssueType(e.target.value)}
                        aria-label="Issue category"
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs ${
                          light
                            ? 'bg-[#FBF9F5] border-[#DFD8CA]'
                            : 'bg-[#080912] border-white/15'
                        }`}
                      >
                        <option value="citation">Missing or inaccurate citation</option>
                        <option value="translation">Translation / transliteration issue</option>
                        <option value="attribution">Attribution or dating note</option>
                        <option value="sensitivity">Cultural or sacred sensitivity</option>
                      </select>
                      <textarea
                        rows={3}
                        required
                        value={corrDesc}
                        onChange={(e) => setCorrDesc(e.target.value)}
                        placeholder="Describe the correction needed..."
                        className={`w-full rounded-md border p-2 text-xs ${
                          light
                            ? 'bg-[#FBF9F5] border-[#DFD8CA]'
                            : 'bg-[#080912] border-white/15'
                        }`}
                      />
                      <input
                        type="text"
                        value={corrSource}
                        onChange={(e) => setCorrSource(e.target.value)}
                        placeholder="Suggested primary or scholarly source (optional)"
                        className={`w-full rounded-md border px-2.5 py-1.5 text-xs ${
                          light
                            ? 'bg-[#FBF9F5] border-[#DFD8CA]'
                            : 'bg-[#080912] border-white/15'
                        }`}
                      />
                      {corrError && (
                        <p role="alert" className="text-xs text-[#D97757]">
                          {corrError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-md cursor-pointer"
                      >
                        Submit Correction
                      </button>
                    </>
                  )}
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* Visual Knowledge Archive */}
        <VisualMuseumGallery
          query={object.title}
          entityType={object.type}
          lightMode={light}
          compact
          sectionTitle="Visual Archive & Historical Media"
        />

        {/* AI-Powered Knowledge Explorer & Verified Internet Resource Gateway */}
        <TopicExplorerSection
          topic={object.title}
          slug={object.slug}
          lightMode={light}
          onNavigate={onNavigate}
        />
      </article>
    </div>
  );
}
