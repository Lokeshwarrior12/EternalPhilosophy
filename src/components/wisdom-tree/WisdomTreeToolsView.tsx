import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  GitCompare,
  History,
  Map as MapIcon,
  Users,
} from 'lucide-react';
import {
  CURATED_COMPARISON_PAIRS,
  TREE_DISCOVERY_PROMPTS,
  TREE_LEARNING_PATHS,
  TREE_PERIODS,
  TREE_PHILOSOPHIES,
  TREE_TEXTS,
  TREE_THINKERS,
  TREE_TRADITIONS,
} from '../../data/wisdomTreeData';
import {
  buildComparisonMatrix,
  getHistoricalEraSnapshot,
  tracePhilosophyOrigins,
} from '../../shared/wisdomTreeLogic';
import type { TreeSelection } from '../../shared/wisdomTreeTypes';

export type WisdomTreeToolTab =
  | 'compare'
  | 'timetravel'
  | 'discover'
  | 'paths'
  | 'archive';

interface WisdomTreeToolsViewProps {
  activeTab: WisdomTreeToolTab;
  onChangeTab: (tab: WisdomTreeToolTab) => void;
  compareIds: [string, string];
  onChangeCompareIds: (ids: [string, string]) => void;
  tracePhilId: string;
  onChangeTracePhilId: (id: string) => void;
  onSelectNodeAndScroll: (sel: TreeSelection) => void;
  onNavigate: (path: string) => void;
}

