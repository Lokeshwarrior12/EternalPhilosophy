import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FlaskConical,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { KnowledgeIntegrityDashboard } from '../components/integrity/KnowledgeIntegrityDashboard';
import type { EpistemicCategoryLabel, IntegrityAnalysisResult } from '../shared/types';

interface IntegrityLabViewProps {
  onNavigate: (path: string) => void;
}

const PRESET_QUERIES = [
  'What is consciousness?',
  'Does quantum measurement prove idealism?',
  'Compare Advaita Vedanta and Madhyamaka',
  'Evolution and human ethics',
];

function epistemicBadgeClass(label: EpistemicCategoryLabel): string {
  switch (label) {
    case 'Established Fact':
      return 'bg-[#0E2F26] text-[#6EE7B7] border-[#2C6E58]';
    case 'Scientific Theory':
      return 'bg-[#10263F] text-[#93C5FD] border-[#2D5A88]';
    case 'Historical Interpretation':
      return 'bg-[#2A2010] text-[#E3B55B] border-[#61471E]';
    case 'Philosophical Argument':
      return 'bg-[#251A3B] text-[#D8B4FE] border-[#5B3E96]';
    case 'Open Hypothesis':
      return 'bg-[#192234] text-[#FDE68A] border-[#4B5563]';
    case 'Disputed Claim':
      return 'bg-[#36171A] text-[#FCA5A5] border-[#7F1D1D]';
  }
}

