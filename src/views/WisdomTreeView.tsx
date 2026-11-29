import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Compass,
  Filter,
  GitCompare,
  History,
  Landmark,
  Map as MapIcon,
  Search,
  X,
} from 'lucide-react';
import {
  TREE_DISCIPLINES,
  TREE_PERIODS,
  TREE_TRADITIONS,
} from '../data/wisdomTreeData';
import {
  DEFAULT_FILTER_STATE,
  filterPhilosophies,
  getBreadcrumbForSelection,
  hasActiveFilters,
  searchWisdomTree,
} from '../shared/wisdomTreeLogic';
import type { TreeFilterState, TreeSelection } from '../shared/wisdomTreeTypes';
import { LivingWisdomTreeCanvas } from '../components/wisdom-tree/LivingWisdomTreeCanvas';
import { WisdomTreeDetailPanel } from '../components/wisdom-tree/WisdomTreeDetailPanel';
import {
  WisdomTreeToolsView,
  type WisdomTreeToolTab,
} from '../components/wisdom-tree/WisdomTreeToolsView';

interface WisdomTreeViewProps {
  initialSelection?: TreeSelection | null;
  onNavigate: (path: string) => void;
}

export function WisdomTreeView({
  initialSelection = null,
  onNavigate,
}: WisdomTreeViewProps) {
  const [selectedNode, setSelectedNode] = useState<TreeSelection | null>(
    initialSelection ?? { kind: 'philosophy', id: 'phil-advaita' }
  );
  const [filters, setFilters] = useState<TreeFilterState>(DEFAULT_FILTER_STATE);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);

  const [toolTab, setToolTab] = useState<WisdomTreeToolTab>('compare');
  const [compareIds, setCompareIds] = useState<[string, string]>([
    'phil-stoicism',
    'phil-early-buddhism',
  ]);
  const [tracePhilId, setTracePhilId] = useState<string>('phil-advaita');
  const [architectureModalOpen, setArchitectureModalOpen] = useState(false);

  const matchingPhilosophies = useMemo(() => filterPhilosophies(filters), [filters]);
  const matchingIds = useMemo(
    () => new Set(matchingPhilosophies.map((p) => p.id)),
    [matchingPhilosophies]
  );

  const searchHits = useMemo(() => {
    if (!filters.query.trim()) return [];
    return searchWisdomTree(filters.query, filters).slice(0, 12);
  }, [filters]);

  const breadcrumbs = useMemo(
    () => getBreadcrumbForSelection(selectedNode),
    [selectedNode]
  );

  const jumpToTool = (tab: WisdomTreeToolTab) => {
    setToolTab(tab);
    document.getElementById('wisdom-tree-tools')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectAndScrollTree = (sel: TreeSelection) => {
    setSelectedNode(sel);
    document.getElementById('wisdom-tree-canvas-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] pt-[88px] pb-24">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 space-y-10">
        {/* HERO HEADER */}
        <section className="relative border border-[var(--rule)] bg-[#0A0E18] overflow-hidden p-5 sm:p-8 lg:p-10">
          <img
            src="/assets/aistudio/image_b7c3177e.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.26]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070911]/95 via-[#080B14]/82 to-[#080B14]/55"
          />

          <div className="relative z-10 max-w-4xl space-y-4">
            <div className="space-y-2.5">
              <p className="ep-label text-[var(--accent)]">
                Living Botanical Archive · 90+ Philosophical Schools Across All Traditions
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[var(--ink)] leading-[1.04] [text-wrap:balance]">
                THE TREE OF HUMAN WISDOM
              </h1>
              <p className="font-display italic text-base sm:text-xl text-[var(--accent)]/95 max-w-[60ch]">
                “From ancient roots to lived clarity — explore how human thought grows, branches, debates, and endures across civilizations.”
              </p>
              <p className="text-sm sm:text-[15px] text-[var(--muted)] max-w-[68ch] leading-relaxed">
                Explore 10 foundational ancient roots, 12 enduring questions, 10 disciplines forming the trunk, 9 global branches without regional bias, 90+ school profiles, 40 concept flowers, and 11 applied wisdom fruits—evaluating Historical Age, Intellectual Depth, and Practical Relevance independently.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => jumpToTool('compare')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[var(--accent)] text-[#080B13] text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Compare Philosophies</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToTool('timetravel')}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 border border-[var(--rule)] bg-[#0A0E18]/90 text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Time Travel</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToTool('discover')}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 border border-[var(--rule)] bg-[#0A0E18]/90 text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Discover by Question</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToTool('paths')}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 border border-[var(--rule)] bg-[#0A0E18]/90 text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                <MapIcon className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Learning Paths</span>
              </button>
              <button
                type="button"
                onClick={() => setArchitectureModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2.5 border border-[var(--rule)] bg-[#0A0E18]/90 text-xs font-mono-tabular text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sanctuary Plates</span>
              </button>
            </div>
          </div>
        </section>

        {/* UNIFIED SEARCH + MULTI-AXIS FILTERS */}
        <section
          aria-label="Search and Multi-Axis Filters"
          className="border border-[var(--rule)] bg-[var(--card-bg)] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            {/* Search Box with Breadcrumb Dropdown */}
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[var(--accent)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filters.query}
                onFocus={() => setSearchDropdownOpen(true)}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, query: e.target.value }));
                  setSearchDropdownOpen(true);
                }}
                placeholder="Search any school, thinker, concept, question, root, or primary text (e.g., consciousness, Stoicism, Zera Yacob)..."
                aria-label="Search the Tree of Human Wisdom"
                className="w-full pl-9 pr-9 py-2.5 bg-[#090D16] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters((f) => ({ ...f, query: '' }));
                    setSearchDropdownOpen(false);
                  }}
                  aria-label="Clear search text"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {searchDropdownOpen && searchHits.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-30 border border-[var(--accent)]/60 bg-[#0A0E18] shadow-2xl max-h-80 overflow-y-auto">
                  <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--rule)] text-[11px] font-mono-tabular text-[var(--muted)]">
                    <span>Matches across all tree layers ({searchHits.length})</span>
                    <button
                      type="button"
                      onClick={() => setSearchDropdownOpen(false)}
                      className="text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {searchHits.map((hit) => (
                    <button
                      key={`${hit.kind}-${hit.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedNode(hit.selection);
                        setSearchDropdownOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 border-b border-[var(--rule)] hover:bg-[#121829] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[var(--ink)]">{hit.title}</span>
                        <span className="font-mono-tabular text-[11px] text-[var(--accent)] uppercase">
                          {hit.kind}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono-tabular text-[var(--accent2)] mt-0.5">
                        {hit.breadcrumb}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {hasActiveFilters(filters) && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTER_STATE)}
                className="px-3 py-2 text-xs font-mono-tabular border border-[var(--accent)]/60 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080B13] cursor-pointer shrink-0"
              >
                Reset All Filters
              </button>
            )}
          </div>

          {/* Multi-Axis Independent Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-mono-tabular text-[11px] text-[var(--muted)] flex items-center gap-1">
                <Filter className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                <span>Tradition Branch</span>
              </span>
              <select
                value={filters.traditionId}
                onChange={(e) => setFilters((f) => ({ ...f, traditionId: e.target.value }))}
                className="w-full px-2.5 py-1.5 bg-[#090D16] border border-[var(--rule)] text-[var(--ink)]"
              >
                <option value="all">All 9 Branches</option>
                {TREE_TRADITIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-mono-tabular text-[11px] text-[var(--muted)] block">
                Trunk Discipline
              </span>
              <select
                value={filters.disciplineId}
                onChange={(e) => setFilters((f) => ({ ...f, disciplineId: e.target.value }))}
                className="w-full px-2.5 py-1.5 bg-[#090D16] border border-[var(--rule)] text-[var(--ink)]"
              >
                <option value="all">All 10 Disciplines</option>
                {TREE_DISCIPLINES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-mono-tabular text-[11px] text-[var(--muted)] block">
                Historical Period
              </span>
              <select
                value={filters.periodId}
                onChange={(e) => setFilters((f) => ({ ...f, periodId: e.target.value }))}
                className="w-full px-2.5 py-1.5 bg-[#090D16] border border-[var(--rule)] text-[var(--ink)]"
              >
                <option value="all">All 11 Eras</option>
                {TREE_PERIODS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-mono-tabular text-[11px] text-[var(--muted)] block">
                Min Intellectual Depth (Independent)
              </span>
              <select
                value={filters.minDepth}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minDepth: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 bg-[#090D16] border border-[var(--rule)] text-[var(--ink)]"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n === 1 ? 'Any Depth (1–5)' : `Depth ${n}+ / 5`}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-mono-tabular text-[11px] text-[var(--muted)] block">
                Min Practical Relevance (Independent)
              </span>
              <select
                value={filters.minApplicability}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minApplicability: Number(e.target.value) }))
                }
                className="w-full px-2.5 py-1.5 bg-[#090D16] border border-[var(--rule)] text-[var(--ink)]"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n === 1 ? 'Any Relevance (1–5)' : `Practical ${n}+ / 5`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* LIVE BREADCRUMB TRAIL */}
        <nav
          aria-label="Tree Breadcrumb Location"
          className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tabular border-b border-[var(--rule)] pb-3"
        >
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />}
              {crumb.selection ? (
                <button
                  type="button"
                  onClick={() => setSelectedNode(crumb.selection!)}
                  className="text-[var(--accent)] hover:underline cursor-pointer"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-[var(--muted)]">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        {/* INTERACTIVE TREE CANVAS + NON-BLOCKING SIDE EXPLORER PANEL */}
        <section
          id="wisdom-tree-canvas-section"
          className="grid grid-cols-1 lg:grid-cols-[1fr_430px] xl:grid-cols-[1fr_470px] gap-6 items-start"
        >
          <LivingWisdomTreeCanvas
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
            matchingPhilosophyIds={matchingIds}
            filters={filters}
            onResetFilters={() => setFilters(DEFAULT_FILTER_STATE)}
          />

          <WisdomTreeDetailPanel
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
            onComparePhilosophy={(idA) => {
              const other = idA === 'phil-stoicism' ? 'phil-early-buddhism' : 'phil-stoicism';
              setCompareIds([idA, other]);
              jumpToTool('compare');
            }}
            onTraceOrigins={(id) => {
              setTracePhilId(id);
              jumpToTool('timetravel');
            }}
            onNavigate={onNavigate}
          />
        </section>

        {/* SPECIAL INQUIRY TOOLS */}
        <WisdomTreeToolsView
          activeTab={toolTab}
          onChangeTab={setToolTab}
          compareIds={compareIds}
          onChangeCompareIds={setCompareIds}
          tracePhilId={tracePhilId}
          onChangeTracePhilId={setTracePhilId}
          onSelectNodeAndScroll={handleSelectAndScrollTree}
          onNavigate={onNavigate}
        />
      </div>

      {/* ARCHITECTURAL VISION MODAL (User-supplied sanctuary plates) */}
      {architectureModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sanctuary Architectural Reference Plates"
          className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4 sm:p-8"
        >
          <div className="max-w-5xl w-full border border-[var(--accent)]/60 bg-[#0A0E18] p-5 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)] pb-3">
              <div>
                <p className="ep-label text-[var(--accent)]">Rotunda Visual Vision</p>
                <h2 className="font-display text-2xl sm:text-3xl text-[var(--ink)]">
                  Glass-Domed Library &amp; Living Canopy Architecture
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setArchitectureModalOpen(false)}
                aria-label="Close sanctuary plates"
                className="w-9 h-9 border border-[var(--rule)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <figure className="border border-[var(--rule)] bg-[#060810] p-3 space-y-2">
                <img
                  src="/assets/aistudio/image_d5c48304.png"
                  alt="Tiered circular library rotunda centered on a living tree"
                  className="w-full h-64 object-cover"
                />
                <figcaption className="text-xs text-[var(--muted)]">
                  Plate I · Circular Glass-Domed Sanctuary — spiral wrought-bronze galleries ringing the living trunk of human inquiry.
                </figcaption>
              </figure>
              <figure className="border border-[var(--rule)] bg-[#060810] p-3 space-y-2">
                <img
                  src="/assets/aistudio/image_b7c3177e.png"
                  alt="Illuminated cosmic roots encircled by open philosophical volumes"
                  className="w-full h-64 object-cover"
                />
                <figcaption className="text-xs text-[var(--muted)]">
                  Plate II · Illuminated Root Matrix — open treatises cradling the root traditions feeding the tree canopy.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
