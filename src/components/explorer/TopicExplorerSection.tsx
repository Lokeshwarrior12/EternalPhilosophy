import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  ExplainVariant,
  ExplorerDepth,
  ExternalResourceItem,
  ResourceVerificationStatus,
  TopicExplorationPayload,
} from '../../shared/types';
import { VisualMuseumGallery } from '../media/VisualMuseumGallery';

interface TopicExplorerSectionProps {
  topic: string;
  slug?: string;
  lightMode?: boolean;
  compactHeader?: boolean;
  onNavigate: (path: string) => void;
}

const DEPTH_OPTIONS: { value: ExplorerDepth; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'research', label: 'Research Mode' },
];

const VARIANT_OPTIONS: { value: ExplainVariant; label: string }[] = [
  { value: 'default', label: 'Standard' },
  { value: 'simpler', label: 'Simpler' },
  { value: 'examples', label: 'Real-World Examples' },
  { value: 'comparisons', label: 'Comparisons' },
  { value: 'diagram', label: 'Visual Diagram' },
  { value: 'deeper', label: 'Deeper Analysis' },
];

function VerificationBadge({
  status,
  lightMode,
}: {
  status: ResourceVerificationStatus;
  lightMode: boolean;
}) {
  const map: Record<ResourceVerificationStatus, { label: string; cls: string }> = {
    verified: {
      label: 'Verified Live',
      cls: lightMode
        ? 'bg-[#E5F4EF] text-[#0E6245] border-[#A7DBC9]'
        : 'bg-[#0F2F28] text-[#6EE7B7] border-[#2C6E58]',
    },
    reference_verified: {
      label: 'Authoritative Reference',
      cls: lightMode
        ? 'bg-[#F5EEDB] text-[#7A4D0D] border-[#DEC99A]'
        : 'bg-[#2A2010] text-[#E3B55B] border-[#61471E]',
    },
    search_fallback: {
      label: 'Direct Search Link',
      cls: lightMode
        ? 'bg-[#EEF1F7] text-[#334155] border-[#CBD5E1]'
        : 'bg-[#151A30] text-[#B5BAD4] border-white/15',
    },
    unverified_discovery: {
      label: 'Grounded Discovery',
      cls: lightMode
        ? 'bg-[#FBF3E4] text-[#854D0E] border-[#E7CFA0]'
        : 'bg-[#261D10] text-[#FCD34D] border-[#59411E]',
    },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono-tabular border rounded ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

function ResourceCard({
  item,
  lightMode,
}: {
  item: ExternalResourceItem;
  lightMode: boolean;
}) {
  const cardCls = lightMode
    ? 'bg-[#FBF9F5] border-[#DFD8CA] hover:border-[#8A5A19]'
    : 'bg-[#0B0E1D] border-white/12 hover:border-[#E3B55B]/70';
  const titleCls = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const mutedCls = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const accentCls = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`block p-4 rounded-xl border transition-colors ${cardCls}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className={`text-[11px] font-semibold ${accentCls}`}>
              {item.channelName ? `${item.sourceName} · ${item.channelName}` : item.sourceName}
            </span>
            <span className={`text-[10px] font-mono-tabular px-1.5 py-0.5 rounded border ${lightMode ? 'border-[#DFD8CA] text-[#57534E]' : 'border-white/15 text-[#B5BAD4]'}`}>
              {item.level}
            </span>
            {item.isPrimarySource && (
              <span className={`text-[10px] font-mono-tabular px-1.5 py-0.5 rounded border ${lightMode ? 'border-[#C59B43]/50 text-[#7A4D0D]' : 'border-[#E3B55B]/40 text-[#E3B55B]'}`}>
                Primary Source
              </span>
            )}
          </div>
          <h4 className={`text-sm font-semibold leading-snug ${titleCls}`}>{item.title}</h4>
        </div>
        <ExternalLink className={`w-4 h-4 shrink-0 mt-0.5 ${accentCls}`} aria-hidden="true" />
      </div>

      <p className={`text-xs mt-2 leading-relaxed ${mutedCls}`}>{item.description}</p>
      {item.whyWorthReading && (
        <p className={`text-xs mt-1.5 italic ${mutedCls}`}>Why read: {item.whyWorthReading}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <VerificationBadge status={item.verificationStatus} lightMode={lightMode} />
        <span className={`text-[10px] truncate max-w-[230px] font-mono-tabular ${mutedCls}`}>
          {item.url.replace(/^https?:\/\//, '')}
        </span>
      </div>
    </a>
  );
}

function ConceptualDiagramSvg({
  diagram,
  lightMode,
}: {
  diagram: NonNullable<TopicExplorationPayload['conceptualDiagram']>;
  lightMode: boolean;
}) {
  const nodes = diagram.nodes.slice(0, 6);
  const centerNode = nodes[0];
  const outerNodes = nodes.slice(1);

  const width = 720;
  const height = 310;
  const cx = width / 2;
  const cy = height / 2;
  const rx = 242;
  const ry = 108;

  const positions = new Map<string, { x: number; y: number }>();
  if (centerNode) positions.set(centerNode.id, { x: cx, y: cy });

  outerNodes.forEach((node, idx) => {
    const angle = (idx / Math.max(1, outerNodes.length)) * Math.PI * 2 - Math.PI / 2;
    positions.set(node.id, {
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry,
    });
  });

  const strokeCol = lightMode ? '#B48842' : '#E3B55B';
  const nodeFill = lightMode ? '#FBF9F5' : '#0F1224';
  const textCol = lightMode ? '#1C1917' : '#ECEBF4';
  const subCol = lightMode ? '#57534E' : '#9DA2BE';

  return (
    <div
      className={`rounded-xl border p-4 space-y-2 ${
        lightMode ? 'bg-[#F3EFE6] border-[#DFD8CA]' : 'bg-[#0B0E1D] border-white/12'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className={`font-serif-display text-lg font-semibold ${textCol}`}>{diagram.title}</h3>
        <span className={`text-[10px] font-mono-tabular ${subCol}`}>Conceptual Diagram</span>
      </div>
      <p className={`text-xs ${subCol}`}>{diagram.caption}</p>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[720px] mx-auto h-auto"
          role="img"
          aria-label={diagram.title}
        >
          {diagram.edges.map((edge, idx) => {
            const fromPos = positions.get(edge.from);
            const toPos = positions.get(edge.to);
            if (!fromPos || !toPos) return null;
            const mx = (fromPos.x + toPos.x) / 2;
            const my = (fromPos.y + toPos.y) / 2;
            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={fromPos.x}
                  y1={fromPos.y}
                  x2={toPos.x}
                  y2={toPos.y}
                  stroke={strokeCol}
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
                <rect
                  x={mx - 36}
                  y={my - 9}
                  width={72}
                  height={16}
                  rx={4}
                  fill={lightMode ? '#FBF9F5' : '#080912'}
                />
                <text
                  x={mx}
                  y={my + 2}
                  textAnchor="middle"
                  fontSize={9}
                  fill={strokeCol}
                >
                  {edge.label.slice(0, 14)}
                </text>
              </g>
            );
          })}

          {nodes.map((node, idx) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const isCenter = idx === 0;
            const boxW = isCenter ? 156 : 148;
            const boxH = isCenter ? 46 : 42;
            return (
              <g key={node.id}>
                <rect
                  x={pos.x - boxW / 2}
                  y={pos.y - boxH / 2}
                  width={boxW}
                  height={boxH}
                  rx={10}
                  fill={nodeFill}
                  stroke={strokeCol}
                  strokeWidth={isCenter ? 2 : 1.2}
                />
                <text
                  x={pos.x}
                  y={pos.y - 2}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={isCenter ? 700 : 600}
                  fill={textCol}
                >
                  {node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 12}
                  textAnchor="middle"
                  fontSize={8.5}
                  fill={subCol}
                >
                  {node.role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function TopicExplorerSection({
  topic,
  slug,
  lightMode = false,
  compactHeader = false,
  onNavigate,
}: TopicExplorerSectionProps) {
  const [depth, setDepth] = useState<ExplorerDepth>('intermediate');
  const [variant, setVariant] = useState<ExplainVariant>('default');
  const [payload, setPayload] = useState<TopicExplorationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadExploration = useCallback(
    (nextDepth: ExplorerDepth, nextVariant: ExplainVariant) => {
      setLoading(true);
      setError(null);
      api
        .exploreTopic({
          topic,
          slug,
          depth: nextDepth,
          variant: nextVariant,
        })
        .then((res) => setPayload(res))
        .catch((err) =>
          setError(err instanceof Error ? err.message : 'Unable to load knowledge exploration.')
        )
        .finally(() => setLoading(false));
    },
    [topic, slug]
  );

  useEffect(() => {
    loadExploration(depth, variant);
  }, [depth, variant, loadExploration]);

  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const panelBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const innerBg = lightMode ? 'bg-[#FBF9F5]' : 'bg-[#080912]/80';
  const headingCol = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const bodyCol = lightMode ? 'text-[#292524]' : 'text-[#D6D9EC]';
  const mutedCol = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const accentCol = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';
  const activeChip = lightMode
    ? 'bg-[#8A5A19] text-[#FBF9F5] border-[#8A5A19] font-semibold'
    : 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold';
  const idleChip = lightMode
    ? 'bg-[#FBF9F5] text-[#44403C] border-[#DFD8CA] hover:border-[#8A5A19]'
    : 'bg-[#080912] text-[#C6CBE0] border-white/12 hover:border-[#E3B55B]/60';

  const navigateTopicOrSlug = (targetTopic: string, targetSlug?: string) => {
    if (targetSlug) {
      onNavigate(`/objects/${targetSlug}`);
    } else {
      onNavigate(`/explore/topic?q=${encodeURIComponent(targetTopic)}`);
    }
  };

  const navigateThinker = (name: string, targetSlug?: string) => {
    if (targetSlug) {
      onNavigate(`/thinkers/${encodeURIComponent(targetSlug)}`);
    } else {
      onNavigate(`/thinkers?q=${encodeURIComponent(name)}`);
    }
  };

  return (
    <section
      aria-label="AI-Powered Knowledge Explorer and Verified Internet Resources"
      className={`rounded-2xl border p-5 sm:p-7 space-y-7 ${borderCol} ${panelBg}`}
    >
      {/* Header + Personalization Controls */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={`ep-label text-[10px] tracking-[0.2em] ${accentCol}`}>
              AI-Powered Knowledge Explorer & Resource Engine
            </p>
            <h2 className={`font-serif-display ${compactHeader ? 'text-2xl' : 'text-3xl'} font-semibold mt-1 ${headingCol}`}>
              Structured Understanding & Verified Internet Gateway
            </h2>
          </div>
          {payload && (
            <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
              <span className={`px-2.5 py-1 rounded border ${borderCol} ${mutedCol}`}>
                {payload.mode === 'gemini-grounded' ? 'Live Grounded Synthesis' : 'Curated Archive Synthesis'}
              </span>
              {payload.cacheHit && (
                <span className={`px-2 py-1 rounded border ${borderCol} ${mutedCol}`}>Cached</span>
              )}
            </div>
          )}
        </div>

        {/* Depth Selector */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold mr-1 ${accentCol}`}>
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Learning Depth:</span>
            </span>
            {DEPTH_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDepth(opt.value)}
                aria-pressed={depth === opt.value}
                className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                  depth === opt.value ? activeChip : idleChip
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Explain This Differently */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold mr-1 ${accentCol}`}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explain This Differently:</span>
            </span>
            {VARIANT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setVariant(opt.value)}
                aria-pressed={variant === opt.value}
                className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                  variant === opt.value ? activeChip : idleChip
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading / Error States */}
      {loading && (
        <div className={`p-6 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
          <p className={`text-sm font-medium ${accentCol}`}>
            Synthesizing {depth} explanation & verifying external educational resources for "{topic}"...
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="h-20 rounded-lg bg-current opacity-10" />
            <div className="h-20 rounded-lg bg-current opacity-10" />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} flex items-center justify-between gap-4`}>
          <p className="text-sm text-rose-500">{error}</p>
          <button
            type="button"
            onClick={() => loadExploration(depth, variant)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#E3B55B] text-[#05060B] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && payload && (
        <div className="space-y-8">
          {/* Epistemic Notice */}
          <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${borderCol} ${innerBg} ${mutedCol}`}>
            <strong className={accentCol}>Epistemic Standard: </strong>
            {payload.epistemicNote}
          </div>

          {/* 10-Part Adaptive Structured Explanation */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Introduction
                </h3>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.introduction}
                </p>
              </div>

              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Simple Explanation
                </h3>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.simpleExplanation}
                </p>
              </div>
            </div>

            {payload.conceptualDiagram && (
              <ConceptualDiagramSvg diagram={payload.conceptualDiagram} lightMode={lightMode} />
            )}

            <VisualMuseumGallery
              query={topic}
              entityType="topic"
              lightMode={lightMode}
              compact
              sectionTitle={`Visual Archive & Authentic Media for "${topic}"`}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Detailed Explanation ({depth})
                </h3>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.detailedExplanation}
                </p>
              </div>

              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Origin & History
                </h3>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.originAndHistory}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Core Principles
                </h3>
                <ul className={`list-disc pl-5 space-y-1.5 text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.corePrinciples.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>

              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Real-World Examples
                </h3>
                <ul className={`list-disc pl-5 space-y-1.5 text-sm leading-relaxed ${bodyCol}`}>
                  {payload.adaptiveSections.realWorldExamples.map((ex, i) => (
                    <li key={i}>{ex}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Key Thinkers & Related Theories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Key Thinkers & Contributors
                </h3>
                <div className="flex flex-wrap gap-2">
                  {payload.adaptiveSections.keyThinkers.map((kt, idx) => (
                    <button
                      key={`${kt.name}-${idx}`}
                      type="button"
                      onClick={() => navigateThinker(kt.name, kt.slug)}
                      className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${idleChip}`}
                    >
                      <span className="font-semibold block">{kt.name}</span>
                      <span className={`text-[11px] ${mutedCol}`}>{kt.role}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                  Related Theories & Perspectives
                </h3>
                <div className="space-y-2">
                  {payload.adaptiveSections.relatedTheories.map((rt, idx) => (
                    <button
                      key={`${rt.title}-${idx}`}
                      type="button"
                      onClick={() => navigateTopicOrSlug(rt.title, rt.slug)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${idleChip}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{rt.title}</span>
                        <span className={`text-[10px] font-mono-tabular ${accentCol}`}>
                          {rt.relation}
                        </span>
                      </div>
                      <p className={`text-[11px] mt-1 ${mutedCol}`}>{rt.summary}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Why It Matters + Scholarly Disagreements */}
            <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentCol}`}>
                Why It Matters & Scholarly Debates
              </h3>
              <p className={`text-sm leading-relaxed ${bodyCol}`}>
                {payload.adaptiveSections.whyItMatters}
              </p>
              {payload.scholarlyDisagreements && payload.scholarlyDisagreements.length > 0 && (
                <ul className={`list-disc pl-5 space-y-1 text-xs pt-1 ${mutedCol}`}>
                  {payload.scholarlyDisagreements.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* EXPLORE MORE ACROSS THE INTERNET (A - E) */}
          <div className={`border-t ${borderCol} pt-7 space-y-6`}>
            <div>
              <p className={`ep-label text-[10px] tracking-[0.2em] ${accentCol}`}>
                External Learning Gateway
              </p>
              <h3 className={`font-serif-display text-2xl font-semibold mt-1 ${headingCol}`}>
                Explore More Across the Internet
              </h3>
              <p className={`text-xs mt-1 ${mutedCol}`}>
                Every external recommendation is verified for reachability or labeled honestly as a direct search query—no fabricated titles or dead links.
              </p>
            </div>

            {/* A. Google Search */}
            <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Search className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                  <h4 className={`text-sm font-semibold ${headingCol}`}>
                    A. Google Search & Research Queries
                  </h4>
                </div>
                <a
                  href={payload.googleSearch.primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273]"
                >
                  <span>Search "{payload.topic}" on Google</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {payload.googleSearch.variations.map((v) => (
                  <a
                    key={v.intent}
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`p-3 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${idleChip}`}
                  >
                    <div>
                      <span className="font-semibold block">{v.label}</span>
                      <span className={`text-[10px] ${mutedCol} line-clamp-1`}>{v.query}</span>
                    </div>
                    <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${accentCol}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* B. Best YouTube Videos */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Youtube className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>
                  B. Best YouTube Lectures & Visual Explanations
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {payload.youtubeResources.map((item) => (
                  <ResourceCard key={item.id} item={item} lightMode={lightMode} />
                ))}
              </div>
            </div>

            {/* C. Best Explained Webpages */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Globe className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>
                  C. Best Explained Webpages & Reference Encyclopedias
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {payload.webResources.map((item) => (
                  <ResourceCard key={item.id} item={item} lightMode={lightMode} />
                ))}
              </div>
            </div>

            {/* D. Books & Original Sources */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>
                  D. Books & Original Primary Sources
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {payload.bookResources.map((item) => (
                  <ResourceCard key={item.id} item={item} lightMode={lightMode} />
                ))}
              </div>
            </div>

            {/* E. Research Papers & Academic Sources */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>
                  E. Research Papers & Academic Sources
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {payload.academicResources.map((item) => (
                  <ResourceCard key={item.id} item={item} lightMode={lightMode} />
                ))}
              </div>
            </div>
          </div>

          {/* Connected Knowledge Discovery & Further Exploration */}
          <div className={`border-t ${borderCol} pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6`}>
            <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
              <div className="flex items-center gap-2">
                <Layers className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>Connected Knowledge Map</h4>
              </div>
              <p className={`text-xs ${mutedCol}`}>
                Jump directly into connected traditions, thinkers, or contrasting frameworks:
              </p>
              <div className="flex flex-wrap gap-2">
                {payload.connectedTopics.map((ct, idx) => (
                  <button
                    key={`${ct.title}-${idx}`}
                    type="button"
                    onClick={() => navigateTopicOrSlug(ct.title, ct.slug)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${idleChip}`}
                  >
                    <span className="font-semibold">{ct.title}</span>
                    <span className={`ml-1.5 text-[10px] ${accentCol}`}>({ct.relation})</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
              <div className="flex items-center gap-2">
                <Compass className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
                <h4 className={`text-sm font-semibold ${headingCol}`}>
                  Continue Exploring Next
                </h4>
              </div>
              <div className="space-y-2">
                {payload.adaptiveSections.furtherExploration.map((fe, idx) => (
                  <button
                    key={`${fe.title}-${idx}`}
                    type="button"
                    onClick={() => navigateTopicOrSlug(fe.title, fe.slug)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${idleChip}`}
                  >
                    <span className="text-xs font-semibold block">{fe.title}</span>
                    <span className={`text-[11px] ${mutedCol}`}>{fe.reason}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