export function IntegrityLabView({ onNavigate }: IntegrityLabViewProps) {
  const [labMode, setLabMode] = useState<'claim_audit' | 'validation_dashboard'>('validation_dashboard');
  const [queryInput, setQueryInput] = useState(PRESET_QUERIES[0]);
  const [result, setResult] = useState<IntegrityAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.analyzeIntegrity(clean);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze query.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis(PRESET_QUERIES[0]);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(queryInput);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-10">
      <header className="space-y-4">
        <p className="ep-label text-[var(--accent)] tracking-[0.22em]">
          Knowledge Integrity & Validation Lab
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[var(--ink)]">
          Platform Validation, Source Audit & Epistemic Grounding
        </h1>
        <p className="text-base text-[var(--muted)] max-w-3xl leading-relaxed">
          Audit every archive page for missing citations, broken links, invalid dates, attribution gaps, and epistemic classification—or test any claim side-by-side against primary sources.
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => setLabMode('validation_dashboard')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border cursor-pointer ${
              labMode === 'validation_dashboard'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Sitewide Validation & Editorial Review Lab</span>
          </button>
          <button
            type="button"
            onClick={() => setLabMode('claim_audit')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border cursor-pointer ${
              labMode === 'claim_audit'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
            }`}
          >
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span>Interactive Claim Epistemic Audit</span>
          </button>
        </div>
      </header>

      {labMode === 'validation_dashboard' ? (
        <KnowledgeIntegrityDashboard onNavigate={onNavigate} />
      ) : (
        <div className="space-y-10">

      {/* Query Form & Presets */}
      <section className="p-5 sm:p-6 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="integrity-query-input" className="sr-only">
              Enter a philosophical, scientific, or historical claim to audit
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="integrity-query-input"
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Ask a philosophical or scientific question to audit epistemic grounding..."
                className="w-full pl-10 pr-4 py-3 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[2px] text-sm font-semibold bg-[var(--accent)] text-[var(--void)] disabled:opacity-50 cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Auditing...' : 'Run Integrity Audit'}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--muted)] font-mono-tabular">Sample Audits:</span>
          {PRESET_QUERIES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setQueryInput(preset);
                runAnalysis(preset);
              }}
              className={`px-3 py-1.5 rounded-[2px] border transition-colors cursor-pointer ${
                queryInput === preset
                  ? 'bg-[var(--bg2)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg)] border-[var(--rule)] text-[var(--muted)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="p-5 rounded-none border border-rose-500/30 bg-[var(--card-bg)] text-sm text-rose-400 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void runAnalysis(queryInput)}
            className="px-3.5 py-1.5 rounded-[2px] bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
          >
            Retry Audit
          </button>
        </div>
      )}

      {loading && (
        <div className="p-8 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] text-sm text-[var(--muted)]">
          Cross-checking archive citations, separating empirical theories from philosophical arguments...
        </div>
      )}

      {!loading && result && (
        <div className="space-y-8">
          {/* Grounding Score Bar */}
          <div className="p-5 rounded-none border border-[var(--rule)] bg-[var(--bg2)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <p className="text-xs font-mono-tabular text-[var(--accent)]">
                  {result.mode === 'gemini-verified'
                    ? 'Archive + Gemini Epistemic Audit'
                    : 'Archive Deterministic Epistemic Audit'}
                </p>
                <h2 className="font-display text-2xl font-normal text-[var(--ink)]">
                  Archive Grounding Score: {result.groundingScorePercent}%
                </h2>
              </div>
            </div>
            <div className="w-full sm:w-64 h-1.5 rounded-[2px] bg-[var(--rule)] overflow-hidden">
              <div
                className="h-full rounded-[2px] bg-[var(--accent)]"
                style={{ width: `${Math.min(100, Math.max(8, result.groundingScorePercent))}%` }}
              />
            </div>
          </div>

          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <article className="p-6 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular px-2.5 py-1 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-[var(--muted)]">
                  Baseline Ungrounded Overview
                </span>
                <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-normal text-[var(--ink)]">
                Typical General Summary
              </h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{result.baselineSummary}</p>
            </article>

            <article className="p-6 rounded-none border border-[var(--accent)]/45 bg-[var(--bg2)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular px-2.5 py-1 rounded-[2px] bg-[var(--bg)] border border-[var(--accent)]/40 text-[var(--accent)]">
                  Citation-Grounded Synthesis
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-normal text-[var(--ink)]">
                Source-Verified Analysis
              </h3>
              <p className="text-sm text-[var(--ink)] leading-relaxed">{result.groundedSummary}</p>
            </article>
          </div>

          {/* Per-Claim Epistemic Breakdown */}
          <section aria-labelledby="claims-breakdown-heading" className="space-y-4">
            <h2 id="claims-breakdown-heading" className="font-display text-2xl font-normal text-[var(--ink)]">
              Claim-by-Claim Epistemic Audit ({result.claims.length})
            </h2>
            <div className="space-y-4">
              {result.claims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-5 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-mono-tabular px-2.5 py-1 rounded-[2px] border ${epistemicBadgeClass(
                        claim.epistemicLabel
                      )}`}
                    >
                      {claim.epistemicLabel}
                    </span>
                    <span className="text-xs font-mono-tabular text-[var(--muted)]">
                      {claim.verifiedAgainstArchive
                        ? 'Matched to Verified Archive Citation'
                        : 'Boundary / Non-Archive Scope'}
                    </span>
                  </div>

                  <p className="text-base text-[var(--ink)] leading-relaxed">{claim.statement}</p>

                  {claim.supportingSources.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {claim.supportingSources.map((src, i) =>
                        src.url ? (
                          <a
                            key={i}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-[var(--accent)] hover:border-[var(--accent)]"
                          >
                            <span>
                              {src.title} ({src.locator})
                            </span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span
                            key={i}
                            className="inline-flex items-center text-xs px-3 py-1 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-[var(--muted)]"
                          >
                            {src.title} ({src.locator})
                          </span>
                        )
                      )}
                    </div>
                  )}

                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    <strong>Caveat & Scope:</strong> {claim.limitationOrCaveat}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Contradictions & Uncertainties */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="p-5 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                <h3 className="font-display text-xl text-[var(--ink)]">
                  Scholarly Tensions & Debates
                </h3>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[var(--muted)]">
                {result.contradictionsOrTensions.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>

            <section className="p-5 rounded-none border border-[var(--rule)] bg-[var(--card-bg)] space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <h3 className="font-display text-xl text-[var(--ink)]">
                  Epistemic Uncertainty Notes
                </h3>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[var(--muted)]">
                {result.uncertaintyNotes.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Matched Knowledge Objects */}
          {result.matchedObjects.length > 0 && (
            <section className="space-y-3">
              <h3 className="font-display text-xl text-[var(--ink)]">
                Explore Grounded Archive Entries
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {result.matchedObjects.map((obj) => (
                  <button
                    key={obj.slug}
                    type="button"
                    onClick={() => onNavigate(`/objects/${obj.slug}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-medium bg-[var(--card-bg)] border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    <span>{obj.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
        </div>
      )}
    </div>
  );
}
