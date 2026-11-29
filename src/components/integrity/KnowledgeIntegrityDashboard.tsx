import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Filter,
  Globe,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  ContentClassification,
  ContentValidationReport,
  UrlReachabilityResult,
  ValidationEntityRecord,
  ValidationIssueCategory,
  ValidationReviewStatus,
} from '../../shared/types';

interface KnowledgeIntegrityDashboardProps {
  onNavigate: (path: string) => void;
}

const REVIEW_STATUSES: ValidationReviewStatus[] = [
  'not_reviewed',
  'needs_verification',
  'under_review',
  'verified',
  'partially_verified',
  'disputed',
  'rejected',
];

const CONTENT_CLASSIFICATIONS: ContentClassification[] = [
  'Established scientific knowledge',
  'Scientific theory',
  'Historical fact',
  'Historical interpretation',
  'Philosophical argument',
  'Religious belief',
  'Scholarly interpretation',
  'Hypothesis',
  'Speculation',
  'Disputed attribution',
];

function statusBadgeStyle(status: ValidationReviewStatus): string {
  switch (status) {
    case 'verified':
      return 'bg-emerald-950/60 text-emerald-300 border-emerald-700';
    case 'partially_verified':
      return 'bg-sky-950/60 text-sky-300 border-sky-700';
    case 'under_review':
      return 'bg-amber-950/60 text-amber-300 border-amber-700';
    case 'needs_verification':
    case 'disputed':
      return 'bg-rose-950/60 text-rose-300 border-rose-700';
    case 'rejected':
      return 'bg-zinc-900 text-rose-400 border-zinc-700';
    default:
      return 'bg-[var(--bg2)] text-[var(--muted)] border-[var(--rule)]';
  }
}

