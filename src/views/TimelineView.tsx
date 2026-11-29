import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Domain, KnowledgeObject } from '../shared/types';

interface TimelineViewProps {
  domains: Domain[];
  onNavigate: (path: string) => void;
}

export function TimelineView({ domains, onNavigate }: TimelineViewProps) {
  const [domain, setDomain] = useState('all');
  const [entries, setEntries] = useState<KnowledgeObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getTimeline(domain)
      .then((res) => {
        if (active) setEntries(res.entries);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load timeline.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [domain, retryNonce]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#D4A359]">
            Chronological Intellectual History
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4] mt-1">
            Timeline Explorer
          </h1>
          <p className="text-sm text-[#9DA2BE] mt-1.5">
            From early Vedic hymns and Upanishadic dialogues to classical Athens, 17th-century Ethiopia, and modern neuroscience.
          </p>
        </div>

        <div>
          <label htmlFor="timeline-domain" className="sr-only">
            Filter timeline by domain
          </label>
          <select
            id="timeline-domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="bg-[#0F1224] border border-white/15 rounded-lg px-3 py-2 text-xs text-[#ECEBF4]"
          >
            <option value="all">All Domains</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#9DA2BE]">Loading chronological timeline...</p>
      ) : error ? (
        <div
          role="alert"
          className="p-5 rounded-xl border border-[#D97757]/50 bg-[#0F1224] text-sm text-[#F4C4B6] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="px-4 py-1.5 rounded bg-[#D4A359] text-[#080912] text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <ol className="space-y-4 border-l border-white/15 ml-3 pl-6">
          {entries.map((entry) => (
            <li key={entry.slug} className="relative">
              <span
                className="w-2.5 h-2.5 rounded-sm bg-[#D4A359] absolute -left-[29px] top-6"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onNavigate(`/objects/${entry.slug}`)}
                className="w-full text-left p-5 rounded-xl border border-white/10 bg-[#0F1224] hover:border-[#D4A359]/60 transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular text-[#D4A359]">{entry.periodLabel}</span>
                  <span className="text-[#9DA2BE]">
                    {entry.type} · {entry.originRegionId} · {entry.language}
                  </span>
                </div>
                <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                  {entry.title}
                </h2>
                <p className="text-sm text-[#B5BAD4] leading-relaxed">{entry.summary}</p>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
