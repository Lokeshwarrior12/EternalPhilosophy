import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  ExternalLink,
  GitCompare,
  Moon,
  Network,
  Sun,
} from 'lucide-react';
import type { ThinkerArchivePayload } from '../../lib/api';
import type { ImageDiscoveryResult, ThinkerWorkCategory, ThinkerWorkItem } from '../../shared/types';
import { normalizeBookSlug } from '../../shared/bookStudioLogic';
import { getWorkCategoryLabel } from '../../data/thinkerProfiles';
import {
  EvidenceMetadataStrip,
  SensitivityNotice,
  formatAttributionConfidence,
} from '../CredibilityMeta';
import { VisualMuseumGallery } from '../media/VisualMuseumGallery';
import { TopicExplorerSection } from './TopicExplorerSection';

interface ThinkerProfileViewProps {
  data: ThinkerArchivePayload;
  isBookmarked: boolean;
  existingNote?: string;
  lightMode: boolean;
  onToggleLightMode: () => void;
  onToggleBookmark: (slug: string, title: string, type: string) => Promise<void>;
  onSaveNote: (slug: string, title: string, content: string) => Promise<void>;
  onNavigate: (path: string) => void;
}

const ARCHIVE_SECTIONS = [
  { id: 'sec-overview', label: 'Overview' },
  { id: 'sec-visual-archive', label: 'Portraits & Manuscripts' },
  { id: 'sec-biography', label: 'Biography' },
  { id: 'sec-philosophy', label: 'Philosophy & Ideology' },
  { id: 'sec-works', label: 'Books & Writings' },
  { id: 'sec-theories', label: 'Theories & Contributions' },
  { id: 'sec-timeline', label: 'Timeline' },
  { id: 'sec-connections', label: 'Influences & Connections' },
  { id: 'sec-quotes', label: 'Quotes' },
  { id: 'sec-legacy', label: 'Criticism & Legacy' },
  { id: 'sec-explore', label: 'Explore Further' },
];

function ScholarPortraitMedallion({
  fullName,
  shortName,
  eraLabel,
  nativeTitle,
  lightMode,
}: {
  fullName: string;
  shortName: string;
  eraLabel: string;
  nativeTitle?: string;
  lightMode: boolean;
}) {
  const parts = fullName.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s]/g, '').trim().split(/\s+/);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : fullName.slice(0, 2).toUpperCase();

  const yearsMatch = eraLabel.match(/\b\d{3,4}\b/g);
  const concisePeriod =
    yearsMatch && yearsMatch.length >= 2
      ? `${yearsMatch[0]} – ${yearsMatch[yearsMatch.length - 1]}`
      : eraLabel.length <= 22
        ? eraLabel
        : eraLabel.split('(')[0].trim().slice(0, 22);

  const ringStroke = lightMode ? '#8A5A19' : '#E3B55B';
  const bgFill = lightMode ? '#EFE8D8' : '#0B0E1E';
  const textFill = lightMode ? '#1C1917' : '#ECEBF4';
  const subFill = lightMode ? '#57534E' : '#9DA2BE';

  return (
    <svg
      viewBox="0 0 180 180"
      className="w-36 h-36 sm:w-44 sm:h-44 shrink-0"
      role="img"
      aria-label={`Archival medallion portrait for ${fullName}`}
    >
      <circle cx="90" cy="90" r="84" fill={bgFill} stroke={ringStroke} strokeWidth="1.5" />
      <circle cx="90" cy="90" r="74" fill="none" stroke={ringStroke} strokeOpacity="0.45" strokeDasharray="3 4" />
      <circle cx="90" cy="90" r="56" fill="none" stroke={ringStroke} strokeOpacity="0.3" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 90 + Math.cos(rad) * 74;
        const y1 = 90 + Math.sin(rad) * 74;
        const x2 = 90 + Math.cos(rad) * 81;
        const y2 = 90 + Math.sin(rad) * 81;
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={ringStroke}
            strokeWidth="1.4"
            strokeOpacity="0.7"
          />
        );
      })}
      <text
        x="90"
        y={nativeTitle ? '82' : '92'}
        textAnchor="middle"
        fontFamily="serif"
        fontSize="36"
        fontWeight="600"
        fill={textFill}
      >
        {initials}
      </text>
      {nativeTitle && (
        <text x="90" y="104" textAnchor="middle" fontSize="10.5" fill={ringStroke}>
          {nativeTitle.length <= 20 ? nativeTitle : shortName}
        </text>
      )}
      <text x="90" y="128" textAnchor="middle" fontSize="9.5" fill={subFill}>
        {concisePeriod}
      </text>
    </svg>
  );
}