export function KnowledgeIntegrityDashboard({ onNavigate }: KnowledgeIntegrityDashboardProps) {
  const [report, setReport] = useState<ContentValidationReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'issues' | 'entities' | 'url_check'>('issues');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ValidationReviewStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ValidationIssueCategory | 'all'>('all');

  // Editorial Review inspector state
  const [selectedEntity, setSelectedEntity] = useState<ValidationEntityRecord | null>(null);
  const [reviewStatusInput, setReviewStatusInput] = useState<ValidationReviewStatus>('verified');
  const [reviewClassInput, setReviewClassInput] = useState<ContentClassification>('Historical fact');
  const [reviewActor, setReviewActor] = useState('Senior Editorial Reviewer');
  const [reviewNote, setReviewNote] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Live External URL Check state
  const [urlInput, setUrlInput] = useState('https://whc.unesco.org/en/list/241/');
  const [urlResult, setUrlResult] = useState<UrlReachabilityResult | null>(null);
  const [checkingUrl, setCheckingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getValidationReport();
      setReport(data);
      if (data.entities.length > 0 && !selectedEntity) {
        const first = data.entities.find((e) => e.issueCount > 0) ?? data.entities[0];
        setSelectedEntity(first);
        setReviewStatusInput(first.reviewStatus);
        setReviewClassInput(first.classification);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run validation scan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const filteredIssues = useMemo(() => {
    if (!report) return [];
    const q = searchTerm.toLowerCase().trim();
    return report.issues.filter((iss) => {
      if (categoryFilter !== 'all' && iss.category !== categoryFilter) return false;
      if (q && !`${iss.entityTitle} ${iss.description} ${iss.entityType}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [report, searchTerm, categoryFilter]);

  const filteredEntities = useMemo(() => {
    if (!report) return [];
    const q = searchTerm.toLowerCase().trim();
    return report.entities.filter((ent) => {
      if (statusFilter !== 'all' && ent.reviewStatus !== statusFilter) return false;
      if (q && !`${ent.title} ${ent.classification} ${ent.entityType}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [report, searchTerm, statusFilter]);

  const openEntityForReview = (ent: ValidationEntityRecord) => {
    setSelectedEntity(ent);
    setReviewStatusInput(ent.reviewStatus);
    setReviewClassInput(ent.classification);
    setReviewNote('');
  };

  const handleSaveEditorialReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntity) return;
    setSavingReview(true);
    setReviewError(null);
    try {
      await api.saveValidationReview({
        entityKey: selectedEntity.entityKey,
        status: reviewStatusInput,
        classification: reviewClassInput,
        actor: reviewActor,
        note: reviewNote || 'Manual editorial review transition.',
        currentStatus: selectedEntity.reviewStatus,
      });
      await loadReport();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to save editorial review.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleCheckUrl = async (urlToCheck?: string) => {
    const clean = (urlToCheck ?? urlInput).trim();
    if (!clean) return;
    if (urlToCheck) setUrlInput(urlToCheck);
    setCheckingUrl(true);
    setUrlError(null);
    try {
      const res = await api.checkExternalUrl(clean);
      setUrlResult(res);
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Unable to check URL reachability.');
    } finally {
      setCheckingUrl(false);
    }
  };

  if (loading && !report) {
    return (
      <div className="p-8 border border-[var(--rule)] bg-[var(--card-bg)] text-sm text-[var(--muted)]">
        Scanning archive records, citations, dates, relationships, attributions, and classifications...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-6 border border-rose-500/40 bg-[var(--card-bg)] text-sm text-rose-300 space-y-3">
        <p>{error || 'Validation scan unavailable.'}</p>
        <button
          type="button"
          onClick={loadReport}
          className="px-4 py-2 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
        >
          Retry Scan
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Validation Health Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-4 border border-[var(--rule)] bg-[var(--card-bg)]">
          <p className="ep-label text-[var(--muted)]">Total Audited</p>
          <p className="font-display text-3xl text-[var(--ink)] mt-1">
            {report.summary.totalEntitiesAudited}
          </p>
        </div>
        <div className="p-4 border border-emerald-700/50 bg-[var(--card-bg)]">
          <p className="ep-label text-emerald-400">Verified</p>
          <p className="font-display text-3xl text-emerald-300 mt-1">
            {report.summary.verifiedCount}
          </p>
        </div>
        <div className="p-4 border border-sky-700/50 bg-[var(--card-bg)]">
          <p className="ep-label text-sky-400">Partially Verified</p>
          <p className="font-display text-3xl text-sky-300 mt-1">
            {report.summary.partiallyVerifiedCount}
          </p>
        </div>
        <div className="p-4 border border-amber-700/50 bg-[var(--card-bg)]">
          <p className="ep-label text-amber-400">Needs Verification</p>
          <p className="font-display text-3xl text-amber-300 mt-1">
            {report.summary.needsVerificationCount + report.summary.disputedCount}
          </p>
        </div>
        <div className="p-4 border border-[var(--rule)] bg-[var(--card-bg)]">
          <p className="ep-label text-[var(--accent)]">Flagged Issues</p>
          <p className="font-display text-3xl text-[var(--ink)] mt-1">
            {report.summary.totalIssues}{' '}
            <span className="text-xs font-mono-tabular text-rose-400">
              ({report.summary.criticalIssues} crit)
            </span>
          </p>
        </div>
      </div>

      {/* Classification & Issue Category Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 border border-[var(--rule)] bg-[var(--card-bg)] space-y-3">
          <p className="ep-label text-[var(--accent)]">Epistemic Classification Distribution</p>
          <div className="flex flex-wrap gap-2">
            {report.classificationBreakdown.map((item) => (
              <span
                key={item.classification}
                className="px-3 py-1 bg-[var(--bg)] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--ink)]"
              >
                {item.classification}: <strong>{item.count}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className="p-5 border border-[var(--rule)] bg-[var(--card-bg)] space-y-3">
          <div className="flex items-center justify-between">
            <p className="ep-label text-[var(--accent)]">Validation Scan Controls</p>
            <button
              type="button"
              onClick={loadReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Re-run Scan</span>
            </button>
          </div>
          <p className="text-xs text-[var(--muted)]">
            Every automated check audits actual platform entries. AI never silently mutates historical records—all status changes pass through human editorial review with an explicit audit log.
          </p>
        </div>
      </div>

      {/* Sub-navigation & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('issues')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tabular border cursor-pointer ${
              activeSubTab === 'issues'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flagged Issues ({filteredIssues.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('entities')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tabular border cursor-pointer ${
              activeSubTab === 'entities'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Editorial Review Queue ({filteredEntities.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('url_check')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-tabular border cursor-pointer ${
              activeSubTab === 'url_check'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>External URL Reachability</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter records..."
              className="pl-8 pr-3 py-1.5 bg-[var(--card-bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
            />
          </div>
        </div>
      </div>

      {/* PANEL 1: FLAGGED ISSUES */}
      {activeSubTab === 'issues' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                  : 'bg-[var(--card-bg)] text-[var(--muted)] border-[var(--rule)]'
              }`}
            >
              All Categories ({report.issues.length})
            </button>
            {report.categoryBreakdown.map((c) => (
              <button
                key={c.category}
                type="button"
                onClick={() => setCategoryFilter(c.category)}
                className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                  categoryFilter === c.category
                    ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--card-bg)] text-[var(--muted)] border-[var(--rule)]'
                }`}
              >
                {c.category.replace(/_/g, ' ')} ({c.count})
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredIssues.slice(0, 80).map((iss) => {
              const matchedEnt = report.entities.find((e) => e.entityKey === iss.entityKey);
              return (
                <div
                  key={iss.id}
                  className="p-4 border border-[var(--rule)] bg-[var(--card-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-mono-tabular uppercase px-2 py-0.5 border ${
                          iss.severity === 'critical'
                            ? 'bg-rose-950/60 text-rose-300 border-rose-700'
                            : iss.severity === 'warning'
                            ? 'bg-amber-950/60 text-amber-300 border-amber-700'
                            : 'bg-sky-950/60 text-sky-300 border-sky-700'
                        }`}
                      >
                        {iss.severity} · {iss.category.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink)]">
                        {iss.entityTitle}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">{iss.description}</p>
                    <p className="text-xs text-[var(--accent)]">
                      Action: {iss.recommendation}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {matchedEnt && (
                      <button
                        type="button"
                        onClick={() => {
                          openEntityForReview(matchedEnt);
                          setActiveSubTab('entities');
                        }}
                        className="px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        Editorial Review
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigate(iss.route)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      <span>Open Page</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PANEL 2: EDITORIAL REVIEW QUEUE + PERSISTENT AUDIT LOG */}
      {activeSubTab === 'entities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--card-bg)] text-[var(--muted)] border-[var(--rule)]'
                }`}
              >
                All ({report.entities.length})
              </button>
              {REVIEW_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 text-xs font-mono-tabular border cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--card-bg)] text-[var(--muted)] border-[var(--rule)]'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {filteredEntities.slice(0, 80).map((ent) => (
                <button
                  key={ent.entityKey}
                  type="button"
                  onClick={() => openEntityForReview(ent)}
                  className={`w-full p-3.5 text-left border flex items-center justify-between gap-3 cursor-pointer ${
                    selectedEntity?.entityKey === ent.entityKey
                      ? 'bg-[var(--bg2)] border-[var(--accent)]'
                      : 'bg-[var(--card-bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-medium text-[var(--ink)] truncate">{ent.title}</p>
                    <p className="text-xs text-[var(--muted)]">
                      {ent.classification} · {ent.sourcesCount} source(s) · {ent.issueCount} issue(s)
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 text-[11px] font-mono-tabular border ${statusBadgeStyle(
                      ent.reviewStatus
                    )}`}
                  >
                    {ent.reviewStatus.replace(/_/g, ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            {selectedEntity && (
              <div className="p-5 border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="ep-label text-[var(--accent)]">Human Editorial Review</p>
                    <h3 className="font-display text-2xl text-[var(--ink)]">{selectedEntity.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(selectedEntity.route)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--accent)] cursor-pointer"
                  >
                    <span>Visit</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>

                {selectedEntity.sources.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <p className="ep-label text-[var(--muted)]">Attached Sources</p>
                    {selectedEntity.sources.map((s) => (
                      <div key={s.id} className="p-2.5 bg-[var(--bg)] border border-[var(--rule)] flex items-center justify-between gap-2">
                        <span className="text-[var(--ink)] truncate">
                          {s.title} — {s.author} ({s.year})
                        </span>
                        {s.url && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSubTab('url_check');
                              handleCheckUrl(s.url);
                            }}
                            className="shrink-0 text-[var(--accent)] underline cursor-pointer"
                          >
                            Test URL
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSaveEditorialReview} className="space-y-3 pt-2 border-t border-[var(--rule)]">
                  <div className="space-y-1">
                    <label className="ep-label text-[var(--muted)]">Editorial Status</label>
                    <select
                      value={reviewStatusInput}
                      onChange={(e) => setReviewStatusInput(e.target.value as ValidationReviewStatus)}
                      className="w-full px-3 py-2 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
                    >
                      {REVIEW_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="ep-label text-[var(--muted)]">Epistemic Classification</label>
                    <select
                      value={reviewClassInput}
                      onChange={(e) => setReviewClassInput(e.target.value as ContentClassification)}
                      className="w-full px-3 py-2 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
                    >
                      {CONTENT_CLASSIFICATIONS.map((cl) => (
                        <option key={cl} value={cl}>
                          {cl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="ep-label text-[var(--muted)]">Reviewer Name</label>
                    <input
                      type="text"
                      value={reviewActor}
                      onChange={(e) => setReviewActor(e.target.value)}
                      className="w-full px-3 py-2 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="ep-label text-[var(--muted)]">Verification Audit Note</label>
                    <textarea
                      rows={2}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Cite exact primary text, archive check, or dispute rationale..."
                      className="w-full px-3 py-2 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--ink)]"
                    />
                  </div>

                  {reviewError && (
                    <p role="alert" className="text-xs text-rose-400">
                      {reviewError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingReview}
                    className="w-full py-2.5 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {savingReview ? 'Recording Audit Entry...' : 'Save Editorial Status & Audit Log'}
                  </button>
                </form>

                {selectedEntity.editorialReview.auditTrail.length > 0 && (
                  <div className="pt-2 border-t border-[var(--rule)] space-y-1.5">
                    <p className="ep-label text-[var(--muted)]">Audit History</p>
                    {selectedEntity.editorialReview.auditTrail.map((log, i) => (
                      <div key={i} className="p-2 bg-[var(--bg)] border border-[var(--rule)] text-xs">
                        <p className="text-[var(--ink)]">
                          {log.fromStatus} → <strong>{log.toStatus}</strong> ({log.actor})
                        </p>
                        <p className="text-[var(--muted)]">{log.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PANEL 3: EXTERNAL URL REACHABILITY CHECK */}
      {activeSubTab === 'url_check' && (
        <div className="p-6 border border-[var(--rule)] bg-[var(--card-bg)] space-y-4">
          <div className="space-y-1">
            <p className="ep-label text-[var(--accent)]">Live Link Liveness Checker</p>
            <h3 className="font-display text-2xl text-[var(--ink)]">
              Verify External Source URL Availability
            </h3>
            <p className="text-xs text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Note: HTTP reachability checks confirm only that a URL responds online—not factual accuracy or scholarly consensus.
              </span>
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCheckUrl();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://..."
              className="flex-1 px-4 py-2.5 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
            />
            <button
              type="submit"
              disabled={checkingUrl}
              className="px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {checkingUrl ? 'Checking HTTP Status...' : 'Check Reachability'}
            </button>
          </form>

          {urlError && (
            <div role="alert" className="p-3 border border-rose-500/40 bg-[var(--bg2)] text-xs text-rose-300">
              {urlError}
            </div>
          )}

          {urlResult && (
            <div className="p-4 bg-[var(--bg2)] border border-[var(--rule)] space-y-2 text-xs">
              <div className="flex items-center gap-2">
                {urlResult.reachable ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400" aria-hidden="true" />
                )}
                <span className="font-semibold text-[var(--ink)]">
                  {urlResult.reachable
                    ? `Reachable (HTTP ${urlResult.statusCode ?? 200})`
                    : `Unreachable (${urlResult.error || 'Failed'})`}
                </span>
                <a
                  href={urlResult.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent)] underline ml-auto"
                >
                  <span>Inspect Target</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
              <p className="text-[var(--muted)]">{urlResult.warning}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
