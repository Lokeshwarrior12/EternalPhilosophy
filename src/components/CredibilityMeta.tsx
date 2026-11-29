import { useState } from 'react';
import { BookOpen, Info, ShieldAlert, X } from 'lucide-react';
import type {
  AttributionConfidence,
  ClaimType,
  EvidenceStatus,
  PreservationStatus,
  SensitivityLevel,
  SourceLevel,
  SourceRecord,
} from '../shared/types';

const CLAIM_LABELS: Record<ClaimType, string> = {
  tradition_teaches: 'Tradition teaches',
  historical_record: 'Historical record',
  scholarly_consensus: 'Scholarly consensus',
  disputed: 'Scholarly debate / Disputed',
  speculative: 'Speculative inquiry',
};

const EVIDENCE_LABELS: Record<EvidenceStatus, string> = {
  established_principle: 'Established principle',
  widely_supported_theory: 'Widely supported theory',
  active_hypothesis: 'Active hypothesis',
  historical_model: 'Historical model',
  philosophical_interpretation: 'Philosophical interpretation',
  speculative: 'Speculative',
};

const SOURCE_LEVEL_LABELS: Record<SourceLevel, string> = {
  primary: 'Primary source',
  scholarly: 'Peer-reviewed scholarship',
  reference: 'Reference archive',
  educational: 'Educational synthesis',
  community: 'Community-stewarded record',
};

const PRESERVATION_LABELS: Record<PreservationStatus, string> = {
  directly_preserved: 'Directly preserved',
  fragmentary: 'Fragmentary text',
  reconstructed: 'Reconstructed from secondary accounts',
};

export function formatAttributionConfidence(conf: AttributionConfidence): string {
  switch (conf) {
    case 'verified':
      return 'Verified primary source';
    case 'traditional':
      return 'Traditional attribution';
    case 'disputed':
      return 'Attribution disputed';
    case 'misattributed':
      return 'Misattributed (corrected)';
  }
}

export function EvidenceMetadataStrip({
  claimType,
  evidenceStatus,
  sourceLevel,
  preservation,
  lastReviewedAt,
  reviewer,
  lightMode = false,
}: {
  claimType: ClaimType;
  evidenceStatus?: EvidenceStatus;
  sourceLevel: SourceLevel;
  preservation: PreservationStatus;
  lastReviewedAt: string;
  reviewer: string;
  lightMode?: boolean;
}) {
  const muted = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const strong = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const border = lightMode ? 'border-[#DFD8CA]' : 'border-white/10';

  return (
    <dl className={`grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y ${border} text-xs`}>
      <div>
        <dt className={`${muted} mb-1`}>Claim Frame</dt>
        <dd className={`font-medium ${strong}`}>{CLAIM_LABELS[claimType]}</dd>
      </div>
      <div>
        <dt className={`${muted} mb-1`}>
          {evidenceStatus ? 'Evidence Status' : 'Source Level'}
        </dt>
        <dd className={`font-medium ${strong}`}>
          {evidenceStatus ? EVIDENCE_LABELS[evidenceStatus] : SOURCE_LEVEL_LABELS[sourceLevel]}
        </dd>
      </div>
      <div>
        <dt className={`${muted} mb-1`}>Preservation</dt>
        <dd className={`font-medium ${strong}`}>{PRESERVATION_LABELS[preservation]}</dd>
      </div>
      <div>
        <dt className={`${muted} mb-1`}>Reviewed</dt>
        <dd className={`font-mono-tabular ${strong}`}>
          {lastReviewedAt} · {reviewer}
        </dd>
      </div>
    </dl>
  );
}

export function SensitivityNotice({
  sensitivity,
  communityNote,
  medicalNotice,
  lightMode = false,
}: {
  sensitivity: SensitivityLevel;
  communityNote?: string;
  medicalNotice?: string;
  lightMode?: boolean;
}) {
  if (sensitivity === 'open' && !medicalNotice) return null;

  const surface = lightMode
    ? 'bg-[#F3EFE6] border-[#DFD8CA] text-[#1C1917]'
    : 'bg-[#13172B] border-[#D4A359]/30 text-[#ECEBF4]';

  return (
    <div className="space-y-3">
      {sensitivity !== 'open' && (
        <div className={`border rounded-md p-4 flex items-start gap-3 text-sm ${surface}`}>
          <Info className="w-4 h-4 text-[#D4A359] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">
              {sensitivity === 'restricted_sacred'
                ? 'Restricted-Sacred Knowledge Notice'
                : 'Community-Attributed Living Tradition'}
            </p>
            <p className="mt-1 opacity-85 leading-relaxed">
              {communityNote ||
                'This entry documents living oral or community-stewarded wisdom with explicit attribution and consent guidelines.'}
            </p>
          </div>
        </div>
      )}
      {medicalNotice && (
        <div className={`border rounded-md p-4 flex items-start gap-3 text-sm ${surface}`}>
          <ShieldAlert className="w-4 h-4 text-[#4EA89B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium">Medical & Clinical Evidence Distinction</p>
            <p className="mt-1 opacity-85 leading-relaxed">{medicalNotice}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function CitationPopover({
  locator,
  excerpt,
  source,
  lightMode = false,
}: {
  locator: string;
  excerpt: string;
  source: SourceRecord | null;
  lightMode?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 text-xs font-mono-tabular px-2.5 py-1 border rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          lightMode
            ? 'border-[#DFD8CA] text-[#57534E] hover:border-[#9A6B2F] hover:text-[#1C1917] bg-[#FBF9F5]'
            : 'border-white/15 text-[#D4A359] hover:border-[#D4A359]/60 bg-[#0F1224]'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{locator}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Citation details"
          className={`mt-2 p-4 rounded-md border text-xs leading-relaxed z-20 max-w-md ${
            lightMode
              ? 'bg-[#FBF9F5] border-[#DFD8CA] text-[#1C1917] shadow-lg'
              : 'bg-[#12162B] border-white/15 text-[#ECEBF4] shadow-xl'
          }`}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <span className="font-medium text-[#D4A359]">
              {source ? source.title : 'Verified Primary Source'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close citation"
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {source && (
            <p className="opacity-80 mb-2">
              {source.author}
              {source.translator ? ` · Trans. ${source.translator}` : ''}
              {source.publisher ? ` · ${source.publisher}, ${source.year}` : ''}
            </p>
          )}
          <p className="italic opacity-90">“{excerpt}”</p>
          {source && (
            <p className="mt-2 font-mono-tabular opacity-70">
              Source level: {SOURCE_LEVEL_LABELS[source.level]} · {source.license}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
