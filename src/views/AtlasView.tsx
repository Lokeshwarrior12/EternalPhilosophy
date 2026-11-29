import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { api, type RegionWithCount } from '../lib/api';
import { GlobeAtlas } from '../components/three/GlobeAtlas';

interface AtlasViewProps {
  initialRegionSlug?: string;
  onNavigate: (path: string) => void;
}

export function AtlasView({ initialRegionSlug, onNavigate }: AtlasViewProps) {
  const [regions, setRegions] = useState<RegionWithCount[]>([]);
  const [selected, setSelected] = useState<RegionWithCount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getAtlasRegions()
      .then((res) => {
        if (!active) return;
        setRegions(res.regions);
        const match =
          res.regions.find((r) => r.slug === initialRegionSlug) ?? res.regions[0] ?? null;
        setSelected(match);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load atlas regions.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialRegionSlug, retryNonce]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#D4A359]">
          Dimension: WHERE · Global Intellectual Geography
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Philosophy Atlas & Regional Globe
        </h1>
        <p className="text-sm text-[#9DA2BE] max-w-2xl">
          Every intellectual tradition emerges in a lived geography. Select any beacon on the 3D globe or choose a region below to inspect its primary traditions and thinkers.
        </p>
      </div>

      {/* Region Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {regions.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelected(r)}
            className={`px-3 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selected?.id === r.id
                ? 'bg-[#D4A359] text-[#080912] border-[#D4A359] font-semibold'
                : 'bg-[#0F1224] text-[#C6CBE0] border-white/10 hover:border-white/30'
            }`}
          >
            {r.name} ({r.count})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-[460px] rounded-xl border border-white/10 bg-[#0F1224]" />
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
            Retry Atlas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            <GlobeAtlas
              regions={regions}
              selectedRegion={selected}
              onSelectRegion={(r) => setSelected(r)}
            />
          </div>

          <aside className="lg:col-span-5 bg-[#0F1224] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
            {selected ? (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-mono-tabular text-[#D4A359]">
                    {selected.continent} · {selected.count} cataloged entries
                  </p>
                  <h2 className="font-serif-display text-3xl font-semibold text-[#ECEBF4] mt-1">
                    {selected.name}
                  </h2>
                  <p className="text-sm text-[#B5BAD4] mt-2 leading-relaxed">
                    {selected.description}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-3">
                  <h3 className="text-xs font-semibold text-[#9DA2BE]">
                    Key Entries from {selected.name}
                  </h3>
                  {selected.featuredObjects.length === 0 ? (
                    <p className="text-xs text-[#9DA2BE]">
                      Regional entries in editorial review.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {selected.featuredObjects.map((obj) => (
                        <li key={obj.slug}>
                          <button
                            type="button"
                            onClick={() => onNavigate(`/objects/${obj.slug}`)}
                            className="w-full text-left p-3 rounded-lg border border-white/8 bg-[#141830] hover:border-[#D4A359]/60 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div>
                              <p className="text-sm font-medium text-[#ECEBF4]">{obj.title}</p>
                              <p className="text-xs text-[#9DA2BE]">
                                {obj.type} · {obj.periodLabel}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#D4A359] shrink-0" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/explore?region=${selected.id}`)}
                  className="w-full py-2.5 px-4 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] transition-colors cursor-pointer"
                >
                  Filter Knowledge Explorer by {selected.name}
                </button>
              </div>
            ) : null}
          </aside>
        </div>
      )}
    </div>
  );
}