function ConnectionsGraphSvg({
  centerName,
  influences,
  influenced,
  similar,
  opposing,
  lightMode,
  onSelect,
}: {
  centerName: string;
  influences: { name: string; slug?: string }[];
  influenced: { name: string; slug?: string }[];
  similar: { name: string; slug?: string }[];
  opposing: { name: string; slug?: string }[];
  lightMode: boolean;
  onSelect: (name: string, slug?: string) => void;
}) {
  const rawNodes = [
    ...influences.slice(0, 3).map((n) => ({ ...n, kind: 'Influenced by', color: '#E3B55B' })),
    ...influenced.slice(0, 2).map((n) => ({ ...n, kind: 'Influenced', color: '#4EA89B' })),
    ...similar.slice(0, 2).map((n) => ({ ...n, kind: 'Parallel', color: '#60A5FA' })),
    ...opposing.slice(0, 2).map((n) => ({ ...n, kind: 'Critiqued / Opposes', color: '#E07A5F' })),
  ];
  const seenNames = new Set<string>();
  const ringNodes = rawNodes.filter((n) => {
    const key = n.name.toLowerCase().trim();
    if (seenNames.has(key)) return false;
    seenNames.add(key);
    return true;
  });

  const width = 680;
  const height = 310;
  const cx = width / 2;
  const cy = height / 2;

  const nodeBg = lightMode ? '#FBF9F5' : '#0B0E1D';
  const textCol = lightMode ? '#1C1917' : '#ECEBF4';
  const mutedCol = lightMode ? '#57534E' : '#9DA2BE';

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[680px] mx-auto h-auto"
        role="img"
        aria-label={`Intellectual influences and connections graph for ${centerName}`}
      >
        {ringNodes.map((node, idx) => {
          const angle = (idx / Math.max(1, ringNodes.length)) * Math.PI * 2 - Math.PI / 2;
          const nx = cx + Math.cos(angle) * 225;
          const ny = cy + Math.sin(angle) * 108;
          return (
            <g key={`${node.name}-${idx}`}>
              <line
                x1={cx}
                y1={cy}
                x2={nx}
                y2={ny}
                stroke={node.color}
                strokeOpacity={0.55}
                strokeWidth={1.6}
                strokeDasharray={node.kind === 'Critiqued / Opposes' ? '4 3' : undefined}
              />
              <g
                onClick={() => onSelect(node.name, node.slug)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={nx - 76}
                  y={ny - 20}
                  width={152}
                  height={40}
                  rx={10}
                  fill={nodeBg}
                  stroke={node.color}
                  strokeWidth={1.3}
                />
                <text x={nx} y={ny - 2} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={textCol}>
                  {node.name.length > 21 ? `${node.name.slice(0, 20)}…` : node.name}
                </text>
                <text x={nx} y={ny + 11} textAnchor="middle" fontSize={8.5} fill={node.color}>
                  {node.kind}
                </text>
              </g>
            </g>
          );
        })}

        <rect
          x={cx - 88}
          y={cy - 25}
          width={176}
          height={50}
          rx={14}
          fill={nodeBg}
          stroke={lightMode ? '#8A5A19' : '#E3B55B'}
          strokeWidth={2}
        />
        <text x={cx} y={cy - 1} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={textCol}>
          {centerName.length > 24 ? `${centerName.slice(0, 23)}…` : centerName}
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize={8.5} fill={mutedCol}>
          Click any node to explore
        </text>
      </svg>
    </div>
  );
}

