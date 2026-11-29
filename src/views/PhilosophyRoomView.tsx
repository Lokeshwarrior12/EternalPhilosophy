import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Eye,
  EyeOff,
  Gamepad2,
  Landmark,
  Layers,
  MessageSquare,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  BUFFET_CATEGORIES,
  PHILOSOPHY_ROOM_COLLECTIONS,
  PHILOSOPHY_ROOM_TOPICS,
} from '../data/philosophyRoomCatalog';
import { PALACE_ENVIRONMENTS, THINKER_ARCHETYPES } from '../data/royalCourtData';
import {
  filterRoomTopics,
  pickPhilosophyRoomRandomTopic,
} from '../shared/universeUpgradeLogic';
import { courtAmbientAudio } from '../components/royal-court/courtAudio';
import { ThinkerDialoguePanel } from '../components/royal-court/ThinkerDialoguePanel';
import { CouncilAndDebatePanel } from '../components/royal-court/CouncilAndDebatePanel';
import { IntellectualGamesHub } from '../components/royal-court/IntellectualGamesHub';
import { SovereignThroneAndAssetsPanel } from '../components/royal-court/SovereignThroneAndAssetsPanel';
import type {
  BuffetCategoryId,
  ConversationMessage,
  Debate,
  PalaceThemeId,
  PhilosophyRoomTopic,
  RoyalCourtUserProfile,
  ThinkerArchetypeId,
  UserDecision,
} from '../shared/types';

const RoyalCourtEnvironment = lazy(
  () => import('../components/three/RoyalCourtEnvironment')
);

interface PhilosophyRoomViewProps {
  onNavigate: (path: string) => void;
}

type ChamberTab = 'seat' | 'council' | 'games' | 'throne' | 'buffet';

const INITIAL_PROFILE: RoyalCourtUserProfile = {
  royalTitle: 'Sovereign Seeker',
  sovereignName: 'Monarch of Inquiry',
  preferredPalaceTheme: 'vijayanagara',
  favoriteThinkers: ['architect', 'questioner', 'synthesizer'],
  preferredExplanationCounts: {},
  savedSessions: [],
  journalEntries: [],
  debateHistory: [],
  decisions: [],
  exploredQuestions: [],
  philosophyAnswers: {},
  achievements: ['Seat of the Sovereign Claimed'],
  gamesCompletedCount: 0,
};

