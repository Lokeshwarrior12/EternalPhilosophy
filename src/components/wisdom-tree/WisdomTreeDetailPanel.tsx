import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  GitCompare,
  History,
  Info,
  Network,
  Users,
} from 'lucide-react';
import {
  CONCEPT_MAP,
  DISCIPLINE_MAP,
  FRUIT_MAP,
  PHILOSOPHY_MAP,
  QUESTION_MAP,
  ROOT_MAP,
  SOURCE_MAP,
  TEXT_MAP,
  THINKER_MAP,
  TRADITION_MAP,
  TREE_PHILOSOPHIES,
} from '../../data/wisdomTreeData';
import {
  getConnectionsForNode,
  tracePhilosophyOrigins,
} from '../../shared/wisdomTreeLogic';
import type { TreeSelection } from '../../shared/wisdomTreeTypes';

interface WisdomTreeDetailPanelProps {
  selectedNode: TreeSelection | null;
  onSelectNode: (sel: TreeSelection) => void;
  onComparePhilosophy: (idA: string) => void;
  onTraceOrigins: (id: string) => void;
  onNavigate: (path: string) => void;
}

function RatingPips({
  value,
  max = 5,
  accentColor,
}: {
  value: number;
  max?: number;
  accentColor: string;
}) {
  return (
    <div className="flex items-center gap-1" aria-label={`${value} out of ${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className="inline-block w-4 h-2 border border-[var(--rule)]"
          style={{
            backgroundColor: i < value ? accentColor : 'transparent',
            borderColor: i < value ? accentColor : undefined,
          }}
        />
      ))}
      <span className="ml-1.5 font-mono-tabular text-xs font-semibold text-[var(--ink)]">
        {value}/{max}
      </span>
    </div>
  );
}

export function WisdomTreeDetailPanel({
  selectedNode,
  onSelectNode,
  onComparePhilosophy,
  onTraceOrigins,
  onNavigate,
}: WisdomTreeDetailPanelProps) {
  const [expandedSubtopic, setExpandedSubtopic] = useState<string | null>(null);
  const [showSources, setShowSources] = useState(false);

  if (!selectedNode) {
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 space-y-5">
        <p className="ep-label text-[var(--accent)]">Explorer Panel</p>
        <h2 className="font-display text-2xl text-[var(--ink)] font-normal">
          Select any Root, Discipline, Branch, Leaf, Flower, or Fruit.
        </h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          Clicking any coordinate illuminates its documented historical connections, modern comparative dialogues, primary scriptures, and independent age, depth, and practical relevance notes.
        </p>
        <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[var(--rule)]">
          {[
            { label: 'Advaita Vedānta', sel: { kind: 'philosophy', id: 'phil-advaita' } as TreeSelection },
            { label: 'Early Buddhist Philosophy', sel: { kind: 'philosophy', id: 'phil-early-buddhism' } as TreeSelection },
            { label: 'Zera Yacob’s Rational Philosophy', sel: { kind: 'philosophy', id: 'phil-zera-yacob' } as TreeSelection },
            { label: 'Stoicism', sel: { kind: 'philosophy', id: 'phil-stoicism' } as TreeSelection },
            { label: 'Concept Flower: Consciousness', sel: { kind: 'concept', id: 'concept-consciousness' } as TreeSelection },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectNode(item.sel)}
              className="flex items-center justify-between px-3 py-2 border border-[var(--rule)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition-colors"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
      </aside>
    );
  }

  const connections = getConnectionsForNode(selectedNode);

  // 1. PHILOSOPHY SCHOOL LEAF VIEW (Full 7-section rich profile)
  if (selectedNode.kind === 'philosophy') {
    const phil = PHILOSOPHY_MAP.get(selectedNode.id);
    if (!phil) return null;

    const traditions = phil.traditionIds.map((id) => TRADITION_MAP.get(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
    const concepts = phil.conceptIds.map((id) => CONCEPT_MAP.get(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
    const thinkers = phil.thinkerIds.map((id) => THINKER_MAP.get(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
    const texts = phil.textIds.map((id) => TEXT_MAP.get(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
    const fruits = phil.fruitIds.map((id) => FRUIT_MAP.get(id)).filter((f): f is NonNullable<typeof f> => Boolean(f));
    const sources = phil.sourceIds.map((id) => SOURCE_MAP.get(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
    const trace = tracePhilosophyOrigins(phil.id);

    const documentedEdges = connections.filter(
      (c) =>
        c.basis === 'documented-historical' ||
        c.basis === 'scholarly-consensus' ||
        c.basis === 'doctrinal-critique'
    );
    const comparativeEdges = connections.filter((c) => c.basis === 'modern-comparative');

    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] flex flex-col lg:max-h-[844px] overflow-y-auto">
        {/* Header Identity */}
        <div className="p-5 sm:p-6 border-b border-[var(--rule)] bg-[var(--bg2)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="ep-label text-[var(--accent)]">
              Level 4 · School Leaf · {phil.evidenceLabel}
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--muted)]">
              Review: {phil.reviewStatus}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)] leading-tight">
            {phil.name}
          </h2>
          {phil.alternateNames && phil.alternateNames.length > 0 && (
            <p className="text-xs font-mono-tabular text-[var(--muted)]">
              Also known as: {phil.alternateNames.join(' · ')}
            </p>
          )}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {traditions.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectNode({ kind: 'tradition', id: t.id })}
                className="px-2 py-0.5 text-[11px] font-mono-tabular border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                {t.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            <strong className="text-[var(--ink)]">Region &amp; Corpus:</strong> {phil.region} ·{' '}
            {phil.languageAndTextsNote}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onComparePhilosophy(phil.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#080B13] hover:opacity-90 cursor-pointer"
            >
              <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare This School</span>
            </button>
            <button
              type="button"
              onClick={() => onTraceOrigins(phil.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Trace Origins</span>
            </button>
          </div>
        </div>

        {/* Body Sections */}
        <div className="p-5 sm:p-6 space-y-6 text-sm">
          {/* 1. Three Independent Assessment Axes (Never Merged) */}
          <section className="border border-[var(--rule)] p-4 bg-[#0B0F1A] space-y-3">
            <p className="ep-label text-[var(--accent)]">
              Three Independent Dimensions (Never Combined Into One Score)
            </p>

            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--ink)]">1. Historical Age</span>
                <span className="font-mono-tabular text-[var(--accent)]">
                  Confidence: {phil.emergence.confidence}
                </span>
              </div>
              <p className="text-xs text-[var(--ink)] mt-0.5">{phil.emergence.periodLabel}</p>
              <p className="text-xs text-[var(--muted)]">{phil.emergence.ageSummary} — {phil.emergence.notes}</p>
            </div>

            <div className="pt-2 border-t border-[var(--rule)]">
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span className="font-semibold text-[var(--ink)]">2. Intellectual Depth</span>
                <RatingPips value={phil.assessments.intellectualDepth.score} accentColor="#D7AE5A" />
              </div>
              <p className="text-xs text-[var(--muted)]">{phil.assessments.intellectualDepth.explanation}</p>
            </div>

            <div className="pt-2 border-t border-[var(--rule)]">
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span className="font-semibold text-[var(--ink)]">3. Practical Applicability</span>
                <RatingPips value={phil.assessments.practicalApplicability.score} accentColor="#5CAEA0" />
              </div>
              <p className="text-xs text-[var(--muted)]">{phil.assessments.practicalApplicability.explanation}</p>
            </div>
          </section>

          {/* 2. Central Philosophy */}
          <section className="space-y-2.5">
            <p className="ep-label text-[var(--accent)]">Central Philosophy</p>
            <p className="text-[var(--ink)] leading-relaxed">{phil.description}</p>
            <div className="border border-[var(--rule)] p-3 bg-[var(--bg2)] space-y-1.5">
              <p className="text-xs font-mono-tabular text-[var(--accent)]">Central Question</p>
              <p className="text-sm text-[var(--ink)] font-display italic">“{phil.centralQuestion}”</p>
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              <strong className="text-[var(--ink)]">Central Argument:</strong> {phil.centralArgument}
            </p>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              <strong className="text-[var(--ink)]">Distinctiveness:</strong> {phil.distinctiveness}
            </p>
          </section>

          {/* 3. Key Principles & Core Concepts */}
          <section className="space-y-2.5 border-t border-[var(--rule)] pt-4">
            <p className="ep-label text-[var(--accent)]">Key Principles &amp; Concept Flowers</p>
            <ul className="space-y-1.5 text-xs text-[var(--ink)] list-disc list-inside">
              {phil.keyPrinciples.map((kp) => (
                <li key={kp}>{kp}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {concepts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'concept', id: c.id })}
                  className="px-2 py-1 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Flower · {c.name}
                </button>
              ))}
            </div>
          </section>

          {/* 4. Historical Development */}
          <section className="space-y-2 border-t border-[var(--rule)] pt-4 text-xs">
            <p className="ep-label text-[var(--accent)]">Historical Development</p>
            <dl className="space-y-1.5 text-[var(--muted)]">
              <div>
                <dt className="font-semibold text-[var(--ink)] inline">Earliest Evidence: </dt>
                <dd className="inline">{phil.historicalTimelineNotes.earliestEvidence}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--ink)] inline">Major Developments: </dt>
                <dd className="inline">{phil.historicalTimelineNotes.majorDevelopments}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--ink)] inline">Key Debates: </dt>
                <dd className="inline">{phil.historicalTimelineNotes.importantDebates}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--ink)] inline">Later Interpretations: </dt>
                <dd className="inline">{phil.historicalTimelineNotes.laterInterpretations}</dd>
              </div>
            </dl>
            {trace && trace.ancientRoots.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {trace.ancientRoots.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'root', id: r.id })}
                    className="px-2 py-0.5 text-[11px] border border-[var(--rule)] text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    Root: {r.name}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 5. Intellectual Relationships (Historical vs Comparative) */}
          <section className="space-y-2.5 border-t border-[var(--rule)] pt-4">
            <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Knowledge Graph Relationships</span>
            </p>

            {documentedEdges.filter((e) => e.direction !== 'structural').length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#D7AE5A]">
                  Historical Influence &amp; Critique
                </p>
                {documentedEdges
                  .filter((e) => e.direction !== 'structural')
                  .slice(0, 6)
                  .map((edge) => (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => onSelectNode({ kind: edge.targetKind, id: edge.targetId })}
                      className="w-full text-left p-2.5 border border-[var(--rule)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--ink)]">{edge.targetLabel}</span>
                        <span className="font-mono-tabular text-[11px] text-[#D7AE5A]">
                          {edge.relationshipType.replace(/-/g, ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">{edge.explanation}</p>
                    </button>
                  ))}
              </div>
            )}

            {comparativeEdges.filter((e) => e.direction !== 'structural').length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#5CAEA0]">
                  Modern Comparative Parallels (No Direct Historical Contact Claimed)
                </p>
                {comparativeEdges
                  .filter((e) => e.direction !== 'structural')
                  .slice(0, 5)
                  .map((edge) => (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => onSelectNode({ kind: edge.targetKind, id: edge.targetId })}
                      className="w-full text-left p-2.5 border border-[var(--rule)] hover:border-[#5CAEA0] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--ink)]">{edge.targetLabel}</span>
                        <span className="font-mono-tabular text-[11px] text-[#5CAEA0]">
                          comparative
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">{edge.explanation}</p>
                    </button>
                  ))}
              </div>
            )}
          </section>

          {/* 6. Thinkers & Primary Texts (Deep Links Across App) */}
          <section className="space-y-3 border-t border-[var(--rule)] pt-4">
            <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thinkers &amp; Primary Texts</span>
            </p>

            {thinkers.length > 0 && (
              <div className="space-y-1.5">
                {thinkers.map((th) => (
                  <div key={th.id} className="p-2.5 border border-[var(--rule)] flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[var(--ink)]">
                        {th.name}{' '}
                        <span className="font-mono-tabular font-normal text-[var(--muted)]">
                          ({th.dates})
                        </span>
                      </p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">{th.summary}</p>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            th.objectSlug
                              ? `/objects/${th.objectSlug}`
                              : `/thinkers?q=${encodeURIComponent(th.name.split('(')[0].trim())}`
                          )
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono-tabular border border-[var(--rule)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                      >
                        <span>Profile</span>
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                      {th.royalCourtArchetypeId && (
                        <button
                          type="button"
                          onClick={() => onNavigate('/philosophy-room')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono-tabular border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                        >
                          <span>Royal Court</span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {texts.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {texts.map((tx) => (
                  <div key={tx.id} className="p-2.5 border border-[var(--rule)] flex items-start justify-between gap-2 bg-[var(--bg2)]">
                    <div>
                      <p className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                        <span>{tx.title}</span>
                      </p>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5">
                        {tx.sourceLanguage} · {tx.approximateDate}
                      </p>
                      <p className="text-[11px] text-[var(--muted)]">
                        Ed./Trans.: {tx.translatorOrEdition}
                      </p>
                    </div>
                    {(tx.textSlug || tx.bookSlug) && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            tx.bookSlug ? `/books/${tx.bookSlug}` : `/texts/${tx.textSlug}`
                          )
                        }
                        className="px-2 py-1 text-[11px] font-mono-tabular border border-[var(--rule)] text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        Open Text ↗
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 7. Practical Relevance, Limitations & Misunderstandings */}
          <section className="space-y-2.5 border-t border-[var(--rule)] pt-4 text-xs">
            <p className="ep-label text-[var(--accent)]">Practical Relevance, Critiques &amp; Clarity</p>
            <div>
              <p className="font-semibold text-[var(--ink)]">Reflective Applications</p>
              <ul className="list-disc list-inside text-[var(--muted)] mt-0.5 space-y-1">
                {phil.applications.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[var(--ink)]">Known Limitations &amp; Debates</p>
              <ul className="list-disc list-inside text-[var(--muted)] mt-0.5 space-y-1">
                {phil.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[var(--ink)]">Common Misunderstandings</p>
              <ul className="list-disc list-inside text-[var(--muted)] mt-0.5 space-y-1">
                {phil.misunderstandings.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>

            {fruits.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {fruits.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'fruit', id: f.id })}
                    className="px-2 py-1 text-[11px] border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    Fruit · {f.name}
                  </button>
                ))}
              </div>
            )}

            {/* Collapsible Sources */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowSources((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showSources ? 'Hide Cited Sources' : `Cited Sources (${sources.length})`}</span>
              </button>
              {showSources && (
                <ul className="mt-2 space-y-1 text-[11px] text-[var(--muted)] border border-[var(--rule)] p-2.5 bg-[#090D16]">
                  {sources.map((s) => (
                    <li key={s.id}>
                      <strong className="text-[var(--ink)]">{s.title}</strong> — {s.authorOrPublisher} ({s.year})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </aside>
    );
  }

  // 2. ROOT VIEW
  if (selectedNode.kind === 'root') {
    const root = ROOT_MAP.get(selectedNode.id);
    if (!root) return null;
    const childSchools = TREE_PHILOSOPHIES.filter((p) => p.rootIds.includes(root.id));
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 1 · Ancient Root Origin · {root.evidenceLabel}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{root.name}</h2>
        <div className="text-xs space-y-1 border-y border-[var(--rule)] py-3">
          <p><strong className="text-[var(--ink)]">Region:</strong> <span className="text-[var(--muted)]">{root.region}</span></p>
          <p><strong className="text-[var(--ink)]">Chronology:</strong> <span className="text-[var(--muted)]">{root.periodLabel}</span></p>
          <p><strong className="text-[var(--ink)]">Dating Confidence ({root.confidence}):</strong> <span className="text-[var(--muted)]">{root.confidenceNote}</span></p>
        </div>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{root.summary}</p>
        <div className="text-xs space-y-2">
          <p><strong className="text-[var(--ink)]">Earliest Evidence:</strong> <span className="text-[var(--muted)]">{root.earliestEvidence}</span></p>
          <p><strong className="text-[var(--ink)]">Key Figures / Lineages:</strong> <span className="text-[var(--muted)]">{root.keyFigures.join(', ')}</span></p>
          <p><strong className="text-[var(--ink)]">Primary Records:</strong> <span className="text-[var(--muted)]">{root.primarySources.join(', ')}</span></p>
        </div>
        <div className="border-t border-[var(--rule)] pt-3 space-y-2">
          <p className="ep-label text-[var(--accent)]">Schools Growing From This Root ({childSchools.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {childSchools.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectNode({ kind: 'philosophy', id: s.id })}
                className="px-2.5 py-1 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  // 3. QUESTION VIEW
  if (selectedNode.kind === 'question') {
    const q = QUESTION_MAP.get(selectedNode.id);
    if (!q) return null;
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 1 · Fundamental Question #{q.number}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{q.question}</h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed">{q.summary}</p>

        <div className="space-y-2 border-t border-[var(--rule)] pt-3">
          <p className="ep-label text-[var(--accent)]">Trunk Disciplines</p>
          <div className="flex flex-wrap gap-1.5">
            {q.relatedDisciplineIds.map((did) => {
              const d = DISCIPLINE_MAP.get(did);
              return d ? (
                <button
                  key={did}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'discipline', id: did })}
                  className="px-2.5 py-1 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {d.name}
                </button>
              ) : null;
            })}
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--rule)] pt-3">
          <p className="ep-label text-[var(--accent)]">Explore Philosophies Answering This Question</p>
          <div className="space-y-2">
            {q.recommendedPhilosophyIds.map((pid) => {
              const p = PHILOSOPHY_MAP.get(pid);
              return p ? (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'philosophy', id: pid })}
                  className="w-full text-left p-3 border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <p className="text-sm font-medium text-[var(--ink)]">{p.name}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{p.centralArgument}</p>
                </button>
              ) : null;
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(`/questions?q=${encodeURIComponent(q.question)}`)}
          className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[var(--accent)] hover:underline cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Open Full Question Explorer ↗</span>
        </button>
      </aside>
    );
  }

  // 4. DISCIPLINE TRUNK VIEW (with expandable Subtopics!)
  if (selectedNode.kind === 'discipline') {
    const d = DISCIPLINE_MAP.get(selectedNode.id);
    if (!d) return null;
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 2 · Core Trunk Discipline</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{d.name}</h2>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{d.simpleExplanation}</p>

        <div className="border-t border-[var(--rule)] pt-3 space-y-2">
          <p className="ep-label text-[var(--accent)]">Expandable Subtopics ({d.subtopics.length})</p>
          <div className="space-y-1.5">
            {d.subtopics.map((st) => {
              const open = expandedSubtopic === st.name;
              return (
                <div key={st.name} className="border border-[var(--rule)]">
                  <button
                    type="button"
                    onClick={() => setExpandedSubtopic(open ? null : st.name)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer text-left"
                  >
                    <span>{st.name}</span>
                    {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                  {open && (
                    <p className="px-3 pb-2.5 text-xs text-[var(--muted)] border-t border-[var(--rule)] pt-2">
                      {st.summary}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[var(--rule)] pt-3 space-y-1.5 text-xs">
          <p className="ep-label text-[var(--accent)]">Major Thinkers &amp; Schools</p>
          <p className="text-[var(--muted)]">{d.majorContributors.join(' · ')}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {d.relatedPhilosophyIds.map((pid) => {
              const p = PHILOSOPHY_MAP.get(pid);
              return p ? (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'philosophy', id: pid })}
                  className="px-2.5 py-1 border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {p.name}
                </button>
              ) : null;
            })}
          </div>
        </div>
      </aside>
    );
  }

  // 5. TRADITION BRANCH VIEW
  if (selectedNode.kind === 'tradition') {
    const t = TRADITION_MAP.get(selectedNode.id);
    if (!t) return null;
    const schools = TREE_PHILOSOPHIES.filter((p) => p.traditionIds.includes(t.id));
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 3 · {t.code} · Global Tradition Branch</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{t.name}</h2>
        <p className="text-xs font-mono-tabular text-[var(--muted)]">{t.regionLabel}</p>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{t.shortSummary}</p>
        <div className="border border-[var(--rule)] p-3 bg-[var(--bg2)] text-xs space-y-1.5">
          <p className="font-semibold text-[var(--accent)]">Cultural &amp; Linguistic Precision</p>
          <p className="text-[var(--muted)] leading-relaxed">{t.linguisticAndCulturalDistinction}</p>
        </div>
        <p className="text-xs text-[var(--muted)] leading-relaxed">{t.historicalContext}</p>
        <div className="border-t border-[var(--rule)] pt-3 space-y-2">
          <p className="ep-label text-[var(--accent)]">Philosophical Schools on This Branch ({schools.length})</p>
          <div className="space-y-1.5">
            {schools.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectNode({ kind: 'philosophy', id: s.id })}
                className="w-full text-left px-3 py-2 border border-[var(--rule)] hover:border-[var(--accent)] flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <span className="font-medium text-[var(--ink)]">{s.name}</span>
                <span className="font-mono-tabular text-[var(--muted)]">
                  Depth {s.assessments.intellectualDepth.score}/5
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  // 6. CONCEPT FLOWER VIEW
  if (selectedNode.kind === 'concept') {
    const c = CONCEPT_MAP.get(selectedNode.id);
    if (!c) return null;
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 5 · Concept Flower · {c.category}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{c.name}</h2>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{c.definition}</p>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          <strong className="text-[var(--ink)]">Historical Evolution:</strong> {c.historicalDevelopment}
        </p>

        {c.traditionNuances.length > 0 && (
          <div className="border-t border-[var(--rule)] pt-3 space-y-2">
            <p className="ep-label text-[var(--accent)]">Distinct Interpretations Across Traditions</p>
            {c.traditionNuances.map((nu) => (
              <div key={nu.traditionOrSchool} className="p-2.5 border border-[var(--rule)] bg-[var(--bg2)] text-xs space-y-1">
                <p className="font-semibold text-[var(--ink)]">{nu.traditionOrSchool}</p>
                <p className="text-[var(--muted)]">{nu.nuance}</p>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-[var(--rule)] pt-3 space-y-2">
          <p className="ep-label text-[var(--accent)]">Schools Developing This Concept</p>
          <div className="flex flex-wrap gap-1.5">
            {c.philosophyIds.map((pid) => {
              const p = PHILOSOPHY_MAP.get(pid);
              return p ? (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'philosophy', id: pid })}
                  className="px-2.5 py-1 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {p.name}
                </button>
              ) : null;
            })}
          </div>
        </div>
      </aside>
    );
  }

  // 7. PRACTICAL FRUIT VIEW (Strictly hedged language)
  if (selectedNode.kind === 'fruit') {
    const f = FRUIT_MAP.get(selectedNode.id);
    if (!f) return null;
    return (
      <aside className="border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-6 space-y-4 lg:max-h-[844px] overflow-y-auto">
        <p className="ep-label text-[var(--accent)]">Level 6 · Applied Wisdom Fruit</p>
        <h2 className="font-display text-2xl sm:text-3xl font-normal text-[var(--ink)]">{f.name}</h2>
        <p className="text-xs font-mono-tabular text-[var(--accent)]">Focus: {f.potentialLessons}</p>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{f.hedgedOverview}</p>
        <div className="border border-[var(--rule)] p-3 bg-[var(--bg2)] text-xs space-y-1">
          <p className="font-semibold text-[var(--ink)]">How Different Schools Approach This</p>
          <p className="text-[var(--muted)] leading-relaxed">{f.similaritiesAndDifferences}</p>
        </div>
        <div className="border border-[var(--rule)] p-3 bg-[#101420] text-xs space-y-1">
          <p className="font-semibold text-[var(--accent)]">Scholarly &amp; Practical Caution</p>
          <p className="text-[var(--muted)] leading-relaxed">{f.cautionNote}</p>
        </div>
        <div className="border-t border-[var(--rule)] pt-3 space-y-2">
          <p className="ep-label text-[var(--accent)]">Contributing Philosophies</p>
          <div className="flex flex-wrap gap-1.5">
            {f.contributingPhilosophyIds.map((pid) => {
              const p = PHILOSOPHY_MAP.get(pid);
              return p ? (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectNode({ kind: 'philosophy', id: pid })}
                  className="px-2.5 py-1 text-xs border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {p.name}
                </button>
              ) : null;
            })}
          </div>
        </div>
      </aside>
    );
  }

  return null;
}