export function ThinkerProfileView({
  data,
  isBookmarked,
  existingNote = '',
  lightMode,
  onToggleLightMode,
  onToggleBookmark,
  onSaveNote,
  onNavigate,
}: ThinkerProfileViewProps) {
  const { object, region, quotes, archive } = data;
  const [philosophyLevel, setPhilosophyLevel] = useState<'simple' | 'advanced'>('simple');
  const [workFilter, setWorkFilter] = useState<ThinkerWorkCategory | 'all'>('all');
  const [noteText, setNoteText] = useState(existingNote);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');
  const [portraitUrl, setPortraitUrl] = useState<string | null>(null);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const handleMediaLoaded = (res: ImageDiscoveryResult) => {
    if (res.primaryPortraitUrl) {
      setPortraitUrl(res.primaryPortraitUrl);
      setPortraitFailed(false);
    }
  };

  const workCategories = useMemo(() => {
    const cats = Array.from(new Set(archive.works.map((w) => w.category)));
    return cats;
  }, [archive.works]);

  const filteredWorks = useMemo(() => {
    if (workFilter === 'all') return archive.works;
    return archive.works.filter((w) => w.category === workFilter);
  }, [archive.works, workFilter]);

  const pageShell = lightMode ? 'bg-[#FBF9F5] text-[#1C1917]' : 'bg-[#080912] text-[#ECEBF4]';
  const mutedText = lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]';
  const bodyText = lightMode ? 'text-[#292524]' : 'text-[#D6D9EC]';
  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const cardBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const innerBg = lightMode ? 'bg-[#FBF9F5]' : 'bg-[#080912]/80';
  const headingCol = lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]';
  const accentText = lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]';
  const activeBtn = lightMode
    ? 'bg-[#8A5A19] text-[#FBF9F5] border-[#8A5A19] font-semibold'
    : 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold';
  const idleBtn = lightMode
    ? 'bg-[#FBF9F5] text-[#44403C] border-[#DFD8CA] hover:border-[#8A5A19]'
    : 'bg-[#080912] text-[#C6CBE0] border-white/12 hover:border-[#E3B55B]/60';

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navigateEntity = (name: string, slug?: string) => {
    if (slug) onNavigate(`/objects/${slug}`);
    else onNavigate(`/explore/topic?q=${encodeURIComponent(name)}`);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await onSaveNote(object.slug, object.title, noteText.trim());
    setNoteSavedMsg('Saved to your notes');
    setTimeout(() => setNoteSavedMsg(''), 2500);
  };

  const authorshipBadge = (status: ThinkerWorkItem['authorshipStatus']) => {
    const map: Record<ThinkerWorkItem['authorshipStatus'], string> = {
      original: 'Original Authentic Work',
      compilation: 'Posthumous Compilation (Note Editorial Context)',
      attributed: 'Traditionally Attributed',
      translation: 'Commentary / Translation',
      disputed: 'Disputed Authorship',
    };
    return map[status];
  };

  return (
    <div className={`${pageShell} transition-colors duration-200 py-10`}>
      <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/thinkers')}
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedText} hover:underline cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Thinkers Directory</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleLightMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md transition-colors cursor-pointer ${borderCol} ${mutedText}`}
            >
              {lightMode ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cosmos Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Archival Ivory Reading Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(object.slug, object.title, object.type)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md transition-colors cursor-pointer ${
                isBookmarked ? activeBtn : `${borderCol} ${mutedText}`
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/graph?center=${object.slug}`)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md ${borderCol} ${mutedText} cursor-pointer`}
            >
              <Network className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D Graph</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(`/compare?ids=${object.slug},adi-shankara`)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-md ${borderCol} ${mutedText} cursor-pointer`}
            >
              <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compare</span>
            </button>
          </div>
        </div>

        {/* Section Jump Nav */}
        <nav
          aria-label="Thinker Archive Sections"
          className={`flex items-center gap-1.5 overflow-x-auto pb-2 border-b ${borderCol}`}
        >
          {ARCHIVE_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className={`px-3 py-1.5 rounded-full text-xs border whitespace-nowrap shrink-0 cursor-pointer ${idleBtn}`}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        {/* 1. OVERVIEW HEADER */}
        <header
          id="sec-overview"
          className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} flex flex-col md:flex-row gap-7 items-start`}
        >
          {portraitUrl && !portraitFailed ? (
            <div className="shrink-0 space-y-1.5">
              <img
                src={portraitUrl}
                alt={`Historical portrait of ${archive.fullName}`}
                onError={() => setPortraitFailed(true)}
                className={`w-36 h-44 sm:w-44 sm:h-52 rounded-xl object-cover border ${borderCol}`}
              />
              <p className={`text-[11px] text-center ${mutedText}`}>Archival Portrait</p>
            </div>
          ) : (
            <ScholarPortraitMedallion
              fullName={archive.fullName}
              shortName={object.title}
              eraLabel={archive.birthDeathLabel}
              nativeTitle={object.titleNative}
              lightMode={lightMode}
            />
          )}

          <div className="flex-1 space-y-4">
            <div className={`text-xs flex flex-wrap items-center gap-2 ${mutedText}`}>
              <span className={`font-semibold uppercase tracking-wider ${accentText}`}>
                Complete Intellectual Archive
              </span>
              <span aria-hidden="true">·</span>
              <span>{archive.era}</span>
              <span aria-hidden="true">·</span>
              <span>{region?.name ?? archive.nationalityOrCulture}</span>
            </div>

            <div>
              <h1 className={`font-serif-display text-4xl sm:text-5xl font-semibold tracking-tight ${headingCol}`}>
                {archive.fullName}
              </h1>
              {archive.alternativeNames.length > 0 && (
                <p className={`text-xs mt-1.5 ${mutedText}`}>
                  Also known as: {archive.alternativeNames.join(' · ')}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className={`p-3 rounded-lg border ${borderCol} ${innerBg}`}>
                <span className={`font-semibold block ${accentText}`}>Lifespan & Period</span>
                <span className={bodyText}>{archive.birthDeathLabel}</span>
              </div>
              <div className={`p-3 rounded-lg border ${borderCol} ${innerBg}`}>
                <span className={`font-semibold block ${accentText}`}>Birthplace & Culture</span>
                <span className={bodyText}>{archive.birthplace} ({archive.nationalityOrCulture})</span>
              </div>
            </div>

            <p className={`text-base leading-relaxed ${bodyText}`}>{archive.centralPhilosophy}</p>

            <div className="flex flex-wrap gap-1.5">
              {archive.schoolsAndIdeologies.map((s) => (
                <span
                  key={s}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] border ${borderCol} ${innerBg} ${accentText}`}
                >
                  {s}
                </span>
              ))}
            </div>

            <EvidenceMetadataStrip
              claimType={object.claimType}
              evidenceStatus={object.evidenceStatus}
              sourceLevel={object.sourceLevel}
              preservation={object.preservation}
              lastReviewedAt={object.lastReviewedAt}
              reviewer={object.reviewer}
              lightMode={lightMode}
            />

            <SensitivityNotice
              sensitivity={object.sensitivity}
              communityNote={object.communityAttributionNote}
              medicalNotice={object.body.medicalNotice}
              lightMode={lightMode}
            />

            {archive.archiveNotice && (
              <div className={`p-3 rounded-lg border text-xs ${borderCol} ${innerBg} ${mutedText}`}>
                <strong className={accentText}>Editorial Preservation Notice: </strong>
                {archive.archiveNotice}
              </div>
            )}
          </div>
        </header>

        {/* 1B. HISTORICAL PORTRAITS, MANUSCRIPTS & VISUAL ARCHIVE */}
        <div id="sec-visual-archive">
          <VisualMuseumGallery
            query={archive.fullName}
            entityType="thinker"
            lightMode={lightMode}
            sectionTitle="01B. Historical Portraits, Manuscripts & Visual Archive"
            onMediaLoaded={handleMediaLoaded}
          />
        </div>

        {/* 2. BIOGRAPHY & LIFE HISTORY */}
        <section id="sec-biography" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-5`}>
          <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
            02. Biography & Life History
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1.5`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Early Life & Background
              </h3>
              <p className={`text-sm leading-relaxed ${bodyText}`}>{archive.familyAndEarlyLife}</p>
            </div>
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1.5`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Education & Intellectual Formation
              </h3>
              <p className={`text-sm leading-relaxed ${bodyText}`}>{archive.education}</p>
            </div>
          </div>

          <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1.5`}>
            <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
              Historical & Cultural Context
            </h3>
            <p className={`text-sm leading-relaxed ${bodyText}`}>{archive.historicalContext}</p>
          </div>

          <div className="space-y-2">
            <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
              Major Life Turning Points
            </h3>
            <ul className={`list-disc pl-5 space-y-1.5 text-sm leading-relaxed ${bodyText}`}>
              {archive.majorLifeEvents.map((ev, i) => (
                <li key={i}>{ev}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. PHILOSOPHY & IDEOLOGY (with Simple / Advanced toggle) */}
        <section id="sec-philosophy" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
              03. Philosophy, Ideology & Worldview
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPhilosophyLevel('simple')}
                aria-pressed={philosophyLevel === 'simple'}
                className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                  philosophyLevel === 'simple' ? activeBtn : idleBtn
                }`}
              >
                Simple Explanation
              </button>
              <button
                type="button"
                onClick={() => setPhilosophyLevel('advanced')}
                aria-pressed={philosophyLevel === 'advanced'}
                className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                  philosophyLevel === 'advanced' ? activeBtn : idleBtn
                }`}
              >
                Advanced Scholarly Depth
              </button>
            </div>
          </div>

          <div className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
            <p className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
              {philosophyLevel === 'simple' ? 'Accessible Synthesis' : 'Technical & Philosophical Exposition'}
            </p>
            <p className={`text-base leading-relaxed ${bodyText}`}>
              {philosophyLevel === 'simple'
                ? archive.simplePhilosophyExplanation
                : archive.advancedPhilosophyExplanation}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Existence & Purpose', body: archive.existenceView },
              { title: 'Reality & Consciousness', body: archive.realityAndConsciousnessView },
              { title: 'Knowledge & Morality', body: archive.knowledgeAndMoralityView },
              { title: 'Religion & Spirituality', body: archive.religiousSpiritualView },
              { title: 'Politics & Society', body: archive.politicalSocialView },
              { title: 'What Makes Them Distinct', body: archive.distinctiveness },
            ].map((item) => (
              <div key={item.title} className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1.5`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                  {item.title}
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>{item.body}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText} mb-2`}>
              Core Philosophical Commitments
            </h3>
            <ul className={`list-disc pl-5 space-y-1.5 text-sm leading-relaxed ${bodyText}`}>
              {archive.coreBeliefs.map((cb, idx) => (
                <li key={idx}>{cb}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. BOOKS, WRITINGS & COMPLETE BIBLIOGRAPHY */}
        <section id="sec-works" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
                04. Books, Writings & Complete Bibliography
              </h2>
              <p className={`text-xs mt-1 ${mutedText}`}>
                Verified original works separated clearly from posthumous compilations or traditional attributions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setWorkFilter('all')}
                className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                  workFilter === 'all' ? activeBtn : idleBtn
                }`}
              >
                All Works ({archive.works.length})
              </button>
              {workCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setWorkFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                    workFilter === cat ? activeBtn : idleBtn
                  }`}
                >
                  {getWorkCategoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredWorks.map((work) => (
              <div key={work.id} className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-[11px] font-mono-tabular font-semibold ${accentText}`}>
                    {getWorkCategoryLabel(work.category)} · {work.dateLabel}
                  </span>
                  <span className={`text-[10px] font-mono-tabular px-2 py-0.5 rounded border ${borderCol} ${mutedText}`}>
                    {work.difficulty}
                  </span>
                </div>

                <div>
                  <h3 className={`font-serif-display text-xl font-semibold ${headingCol}`}>
                    {work.title}
                  </h3>
                  {work.originalTitle && (
                    <p className={`text-xs italic ${mutedText}`}>
                      {work.originalTitle} ({work.originalLanguage})
                    </p>
                  )}
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>{work.description}</p>

                <div className="space-y-1">
                  <span className={`text-[11px] font-semibold ${accentText}`}>Main Ideas:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {work.mainIdeas.map((idea) => (
                      <span
                        key={idea}
                        className={`text-[11px] px-2 py-0.5 rounded border ${borderCol} ${mutedText}`}
                      >
                        {idea}
                      </span>
                    ))}
                  </div>
                </div>

                <p className={`text-xs ${mutedText}`}>
                  <strong className={bodyText}>Why it matters: </strong>
                  {work.whyItMatters}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
                  <span className={`text-[10px] font-mono-tabular ${mutedText}`}>
                    {authorshipBadge(work.authorshipStatus)}
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          `/books/${normalizeBookSlug(work.title)}?title=${encodeURIComponent(
                            work.title
                          )}&author=${encodeURIComponent(archive.fullName)}`
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${activeBtn}`}
                    >
                      <BookOpen className="w-3 h-3" aria-hidden="true" />
                      <span>Open Visual Book Studio</span>
                    </button>
                    {work.readingUrl && (
                      <a
                        href={work.readingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${accentText}`}
                      >
                        <span>{work.readingSourceLabel || 'Read Edition'}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. THEORIES, DISCOVERIES & CONTRIBUTIONS */}
        <section id="sec-theories" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-5`}>
          <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
            05. Theories, Concepts & Major Contributions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {archive.theories.map((th) => (
              <div key={th.id} className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className={`font-serif-display text-xl font-semibold ${headingCol}`}>{th.name}</h3>
                  <span className={`text-[10px] font-mono-tabular px-2 py-0.5 rounded border shrink-0 ${borderCol} ${accentText}`}>
                    {th.epistemicStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className={`text-sm leading-relaxed ${bodyText}`}>{th.summary}</p>
                <p className={`text-xs ${mutedText}`}>
                  <strong className={bodyText}>Origin: </strong>{th.origin}
                </p>
                <p className={`text-xs ${mutedText}`}>
                  <strong className={bodyText}>Importance: </strong>{th.importance}
                </p>
                <p className={`text-xs ${mutedText}`}>
                  <strong className={bodyText}>Supporting & Opposing Views: </strong>
                  {th.supportingViews} {th.opposingViews}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. TIMELINE OF LIFE & INTELLECTUAL EVOLUTION */}
        <section id="sec-timeline" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-5`}>
          <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
            06. Chronological Timeline
          </h2>
          <div className="space-y-3">
            {archive.timeline.map((ev) => (
              <div
                key={ev.id}
                className={`p-4 rounded-xl border ${borderCol} ${innerBg} flex flex-col sm:flex-row sm:items-start gap-3`}
              >
                <span className={`font-mono-tabular text-xs font-semibold min-w-[110px] shrink-0 ${accentText}`}>
                  {ev.yearLabel}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm font-semibold ${headingCol}`}>{ev.title}</h3>
                    <span className={`text-[10px] font-mono-tabular px-2 py-0.5 rounded border ${borderCol} ${mutedText}`}>
                      {ev.phase.replace(/_/g, ' ')}
                    </span>
                    {ev.linkedWork && (
                      <span className={`text-[10px] font-mono-tabular ${accentText}`}>
                        Work: {ev.linkedWork}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>{ev.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. INFLUENCES, CONNECTIONS & INTELLECTUAL NETWORK */}
        <section id="sec-connections" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-6`}>
          <div>
            <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
              07. Influences, Lineage & Intellectual Network
            </h2>
            <p className={`text-xs mt-1 ${mutedText}`}>
              Click any connected philosopher or interlocutor node below to open their profile or explore them live.
            </p>
          </div>

          <div className={`p-4 rounded-xl border ${borderCol} ${innerBg}`}>
            <ConnectionsGraphSvg
              centerName={archive.fullName}
              influences={archive.mentorsAndInfluences}
              influenced={archive.influencedPeople}
              similar={archive.similarThinkers}
              opposing={archive.opposingThinkers}
              lightMode={lightMode}
              onSelect={navigateEntity}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Mentors & Predecessors Who Influenced Them
              </h3>
              <ul className="space-y-2">
                {archive.mentorsAndInfluences.map((m) => (
                  <li key={m.name} className="text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={() => navigateEntity(m.name, m.slug)}
                      className={`font-semibold hover:underline cursor-pointer ${headingCol}`}
                    >
                      {m.name}
                    </button>
                    <p className={`text-xs ${mutedText}`}>{m.note}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Later Thinkers & Movements Shaped
              </h3>
              <ul className="space-y-2">
                {archive.influencedPeople.map((p) => (
                  <li key={p.name} className="text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={() => navigateEntity(p.name, p.slug)}
                      className={`font-semibold hover:underline cursor-pointer ${headingCol}`}
                    >
                      {p.name}
                    </button>
                    <p className={`text-xs ${mutedText}`}>{p.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. VERIFIED QUOTES */}
        <section id="sec-quotes" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-4`}>
          <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
            08. Verified Quotes & Primary Excerpts
          </h2>
          {quotes.length === 0 ? (
            <p className={`text-sm ${mutedText}`}>
              No unverified quotes are displayed. Consult the verified primary-source links in Explore Further for critical editions.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quotes.map((q) => (
                <div key={q.id} className={`p-5 rounded-xl border ${borderCol} ${innerBg} space-y-2.5`}>
                  {q.originalText !== q.translation && (
                    <p className={`text-sm italic ${mutedText}`}>{q.originalText}</p>
                  )}
                  {q.transliteration && (
                    <p className={`text-xs italic ${mutedText}`}>{q.transliteration}</p>
                  )}
                  <p className={`font-serif-display italic text-lg leading-relaxed ${headingCol}`}>
                    “{q.translation}”
                  </p>
                  <p className={`text-xs ${accentText}`}>
                    {q.sourceLocation} · {formatAttributionConfidence(q.attributionConfidence)}
                  </p>
                  <p className={`text-xs ${mutedText}`}>{q.context}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 9. CRITICISM, CONTROVERSIES & LEGACY */}
        <section id="sec-legacy" className={`p-6 sm:p-8 rounded-2xl border ${borderCol} ${cardBg} space-y-6`}>
          <h2 className={`font-serif-display text-3xl font-semibold ${headingCol}`}>
            09. Criticism, Controversies & Contemporary Legacy
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Science & Mind', text: archive.societalImpact.science },
              { label: 'Religion & Theology', text: archive.societalImpact.religion },
              { label: 'Politics & Ethics', text: archive.societalImpact.politics },
              { label: 'Literature & Culture', text: archive.societalImpact.literature },
            ].map((imp) => (
              <div key={imp.label} className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1`}>
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                  Impact on {imp.label}
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>{imp.text}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Major Philosophical Criticisms
              </h3>
              <ul className={`list-disc pl-5 space-y-1.5 text-xs sm:text-sm ${bodyText}`}>
                {archive.majorCriticisms.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-2`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Controversies & Historical Limits
              </h3>
              <ul className={`list-disc pl-5 space-y-1.5 text-xs sm:text-sm ${bodyText}`}>
                {archive.controversies.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
              <p className={`text-xs pt-1 ${mutedText}`}>
                <strong className={bodyText}>Historically limited: </strong>
                {archive.historicallyLimited}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Modern Scholarly Assessment
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                {archive.modernScholarlyInterpretation}
              </p>
            </div>
            <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1`}>
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${accentText}`}>
                Why Still Relevant Today
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${bodyText}`}>
                {archive.stillRelevantToday}
              </p>
            </div>
          </div>
        </section>

        {/* Personal Study Note */}
        <form onSubmit={handleSaveNote} className={`p-5 rounded-xl border ${borderCol} ${cardBg} space-y-3`}>
          <label htmlFor="thinker-note-textarea" className={`block text-xs font-semibold ${accentText}`}>
            Personal Study Note on {archive.fullName}
          </label>
          <textarea
            id="thinker-note-textarea"
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Record textual references, cross-tradition notes, or open questions..."
            className={`w-full rounded-lg border p-3 text-xs leading-relaxed focus:outline-none ${innerBg} ${borderCol}`}
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] cursor-pointer"
            >
              Save Note
            </button>
            {noteSavedMsg && (
              <span className="inline-flex items-center gap-1 text-xs text-[#4EA89B]">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{noteSavedMsg}</span>
              </span>
            )}
          </div>
        </form>

        {/* 10. EXPLORE FURTHER (AI Topic Explorer + Verified Internet Resources A-E) */}
        <div id="sec-explore">
          <TopicExplorerSection
            topic={archive.fullName}
            slug={object.slug}
            lightMode={lightMode}
            onNavigate={onNavigate}
          />
        </div>
      </article>
    </div>
  );
}
