import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type {
  ClaimType,
  Contribution,
  Domain,
  EditorialStatus,
  ObjectType,
  Region,
  SensitivityLevel,
} from '../shared/types';

interface ContributeViewProps {
  domains: Domain[];
  regions: Region[];
}

export function ContributeView({ domains, regions }: ContributeViewProps) {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [titleNative, setTitleNative] = useState('');
  const [type, setType] = useState<ObjectType>('concept');
  const [regionId, setRegionId] = useState('india');
  const [domainId, setDomainId] = useState('philosophy');
  const [summary, setSummary] = useState('');
  const [sourceCitation, setSourceCitation] = useState('');
  const [claimType, setClaimType] = useState<ClaimType>('tradition_teaches');
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('open');
  const [submittedBy, setSubmittedBy] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadQueue = () => {
    setLoading(true);
    setQueueError(null);
    api
      .getContributions()
      .then((res) => setContributions(res.contributions))
      .catch((err) => {
        setQueueError(err instanceof Error ? err.message : 'Unable to load review queue.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !summary.trim() || !sourceCitation.trim() || !submittedBy.trim()) {
      setError('All required fields including a primary or scholarly citation must be provided.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitContribution({
        title,
        titleNative,
        type,
        regionId,
        domainId,
        summary,
        sourceCitation,
        claimType,
        sensitivity,
        submittedBy,
      });
      setContributions((prev) => [res.contribution, ...prev]);
      setTitle('');
      setTitleNative('');
      setSummary('');
      setSourceCitation('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvance = async (id: string, nextStatus: EditorialStatus) => {
    try {
      const res = await api.advanceContribution(
        id,
        nextStatus,
        'Editorial Reviewer',
        `Transitioned to ${nextStatus} following source verification.`
      );
      setContributions((prev) => prev.map((c) => (c.id === id ? res.contribution : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transition failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-[#D4A359]">
          Editorial Workflow: draft → in_review → verified → published
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Community Publishing & Review Queue
        </h1>
        <p className="text-sm text-[#9DA2BE] leading-relaxed">
          Every proposed entry requires a verifiable primary or scholarly source, explicit claim framing, and sensitivity classification before entering expert review.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#0F1224] border border-white/10 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
            Propose a Knowledge Entry
          </h2>

          {error && (
            <div role="alert" className="p-3 rounded-lg border border-[#D97757]/50 bg-[#D97757]/10 text-xs text-[#F4C4B6]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="contrib-title" className="block text-xs text-[#9DA2BE] mb-1">
              Entry Title *
            </label>
            <input
              id="contrib-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pratītyasamutpāda (Dependent Origination)"
              className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="contrib-native" className="block text-xs text-[#9DA2BE] mb-1">
                Native Script (optional)
              </label>
              <input
                id="contrib-native"
                type="text"
                value={titleNative}
                onChange={(e) => setTitleNative(e.target.value)}
                placeholder="प्रतीत्यसमुत्पाद"
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              />
            </div>
            <div>
              <label htmlFor="contrib-type" className="block text-xs text-[#9DA2BE] mb-1">
                Object Type
              </label>
              <select
                id="contrib-type"
                value={type}
                onChange={(e) => setType(e.target.value as ObjectType)}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                <option value="concept">Concept</option>
                <option value="school">School</option>
                <option value="tradition">Tradition</option>
                <option value="thinker">Thinker</option>
                <option value="text">Text</option>
                <option value="theory">Theory</option>
                <option value="practice">Practice</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="contrib-region" className="block text-xs text-[#9DA2BE] mb-1">
                Region of Origin
              </label>
              <select
                id="contrib-region"
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="contrib-domain" className="block text-xs text-[#9DA2BE] mb-1">
                Primary Domain
              </label>
              <select
                id="contrib-domain"
                value={domainId}
                onChange={(e) => setDomainId(e.target.value)}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="contrib-claim" className="block text-xs text-[#9DA2BE] mb-1">
                Claim Frame
              </label>
              <select
                id="contrib-claim"
                value={claimType}
                onChange={(e) => setClaimType(e.target.value as ClaimType)}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                <option value="tradition_teaches">Tradition teaches</option>
                <option value="historical_record">Historical record</option>
                <option value="scholarly_consensus">Scholarly consensus</option>
                <option value="disputed">Disputed</option>
              </select>
            </div>
            <div>
              <label htmlFor="contrib-sensitivity" className="block text-xs text-[#9DA2BE] mb-1">
                Sensitivity Flag
              </label>
              <select
                id="contrib-sensitivity"
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as SensitivityLevel)}
                className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
              >
                <option value="open">Open access</option>
                <option value="community_attributed">Community-attributed</option>
                <option value="restricted_sacred">Restricted-sacred</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contrib-summary" className="block text-xs text-[#9DA2BE] mb-1">
              Scholarly Summary *
            </label>
            <textarea
              id="contrib-summary"
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise neutral summary distinguishing tradition teaching from historical claims..."
              className="w-full bg-[#080912] border border-white/15 rounded-lg p-3 text-sm text-[#ECEBF4]"
            />
          </div>

          <div>
            <label htmlFor="contrib-source" className="block text-xs text-[#9DA2BE] mb-1">
              Mandatory Primary or Scholarly Source Citation *
            </label>
            <input
              id="contrib-source"
              type="text"
              required
              value={sourceCitation}
              onChange={(e) => setSourceCitation(e.target.value)}
              placeholder="Author, Work Title, Edition, Locator (verse/page)"
              className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
            />
          </div>

          <div>
            <label htmlFor="contrib-author" className="block text-xs text-[#9DA2BE] mb-1">
              Contributor Name *
            </label>
            <input
              id="contrib-author"
              type="text"
              required
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              placeholder="Your name or scholarly affiliation"
              className="w-full bg-[#080912] border border-white/15 rounded-lg px-3 py-2 text-sm text-[#ECEBF4]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Submitting to Review Queue...' : 'Submit for Editorial Review'}
          </button>
        </form>

        {/* Editorial Review Queue */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
            Editorial Review & Audit Log
          </h2>

          {loading ? (
            <p className="text-sm text-[#9DA2BE]">Loading review queue...</p>
          ) : queueError ? (
            <div
              role="alert"
              className="p-5 rounded-xl border border-[#D97757]/50 bg-[#0F1224] text-sm text-[#F4C4B6] flex flex-wrap items-center justify-between gap-3"
            >
              <span>{queueError}</span>
              <button
                type="button"
                onClick={loadQueue}
                className="px-4 py-1.5 rounded bg-[#D4A359] text-[#080912] text-xs font-semibold cursor-pointer"
              >
                Retry Queue
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {contributions.map((item) => (
                <article
                  key={item.id}
                  className="p-5 rounded-xl border border-white/10 bg-[#0F1224] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                    <span className="text-[#D4A359]">
                      Status: {item.status.toUpperCase()} · {item.type}
                    </span>
                    <span className="text-[#9DA2BE]">
                      Submitted by {item.submittedBy}
                    </span>
                  </div>

                  <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                    {item.title}
                    {item.titleNative && (
                      <span className="ml-2 font-devanagari text-base text-[#D4A359]">
                        {item.titleNative}
                      </span>
                    )}
                  </h3>

                  <p className="text-sm text-[#B5BAD4] leading-relaxed">{item.summary}</p>
                  <p className="text-xs font-mono-tabular text-[#9DA2BE]">
                    Source: {item.sourceCitation} · Sensitivity: {item.sensitivity.replace(/_/g, ' ')}
                  </p>

                  {/* Audit Log */}
                  <div className="border-t border-white/8 pt-3 space-y-1.5">
                    <p className="text-[11px] font-medium text-[#9DA2BE]">Audit Trail</p>
                    {item.auditLog.map((log, i) => (
                      <p key={i} className="text-[11px] font-mono-tabular text-[#9DA2BE]">
                        {log.fromStatus} → {log.toStatus} · {log.actor} · {log.note}
                      </p>
                    ))}
                  </div>

                  {/* Reviewer Actions */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.status === 'in_review' && (
                      <button
                        type="button"
                        onClick={() => handleAdvance(item.id, 'verified')}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#4EA89B] text-[#080912] rounded-md cursor-pointer"
                      >
                        Mark Expert Verified
                      </button>
                    )}
                    {item.status === 'verified' && (
                      <button
                        type="button"
                        onClick={() => handleAdvance(item.id, 'published')}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-md cursor-pointer"
                      >
                        Approve & Publish
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
