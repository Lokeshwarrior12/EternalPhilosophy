import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Eye,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { api } from '../../lib/api';
import { THINKER_ARCHETYPES } from '../../data/royalCourtData';
import { speakArchetypeLine, stopArchetypeSpeech } from './courtAudio';
import type {
  ConfidenceLevel,
  ConversationMessage,
  ThinkerArchetypeId,
  ThinkerArchetypeProfile,
  ThinkerInteractionMode,
} from '../../shared/types';

interface ThinkerDialoguePanelProps {
  archetype: ThinkerArchetypeProfile;
  topic: string;
  onTopicChange: (topic: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: ThinkerArchetypeId) => void;
  onNavigate: (path: string) => void;
  onSaveSessionSnapshot: (messages: ConversationMessage[], participants: ThinkerArchetypeId[]) => void;
}

const INTERACTION_MODES: { id: ThinkerInteractionMode; label: string }[] = [
  { id: 'ask', label: 'Ask Question' },
  { id: 'simple', label: 'Simple Explanation' },
  { id: 'advanced', label: 'Advanced Explanation' },
  { id: 'example', label: 'Ask for Example' },
  { id: 'analogy', label: 'Ask for Analogy' },
  { id: 'counterexample', label: 'Counterexample' },
  { id: 'diagram', label: 'Visual Diagram' },
  { id: 'challenge', label: 'Challenge View' },
  { id: 'followup', label: 'Follow-Up' },
  { id: 'invite', label: 'Invite Peer Seat' },
];

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  High: 'text-emerald-300 border-emerald-500/45 bg-emerald-950/35',
  Moderate: 'text-sky-300 border-sky-500/45 bg-sky-950/35',
  'Interpretive Reconstruction': 'text-amber-300 border-amber-500/45 bg-amber-950/35',
};

