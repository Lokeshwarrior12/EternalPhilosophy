import { useState } from 'react';
import {
  Award,
  BookMarked,
  Crown,
  ExternalLink,
  Landmark,
  Plus,
  Trash2,
} from 'lucide-react';
import { PALACE_ENVIRONMENTS, ROYAL_HISTORICAL_ASSETS, THINKER_ARCHETYPES } from '../../data/royalCourtData';
import { ROYAL_COURT_CONCEPT_GALLERY } from '../../data/historicalThinkersData';
import type { PalaceThemeId, RoyalCourtUserProfile } from '../../shared/types';

interface SovereignThroneAndAssetsPanelProps {
  royalProfile: RoyalCourtUserProfile;
  activePalaceTheme: PalaceThemeId;
  onSelectPalaceTheme: (themeId: PalaceThemeId) => void;
  onUpdateTitle: (royalTitle: string, sovereignName: string) => void;
  onAddJournalEntry: (entry: { title: string; topic: string; content: string }) => void;
  onDeleteJournalEntry: (id: string) => void;
}

export function SovereignThroneAndAssetsPanel({
  royalProfile,
  activePalaceTheme,
  onSelectPalaceTheme,
  onUpdateTitle,
  onAddJournalEntry,
  onDeleteJournalEntry,
}: SovereignThroneAndAssetsPanelProps) {
  const [titleInput, setTitleInput] = useState(royalProfile.royalTitle);
  const [nameInput, setNameInput] = useState(royalProfile.sovereignName);
  const [journalTitle, setJournalTitle] = useState('');
  const [journalTopic, setJournalTopic] = useState('');
  const [journalContent, setJournalContent] = useState('');
  const [assetThemeFilter, setAssetThemeFilter] = useState<PalaceThemeId | 'all'>('all');

  const activePalace =
    PALACE_ENVIRONMENTS.find((p) => p.id === activePalaceTheme) ?? PALACE_ENVIRONMENTS[0];

  const filteredAssets = ROYAL_HISTORICAL_ASSETS.filter(
    (a) => assetThemeFilter === 'all' || a.palaceThemeId === assetThemeFilter
  );

  return (
    <div className="space-y-8">
      {/* PART A — MAKE THE USER THE KING: THRONE PROFILE, JOURNAL, SESSIONS, ACHIEVEMENTS */}
      <section className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--rule)]">
          <div className="space-y-1.5">
            <p className="ep-label text-[var(--accent)] flex items-center gap-2">
              <Crown className="w-4 h-4" aria-hidden="true" />
              <span>The Sovereign’s Throne</span>
            </p>
            <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
              {royalProfile.royalTitle} · {royalProfile.sovereignName}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              You sit at the center of the court. Customize your sovereign title, review favorite seats, keep a personal knowledge journal, and revisit saved council transcripts.
            </p>
          </div>
        </div>

        {/* Customize Royal Title */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateTitle(titleInput, nameInput);
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end p-4 bg-[var(--bg)] border border-[var(--rule)]"
        >
          <div className="space-y-1">
            <label className="ep-label text-[var(--muted)]">Royal Title (3D Throne Crest)</label>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
            />
          </div>
          <div className="space-y-1">
            <label className="ep-label text-[var(--muted)]">Sovereign Name</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
          >
            Update Royal Title
          </button>
        </form>

        {/* Stats, Favorite Thinkers, Achievements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-2">
            <p className="ep-label text-[var(--accent)]">Favorite Seats ({royalProfile.favoriteThinkers.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {royalProfile.favoriteThinkers.length === 0 ? (
                <span className="text-xs text-[var(--muted)]">Bookmark any seat above to add here.</span>
              ) : (
                Array.from(new Set(royalProfile.favoriteThinkers)).map((id) => {
                  const arch = THINKER_ARCHETYPES.find((t) => t.id === id);
                  return arch ? (
                    <span
                      key={id}
                      className="px-2.5 py-1 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)]"
                    >
                      {arch.number} · {arch.archetypeName}
                    </span>
                  ) : null;
                })
              )}
            </div>
          </div>

          <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-2">
            <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Court Honors ({royalProfile.achievements.length})</span>
            </p>
            <ul className="space-y-1 text-xs text-[var(--ink)]">
              {royalProfile.achievements.map((a, i) => (
                <li key={i}>• {a}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-2">
            <p className="ep-label text-[var(--accent)]">Explored Questions ({royalProfile.exploredQuestions.length})</p>
            {royalProfile.exploredQuestions.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">Questions posed to seats appear here automatically.</p>
            ) : (
              <ul className="space-y-1 text-xs text-[var(--muted)]">
                {royalProfile.exploredQuestions.slice(0, 4).map((q, i) => (
                  <li key={i} className="truncate">• {q}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Personal Knowledge Journal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!journalContent.trim()) return;
              onAddJournalEntry({
                title: journalTitle || 'Sovereign Reflection',
                topic: journalTopic || 'Court Inquiry',
                content: journalContent,
              });
              setJournalTitle('');
              setJournalTopic('');
              setJournalContent('');
            }}
            className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-3"
          >
            <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
              <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Record in Personal Knowledge Journal</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={journalTitle}
                onChange={(e) => setJournalTitle(e.target.value)}
                placeholder="Entry title..."
                className="px-3 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
              />
              <input
                type="text"
                value={journalTopic}
                onChange={(e) => setJournalTopic(e.target.value)}
                placeholder="Topic or Seat..."
                className="px-3 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
              />
            </div>
            <textarea
              rows={3}
              value={journalContent}
              onChange={(e) => setJournalContent(e.target.value)}
              placeholder="Write your synthesis, doubt, or question for later study..."
              className="w-full px-3 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save Journal Entry</span>
            </button>
          </form>

          <div className="space-y-2.5">
            <p className="ep-label text-[var(--muted)]">
              Saved Journal Entries ({royalProfile.journalEntries.length}) & Council Sessions ({royalProfile.savedSessions.length})
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {royalProfile.journalEntries.map((entry) => (
                <div key={entry.id} className="p-3.5 bg-[var(--bg)] border border-[var(--rule)] space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">{entry.title}</p>
                      <p className="text-xs font-mono-tabular text-[var(--accent)]">{entry.topic}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteJournalEntry(entry.id)}
                      aria-label={`Delete journal entry ${entry.title}`}
                      className="p-1 text-[var(--muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{entry.content}</p>
                </div>
              ))}
              {royalProfile.savedSessions.map((sess) => (
                <div key={sess.id} className="p-3.5 bg-[var(--bg2)] border border-[var(--accent)]/35 space-y-1">
                  <p className="text-xs font-mono-tabular text-[var(--accent)]">
                    Saved Council · {sess.palaceTheme.toUpperCase()}
                  </p>
                  <p className="text-sm font-semibold text-[var(--ink)]">{sess.title}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {sess.messages.length} turns · Seats: {sess.participantIds.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PART B — 5 ARCHITECTURAL PALACE THEMES + CURATED HISTORICAL ASSET LIBRARY */}
      <section className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="ep-label text-[var(--accent)] flex items-center gap-2">
            <Landmark className="w-4 h-4" aria-hidden="true" />
            <span>Architectural Worlds & Verified Historical Reference Library</span>
          </p>
          <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
            Five Chamber Architectures & Monument Attributions
          </h2>
          <p className="text-sm text-[var(--muted)] max-w-3xl">
            Switch the live 3D palace above across five architectural traditions. Every real-world monument or museum reference below preserves exact creator, institutional source, license, and historical caveat.
          </p>
        </div>

        {/* 5 Architectural Themes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PALACE_ENVIRONMENTS.map((env) => {
            const active = env.id === activePalaceTheme;
            return (
              <button
                key={env.id}
                type="button"
                onClick={() => onSelectPalaceTheme(env.id)}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg2)] border-[var(--accent)]'
                    : 'bg-[var(--bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                }`}
              >
                <div
                  className="w-full h-1.5 mb-3"
                  style={{ backgroundColor: env.palette.accentHex }}
                />
                <p className="font-display text-lg text-[var(--ink)]">{env.name}</p>
                <p className="text-xs text-[var(--accent)] mt-0.5">{env.civilizationLabel}</p>
                <p className="text-xs text-[var(--muted)] mt-2 line-clamp-3">{env.seatSummary}</p>
              </button>
            );
          })}
        </div>

        <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] text-xs space-y-1">
          <p className="font-semibold text-[var(--ink)]">
            Active Chamber Note — {activePalace.name} ({activePalace.eraLabel})
          </p>
          <p className="text-[var(--muted)]">{activePalace.architecturalNotes}</p>
          <p className="text-amber-300/90 italic">{activePalace.authenticityNote}</p>
        </div>

        {/* Grand Royal Court Architectural Concept Plates */}
        <div className="space-y-3 pt-2">
          <p className="ep-label text-[var(--accent)]">
            Grand Royal Court Architectural Gallery — Rotunda, Tree of Knowledge & Council
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {ROYAL_COURT_CONCEPT_GALLERY.map((plate) => (
              <figure
                key={plate.id}
                className="bg-[var(--bg)] border border-[var(--rule)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg2)] border-b border-[var(--rule)]">
                  <img
                    src={plate.imagePath}
                    alt={plate.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="p-3 space-y-1">
                  <span className="text-[10px] font-mono-tabular uppercase tracking-wider text-[var(--accent)]">
                    {plate.category}
                  </span>
                  <h3 className="font-display text-base text-[var(--ink)] leading-snug">
                    {plate.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{plate.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Curated Historical Asset Library */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="ep-label text-[var(--muted)]">
              Curated Historical & Museum Reference Assets ({filteredAssets.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setAssetThemeFilter('all')}
                className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                  assetThemeFilter === 'all'
                    ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)]'
                }`}
              >
                All Collections
              </button>
              {PALACE_ENVIRONMENTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setAssetThemeFilter(p.id)}
                  className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                    assetThemeFilter === p.id
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)]'
                  }`}
                >
                  {p.id}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredAssets.map((asset) => (
              <article
                key={asset.id}
                className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-mono-tabular text-[var(--accent)]">
                    {asset.source} · {asset.period}
                  </span>
                  <a
                    href={asset.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline shrink-0"
                  >
                    <span>Archive Record</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
                <h3 className="font-display text-lg text-[var(--ink)]">{asset.title}</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">{asset.description}</p>
                <div className="pt-2 border-t border-[var(--rule)] text-xs text-[var(--muted)] space-y-0.5">
                  <p><strong>Creator:</strong> {asset.creator}</p>
                  <p><strong>Location:</strong> {asset.location}</p>
                  <p><strong>License & Attribution:</strong> {asset.license} ({asset.attribution})</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PART C — EIGHT CIVILIZATIONS SIDE-BY-SIDE ENSEMBLE MATRIX & CONFIDENCE AUDIT */}
      <section className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5 pb-4 border-b border-[var(--rule)]">
          <p className="ep-label text-[var(--accent)]">Historical Character Ensemble Design</p>
          <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
            Eight Civilizations, Eight Historical Thinkers — Side-by-Side Comparison
          </h2>
          <p className="text-sm text-[var(--muted)] max-w-4xl">
            Every figure inside the 3D chamber is modeled with distinct facial proportions, period textiles, posture, and scholarly artifacts grounded in museum and textual scholarship—distinguishing confirmed portrait traditions from honest interpretive reconstructions.
          </p>
        </div>

        <div className="overflow-x-auto border border-[var(--rule)]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg2)] border-b border-[var(--rule)] text-[var(--accent)] font-mono-tabular">
                <th className="p-3">Seat & Historical Thinker</th>
                <th className="p-3">Civilization & Era</th>
                <th className="p-3">Period Garment & Grooming</th>
                <th className="p-3">Posture & Scholarly Objects</th>
                <th className="p-3">Facial Basis & Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)] bg-[var(--bg)]">
              {THINKER_ARCHETYPES.map((arch) => {
                const h = arch.historicalThinker;
                return (
                  <tr key={arch.id} className="align-top hover:bg-[var(--card-bg)]">
                    <td className="p-3 space-y-2 min-w-[190px]">
                      <div className="flex items-start gap-2.5">
                        <div className="w-12 h-16 shrink-0 border border-[var(--accent)]/50 bg-[var(--bg2)] overflow-hidden">
                          <img
                            src={h.referencePortraitPath}
                            alt={h.displayName}
                            className="w-full h-full object-cover object-top"
                            loading="lazy"
                          />
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <p className="font-mono-tabular" style={{ color: arch.accentHex }}>
                            SEAT {arch.number} · #{h.civilizationNumber}
                          </p>
                          <p className="font-display text-base text-[var(--ink)] leading-tight">
                            {h.displayName}
                          </p>
                          <p className="text-[var(--muted)]">{h.nativeName}</p>
                          <p className="text-[11px] font-mono-tabular text-[var(--accent)]">
                            {arch.archetypeName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 min-w-[170px] space-y-1">
                      <p className="font-semibold text-[var(--ink)]">{h.civilization}</p>
                      <p className="font-mono-tabular text-[var(--muted)]">{h.dates}</p>
                      <p className="text-[var(--muted)]">{h.eraContext}</p>
                    </td>
                    <td className="p-3 min-w-[230px] space-y-1.5">
                      <p className="text-[var(--ink)]">{h.costumeConstruction}</p>
                      <p className="text-[var(--muted)]">{h.groomingAndHair}</p>
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {h.colorPalette.map((sw) => (
                          <span
                            key={sw.name}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[var(--card-bg)] border border-[var(--rule)] text-[10px]"
                          >
                            <span
                              className="w-2.5 h-2.5 inline-block"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <span>{sw.name}</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 min-w-[210px] space-y-1">
                      <p className="text-[var(--ink)]">{h.seatedPostureAndGesture}</p>
                      <ul className="list-disc pl-4 text-[var(--muted)]">
                        {h.dedicatedEnvironmentItems.map((it, idx) => (
                          <li key={idx}>{it}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-3 min-w-[230px] space-y-1.5">
                      <p className="text-[var(--ink)]">{h.facialReferenceLimitation}</p>
                      <div className="flex flex-wrap gap-1">
                        {h.designDecisions.map((d) => (
                          <span
                            key={d.aspect}
                            className="px-1.5 py-0.5 border border-[var(--rule)] bg-[var(--card-bg)] text-[10px] font-mono-tabular text-[var(--muted)]"
                          >
                            {d.aspect.split(' ')[0]}: {d.confidence === 'Interpretive Reconstruction' ? 'Interpretive' : d.confidence}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
