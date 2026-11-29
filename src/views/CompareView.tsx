import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { KnowledgeObject } from '../shared/types';
import type { ComparisonMatrixResult } from '../shared/logic';

interface CompareViewProps {
  allObjects: KnowledgeObject[];
  initialSlugs?: string[];
  onNavigate: (path: string) => void;
}

const PRESET_PAIRS = [
  { label: 'Advaita vs. Dvaita vs. Viśiṣṭādvaita', slugs: ['advaita-vedanta', 'dvaita-vedanta', 'vishishtadvaita'] },
  { label: 'Plato vs. Aristotle', slugs: ['plato', 'aristotle'] },
  { label: 'Spinoza vs. Kant', slugs: ['baruch-spinoza', 'immanuel-kant'] },
  { label: 'Nietzsche vs. Schopenhauer', slugs: ['friedrich-nietzsche', 'arthur-schopenhauer'] },
  { label: 'Advaita Vedānta vs. Madhyamaka', slugs: ['advaita-vedanta', 'madhyamaka'] },
  { label: 'Hard Problem vs. IIT vs. Ātman', slugs: ['hard-problem-of-consciousness', 'integrated-information-theory', 'atman'] },
  { label: 'Aristotle vs. Daoism vs. Ubuntu', slugs: ['aristotle', 'daoism-wu-wei', 'ubuntu'] },
];

export function CompareView({
  allObjects,
  initialSlugs = ['advaita-vedanta', 'dvaita-vedanta'],
  onNavigate,
}: CompareViewProps) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs);
  const [catalogObjects, setCatalogObjects] = useState<KnowledgeObject[]>(allObjects);
  const [matrix, setMatrix] = useState<ComparisonMatrixResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    if (allObjects.length > 0) {
      setCatalogObjects(allObjects);
      return;
    }
    let active = true;
    api
      .getObjects()
      .then((res) => {
        if (active && res.items.length > 0) setCatalogObjects(res.items);
      })
      .catch(() => {
        // matrix error handler surfaces connectivity problems cleanly
      });
    return () => {
      active = false;
    };
  }, [allObjects, retryNonce]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .compare(selectedSlugs)
      .then((res) => {
        if (active) setMatrix(res);
      })
      .catch((err) => {
        if (active) {
          setMatrix(null);
          setError(err instanceof Error ? err.message : 'Unable to build comparison matrix.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSlugs, retryNonce]);

  const updateSlot = (index: number, newSlug: string) => {
    setSelectedSlugs((prev) => {
      const next = [...prev];
      next[index] = newSlug;
      return Array.from(new Set(next));
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#D4A359]">
          Side-by-Side Tradition & Evidence Comparison
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Compare Ideas
        </h1>
        <p className="text-sm text-[#9DA2BE] max-w-2xl">
          Place schools, concepts, thinkers, or scientific theories side-by-side to inspect genuine agreements, irreconcilable disagreements, and evidentiary differences.
        </p>
      </div>

      {/* Presets & Slot Selectors */}
      <div className="bg-[#0F1224] border border-white/10 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#9DA2BE]">Curated Comparisons:</span>
          {PRESET_PAIRS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSelectedSlugs(p.slugs)}
              className="px-3 py-1.5 rounded-md bg-[#141830] text-[#C6CBE0] hover:text-[#D4A359] border border-white/10 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[0, 1, 2].map((idx) => (
            <div key={idx}>
              <label
                htmlFor={`compare-slot-${idx}`}
                className="block text-xs text-[#9DA2BE] mb-1"
              >
                Column {idx + 1} {idx === 2 ? '(Optional)' : ''}
              </label>
              <select
                id={`compare-slot-${idx}`}
                value={selectedSlugs[idx] ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val && idx === 2) {
                    setSelectedSlugs((prev) => prev.slice(0, 2));
                  } else if (val) {
                    updateSlot(idx, val);
                  }
                }}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                {idx === 2 && <option value="">— None —</option>}
                {catalogObjects.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#9DA2BE]">Building comparison matrix...</p>
      ) : error || !matrix ? (
        <div
          role="alert"
          className="p-6 rounded-xl border border-[#D97757]/50 bg-[#0F1224] space-y-3"
        >
          <p className="font-serif-display text-xl text-[#ECEBF4]">Comparison Matrix Unavailable</p>
          <p className="text-sm text-[#F4C4B6]">
            {error || 'Unable to load comparison entries right now.'}
          </p>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-4 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg cursor-pointer"
          >
            Retry Comparison
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Shared Direct Relationships */}
          {matrix.sharedLinks.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matrix.sharedLinks.map((link) => (
                <div
                  key={link.id}
                  className="p-4 rounded-xl border border-white/10 bg-[#0F1224] space-y-1.5"
                >
                  <p className="text-xs font-mono-tabular text-[#D4A359]">
                    {link.relationshipClass.toUpperCase()} · {link.fromSlug.replace(/-/g, ' ')} →{' '}
                    {link.toSlug.replace(/-/g, ' ')}
                  </p>
                  <p className="text-sm text-[#C6CBE0] leading-relaxed">{link.justification}</p>
                </div>
              ))}
            </div>
          )}

          {/* Matrix Table */}
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0F1224]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/12 bg-[#13172E]">
                  <th className="p-4 text-xs font-semibold text-[#9DA2BE] w-48">Dimension</th>
                  {matrix.items.map((item) => (
                    <th key={item.slug} className="p-4 min-w-[240px]">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/objects/${item.slug}`)}
                        className="font-serif-display text-2xl font-semibold text-[#ECEBF4] hover:text-[#D4A359] text-left cursor-pointer"
                      >
                        {item.title}
                      </button>
                      {item.titleNative && (
                        <p className="font-devanagari text-xs text-[#D4A359] mt-0.5">
                          {item.titleNative}
                        </p>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {matrix.rows.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <th scope="row" className="p-4 text-xs font-semibold text-[#D4A359]">
                      {row.dimension}
                    </th>
                    {row.values.map((cell) => (
                      <td key={cell.slug} className="p-4 text-[#C6CBE0] leading-relaxed">
                        {cell.value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