export function ThinkerDialoguePanel({
  archetype,
  topic,
  onTopicChange,
  isFavorite,
  onToggleFavorite,
  onNavigate,
  onSaveSessionSnapshot,
}: ThinkerDialoguePanelProps) {
  const [mode, setMode] = useState<ThinkerInteractionMode>('ask');
  const [promptInput, setPromptInput] = useState('');
  const [inviteTargetId, setInviteTargetId] = useState<ThinkerArchetypeId>('challenger');
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedTurn, setLastFailedTurn] = useState<{ mode: ThinkerInteractionMode; text: string } | null>(null);
  const [aiStatus, setAiStatus] = useState<'configured' | 'unconfigured' | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [showVisualSheet, setShowVisualSheet] = useState(false);

  const hist = archetype.historicalThinker;

  const sendTurn = async (
    customMode?: ThinkerInteractionMode,
    customPrompt?: string,
    isRetry = false
  ) => {
    const activeMode = customMode ?? mode;
    const text =
      (customPrompt ?? promptInput).trim() || `Address "${topic}" through ${activeMode} mode.`;
    setLoading(true);
    setErrorMsg(null);
    setLastFailedTurn(null);

    let nextHistory = messages;
    if (!isRetry) {
      const userMsg: ConversationMessage = {
        id: `user-${Date.now()}`,
        speaker: 'user',
        speakerLabel: 'Sovereign (You)',
        mode: activeMode,
        text,
        timestamp: new Date().toISOString(),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      if (!customPrompt) setPromptInput('');
    }

    try {
      const res = await api.converseWithThinker({
        archetypeId: archetype.id,
        topic: topic.trim() || 'Nature of Consciousness & Knowledge',
        prompt: text,
        mode: activeMode,
        history: nextHistory,
        inviteTargetId: activeMode === 'invite' ? inviteTargetId : undefined,
      });

      setAiStatus(res.aiStatus);
      if (res.errorMessage) {
        setErrorMsg(res.errorMessage);
        setLastFailedTurn({ mode: activeMode, text });
      }
      if (res.messages.length > 0) {
        setMessages((prev) => [...prev, ...res.messages]);
      }
    } catch (err) {
      setLastFailedTurn({ mode: activeMode, text });
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Thinker Seat.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeak = (msg: ConversationMessage) => {
    if (speakingMsgId === msg.id) {
      stopArchetypeSpeech();
      setSpeakingMsgId(null);
    } else {
      setSpeakingMsgId(msg.id);
      speakArchetypeLine(msg.text, archetype);
    }
  };

  return (
    <div className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
      {/* Seat Header */}
      <div className="flex flex-wrap items-start justify-between gap-5 pb-5 border-b border-[var(--rule)]">
        <div className="flex items-start gap-4 sm:gap-5 max-w-3xl">
          <div className="w-20 h-24 sm:w-24 sm:h-30 shrink-0 border border-[var(--accent)]/60 bg-[var(--bg)] overflow-hidden">
            <img
              src={hist.referencePortraitPath}
              alt={`${hist.displayName} — ${hist.civilization} historical portrait`}
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />
          </div>
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="font-mono-tabular text-xs px-2.5 py-1 rounded-[2px] border"
                style={{
                  borderColor: archetype.accentHex,
                  color: archetype.accentHex,
                }}
              >
                SEAT {archetype.number} · {hist.civilization} · {hist.dates}
              </span>
              <span className="text-xs font-mono-tabular text-[var(--muted)]">
                {archetype.archetypeName} · {archetype.roleTitle}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[var(--ink)]">
                {hist.displayName}
              </h2>
              <span className="text-sm text-[var(--accent)] font-mono-tabular">
                {hist.nativeName}
              </span>
            </div>
            <p className="text-xs font-mono-tabular text-[var(--muted)]">
              {hist.eraContext} · Desk & Objects: {archetype.seatPropLabel}
            </p>
            <p className="text-base text-[var(--muted)] leading-relaxed">
              {hist.characterSummaryVoice} {archetype.personalityDescription}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowVisualSheet((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[var(--bg2)] border border-[var(--accent)]/55 text-xs font-medium text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Historical Visual Reference Sheet</span>
            {showVisualSheet ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(archetype.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] border text-xs font-medium cursor-pointer ${
              isFavorite
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFavorite ? 'Favorite Seat' : 'Bookmark Seat'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const participants: ThinkerArchetypeId[] =
                  mode === 'invite' ? [archetype.id, inviteTargetId] : [archetype.id];
                onSaveSessionSnapshot(messages, participants);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Save Court Session</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Historical Character Visual Reference Sheet & Confidence Audit */}
      {showVisualSheet && (
        <div className="p-5 sm:p-6 bg-[var(--bg)] border border-[var(--accent)]/45 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
            <div className="flex items-start gap-4">
              <div className="w-24 h-32 sm:w-28 sm:h-36 shrink-0 border border-[var(--accent)]/60 overflow-hidden bg-[var(--card-bg)]">
                <img
                  src={hist.referencePortraitPath}
                  alt={`${hist.displayName} visual character design plate`}
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
              </div>
              <div className="space-y-1.5">
                <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Character Visual Reference Sheet · Record #{hist.civilizationNumber}</span>
                </p>
                <h3 className="font-display text-2xl text-[var(--ink)]">
                  {hist.displayName} — {hist.historicalRole}
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Approved visual portrait reference guiding face, attire, palette, and seated scholarly posture.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {hist.colorPalette.map((swatch) => (
                <div
                  key={swatch.name}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[var(--card-bg)] border border-[var(--rule)] text-xs"
                >
                  <span
                    className="w-3.5 h-3.5 inline-block border border-white/20"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span className="text-[var(--muted)]">{swatch.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 bg-amber-950/25 border border-amber-500/40 text-xs text-amber-200 leading-relaxed">
            <strong className="text-amber-300 uppercase tracking-wider font-mono-tabular">
              Honest Facial & Likeness Boundary:{' '}
            </strong>
            {hist.facialReferenceLimitation}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
              <p className="ep-label text-[var(--accent)]">Facial Profile & Grooming</p>
              <p className="text-[var(--ink)]">{hist.facialProfile}</p>
              <p className="text-[var(--muted)]">{hist.groomingAndHair}</p>
            </div>
            <div className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
              <p className="ep-label text-[var(--accent)]">Period Costume & Seated Posture</p>
              <p className="text-[var(--ink)]">{hist.costumeConstruction}</p>
              <p className="text-[var(--muted)]">{hist.seatedPostureAndGesture}</p>
            </div>
            <div className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
              <p className="ep-label text-[var(--accent)]">Dedicated Environment Objects & Materials</p>
              <ul className="list-disc pl-4 text-[var(--ink)] space-y-1">
                {hist.dedicatedEnvironmentItems.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
              <p className="text-xs text-[var(--muted)] pt-1">
                <strong>Materials:</strong> {hist.materials.join(' · ')}
              </p>
            </div>
            <div className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
              <p className="ep-label text-[var(--accent)]">Museum & Archaeological References</p>
              <ul className="list-disc pl-4 text-[var(--muted)] space-y-1">
                {hist.museumAndScholarlySources.map((src, idx) => (
                  <li key={idx}>{src}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 4-Aspect Confidence & Uncertainty Audit */}
          <div className="space-y-2">
            <p className="ep-label text-[var(--muted)]">
              Historical Evidence Confidence Matrix
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {hist.designDecisions.map((dd) => (
                <div
                  key={dd.aspect}
                  className="p-3.5 bg-[var(--card-bg)] border border-[var(--rule)] space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink)]">{dd.aspect}</span>
                    <span
                      className={`px-2 py-0.5 border font-mono-tabular text-[10px] ${CONFIDENCE_STYLES[dd.confidence]}`}
                    >
                      {dd.confidence}
                    </span>
                  </div>
                  <p className="text-[var(--ink)]">{dd.decision}</p>
                  <p className="text-[var(--muted)]">Basis: {dd.basis}</p>
                  <p className="text-amber-300/85 italic">Caveat: {dd.limitation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Rubric: Strengths & Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-1.5">
          <p className="ep-label text-emerald-400">Strengths & Method</p>
          <p className="text-[var(--ink)]">{archetype.signatureMethod}</p>
          <ul className="list-disc pl-5 text-[var(--muted)] space-y-1 pt-1">
            {archetype.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-1.5">
          <p className="ep-label text-amber-400">Known Limitations & Guardrails</p>
          <p className="text-[var(--muted)]">{archetype.reasoningStyle}</p>
          <ul className="list-disc pl-5 text-[var(--muted)] space-y-1 pt-1">
            {archetype.limitations.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 10 Interaction Modes & Active Topic */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <label htmlFor="royal-seat-topic" className="ep-label text-[var(--muted)] shrink-0">
            Chamber Topic:
          </label>
          <input
            id="royal-seat-topic"
            type="text"
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="e.g., Consciousness, Free Will, Quantum Mechanics, Dharma..."
            className="flex-1 px-3.5 py-2 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Thinker interaction modes">
          {INTERACTION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-mono-tabular border transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                  : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'invite' && (
          <div className="flex flex-wrap items-center gap-2 p-3 bg-[var(--bg)] border border-[var(--rule)]">
            <UserPlus className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span className="text-xs text-[var(--muted)]">Invite peer seat to respond:</span>
            <select
              value={inviteTargetId}
              onChange={(e) => setInviteTargetId(e.target.value as ThinkerArchetypeId)}
              className="px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)]"
            >
              {THINKER_ARCHETYPES.filter((t) => t.id !== archetype.id).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.number} · {t.historicalThinker.displayName} ({t.archetypeName})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Quick Signature Prompt Chips */}
        <div className="flex flex-wrap gap-2">
          {archetype.signaturePrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              onClick={() => sendTurn(mode, p)}
              className="text-left px-3 py-1.5 rounded-[2px] bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer disabled:opacity-50"
            >
              “{p}”
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendTurn();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder={`Address ${hist.displayName} (${archetype.archetypeName}, ${mode} mode)...`}
            className="flex-1 px-4 py-3 rounded-[2px] bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[2px] bg-[var(--accent)] text-[var(--void)] text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Consulting Seat...' : 'Speak to Seat'}</span>
          </button>
        </form>
      </div>

      {aiStatus === 'unconfigured' && (
        <div className="p-4 border border-amber-500/40 bg-[var(--bg2)] flex items-start gap-3 text-sm text-amber-200">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-medium text-amber-300">
              Archive-Grounded Mode (GEMINI_API_KEY Not Configured)
            </p>
            <p className="text-xs text-[var(--muted)] mt-1">
              Live generative dialogue requires setting <code>GEMINI_API_KEY</code> on the server. Rather than faking AI replies, the chamber displays real grounded archive entries and this seat’s analytical rubric.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-4 border border-rose-500/40 bg-[var(--bg2)] text-sm text-rose-300 flex flex-wrap items-center justify-between gap-3"
        >
          <span>{errorMsg}</span>
          {lastFailedTurn && (
            <button
              type="button"
              disabled={loading}
              onClick={() => void sendTurn(lastFailedTurn.mode, lastFailedTurn.text, true)}
              className="px-3.5 py-1.5 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Retry Seat
            </button>
          )}
        </div>
      )}

      {/* Conversation History */}
      {messages.length > 0 && (
        <div className="space-y-4 pt-2">
          <p className="ep-label text-[var(--accent)] flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chamber Exchange ({messages.length})</span>
          </p>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-5 border space-y-3 ${
                msg.speaker === 'user'
                  ? 'bg-[var(--bg)] border-[var(--rule)] ml-4 sm:ml-10'
                  : 'bg-[var(--bg2)] border-[var(--accent)]/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="ep-label text-[var(--accent)]">{msg.speakerLabel}</span>
                {msg.speaker !== 'user' && (
                  <button
                    type="button"
                    onClick={() => toggleSpeak(msg)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--rule)] text-xs text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    {speakingMsgId === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="text-sm sm:text-base text-[var(--ink)] whitespace-pre-line leading-relaxed">
                {msg.text}
              </p>

              {msg.keyInsight && (
                <p className="text-xs italic text-[var(--accent)] border-l-2 border-[var(--accent)] pl-3">
                  Key Insight: {msg.keyInsight}
                </p>
              )}

              {msg.diagram && msg.diagram.nodes.length > 0 && (
                <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                  <p className="ep-label text-[var(--accent-2)]">{msg.diagram.title}</p>
                  <p className="text-xs text-[var(--muted)]">{msg.diagram.caption}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.diagram.nodes.map((n) => (
                      <div key={n.id} className="px-3 py-2 border border-[var(--rule)] bg-[var(--card-bg)] text-xs">
                        <p className="font-semibold text-[var(--ink)]">{n.label}</p>
                        <p className="text-[var(--muted)]">{n.role}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {msg.citedReferences && msg.citedReferences.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {msg.citedReferences.map((ref, idx) => (
                    <button
                      key={`${ref.route}-${idx}`}
                      type="button"
                      onClick={() => onNavigate(ref.route)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      <span>{ref.title}</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
