import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { KnowledgeObject, Relationship, RelationshipClass } from '../shared/types';
import { GraphCanvas } from '../components/three/GraphCanvas';

interface GraphViewProps {
  centerSlug?: string;
  onNavigate: (path: string) => void;
}

export function GraphView({ centerSlug, onNavigate }: GraphViewProps) {
  const [nodes, setNodes] = useState<KnowledgeObject[]>([]);
  const [edges, setEdges] = useState<Relationship[]>([]);
  const [activeClasses, setActiveClasses] = useState<RelationshipClass[]>([
    'influence',
    'similarity',
    'disagreement',
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getGraph({ center: centerSlug, depth: 2, classes: activeClasses })
      .then((res) => {
        if (active) {
          setNodes(res.nodes);
          setEdges(res.edges);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load knowledge graph.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [centerSlug, activeClasses, retryNonce]);

  const toggleClass = (cls: RelationshipClass) => {
    setActiveClasses((prev) => {
      if (prev.includes(cls)) {
        return prev.length === 1 ? prev : prev.filter((c) => c !== cls);
      }
      return [...prev, cls];
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#D4A359]">
            Connected, Not Siloed · Typed Edges With Primary Justifications
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4] mt-1">
            3D Knowledge Graph
          </h1>
          <p className="text-sm text-[#9DA2BE] mt-1.5 max-w-2xl">
            Every node is a verified school, thinker, text, concept, or theory. Toggle relationship classes to isolate historical lineage, conceptual resonance, or genuine disagreement.
          </p>
        </div>

        {centerSlug && (
          <button
            type="button"
            onClick={() => onNavigate('/graph')}
            className="px-3.5 py-2 text-xs border border-white/15 rounded-lg text-[#ECEBF4] hover:border-[#D4A359] cursor-pointer shrink-0"
          >
            Show Full Universe Graph
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-[540px] rounded-xl border border-white/10 bg-[#0F1224] flex items-center justify-center text-sm text-[#9DA2BE]">
          Computing 3D knowledge topology...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-6 rounded-xl border border-[#D97757]/50 bg-[#0F1224] text-sm text-[#F4C4B6] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-4 py-1.5 rounded bg-[#D4A359] text-[#080912] text-xs font-semibold cursor-pointer"
          >
            Retry Graph
          </button>
        </div>
      ) : (
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          activeClasses={activeClasses}
          onToggleClass={toggleClass}
          onOpenObject={(slug) => onNavigate(`/objects/${slug}`)}
        />
      )}
    </div>
  );
}
