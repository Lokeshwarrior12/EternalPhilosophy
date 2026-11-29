import { useMemo, useRef, useState } from 'react';
import {
  Expand,
  Layers,
  ListTree,
  Maximize2,
  Minimize2,
  RotateCcw,
  Shrink,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  TREE_CONCEPTS,
  TREE_DISCIPLINES,
  TREE_FRUITS,
  TREE_PHILOSOPHIES,
  TREE_QUESTIONS,
  TREE_ROOTS,
  TREE_TRADITIONS,
} from '../../data/wisdomTreeData';
import {
  getConnectedNodeKeySet,
  getConnectionsForNode,
  hasActiveFilters,
} from '../../shared/wisdomTreeLogic';
import type {
  TreeFilterState,
  TreeLayerKind,
  TreeSelection,
} from '../../shared/wisdomTreeTypes';

interface LivingWisdomTreeCanvasProps {
  selectedNode: TreeSelection | null;
  onSelectNode: (sel: TreeSelection) => void;
  matchingPhilosophyIds: Set<string>;
  filters: TreeFilterState;
  onResetFilters: () => void;
}

interface PositionedNode {
  kind: TreeLayerKind;
  id: string;
  x: number;
  y: number;
  label: string;
  color: string;
  traditionId?: string;
}

const SVG_W = 1400;
const SVG_H = 1040;
const TRUNK_X = 700;

const CONNECTION_STROKES = {
  'documented-historical': { stroke: '#D7AE5A', dash: undefined, label: 'Documented Historical Link' },
  'scholarly-consensus': { stroke: '#C8A55E', dash: undefined, label: 'Scholarly Consensus / Structure' },
  'modern-comparative': { stroke: '#5CAEA0', dash: '6 5', label: 'Modern Comparative Dialogue' },
  'doctrinal-critique': { stroke: '#D26B56', dash: '3 4', label: 'Doctrinal Critique / Debate' },
} as const;

const TRADITION_SHORT_LABELS: Record<string, string> = {
  'trad-indian': 'Indian',
  'trad-buddhist': 'Buddhist',
  'trad-chinese': 'Chinese',
  'trad-japanese-east-asian': 'Japanese & E. Asian',
  'trad-greco-roman': 'Greek & Roman',
  'trad-persian-islamic': 'Persianate & Islamic',
  'trad-african': 'African',
  'trad-european-modern': 'European & Modern',
  'trad-latin-indigenous': 'Latin Am. & Indigenous',
};

