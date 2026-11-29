import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { AttributionConfidence, Quote } from '../shared/types';
import { formatAttributionConfidence } from '../components/CredibilityMeta';

interface QuotesViewProps {
  onNavigate: (path: string) => void;
}

const CONFIDENCE_FILTERS: { value: AttributionConfidence | 'all'; label: string }[] = [
  { value: 'all', label: 'All Quotes' },
  { value: 'verified', label: 'Verified Primary' },
  { value: 'traditional', label: 'Traditional Attribution' },
  { value: 'misattributed', label: 'Misattributed (Corrected)' },
];

export function QuotesView({ onNavigate }: QuotesViewProps) {
  const [confidence, setConfidence] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getQuotes(confidence, query)
      .then((res) => {
        if (active) setQuotes(res.quotes);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load quotes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [confidence, query, retryNonce]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#D4A359]">
          Source-Verified Passages & Attribution Audits
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Quote Archive
        </h1>
        <p className="text-sm text-[#9DA2BE] max-w-2xl">
          Every quotation carries its original language, exact textual locator, translator credit, and attribution confidence—including deliberate corrections of widely circulated internet misattributions.
        </p>
      </div>

      <div className="bg-[#0F1224] border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {CONFIDENCE_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setConfidence(f.value)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                confidence === f.value
                  ? 'bg-[#D4A359] text-[#080912] font-semibold'
                  : 'bg-[#141830] text-[#C6CBE0] hover:text-[#ECEBF4]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter quotes"
          placeholder="Search author, text, or source..."
          className="bg-[#080912] border border-white/15 rounded-lg px-3.5 py-2 text-xs text-[#ECEBF4] placeholder-[#7B809D] w-full md:w-64"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[#9DA2BE]">Loading quotes...</p>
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
        <div className="space-y-4">
          {quotes.map((q) => (
            <article
              key={q.id}
              className="p-6 rounded-xl border border-white/10 bg-[#0F1224] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                <span
                  className={
                    q.attributionConfidence === 'misattributed'
                      ? 'text-[#D97757]'
                      : 'text-[#D4A359]'
                  }
                >
                  {formatAttributionConfidence(q.attributionConfidence)}
                </span>
                <span className="text-[#9DA2BE]">
                  {q.originalLanguage} · {q.sourceLocation}
                </span>
              </div>

              {q.originalText !== q.translation && (
                <p className="font-devanagari text-lg text-[#ECEBF4]">{q.originalText}</p>
              )}
              {q.transliteration && (
                <p className="text-xs italic text-[#9DA2BE]">{q.transliteration}</p>
              )}

              <blockquote className="font-serif-display italic text-2xl text-[#FBF9F5] leading-snug">
                “{q.translation}”
              </blockquote>

              <p className="text-xs text-[#B5BAD4] leading-relaxed">{q.context}</p>

              <div className="border-t border-white/8 pt-3 flex items-center justify-between gap-3 text-xs">
                <span className="text-[#9DA2BE]">
                  {q.authorOrTradition} · Trans. {q.translator}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/objects/${q.objectSlug}`)}
                  className="text-[#D4A359] hover:underline cursor-pointer"
                >
                  View Related Profile →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