export function WisdomTreeToolsView({
  activeTab,
  onChangeTab,
  compareIds,
  onChangeCompareIds,
  tracePhilId,
  onChangeTracePhilId,
  onSelectNodeAndScroll,
  onNavigate,
}: WisdomTreeToolsViewProps) {
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>(TREE_PERIODS[2].id);
  const [archiveMode, setArchiveMode] = useState<'texts' | 'thinkers'>('texts');
  const [archiveTradition, setArchiveTradition] = useState<string>('all');
  const [archiveQuery, setArchiveQuery] = useState<string>('');

  const sortedPhilosophies = useMemo(
    () => [...TREE_PHILOSOPHIES].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const comparison = useMemo(
    () => buildComparisonMatrix(compareIds[0], compareIds[1]),
    [compareIds]
  );

  const eraSnapshot = useMemo(
    () => getHistoricalEraSnapshot(selectedPeriodId),
    [selectedPeriodId]
  );

  const originTrace = useMemo(
    () => tracePhilosophyOrigins(tracePhilId),
    [tracePhilId]
  );

  const filteredTexts = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return TREE_TEXTS.filter((t) => {
      if (archiveTradition !== 'all' && !t.traditionIds.includes(archiveTradition)) return false;
      if (!q) return true;
      return `${t.title} ${t.authorOrAttribution} ${t.sourceLanguage} ${t.translatorOrEdition}`
        .toLowerCase()
        .includes(q);
    });
  }, [archiveQuery, archiveTradition]);

  const filteredThinkers = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return TREE_THINKERS.filter((t) => {
      if (archiveTradition !== 'all' && !t.traditionIds.includes(archiveTradition)) return false;
      if (!q) return true;
      return `${t.name} ${t.region} ${t.summary}`.toLowerCase().includes(q);
    });
  }, [archiveQuery, archiveTradition]);

  return (
    <section
      id="wisdom-tree-tools"
      aria-labelledby="wisdom-tree-tools-heading"
      className="space-y-6 pt-8 border-t border-[var(--rule)]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="ep-label text-[var(--accent)]">Special Inquiry Instruments</p>
          <h2
            id="wisdom-tree-tools-heading"
            className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-1"
          >
            Compare, Trace Origins, Travel Across Eras &amp; Read Primary Sources
          </h2>
        </div>
        <p className="text-xs text-[var(--muted)] max-w-[42ch]">
          Every instrument links directly back to the Living Tree above and preserves independent historical, depth, and practical dimensions without single rankings.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap lg:flex-nowrap gap-2 border-b border-[var(--rule)] pb-3">
        {[
          { id: 'compare' as const, label: 'Philosophy Comparison', icon: GitCompare },
          { id: 'timetravel' as const, label: 'Time Travel & Origins', icon: History },
          { id: 'discover' as const, label: 'Discover by Question', icon: Compass },
          { id: 'paths' as const, label: 'Learning Paths (9)', icon: MapIcon },
          { id: 'archive' as const, label: 'Texts & Thinkers', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-tabular border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                  : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB A: PHILOSOPHY COMPARISON */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="ep-label text-[var(--muted)]">Curated Dialogues</p>
            <div className="flex flex-wrap gap-2">
              {CURATED_COMPARISON_PAIRS.map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => onChangeCompareIds([pair.aId, pair.bId])}
                  className={`px-3 py-1.5 text-xs border cursor-pointer transition-colors ${
                    compareIds[0] === pair.aId && compareIds[1] === pair.bId
                      ? 'border-[var(--accent)] bg-[var(--bg2)] text-[var(--accent)] font-medium'
                      : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                  }`}
                >
                  {pair.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-[var(--rule)] p-4 bg-[var(--card-bg)]">
            <label className="space-y-1.5 text-xs">
              <span className="ep-label text-[var(--accent)] block">Tradition / School A</span>
              <select
                value={compareIds[0]}
                onChange={(e) => onChangeCompareIds([e.target.value, compareIds[1]])}
                className="w-full px-3 py-2 bg-[#090D16] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {sortedPhilosophies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs">
              <span className="ep-label text-[var(--accent2)] block">Tradition / School B</span>
              <select
                value={compareIds[1]}
                onChange={(e) => onChangeCompareIds([compareIds[0], e.target.value])}
                className="w-full px-3 py-2 bg-[#090D16] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {sortedPhilosophies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {comparison && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[comparison.philosophyA, comparison.philosophyB].map((p, idx) => (
                  <div
                    key={`${p.id}-${idx}`}
                    className="border border-[var(--rule)] p-5 bg-[var(--card-bg)] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="ep-label text-[var(--accent)]">
                          {idx === 0 ? 'School A' : 'School B'} · {p.region}
                        </p>
                        <h3 className="font-display text-2xl text-[var(--ink)] mt-0.5">{p.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: p.id })}
                        className="px-2.5 py-1 text-xs font-mono-tabular border border-[var(--rule)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer shrink-0"
                      >
                        Inspect on Tree ↗
                      </button>
                    </div>
                    <p className="text-xs font-mono-tabular text-[var(--muted)]">
                      Origins: {p.emergence.periodLabel} · Confidence: {p.emergence.confidence}
                    </p>
                    <p className="text-sm text-[var(--ink)]">{p.description}</p>
                    <p className="text-xs text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">Central Question:</strong> {p.centralQuestion}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">Core Argument:</strong> {p.centralArgument}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--rule)] text-xs font-mono-tabular">
                      <div>Depth: {p.assessments.intellectualDepth.score}/5</div>
                      <div>Practicality: {p.assessments.practicalApplicability.score}/5</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border border-[var(--rule)] p-5 bg-[var(--bg2)] space-y-4 text-sm">
                {comparison.directRelationshipNotes.length > 0 && (
                  <div className="space-y-2">
                    <p className="ep-label text-[var(--accent)]">Direct Historical / Comparative Relationship</p>
                    {comparison.directRelationshipNotes.map((rel, i) => (
                      <div key={i} className="border border-[var(--rule)] p-3 bg-[var(--card-bg)] text-xs">
                        <span className="font-mono-tabular uppercase text-[var(--accent)]">
                          {rel.direction} · {rel.type.replace(/-/g, ' ')} ({rel.basis.replace(/-/g, ' ')})
                        </span>
                        <p className="text-[var(--ink)] mt-1">{rel.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <p className="ep-label text-[#5CAEA0]">Shared Foundations &amp; Overlaps</p>
                    <ul className="list-disc list-inside text-xs text-[var(--ink)] space-y-1">
                      {comparison.agreementsAndOverlaps.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <p className="ep-label text-[#D7AE5A]">Distinctive Positions &amp; Disagreements</p>
                    <ul className="list-disc list-inside text-xs text-[var(--muted)] space-y-1">
                      {comparison.keyDifferences.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB B: TIME TRAVEL & TRACE THE ORIGINS */}
      {activeTab === 'timetravel' && (
        <div className="space-y-8">
          <div className="border border-[var(--rule)] p-5 bg-[var(--card-bg)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Historical Era Scrubber (Earlier Traditions Remain Continuously Active)</span>
              </p>
              {eraSnapshot && (
                <span className="font-mono-tabular text-xs text-[var(--muted)]">
                  {eraSnapshot.emergedPhilosophies.length} Emerging ·{' '}
                  {eraSnapshot.continuingTraditions.length} Earlier Streams Continuing
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TREE_PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPeriodId(p.id)}
                  className={`px-2.5 py-1.5 text-xs border cursor-pointer transition-colors ${
                    selectedPeriodId === p.id
                      ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                      : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span className="font-mono-tabular block text-[10px] opacity-80">{p.spanLabel}</span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            {eraSnapshot && (
              <div className="space-y-4 pt-3 border-t border-[var(--rule)]">
                <div>
                  <h3 className="font-display text-2xl text-[var(--ink)]">{eraSnapshot.period.name}</h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{eraSnapshot.period.summary}</p>
                  <p className="text-xs text-[var(--accent2)] mt-1">
                    Global Crossings: {eraSnapshot.period.globalCrossings}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="border border-[var(--rule)] p-4 bg-[#090D16] space-y-2">
                    <p className="ep-label text-[var(--accent)]">
                      Emerging / Newly Systematized ({eraSnapshot.emergedPhilosophies.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
                      {eraSnapshot.emergedPhilosophies.map((ph) => (
                        <button
                          key={ph.id}
                          type="button"
                          onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: ph.id })}
                          className="px-2.5 py-1 text-xs border border-[var(--accent)]/50 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                        >
                          {ph.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="border border-[var(--rule)] p-4 bg-[#090D16] space-y-2">
                    <p className="ep-label text-[#5CAEA0]">
                      Earlier Traditions Continuously Living ({eraSnapshot.continuingTraditions.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto">
                      {eraSnapshot.continuingTraditions.map((ph) => (
                        <button
                          key={ph.id}
                          type="button"
                          onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: ph.id })}
                          className="px-2.5 py-1 text-xs border border-[var(--rule)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                        >
                          {ph.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Trace Origins of One Specific School */}
          <div className="border border-[var(--rule)] p-5 bg-[var(--card-bg)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="ep-label text-[var(--accent)]">Trace the Origins</p>
                <h3 className="font-display text-2xl text-[var(--ink)]">
                  How a Specific Tradition Developed Across Eras
                </h3>
              </div>
              <select
                value={tracePhilId}
                onChange={(e) => onChangeTracePhilId(e.target.value)}
                aria-label="Select school to trace origins"
                className="px-3 py-2 bg-[#090D16] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {sortedPhilosophies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {originTrace && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <div className="border border-[var(--rule)] p-3 bg-[#090D16] space-y-1.5">
                  <p className="ep-label text-[var(--accent)]">1. Ancient Root Matrices</p>
                  {originTrace.ancientRoots.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectNodeAndScroll({ kind: 'root', id: r.id })}
                      className="block w-full text-left p-2 border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      <strong className="text-[var(--ink)] block">{r.name}</strong>
                      <span className="text-[var(--muted)]">{r.periodLabel}</span>
                    </button>
                  ))}
                </div>
                <div className="border border-[var(--rule)] p-3 bg-[#090D16] space-y-1.5">
                  <p className="ep-label text-[var(--accent)]">2. Intellectual Precursors</p>
                  {originTrace.precursors.length === 0 ? (
                    <p className="text-[var(--muted)]">Emerged directly from regional root traditions.</p>
                  ) : (
                    originTrace.precursors.map((pr) => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: pr.id })}
                        className="block w-full text-left p-2 border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <strong className="text-[var(--ink)] block">{pr.name}</strong>
                        <span className="text-[var(--muted)]">{pr.explanation}</span>
                      </button>
                    ))
                  )}
                </div>
                <div className="border border-[var(--rule)] p-3 bg-[#090D16] space-y-1.5">
                  <p className="ep-label text-[var(--accent)]">3. Historical Evolution</p>
                  <p className="text-[var(--ink)] font-medium">{originTrace.philosophy.emergence.periodLabel}</p>
                  <p className="text-[var(--muted)]">{originTrace.philosophy.historicalTimelineNotes.majorDevelopments}</p>
                  <p className="text-[var(--muted)]">{originTrace.philosophy.historicalTimelineNotes.importantDebates}</p>
                </div>
                <div className="border border-[var(--rule)] p-3 bg-[#090D16] space-y-1.5">
                  <p className="ep-label text-[var(--accent)]">4. Successors &amp; Legacy</p>
                  {originTrace.successors.length === 0 ? (
                    <p className="text-[var(--muted)]">{originTrace.philosophy.historicalTimelineNotes.laterInterpretations}</p>
                  ) : (
                    originTrace.successors.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: sc.id })}
                        className="block w-full text-left p-2 border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <strong className="text-[var(--ink)] block">{sc.name}</strong>
                        <span className="text-[var(--muted)]">{sc.explanation}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB C: DISCOVER BY QUESTION */}
      {activeTab === 'discover' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TREE_DISCOVERY_PROMPTS.map((prompt) => (
            <div
              key={prompt.id}
              className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 space-y-3"
            >
              <p className="ep-label text-[var(--accent)]">Inquiry Guide</p>
              <h3 className="font-display text-2xl text-[var(--ink)]">“{prompt.statement}”</h3>
              <p className="text-xs text-[var(--muted)]">{prompt.summary}</p>
              <div className="space-y-2 pt-2 border-t border-[var(--rule)]">
                {prompt.recommendations.map((rec) => {
                  const phil = TREE_PHILOSOPHIES.find((p) => p.id === rec.philosophyId);
                  if (!phil) return null;
                  return (
                    <button
                      key={rec.philosophyId}
                      type="button"
                      onClick={() => onSelectNodeAndScroll({ kind: 'philosophy', id: phil.id })}
                      className="w-full text-left p-2.5 border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--ink)]">{phil.name}</span>
                        <span className="font-mono-tabular text-[var(--accent)]">Open on Tree ↗</span>
                      </div>
                      <p className="text-xs text-[var(--muted)] mt-0.5">{rec.whyRelevant}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB D: GUIDED LEARNING PATHS */}
      {activeTab === 'paths' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TREE_LEARNING_PATHS.map((path) => (
            <div
              key={path.id}
              className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[var(--accent)]">
                  <span>{path.level}</span>
                  <span>{path.estimatedTime}</span>
                </div>
                <h3 className="font-display text-2xl text-[var(--ink)]">{path.title}</h3>
                <p className="text-xs text-[var(--muted)]">{path.subtitle}</p>
                <div className="space-y-1.5 pt-2 border-t border-[var(--rule)]">
                  {path.steps.map((step) => (
                    <button
                      key={`${path.id}-${step.stepNumber}`}
                      type="button"
                      onClick={() =>
                        onSelectNodeAndScroll({ kind: step.targetKind, id: step.targetId })
                      }
                      className="w-full text-left p-2 border border-[var(--rule)] hover:border-[var(--accent)] text-xs cursor-pointer"
                    >
                      <span className="font-mono-tabular text-[var(--accent)]">
                        Step {step.stepNumber}:{' '}
                      </span>
                      <span className="font-medium text-[var(--ink)]">{step.title}</span>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">{step.reflectionPrompt}</p>
                    </button>
                  ))}
                </div>
              </div>
              {path.existingPathSlug && (
                <button
                  type="button"
                  onClick={() => onNavigate(`/paths/${path.existingPathSlug}`)}
                  className="inline-flex items-center justify-between px-3 py-2 border border-[var(--accent)]/60 text-xs font-mono-tabular text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080B13] transition-colors cursor-pointer"
                >
                  <span>Launch Full Path Module</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB E: ORIGINAL TEXT LIBRARY & THINKER INDEX */}
      {activeTab === 'archive' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 border border-[var(--rule)] p-3 bg-[var(--card-bg)]">
            <div className="flex items-center border border-[var(--rule)]">
              <button
                type="button"
                onClick={() => setArchiveMode('texts')}
                className={`px-3 py-1.5 text-xs font-mono-tabular cursor-pointer ${
                  archiveMode === 'texts'
                    ? 'bg-[var(--accent)] text-[#080B13] font-semibold'
                    : 'text-[var(--ink)]'
                }`}
              >
                Original Texts ({TREE_TEXTS.length})
              </button>
              <button
                type="button"
                onClick={() => setArchiveMode('thinkers')}
                className={`px-3 py-1.5 text-xs font-mono-tabular cursor-pointer ${
                  archiveMode === 'thinkers'
                    ? 'bg-[var(--accent)] text-[#080B13] font-semibold'
                    : 'text-[var(--ink)]'
                }`}
              >
                Thinkers ({TREE_THINKERS.length})
              </button>
            </div>

            <select
              value={archiveTradition}
              onChange={(e) => setArchiveTradition(e.target.value)}
              aria-label="Filter archive by tradition"
              className="px-3 py-1.5 bg-[#090D16] border border-[var(--rule)] text-xs text-[var(--ink)]"
            >
              <option value="all">All 9 Global Traditions</option>
              {TREE_TRADITIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={archiveQuery}
              onChange={(e) => setArchiveQuery(e.target.value)}
              placeholder={`Search ${archiveMode === 'texts' ? 'texts, language, translator' : 'thinkers, regions'}...`}
              className="flex-1 min-w-[200px] px-3 py-1.5 bg-[#090D16] border border-[var(--rule)] text-xs text-[var(--ink)]"
            />
          </div>

          {archiveMode === 'texts' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredTexts.map((tx) => (
                <div
                  key={tx.id}
                  className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-mono-tabular text-[11px] text-[var(--accent)]">
                      {tx.sourceLanguage} · {tx.approximateDate}
                    </p>
                    <h4 className="font-display text-lg text-[var(--ink)]">{tx.title}</h4>
                    <p className="text-[var(--muted)]">{tx.authorOrAttribution}</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      Edition: {tx.translatorOrEdition}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">Provenance: {tx.provenance}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--rule)]">
                    {tx.philosophyIds[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectNodeAndScroll({ kind: 'philosophy', id: tx.philosophyIds[0] })
                        }
                        className="px-2 py-1 border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        School on Tree
                      </button>
                    )}
                    {(tx.bookSlug || tx.textSlug) && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            tx.bookSlug ? `/books/${tx.bookSlug}` : `/texts/${tx.textSlug}`
                          )
                        }
                        className="px-2 py-1 border border-[var(--accent)]/60 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080B13] cursor-pointer"
                      >
                        Read in Studio ↗
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredThinkers.map((th) => (
                <div
                  key={th.id}
                  className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-mono-tabular text-[11px] text-[var(--accent)]">
                      {th.dates} · {th.region}
                    </p>
                    <h4 className="font-display text-lg text-[var(--ink)]">{th.name}</h4>
                    <p className="text-[var(--muted)]">{th.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--rule)]">
                    {th.philosophyIds[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectNodeAndScroll({ kind: 'philosophy', id: th.philosophyIds[0] })
                        }
                        className="px-2 py-1 border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        Tree Leaf
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          th.objectSlug
                            ? `/objects/${th.objectSlug}`
                            : `/thinkers?q=${encodeURIComponent(th.name.split('(')[0].trim())}`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 border border-[var(--accent)]/60 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080B13] cursor-pointer"
                    >
                      <Users className="w-3 h-3" aria-hidden="true" />
                      <span>Full Thinker Profile ↗</span>
                    </button>
                    {th.royalCourtArchetypeId && (
                      <button
                        type="button"
                        onClick={() => onNavigate('/philosophy-room')}
                        className="px-2 py-1 border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        Royal Court Seat
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