export function LivingWisdomTreeCanvas({
  selectedNode,
  onSelectNode,
  matchingPhilosophyIds,
  filters,
  onResetFilters,
}: LivingWisdomTreeCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [expandAllLeaves, setExpandAllLeaves] = useState(false);
  const [expandedTraditions, setExpandedTraditions] = useState<Set<string>>(
    () => new Set(['trad-indian', 'trad-greco-roman', 'trad-african'])
  );
  const [hoveredNode, setHoveredNode] = useState<{
    kind: TreeLayerKind;
    id: string;
    label: string;
    detail: string;
  } | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [structuredMode, setStructuredMode] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const filtersApplied = hasActiveFilters(filters);

  // Precompute deterministic organic coordinates for every node across all 6 levels
  const layout = useMemo(() => {
    const nodes = new Map<string, PositionedNode>();

    // Level 1: 10 Roots fanning horizontally at bottom (y = 855..975)
    const rootNodes = TREE_ROOTS.map((root, idx) => {
      const t = idx / (TREE_ROOTS.length - 1);
      const x = 145 + t * 1110;
      const arcDip = Math.sin(t * Math.PI) * 55;
      const y = 920 + (idx % 2 === 0 ? 22 : -18) - arcDip * 0.25;
      const node: PositionedNode = {
        kind: 'root',
        id: root.id,
        x,
        y,
        label: root.name,
        color: '#B68A4C',
      };
      nodes.set(`root:${root.id}`, node);
      return { root, x, y };
    });

    // Level 1B: 12 Fundamental Question Stones ringed along the earth sanctuary (y = 995..1015 or flanking arches)
    const questionNodes = TREE_QUESTIONS.map((q, idx) => {
      const t = idx / (TREE_QUESTIONS.length - 1);
      const x = 110 + t * 1180;
      const y = 1004;
      const node: PositionedNode = {
        kind: 'question',
        id: q.id,
        x,
        y,
        label: q.question,
        color: '#D7AE5A',
      };
      nodes.set(`question:${q.id}`, node);
      return { q, x, y };
    });

    // Level 2: 10 Trunk Disciplines ascending center heartwood column (y = 775 down to 515)
    const disciplineNodes = TREE_DISCIPLINES.map((disc, idx) => {
      const y = 785 - idx * 29;
      const offsetX = idx % 2 === 0 ? -12 : 12;
      const node: PositionedNode = {
        kind: 'discipline',
        id: disc.id,
        x: TRUNK_X + offsetX,
        y,
        label: disc.name,
        color: '#E0BE78',
      };
      nodes.set(`discipline:${disc.id}`, node);
      return { disc, x: TRUNK_X + offsetX, y };
    });

    // Level 3: 9 Global Traditions fanning across an arched upper canopy (-72deg to +72deg)
    const branchBaseY = 500;
    const traditionNodes = TREE_TRADITIONS.map((trad, idx) => {
      const angleSpan = 144;
      const angleDeg = -72 + (idx / (TREE_TRADITIONS.length - 1)) * angleSpan;
      const rad = (angleDeg * Math.PI) / 180;
      const radius = idx === 4 ? 220 : idx % 2 === 0 ? 256 : 238;
      const x = TRUNK_X + Math.sin(rad) * radius * 1.44;
      const y = branchBaseY - Math.cos(rad) * radius * 0.92;
      const node: PositionedNode = {
        kind: 'tradition',
        id: trad.id,
        x,
        y,
        label: trad.name,
        color: trad.foliageHex,
        traditionId: trad.id,
      };
      nodes.set(`tradition:${trad.id}`, node);
      return { trad, x, y, angleDeg };
    });

    // Level 4: Leaves (Schools) radiating from each Tradition branch junction with wider ring clearance
    const philPositions: {
      phil: (typeof TREE_PHILOSOPHIES)[number];
      x: number;
      y: number;
      tradId: string;
      angleDeg: number;
      indexInBranch: number;
      branchCount: number;
    }[] = [];

    traditionNodes.forEach(({ trad, x: bx, y: by, angleDeg }) => {
      const branchPhils = TREE_PHILOSOPHIES.filter((p) => p.traditionIds[0] === trad.id);
      const count = branchPhils.length;
      branchPhils.forEach((phil, j) => {
        const ring = Math.floor(j / 5);
        const slot = j % 5;
        const inRing = Math.min(count - ring * 5, 5);
        const spread = ((slot - (inRing - 1) / 2) / 2.2) * 34;
        const leafAngle = ((angleDeg + spread) * Math.PI) / 180;
        const dist = 62 + ring * 48;
        const lx = Math.max(152, Math.min(SVG_W - 152, bx + Math.sin(leafAngle) * dist * 1.32));
        const ly = Math.max(168, Math.min(710, by - Math.cos(leafAngle) * dist * 0.96));

        nodes.set(`philosophy:${phil.id}`, {
          kind: 'philosophy',
          id: phil.id,
          x: lx,
          y: ly,
          label: phil.name,
          color: trad.foliageHex,
          traditionId: trad.id,
        });

        philPositions.push({
          phil,
          x: lx,
          y: ly,
          tradId: trad.id,
          angleDeg: angleDeg + spread,
          indexInBranch: j,
          branchCount: count,
        });
      });
    });

    // Level 5: Concept Flowers nested across upper crown sky halo (y = 74..118)
    const conceptNodes = TREE_CONCEPTS.map((concept, idx) => {
      const row = idx % 2;
      const col = Math.floor(idx / 2);
      const cols = Math.ceil(TREE_CONCEPTS.length / 2);
      const t = col / Math.max(1, cols - 1);
      const x = 105 + t * 1190 + (row === 1 ? 26 : 0);
      const crownArch = Math.sin(t * Math.PI) * 26;
      const y = (row === 0 ? 78 : 118) - crownArch * 0.4;
      const node: PositionedNode = {
        kind: 'concept',
        id: concept.id,
        x,
        y,
        label: concept.name,
        color: '#F3DFAA',
      };
      nodes.set(`concept:${concept.id}`, node);
      return { concept, x, y };
    });

    // Level 6: 11 Applied Wisdom Fruits suspended along outer sanctuary wings cleanly outside leaf canopy
    const fruitNodes = TREE_FRUITS.map((fruit, idx) => {
      const isLeft = idx < 5;
      const isCenter = idx === 5;
      let x = 700;
      let y = 172;
      if (isCenter) {
        x = 700;
        y = 172;
      } else if (isLeft) {
        x = 72 + (idx % 2) * 44;
        y = 352 + idx * 82;
      } else {
        const rIdx = idx - 6;
        x = SVG_W - 72 - (rIdx % 2) * 44;
        y = 352 + rIdx * 82;
      }
      const node: PositionedNode = {
        kind: 'fruit',
        id: fruit.id,
        x,
        y,
        label: fruit.name,
        color: fruit.colorHex,
      };
      nodes.set(`fruit:${fruit.id}`, node);
      return { fruit, x, y };
    });

    return {
      nodes,
      rootNodes,
      questionNodes,
      disciplineNodes,
      traditionNodes,
      philPositions,
      conceptNodes,
      fruitNodes,
    };
  }, []);

  const connectedKeys = useMemo(() => getConnectedNodeKeySet(selectedNode), [selectedNode]);
  const activeEdges = useMemo(() => {
    if (!selectedNode) return [];
    const edges = getConnectionsForNode(selectedNode);
    const originNode = layout.nodes.get(`${selectedNode.kind}:${selectedNode.id}`);
    if (!originNode) return [];
    return edges
      .map((edge) => {
        const targetNode = layout.nodes.get(`${edge.targetKind}:${edge.targetId}`);
        if (!targetNode) return null;
        return {
          ...edge,
          x1: originNode.x,
          y1: originNode.y,
          x2: targetNode.x,
          y2: targetNode.y,
        };
      })
      .filter((e): e is NonNullable<typeof e> => Boolean(e))
      .slice(0, 26);
  }, [layout.nodes, selectedNode]);

  const toggleTraditionExpand = (tradId: string) => {
    setExpandedTraditions((prev) => {
      const next = new Set(prev);
      if (next.has(tradId)) next.delete(tradId);
      else next.add(tradId);
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (expandAllLeaves) {
      setExpandAllLeaves(false);
    } else {
      setExpandAllLeaves(true);
      setExpandedTraditions(new Set(TREE_TRADITIONS.map((t) => t.id)));
    }
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      setFullscreen((f) => !f);
    }
  };

  const isNodeSelected = (kind: TreeLayerKind, id: string) =>
    selectedNode?.kind === kind && selectedNode?.id === id;

  const computeNodeOpacity = (kind: TreeLayerKind, id: string, matchesFilter = true): number => {
    if (selectedNode) {
      const key = `${kind}:${id}`;
      if (connectedKeys.has(key)) return 1;
      return matchesFilter ? 0.25 : 0.14;
    }
    if (filtersApplied && kind === 'philosophy') {
      return matchesFilter ? 1 : 0.16;
    }
    return 1;
  };

  return (
    <div
      ref={containerRef}
      className={`border border-[var(--rule)] bg-[#080B13] relative overflow-hidden ${
        fullscreen ? 'fixed inset-0 z-[80] h-screen w-screen' : ''
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--rule)] bg-[#0C101C]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="ep-label text-[var(--accent)]">
            Interactive Sanctuary Canvas
          </span>
          <span className="text-xs font-mono-tabular text-[var(--muted)] hidden sm:inline">
            · 6 Layers · {matchingPhilosophyIds.size} of {TREE_PHILOSOPHIES.length} Schools Active
          </span>
          {filtersApplied && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-mono-tabular px-2 py-0.5 border border-[var(--accent)]/60 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#080B13] transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStructuredMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-tabular border cursor-pointer transition-colors ${
              structuredMode
                ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
            }`}
            title="Switch between Living Tree Botanical Canvas and Structured Six-Layer Atlas"
          >
            {structuredMode ? (
              <>
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tree Canvas</span>
              </>
            ) : (
              <>
                <ListTree className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Structured Atlas</span>
              </>
            )}
          </button>

          {!structuredMode && (
            <>
              <button
                type="button"
                onClick={handleToggleExpandAll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-tabular border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer transition-colors"
                title={expandAllLeaves ? 'Collapse leaf clusters' : 'Expand all 90+ school leaves'}
              >
                {expandAllLeaves ? (
                  <>
                    <Shrink className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span className="hidden md:inline">Compact Canopy</span>
                  </>
                ) : (
                  <>
                    <Expand className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span className="hidden md:inline">Expand All Leaves</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in"
                className="w-8 h-8 border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out"
                className="w-8 h-8 border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset zoom and pan"
                className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-mono-tabular border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="w-8 h-8 border border-[var(--rule)] inline-flex items-center justify-center text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </>
          )}
        </div>
      </div>

      {structuredMode ? (
        /* Accessible Structured Six-Layer Explorer (works gracefully on keyboard & narrow viewports) */
        <div className="p-5 sm:p-6 space-y-6 max-h-[760px] overflow-y-auto bg-[#090D16]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="border border-[var(--rule)] p-4 bg-[#0D121E] space-y-3">
              <p className="ep-label text-[var(--accent)]">Level 6 · Fruits (11 Applied Wisdom Themes)</p>
              <div className="flex flex-wrap gap-1.5">
                {TREE_FRUITS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'fruit', id: f.id })}
                    className={`px-2.5 py-1.5 text-xs border text-left cursor-pointer transition-colors ${
                      isNodeSelected('fruit', f.id)
                        ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </section>

            <section className="border border-[var(--rule)] p-4 bg-[#0D121E] space-y-3">
              <p className="ep-label text-[var(--accent2)]">Level 5 · Flowers (Key Philosophical Concepts)</p>
              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                {TREE_CONCEPTS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'concept', id: c.id })}
                    className={`px-2 py-1 text-xs border cursor-pointer transition-colors ${
                      isNodeSelected('concept', c.id)
                        ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <section className="border border-[var(--rule)] p-4 bg-[#0D121E] space-y-4">
            <p className="ep-label text-[var(--accent)]">
              Level 3 & 4 · Nine Global Traditions & Their Philosophical Schools
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TREE_TRADITIONS.map((trad) => {
                const schools = TREE_PHILOSOPHIES.filter((p) => p.traditionIds.includes(trad.id));
                return (
                  <div key={trad.id} className="border border-[var(--rule)] p-3 bg-[#090D16] space-y-2">
                    <button
                      type="button"
                      onClick={() => onSelectNode({ kind: 'tradition', id: trad.id })}
                      className="text-left w-full group cursor-pointer"
                    >
                      <span className="font-mono-tabular text-[11px] text-[var(--accent)]">{trad.code}</span>
                      <p className="font-display text-base text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                        {trad.name}
                      </p>
                    </button>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {schools.map((s) => {
                        const match = matchingPhilosophyIds.has(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => onSelectNode({ kind: 'philosophy', id: s.id })}
                            className={`px-2 py-1 text-[11px] border cursor-pointer transition-opacity ${
                              isNodeSelected('philosophy', s.id)
                                ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                                : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                            } ${match ? 'opacity-100' : 'opacity-25'}`}
                          >
                            {s.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="border border-[var(--rule)] p-4 bg-[#0D121E] space-y-3">
              <p className="ep-label text-[var(--accent)]">Level 2 · Trunk (10 Core Disciplines)</p>
              <div className="grid grid-cols-2 gap-1.5">
                {TREE_DISCIPLINES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'discipline', id: d.id })}
                    className={`px-2.5 py-2 text-xs border text-left cursor-pointer ${
                      isNodeSelected('discipline', d.id)
                        ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="block font-medium">{d.name}</span>
                    <span className="text-[11px] opacity-75">{d.shortTag}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="border border-[var(--rule)] p-4 bg-[#0D121E] space-y-3">
              <p className="ep-label text-[var(--accent)]">Level 1 · 10 Ancient Roots & 12 Core Questions</p>
              <div className="flex flex-wrap gap-1.5">
                {TREE_ROOTS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'root', id: r.id })}
                    className={`px-2 py-1 text-xs border cursor-pointer ${
                      isNodeSelected('root', r.id)
                        ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              <div className="border-t border-[var(--rule)] pt-2 flex flex-wrap gap-1.5">
                {TREE_QUESTIONS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectNode({ kind: 'question', id: q.id })}
                    className={`px-2 py-1 text-[11px] border cursor-pointer ${
                      isNodeSelected('question', q.id)
                        ? 'bg-[var(--accent)] text-[#080B13] border-[var(--accent)] font-semibold'
                        : 'border-[var(--rule)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    Q{q.number}: {q.question}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Interactive Living Botanical-Rotunda SVG Canvas */
        <div
          className={`relative w-full select-none ${
            fullscreen ? 'h-[calc(100vh-52px)]' : 'h-[620px] sm:h-[710px] lg:h-[750px]'
          } cursor-grab active:cursor-grabbing`}
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).closest('[data-tree-node="true"]')) return;
            setDragging(true);
            dragOrigin.current = {
              x: e.clientX,
              y: e.clientY,
              panX: pan.x,
              panY: pan.y,
            };
          }}
          onMouseMove={(e) => {
            if (!dragging || !dragOrigin.current) return;
            setPan({
              x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
              y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
            });
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
        >
          {/* Subtle veiled glass-domed rotunda library atmosphere echoing reference image_d5c48304 & image_b7c3177e */}
          <img
            src="/assets/aistudio/image_d5c48304.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.11] mix-blend-screen"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, rgba(215,174,90,0.09) 0%, rgba(10,14,24,0.82) 58%, rgba(7,9,16,0.96) 100%)',
            }}
          />

          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label="Interactive Living Tree of Human Wisdom"
            className="relative z-10 w-full h-full"
          >
            <defs>
              <linearGradient id="trunkWoodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4B341E" />
                <stop offset="45%" stopColor="#855E38" />
                <stop offset="100%" stopColor="#3E2A17" />
              </linearGradient>
              <linearGradient id="branchGoldGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#6D4D2D" />
                <stop offset="100%" stopColor="#9A7243" />
              </linearGradient>
              <radialGradient id="sanctuaryDomeGlow" cx="50%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#F1D48A" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#5AA68E" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#070910" stopOpacity="0" />
              </radialGradient>
            </defs>

            <g transform={`translate(${pan.x}, ${pan.y}) translate(${SVG_W / 2}, ${SVG_H / 2}) scale(${zoom}) translate(${-SVG_W / 2}, ${-SVG_H / 2})`}>
              {/* Glass Dome Ribs & Tiered Library Gallery Rings */}
              <g opacity="0.55" pointerEvents="none">
                <ellipse cx={TRUNK_X} cy="450" rx="640" ry="415" fill="url(#sanctuaryDomeGlow)" stroke="rgba(215,174,90,0.16)" strokeWidth="1" />
                <ellipse cx={TRUNK_X} cy="450" rx="510" ry="335" fill="none" stroke="rgba(215,174,90,0.10)" strokeWidth="1" strokeDasharray="4 6" />
                <ellipse cx={TRUNK_X} cy="895" rx="560" ry="82" fill="none" stroke="rgba(215,174,90,0.22)" strokeWidth="1.2" />
                <line x1="160" y1="840" x2="1240" y2="840" stroke="rgba(215,174,90,0.14)" strokeWidth="1" />
                {/* Volumetric light beams from glass cupola */}
                <polygon points="560,15 840,15 960,840 440,840" fill="rgba(240,210,130,0.03)" />
              </g>

              {/* Layer watermark callouts positioned safely in quiet margin zones */}
              <g fill="rgba(220,204,170,0.52)" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.8" pointerEvents="none">
                <text x="34" y="28">LEVEL 5 · CONCEPT FLOWERS</text>
                <text x="34" y="302">LEVEL 6 · APPLIED FRUITS</text>
                <text x="34" y="852">LEVEL 1 · ANCIENT ROOTS &amp; QUESTIONS</text>
              </g>

              {/* Sculpted Root Tendrils */}
              {layout.rootNodes.map(({ root, x, y }) => {
                const active = isNodeSelected('root', root.id);
                const op = computeNodeOpacity('root', root.id);
                return (
                  <path
                    key={`root-path-${root.id}`}
                    d={`M ${TRUNK_X} 810 C ${TRUNK_X + (x - TRUNK_X) * 0.32} 845, ${x + (TRUNK_X - x) * 0.25} 870, ${x} ${y}`}
                    fill="none"
                    stroke={active ? '#E7BE6B' : '#7B5836'}
                    strokeWidth={active ? 4.2 : 2.6}
                    opacity={op * 0.85}
                    pointerEvents="none"
                  />
                );
              })}

              {/* Central Heartwood Trunk */}
              <path
                d="M 660 835 C 668 740, 675 640, 674 515 L 726 515 C 725 640, 732 740, 740 835 Z"
                fill="url(#trunkWoodGrad)"
                stroke="#B68B4C"
                strokeWidth="1.2"
              />
              {/* Bark texture grooves */}
              <path d="M 688 825 Q 694 680 690 520" stroke="rgba(245,220,165,0.22)" strokeWidth="1" fill="none" />
              <path d="M 712 825 Q 706 680 710 520" stroke="rgba(245,220,165,0.22)" strokeWidth="1" fill="none" />

              {/* 9 Primary Global Boughs radiating cleanly */}
              {layout.traditionNodes.map(({ trad, x, y }) => {
                const active = isNodeSelected('tradition', trad.id);
                const op = computeNodeOpacity('tradition', trad.id);
                return (
                  <path
                    key={`branch-limb-${trad.id}`}
                    d={`M ${TRUNK_X} 520 C ${TRUNK_X + (x - TRUNK_X) * 0.28} 430, ${TRUNK_X + (x - TRUNK_X) * 0.72} ${y + 95}, ${x} ${y}`}
                    fill="none"
                    stroke={active ? '#E7BE6B' : trad.woodTintHex}
                    strokeWidth={active ? 7 : 5}
                    strokeLinecap="round"
                    opacity={op * 0.92}
                    pointerEvents="none"
                  />
                );
              })}

              {/* Sub-twigs from branch junction to each philosophy leaf */}
              {layout.philPositions.map(({ phil, x, y, tradId, indexInBranch }) => {
                const parent = layout.nodes.get(`tradition:${tradId}`);
                if (!parent) return null;
                const branchVisible =
                  expandAllLeaves ||
                  expandedTraditions.has(tradId) ||
                  zoom >= 1.2 ||
                  indexInBranch < 3 ||
                  isNodeSelected('philosophy', phil.id) ||
                  isNodeSelected('tradition', tradId);
                if (!branchVisible) return null;
                const matches = matchingPhilosophyIds.has(phil.id);
                const op = computeNodeOpacity('philosophy', phil.id, matches);
                return (
                  <line
                    key={`twig-${phil.id}`}
                    x1={parent.x}
                    y1={parent.y}
                    x2={x}
                    y2={y}
                    stroke={matches ? 'rgba(215,174,90,0.45)' : 'rgba(255,255,255,0.10)'}
                    strokeWidth="1.2"
                    opacity={op}
                    pointerEvents="none"
                  />
                );
              })}

              {/* KNOWLEDGE GRAPH CONNECTION ARCS (Overlay for Selected Node) */}
              {selectedNode && activeEdges.length > 0 && (
                <g pointerEvents="none">
                  {activeEdges.map((edge, idx) => {
                    const style = CONNECTION_STROKES[edge.basis];
                    const midX = (edge.x1 + edge.x2) / 2;
                    const midY = (edge.y1 + edge.y2) / 2 - (idx % 2 === 0 ? 34 : -26);
                    return (
                      <path
                        key={edge.id}
                        d={`M ${edge.x1} ${edge.y1} Q ${midX} ${midY} ${edge.x2} ${edge.y2}`}
                        fill="none"
                        stroke={style.stroke}
                        strokeWidth={edge.direction === 'structural' ? 1.3 : 2.1}
                        strokeDasharray={style.dash}
                        opacity={edge.direction === 'structural' ? 0.52 : 0.92}
                      />
                    );
                  })}
                </g>
              )}

              {/* LEVEL 1: ROOTS NODES */}
              {layout.rootNodes.map(({ root, x, y }) => {
                const active = isNodeSelected('root', root.id);
                const op = computeNodeOpacity('root', root.id);
                const shortLabel = root.name.replace(/ Philosophical Traditions?| Thought| Wisdom| Traditions?| Knowledge/gi, '').trim();
                return (
                  <g
                    key={root.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'root', id: root.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'root',
                        id: root.id,
                        label: root.name,
                        detail: `${root.region} · ${root.periodLabel}`,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <circle
                      r={active ? 15 : 11}
                      fill={active ? '#E7BE6B' : '#2D2114'}
                      stroke="#C99C54"
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text
                      y="24"
                      textAnchor="middle"
                      fill={active ? '#FCE7B2' : '#D9D2C5'}
                      fontSize="10.5"
                      fontWeight={active ? 600 : 500}
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* LEVEL 1B: 12 FUNDAMENTAL QUESTION STONES */}
              {layout.questionNodes.map(({ q, x, y }) => {
                const active = isNodeSelected('question', q.id);
                const op = computeNodeOpacity('question', q.id);
                return (
                  <g
                    key={q.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'question', id: q.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'question',
                        id: q.id,
                        label: `Q${q.number}: ${q.question}`,
                        detail: q.summary,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <rect
                      x="-20"
                      y="-11"
                      width="40"
                      height="22"
                      rx="2"
                      fill={active ? '#D7AE5A' : '#141926'}
                      stroke="#D7AE5A"
                      strokeOpacity={active ? 1 : 0.55}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill={active ? '#080B13' : '#E7BE6B'}
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      Q{q.number}
                    </text>
                  </g>
                );
              })}

              {/* LEVEL 2: TRUNK DISCIPLINE RINGS */}
              {layout.disciplineNodes.map(({ disc, x, y }) => {
                const active = isNodeSelected('discipline', disc.id);
                const op = computeNodeOpacity('discipline', disc.id);
                return (
                  <g
                    key={disc.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'discipline', id: disc.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'discipline',
                        id: disc.id,
                        label: disc.name,
                        detail: disc.explores,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <rect
                      x="-74"
                      y="-10.5"
                      width="148"
                      height="21"
                      rx="2"
                      fill={active ? '#E7BE6B' : '#1E1811'}
                      stroke={active ? '#FFF0C2' : '#B99252'}
                      strokeWidth={active ? 1.8 : 1}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill={active ? '#090D16' : '#F4EBD8'}
                      fontSize="10.2"
                      fontWeight="600"
                    >
                      {disc.name}
                    </text>
                  </g>
                );
              })}

              {/* LEVEL 3: 9 GLOBAL TRADITION BRANCH HUBS */}
              {layout.traditionNodes.map(({ trad, x, y }) => {
                const active = isNodeSelected('tradition', trad.id);
                const op = computeNodeOpacity('tradition', trad.id);
                const schoolCount = TREE_PHILOSOPHIES.filter((p) => p.traditionIds.includes(trad.id)).length;
                const isOpen = expandAllLeaves || expandedTraditions.has(trad.id);
                return (
                  <g
                    key={trad.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => {
                      onSelectNode({ kind: 'tradition', id: trad.id });
                      toggleTraditionExpand(trad.id);
                    }}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'tradition',
                        id: trad.id,
                        label: `${trad.name} (${schoolCount} schools)`,
                        detail: trad.shortSummary,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Canopy aura behind each branch */}
                    <circle
                      r={isOpen ? 46 : 36}
                      fill={trad.foliageHex}
                      opacity="0.18"
                    />
                    <circle
                      r="17"
                      fill={active ? '#E7BE6B' : '#131A27'}
                      stroke={active ? '#FFF3D0' : trad.foliageHex}
                      strokeWidth={active ? 2.6 : 2}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill={active ? '#080B13' : '#ECE7DC'}
                      fontSize="9.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      {schoolCount}
                    </text>
                    <rect
                      x="-76"
                      y="20"
                      width="152"
                      height="19"
                      rx="2"
                      fill="rgba(8,11,19,0.92)"
                      stroke="rgba(215,174,90,0.4)"
                      strokeWidth="0.8"
                    />
                    <text
                      y="33"
                      textAnchor="middle"
                      fill="#F1ECE1"
                      fontSize="10"
                      fontWeight="600"
                    >
                      {TRADITION_SHORT_LABELS[trad.id] ?? trad.name.replace(' Philosophy', '').replace(' Philosophies', '')}
                    </text>
                  </g>
                );
              })}

              {/* LEVEL 4: SCHOOL LEAVES */}
              {layout.philPositions.map(({ phil, x, y, tradId, angleDeg, indexInBranch }) => {
                const branchVisible =
                  expandAllLeaves ||
                  expandedTraditions.has(tradId) ||
                  zoom >= 1.2 ||
                  indexInBranch < 3 ||
                  isNodeSelected('philosophy', phil.id) ||
                  isNodeSelected('tradition', tradId);
                if (!branchVisible) return null;

                const matches = matchingPhilosophyIds.has(phil.id);
                const active = isNodeSelected('philosophy', phil.id);
                const connected = connectedKeys.has(`philosophy:${phil.id}`);
                const op = computeNodeOpacity('philosophy', phil.id, matches);
                const showLabel =
                  active ||
                  connected ||
                  zoom >= 1.25 ||
                  hoveredNode?.id === phil.id ||
                  (!expandAllLeaves && expandedTraditions.has(tradId) && indexInBranch < 3) ||
                  (expandAllLeaves && indexInBranch === 0);
                const labelYOffset = indexInBranch % 2 === 0 ? -13 : 20;

                return (
                  <g
                    key={phil.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'philosophy', id: phil.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'philosophy',
                        id: phil.id,
                        label: phil.name,
                        detail: `${phil.emergence.periodLabel} · Depth ${phil.assessments.intellectualDepth.score}/5 · Practical ${phil.assessments.practicalApplicability.score}/5`,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Botanical leaf silhouette */}
                    <path
                      d="M 0 -10 C 7 -5, 8 4, 0 10 C -8 4, -7 -5, 0 -10 Z"
                      transform={`rotate(${angleDeg * 0.45}) scale(${active ? 1.4 : 1.08})`}
                      fill={active ? '#E7BE6B' : matches ? '#4F8F64' : '#26332D'}
                      stroke={active ? '#FFF5D6' : '#96CFA5'}
                      strokeWidth={active ? 1.6 : 0.9}
                    />
                    {showLabel && (
                      <text
                        y={labelYOffset}
                        textAnchor="middle"
                        fill={active ? '#FFE9A8' : '#ECE7DC'}
                        fontSize="9.5"
                        fontWeight={active ? 700 : 500}
                        stroke="#080B13"
                        strokeWidth="3.2"
                        paintOrder="stroke"
                      >
                        {phil.name.length > 20 ? `${phil.name.slice(0, 18)}…` : phil.name}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* LEVEL 5: CONCEPT FLOWERS */}
              {layout.conceptNodes.map(({ concept, x, y }) => {
                const active = isNodeSelected('concept', concept.id);
                const connected = connectedKeys.has(`concept:${concept.id}`);
                const op = computeNodeOpacity('concept', concept.id);
                return (
                  <g
                    key={concept.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'concept', id: concept.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'concept',
                        id: concept.id,
                        label: `${concept.name} (${concept.category})`,
                        detail: concept.definition,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    {/* Stylized 5-petal blossom */}
                    <circle r={active ? 11 : 7.5} fill={active ? '#F5D67F' : '#2C2418'} stroke="#E8C675" strokeWidth="1.2" />
                    <circle r="3.2" fill="#FFF3C8" />
                    {(active || connected || zoom >= 1.15 || concept.id.endsWith('non-duality') || concept.id.endsWith('consciousness') || concept.id.endsWith('justice') || concept.id.endsWith('truth')) && (
                      <text
                        y="-12"
                        textAnchor="middle"
                        fill="#F2E2B6"
                        fontSize="9"
                        fontWeight={active ? 700 : 500}
                      >
                        {concept.name.split('(')[0].trim()}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* LEVEL 6: 11 APPLIED WISDOM FRUITS */}
              {layout.fruitNodes.map(({ fruit, x, y }) => {
                const active = isNodeSelected('fruit', fruit.id);
                const op = computeNodeOpacity('fruit', fruit.id);
                return (
                  <g
                    key={fruit.id}
                    data-tree-node="true"
                    transform={`translate(${x}, ${y})`}
                    opacity={op}
                    className="cursor-pointer"
                    onClick={() => onSelectNode({ kind: 'fruit', id: fruit.id })}
                    onMouseEnter={() =>
                      setHoveredNode({
                        kind: 'fruit',
                        id: fruit.id,
                        label: `Fruit · ${fruit.name}`,
                        detail: fruit.potentialLessons,
                      })
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <circle
                      r={active ? 15 : 12}
                      fill={fruit.colorHex}
                      fillOpacity={active ? 1 : 0.85}
                      stroke={active ? '#FFF5D6' : 'rgba(255,255,255,0.45)'}
                      strokeWidth={active ? 2.4 : 1.1}
                    />
                    <text
                      y="25"
                      textAnchor="middle"
                      fill={active ? '#FFE9A8' : '#ECE7DC'}
                      fontSize="10"
                      fontWeight={active ? 700 : 500}
                    >
                      {fruit.name.split('&')[0].trim()}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Zero-Match Filter Recovery Banner */}
          {filtersApplied && matchingPhilosophyIds.size === 0 && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center gap-3 border border-[var(--accent)]/70 bg-[#0A0E18]/95 px-4 py-2 text-xs shadow-xl">
              <span className="text-[var(--ink)]">
                0 of {TREE_PHILOSOPHIES.length} schools match all active filters combined.
              </span>
              <button
                type="button"
                onClick={onResetFilters}
                className="px-2.5 py-1 bg-[var(--accent)] text-[#080B13] font-semibold cursor-pointer hover:opacity-90"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Hover Tooltip Strip (Bottom-Right crisp architectural readout) */}
          {hoveredNode && (
            <div className="pointer-events-none absolute bottom-3 right-3 z-20 max-w-sm border border-[var(--accent)]/65 bg-[#0A0E18]/95 px-3.5 py-2.5 shadow-xl">
              <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--accent)]">
                {hoveredNode.kind}
              </p>
              <p className="font-display text-base text-[var(--ink)] leading-snug">
                {hoveredNode.label}
              </p>
              <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">
                {hoveredNode.detail}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Graph Arcs Key Footer Bar (never obscures Q1-Q12 stones) */}
      {!structuredMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t border-[var(--rule)] bg-[#0C101C] text-[11px] font-mono-tabular text-[var(--muted)]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] bg-[#D7AE5A]" />
              <span>Documented / Consensus Link</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] border-t-2 border-dashed border-[#5CAEA0]" />
              <span>Modern Comparative Dialogue</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-4 h-[2px] border-t-2 border-dotted border-[#D26B56]" />
              <span>Doctrinal Critique / Debate</span>
            </span>
          </div>
          <span>Drag canvas to pan · Click any node to illuminate links</span>
        </div>
      )}
    </div>
  );
}