export function PhilosophyRoomView({ onNavigate }: PhilosophyRoomViewProps) {
  // Royal Court state
  const [palaceTheme, setPalaceTheme] = useState<PalaceThemeId>('vijayanagara');
  const [royalProfile, setRoyalProfile] = useState<RoyalCourtUserProfile>(INITIAL_PROFILE);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [activeThinkerId, setActiveThinkerId] = useState<ThinkerArchetypeId>('architect');
  const [speakingThinkerIds, setSpeakingThinkerIds] = useState<ThinkerArchetypeId[]>([]);
  const [chamberTopic, setChamberTopic] = useState<string>('Consciousness & Reality');
  const [activeTab, setActiveTab] = useState<ChamberTab>('seat');
  const [cameraFocusMode, setCameraFocusMode] = useState<'overview' | 'throne' | ThinkerArchetypeId>('overview');
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hudHidden, setHudHidden] = useState(false);
  const [mode2D, setMode2D] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Preserved Philosophy Room Buffet & 8 Collections state
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);
  const [buffetCategory, setBuffetCategory] = useState<BuffetCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<PhilosophyRoomTopic | null>(
    PHILOSOPHY_ROOM_TOPICS[0]
  );

  useEffect(() => {
    let active = true;
    api
      .getRoyalCourtState()
      .then((res) => {
        if (!active) return;
        setRoyalProfile(res.royalProfile);
        setPalaceTheme(res.royalProfile.preferredPalaceTheme || 'vijayanagara');
        setAiConfigured(res.aiStatus.aiConfigured);
        setRoomError(null);
        if (!res.aiStatus.aiConfigured) setAiNotice(res.aiStatus.notice);
      })
      .catch((err) => {
        if (active) {
          setRoomError(
            err instanceof Error
              ? err.message
              : 'Royal Court chamber sync is unavailable right now.'
          );
        }
      });
    return () => {
      active = false;
      courtAmbientAudio.stop();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        setHudHidden((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeArchetype = useMemo(
    () => THINKER_ARCHETYPES.find((t) => t.id === activeThinkerId) ?? THINKER_ARCHETYPES[0],
    [activeThinkerId]
  );

  const activePalace = useMemo(
    () => PALACE_ENVIRONMENTS.find((p) => p.id === palaceTheme) ?? PALACE_ENVIRONMENTS[0],
    [palaceTheme]
  );

  const filteredTopics = useMemo(
    () =>
      filterRoomTopics(PHILOSOPHY_ROOM_TOPICS, {
        collectionId: activeCollectionId ?? 'all',
        buffetCategory,
        q: searchQuery,
      }),
    [activeCollectionId, buffetCategory, searchQuery]
  );

  const activeCollection = useMemo(
    () => PHILOSOPHY_ROOM_COLLECTIONS.find((c) => c.id === activeCollectionId) ?? null,
    [activeCollectionId]
  );

  const handleSelectThinker = (archetypeId: ThinkerArchetypeId) => {
    setActiveThinkerId(archetypeId);
    setCameraFocusMode(archetypeId);
    setSpeakingThinkerIds([archetypeId]);
    setActiveTab('seat');
    if (audioEnabled) {
      const arch = THINKER_ARCHETYPES.find((a) => a.id === archetypeId);
      courtAmbientAudio.playSeatChime(arch?.voicePitch ?? 1);
    }
  };

  const handleSelectThrone = () => {
    setCameraFocusMode('throne');
    setSpeakingThinkerIds([]);
    setActiveTab('throne');
    if (audioEnabled) courtAmbientAudio.playSeatChime(0.8);
  };

  const handleResetCamera = () => {
    setCameraFocusMode('overview');
    setSpeakingThinkerIds([]);
    setCameraResetNonce((n) => n + 1);
  };

  const handleToggleAudio = () => {
    const next = courtAmbientAudio.toggle();
    setAudioEnabled(next);
  };

  const handleSelectPalaceTheme = async (themeId: PalaceThemeId) => {
    setPalaceTheme(themeId);
    try {
      const res = await api.updateRoyalProfile({ preferredPalaceTheme: themeId });
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore offline error
    }
  };

  const handleToggleFavoriteThinker = async (id: ThinkerArchetypeId) => {
    try {
      const res = await api.updateRoyalProfile({ toggleFavoriteThinker: id });
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore
    }
  };

  const handleSaveSession = async (
    messages: ConversationMessage[],
    participants: ThinkerArchetypeId[],
    sessionTopic?: string
  ) => {
    const now = new Date().toISOString();
    try {
      const res = await api.saveRoyalSession({
        id: `sess-${Date.now()}`,
        title: `${sessionTopic || chamberTopic} · Royal Council`,
        topic: sessionTopic || chamberTopic,
        palaceTheme,
        participantIds: participants,
        messages,
        aiStatus: aiConfigured ? 'configured' : 'unconfigured',
        createdAt: now,
        updatedAt: now,
      });
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore
    }
  };

  const handleSaveDebate = async (debate: Debate) => {
    try {
      const res = await api.saveRoyalDebate(debate);
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore
    }
  };

  const handleRecordDecision = async (
    decision: Omit<UserDecision, 'id' | 'recordedAt'>,
    preferredThinker?: ThinkerArchetypeId
  ) => {
    try {
      const res = await api.updateRoyalProfile({
        recordDecision: decision,
        incrementPreferredThinker: preferredThinker,
        incrementGamesCompleted: true,
      });
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore
    }
  };

  const handleSavePhilosophyMap = async (answers: Record<string, number>) => {
    try {
      const res = await api.updateRoyalProfile({
        philosophyAnswers: answers,
        incrementGamesCompleted: true,
      });
      setRoyalProfile(res.royalProfile);
    } catch {
      // ignore
    }
  };

  const handleSelectCollection = (collectionId: string) => {
    setActiveCollectionId(collectionId);
    setBuffetCategory('all');
    const firstTopic = PHILOSOPHY_ROOM_TOPICS.find((t) => t.collectionId === collectionId);
    if (firstTopic) {
      setSelectedTopic(firstTopic);
      setChamberTopic(firstTopic.title);
    }
  };

  const handleRandomDiscovery = () => {
    const picked = pickPhilosophyRoomRandomTopic(
      PHILOSOPHY_ROOM_TOPICS,
      selectedTopic?.slug
    );
    if (picked) {
      setSelectedTopic(picked);
      setActiveCollectionId(picked.collectionId);
      setChamberTopic(picked.title);
      setActiveTab('buffet');
    }
  };

  const scrollToWorkspace = (tab: ChamberTab) => {
    setActiveTab(tab);
    document.getElementById('royal-court-workspace')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* SECTION 1 — CINEMATIC 3D ROYAL PALACE CHAMBER */}
      <section
        aria-label="3D Royal Court of Thinkers Palace Chamber"
        className="relative w-full h-[min(90svh,800px)] min-h-[580px] overflow-hidden border-b border-[var(--rule)]"
      >
        {!mode2D ? (
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg)] text-[var(--accent)] font-mono-tabular text-sm">
                Entering {activePalace.name}...
              </div>
            }
          >
            <RoyalCourtEnvironment
              palaceTheme={palaceTheme}
              activeThinkerId={activeThinkerId}
              speakingThinkerIds={speakingThinkerIds}
              sovereignTitle={royalProfile.royalTitle}
              cameraFocusMode={cameraFocusMode}
              cameraResetNonce={cameraResetNonce}
              onSelectThinker={handleSelectThinker}
              onSelectThrone={handleSelectThrone}
              onHoverLabelChange={setHoverLabel}
              onFallbackRequested={() => setMode2D(true)}
            />
          </Suspense>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(230,183,86,0.14),var(--bg)_72%)] flex flex-col items-center justify-center p-6 pt-24 overflow-y-auto">
            <div className="max-w-5xl w-full space-y-4">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSelectThrone}
                  className="px-6 py-3 bg-[var(--bg2)] border border-[var(--accent)] text-center cursor-pointer"
                >
                  <p className="ep-label text-[var(--accent)] flex items-center justify-center gap-1.5">
                    <Crown className="w-4 h-4" aria-hidden="true" />
                    <span>Central Royal Throne</span>
                  </p>
                  <p className="font-display text-xl text-[var(--ink)]">
                    {royalProfile.royalTitle} · {royalProfile.sovereignName}
                  </p>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {THINKER_ARCHETYPES.map((arch) => (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => handleSelectThinker(arch.id)}
                    className={`p-4 border text-left transition-colors cursor-pointer ${
                      activeThinkerId === arch.id
                        ? 'bg-[var(--bg2)] border-[var(--accent)]'
                        : 'bg-[var(--card-bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                    }`}
                  >
                    <p className="text-xs font-mono-tabular" style={{ color: arch.accentHex }}>
                      SEAT {arch.number} · {arch.historicalThinker.civilization.split('(')[0].trim()}
                    </p>
                    <p className="font-display text-lg text-[var(--ink)] mt-0.5">
                      {arch.historicalThinker.displayName}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-[var(--accent)] mt-0.5">
                      {arch.historicalThinker.dates}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-1">
                      {arch.archetypeName} · {arch.roleTitle}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Slim Top Chamber Plaque (never covers the Tree of Knowledge or civilizational banners) */}
        {!hudHidden && (
          <div className="pointer-events-none absolute top-[68px] left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3">
            {cameraFocusMode === 'overview' ? (
              <div className="pointer-events-auto w-full flex flex-wrap items-center justify-between gap-3 bg-[var(--card-bg)]/88 border border-[var(--rule)] px-4 py-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="ep-label text-[var(--accent)]">{activePalace.name}</span>
                  <h1 className="font-display text-lg sm:text-xl font-normal tracking-tight text-[var(--ink)]">
                    THE ROYAL COURT OF THINKERS
                  </h1>
                  <span className="hidden lg:inline text-xs text-[var(--muted)]">
                    · Click any of the 8 Thinker Seats or the central Royal Throne
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToWorkspace('council')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Convene 8-Seat Council</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToWorkspace('games')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg2)] text-[var(--ink)] border border-[var(--rule)] text-xs hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>8 Intellectual Games</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToWorkspace('buffet')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg2)] text-[var(--ink)] border border-[var(--rule)] text-xs hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-[var(--accent-2)]" aria-hidden="true" />
                    <span>Topic Buffet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/wisdom-tree')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--bg2)] text-[var(--ink)] border border-[var(--rule)] text-xs hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Wisdom Tree</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pointer-events-auto flex flex-wrap items-center gap-3 bg-[var(--card-bg)]/94 border border-[var(--rule)] px-4 py-2">
                <div>
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[var(--accent)]">
                    {cameraFocusMode === 'throne'
                      ? `${royalProfile.royalTitle} · Central Throne`
                      : `Seat ${activeArchetype.number} · ${activeArchetype.historicalThinker.civilization.split('(')[0].trim()}`}
                  </p>
                  <h1 className="font-display text-lg sm:text-xl text-[var(--ink)] leading-tight">
                    {cameraFocusMode === 'throne'
                      ? 'THE ROYAL COURT OF THINKERS'
                      : activeArchetype.historicalThinker.displayName}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--bg2)] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                  <span>Overview</span>
                </button>
              </div>
            )}

            {hoverLabel && (
              <div className="bg-[var(--card-bg)] border border-[var(--accent)]/60 px-4 py-2 text-xs font-mono-tabular text-[var(--ink)]">
                {hoverLabel}
              </div>
            )}
          </div>
        )}

        {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col items-center gap-2 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 bg-[var(--card-bg)]/95 border border-[var(--rule)] px-3 py-2 max-w-6xl">
            <button
              type="button"
              onClick={() => setHudHidden((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg2)] text-xs font-mono-tabular text-[var(--ink)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
              title="Toggle HUD (H)"
            >
              {hudHidden ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Show HUD (H)</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Hide HUD (H)</span>
                </>
              )}
            </button>

            {!hudHidden && (
              <>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg2)] text-xs font-mono-tabular text-[var(--ink)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Court Overview</span>
                </button>

                <button
                  type="button"
                  onClick={handleSelectThrone}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-tabular border cursor-pointer ${
                    cameraFocusMode === 'throne'
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
                  }`}
                >
                  <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Royal Throne</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode2D((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg2)] text-xs font-mono-tabular text-[var(--ink)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-2)]" aria-hidden="true" />
                  <span>{mode2D ? '3D Palace' : '2D Map'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg2)] text-xs font-mono-tabular text-[var(--ink)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                  title="Optional Court Resonance Audio"
                >
                  {audioEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Audio On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-[var(--muted)]" aria-hidden="true" />
                      <span>Audio Muted</span>
                    </>
                  )}
                </button>

                <label className="sr-only" htmlFor="dock-palace-select">
                  Select Palace Architecture
                </label>
                <select
                  id="dock-palace-select"
                  value={palaceTheme}
                  onChange={(e) => handleSelectPalaceTheme(e.target.value as PalaceThemeId)}
                  className="px-2.5 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--ink)] cursor-pointer"
                >
                  {PALACE_ENVIRONMENTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2 — ROYAL COURT WORKSPACE */}
      <section
        id="royal-court-workspace"
        aria-label="Royal Court Interactive Workspace"
        className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-8"
      >
        {roomError && (
          <div role="alert" className="p-4 border border-rose-500/40 bg-[var(--card-bg)] text-xs text-rose-300 flex items-center justify-between gap-4">
            <span>Chamber notice: {roomError}</span>
            <button
              type="button"
              onClick={() => setRoomError(null)}
              className="px-3 py-1 border border-rose-500/40 text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {!aiConfigured && aiNotice && (
          <div className="p-4 border border-amber-500/40 bg-[var(--card-bg)] text-xs text-amber-200 flex items-center justify-between gap-4">
            <span>{aiNotice}</span>
          </div>
        )}

        {/* Quick 8-Thinker Seat Selector Ribbon */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="ep-label text-[var(--accent)]">
              The Eight Permanent Thinker Seats
            </p>
            <span className="text-xs text-[var(--muted)]">
              Click any seat to focus camera & enter dialogue
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {THINKER_ARCHETYPES.map((arch) => {
              const selected = activeThinkerId === arch.id && activeTab === 'seat';
              const hist = arch.historicalThinker;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => handleSelectThinker(arch.id)}
                  className={`p-3 border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--bg2)] border-[var(--accent)]'
                      : 'bg-[var(--card-bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <p className="text-[11px] font-mono-tabular truncate" style={{ color: arch.accentHex }}>
                    {arch.number} · {hist.civilization.split('(')[0].trim()}
                  </p>
                  <p className="font-display text-[13px] text-[var(--ink)] leading-snug mt-0.5 min-h-[2.1rem]">
                    {hist.displayName.split(' (')[0]}
                  </p>
                  <p className="text-[11px] text-[var(--muted)] mt-1 truncate">
                    {arch.archetypeName.replace('The ', '')} · {hist.dates.split(' (')[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--rule)] pb-3" role="tablist">
          {[
            {
              id: 'seat' as ChamberTab,
              label: `Seat ${activeArchetype.number}: ${activeArchetype.historicalThinker.displayName.split(' (')[0]}`,
              icon: MessageSquare,
            },
            { id: 'council' as ChamberTab, label: '8-Seat Council & Debate', icon: Users },
            { id: 'games' as ChamberTab, label: 'Eight Intellectual Games', icon: Gamepad2 },
            { id: 'throne' as ChamberTab, label: 'Royal Throne, Worlds & Assets', icon: Landmark },
            { id: 'buffet' as ChamberTab, label: 'Topic Buffet (8 Collections)', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                    : 'bg-[var(--card-bg)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: INDIVIDUAL THINKER DIALOGUE (10 INTERACTION MODES) */}
        {activeTab === 'seat' && (
          <ThinkerDialoguePanel
            archetype={activeArchetype}
            topic={chamberTopic}
            onTopicChange={setChamberTopic}
            isFavorite={royalProfile.favoriteThinkers.includes(activeArchetype.id)}
            onToggleFavorite={handleToggleFavoriteThinker}
            onNavigate={onNavigate}
            onSaveSessionSnapshot={(msgs, parts) => handleSaveSession(msgs, parts)}
          />
        )}

        {/* TAB 2: FULL ROYAL COUNCIL + DUAL-SEAT DEBATE ARENA */}
        {activeTab === 'council' && (
          <CouncilAndDebatePanel
            topic={chamberTopic}
            onTopicChange={setChamberTopic}
            onHighlightSpeakers={setSpeakingThinkerIds}
            onSaveSession={(msgs, parts, top) => handleSaveSession(msgs, parts, top)}
            onSaveDebate={handleSaveDebate}
            onNavigate={onNavigate}
          />
        )}

        {/* TAB 3: EIGHT INTELLECTUAL GAMES & CHALLENGES */}
        {activeTab === 'games' && (
          <IntellectualGamesHub
            royalProfile={royalProfile}
            onJumpToDebateArena={() => setActiveTab('council')}
            onRecordDecision={handleRecordDecision}
            onSavePhilosophyMap={handleSavePhilosophyMap}
            onNavigate={onNavigate}
          />
        )}

        {/* TAB 4: ROYAL THRONE, ARCHITECTURAL THEMES & HISTORICAL ASSET LIBRARY */}
        {activeTab === 'throne' && (
          <SovereignThroneAndAssetsPanel
            royalProfile={royalProfile}
            activePalaceTheme={palaceTheme}
            onSelectPalaceTheme={handleSelectPalaceTheme}
            onUpdateTitle={async (royalTitle, sovereignName) => {
              const res = await api.updateRoyalProfile({ royalTitle, sovereignName });
              setRoyalProfile(res.royalProfile);
            }}
            onAddJournalEntry={async (entry) => {
              const res = await api.updateRoyalProfile({ addJournalEntry: entry });
              setRoyalProfile(res.royalProfile);
            }}
            onDeleteJournalEntry={async (id) => {
              const res = await api.updateRoyalProfile({ deleteJournalId: id });
              setRoyalProfile(res.royalProfile);
            }}
          />
        )}

        {/* TAB 5: PRESERVED PHILOSOPHY ROOM BUFFET & 8 TOPIC COLLECTIONS */}
        {activeTab === 'buffet' && (
          <div id="room-buffet-discovery" className="space-y-8">
            {(selectedTopic || activeCollection) && (
              <div className="bg-[var(--card-bg)] border border-[var(--accent)]/40 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="ep-label text-[var(--accent)]">
                        {activeCollection
                          ? `Collection ${activeCollection.code} · ${activeCollection.title}`
                          : 'Selected Room Topic'}
                      </span>
                      {selectedTopic && (
                        <span className="text-xs font-mono-tabular px-2.5 py-0.5 bg-[var(--bg2)] text-[var(--accent-2)] border border-[var(--accent-2)]/30">
                          {selectedTopic.connectedConceptsCount} connected concepts
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)] flex items-center gap-3">
                      {selectedTopic && (
                        <span style={{ color: selectedTopic.accentHex }}>
                          {selectedTopic.motifSymbol}
                        </span>
                      )}
                      <span>{selectedTopic?.title ?? activeCollection?.title}</span>
                    </h2>

                    <p className="text-base text-[var(--muted)] leading-relaxed">
                      {selectedTopic?.shortDescription ?? activeCollection?.description}
                    </p>

                    {selectedTopic && (
                      <p className="text-sm sm:text-base italic text-[var(--accent)]">
                        Central Question: “{selectedTopic.featuredQuestion}”
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {selectedTopic && (
                      <button
                        type="button"
                        onClick={() => {
                          setChamberTopic(selectedTopic.title);
                          setActiveTab('council');
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--bg2)] border border-[var(--accent)] text-sm font-medium text-[var(--accent)] cursor-pointer"
                      >
                        <Users className="w-4 h-4" aria-hidden="true" />
                        <span>Bring to Royal Council</span>
                      </button>
                    )}
                    {selectedTopic && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            `/explore/topic?q=${encodeURIComponent(selectedTopic.title)}`
                          )
                        }
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold hover:opacity-90 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>Explore Topic in Depth</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    {selectedTopic?.exploreSlug && (
                      <button
                        type="button"
                        onClick={() => onNavigate(`/objects/${selectedTopic.exploreSlug}`)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--bg2)] text-[var(--ink)] border border-[var(--rule)] text-sm hover:border-[var(--accent)] cursor-pointer"
                      >
                        <span>Open Archive Entry</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedTopic(null)}
                      aria-label="Close topic panel"
                      className="p-2.5 bg-[var(--bg2)] border border-[var(--rule)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {selectedTopic && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[var(--rule)]">
                    <div className="space-y-2.5">
                      <h3 className="ep-label text-[var(--muted)]">Related Thinkers</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedTopic.relatedThinkers.map((t) => (
                          <button
                            key={t.slug}
                            type="button"
                            onClick={() => onNavigate(`/thinkers/${t.slug}`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg2)] border border-[var(--rule)] text-sm text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                          >
                            <User className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                            <span>{t.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="ep-label text-[var(--muted)]">Foundational Books</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedTopic.relatedBooks.map((b) => (
                          <button
                            key={b.bookSlug}
                            type="button"
                            onClick={() =>
                              onNavigate(
                                `/books/${b.bookSlug}?title=${encodeURIComponent(b.title)}&author=${encodeURIComponent(b.author)}`
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--bg2)] border border-[var(--rule)] text-sm text-[var(--ink)] hover:border-[var(--accent-2)] cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[var(--accent-2)]" aria-hidden="true" />
                            <span>
                              {b.title} · <span className="text-[var(--muted)]">{b.author}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Buffet Topic Discovery Controls */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="ep-label text-[var(--accent)]">Buffet-Style Discovery</p>
                <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)]">
                  Choose Your Intellectual Universe
                </h2>
                <p className="text-base text-[var(--muted)]">
                  Browse across fundamental philosophy, questions of existence, Indian darśanas, Eastern wisdom, Greek thought, and modern debates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80">
                  <Search
                    className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter ideas, thinkers, or books..."
                    aria-label="Filter Philosophy Room topics"
                    className="w-full pl-10 pr-4 py-2.5 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRandomDiscovery}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--bg2)] border border-[var(--accent)]/45 text-sm font-medium text-[var(--accent)] hover:bg-[var(--card-bg)] cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  <span>Random Discovery</span>
                </button>
              </div>
            </div>

            {/* 8 Collection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PHILOSOPHY_ROOM_COLLECTIONS.map((col) => {
                const isActive = activeCollectionId === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() =>
                      isActive ? setActiveCollectionId(null) : handleSelectCollection(col.id)
                    }
                    className={`p-5 border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bg2)] border-[var(--accent)]'
                        : 'bg-[var(--card-bg)] border-[var(--rule)] hover:border-[var(--accent)]/55'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono-tabular text-[var(--accent)]">
                        COLLECTION {col.code}
                      </span>
                      <span className="text-2xl" style={{ color: col.accentHex }}>
                        {col.motifGlyph}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-normal text-[var(--ink)]">
                      {col.title}
                    </h3>
                    <p className="text-xs text-[var(--muted)] mt-1">{col.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {/* Buffet Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBuffetCategory('all')}
                className={`px-3.5 py-2 text-xs font-mono-tabular transition-colors cursor-pointer ${
                  buffetCategory === 'all'
                    ? 'bg-[var(--accent)] text-[var(--void)] font-semibold'
                    : 'bg-[var(--card-bg)] text-[var(--muted)] border border-[var(--rule)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                }`}
              >
                All Topics ({PHILOSOPHY_ROOM_TOPICS.length})
              </button>
              {BUFFET_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setBuffetCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-mono-tabular transition-colors cursor-pointer ${
                    buffetCategory === cat.id
                      ? 'bg-[var(--accent)] text-[var(--void)] font-semibold'
                      : 'bg-[var(--card-bg)] text-[var(--muted)] border border-[var(--rule)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Filtered Topic Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTopics.map((topic) => (
                <article
                  key={topic.slug}
                  className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 flex flex-col justify-between gap-4 hover:border-[var(--accent)]/50 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="text-xl font-semibold"
                        style={{ color: topic.accentHex }}
                        aria-hidden="true"
                      >
                        {topic.motifSymbol}
                      </span>
                      <span className="text-xs font-mono-tabular text-[var(--muted)]">
                        {topic.connectedConceptsCount} connected concepts
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-normal text-[var(--ink)]">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      {topic.shortDescription}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--rule)]">
                    <button
                      type="button"
                      onClick={() => {
                        setChamberTopic(topic.title);
                        setSelectedTopic(topic);
                        setActiveTab('seat');
                      }}
                      className="px-3 py-2 bg-[var(--bg2)] border border-[var(--rule)] text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      Ask Seat {activeArchetype.number}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/explore/topic?q=${encodeURIComponent(topic.title)}`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      <span>Explore Topic</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
