import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Gavel,
  MessageSquarePlus,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../../lib/api';
import { THINKER_ARCHETYPES } from '../../data/royalCourtData';
import type {
  ConversationMessage,
  Debate,
  DebateArgument,
  ThinkerArchetypeId,
} from '../../shared/types';

interface CouncilAndDebatePanelProps {
  topic: string;
  onTopicChange: (t: string) => void;
  onHighlightSpeakers: (ids: ThinkerArchetypeId[]) => void;
  onSaveSession: (messages: ConversationMessage[], participants: ThinkerArchetypeId[], topic: string) => void;
  onSaveDebate: (debate: Debate) => void;
  onNavigate: (path: string) => void;
}

export function CouncilAndDebatePanel({
  topic,
  onTopicChange,
  onHighlightSpeakers,
  onSaveSession,
  onSaveDebate,
  onNavigate,
}: CouncilAndDebatePanelProps) {
  const [subMode, setSubMode] = useState<'council' | 'debate'>('council');

  // Council state
  const [selectedSeats, setSelectedSeats] = useState<ThinkerArchetypeId[]>(
    THINKER_ARCHETYPES.map((a) => a.id)
  );
  const [councilQuestion, setCouncilQuestion] = useState(
    'Can conscious subjective experience ever be fully explained by physical brain processes alone?'
  );
  const [councilMessages, setCouncilMessages] = useState<ConversationMessage[]>([]);
  const [councilLoading, setCouncilLoading] = useState(false);
  const [councilError, setCouncilError] = useState<string | null>(null);
  const [councilAiStatus, setCouncilAiStatus] = useState<'configured' | 'unconfigured' | null>(null);

  // Debate state
  const [thinkerA, setThinkerA] = useState<ThinkerArchetypeId>('investigator');
  const [thinkerB, setThinkerB] = useState<ThinkerArchetypeId>('poet');
  const [debateRound, setDebateRound] = useState(1);
  const [debateArgs, setDebateArgs] = useState<DebateArgument[]>([]);
  const [interruptInput, setInterruptInput] = useState('');
  const [debateLoading, setDebateLoading] = useState(false);
  const [debateError, setDebateError] = useState<string | null>(null);
  const [debateAiStatus, setDebateAiStatus] = useState<'configured' | 'unconfigured' | null>(null);
  const [judgmentNote, setJudgmentNote] = useState('');
  const [judgmentChoice, setJudgmentChoice] = useState<ThinkerArchetypeId | 'tie'>('tie');
  const [debateSavedNotice, setDebateSavedNotice] = useState<string | null>(null);

  const toggleSeat = (id: ThinkerArchetypeId) => {
    setSelectedSeats((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSummonCouncil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!councilQuestion.trim()) return;
    setCouncilLoading(true);
    setCouncilError(null);
    onHighlightSpeakers(selectedSeats);

    try {
      const res = await api.conveneCouncil({
        topic: topic.trim() || councilQuestion.trim(),
        question: councilQuestion.trim(),
        participantIds: selectedSeats,
        history: councilMessages,
      });
      setCouncilAiStatus(res.aiStatus);
      const userTurn: ConversationMessage = {
        id: `council-u-${Date.now()}`,
        speaker: 'user',
        speakerLabel: 'Sovereign Summons',
        text: councilQuestion.trim(),
        timestamp: new Date().toISOString(),
      };
      setCouncilMessages((prev) => [...prev, userTurn, ...res.messages]);
    } catch (err) {
      setCouncilError(err instanceof Error ? err.message : 'Unable to convene Royal Council.');
    } finally {
      setCouncilLoading(false);
    }
  };

  const handleRunDebateRound = async (withInterrupt = false) => {
    setDebateLoading(true);
    setDebateError(null);
    setDebateSavedNotice(null);
    onHighlightSpeakers([thinkerA, thinkerB]);

    const nextRound = debateArgs.length === 0 ? 1 : debateRound + 1;
    const baseArgs = [...debateArgs];
    if (withInterrupt && interruptInput.trim()) {
      baseArgs.push({
        id: `int-${Date.now()}`,
        round: nextRound,
        speaker: 'user',
        speakerLabel: 'Sovereign Intervention',
        stance: 'user_interrupt',
        claim: interruptInput.trim(),
        reasoning: 'Direct challenge from the Royal Throne.',
        citedReferences: [],
        timestamp: new Date().toISOString(),
      });
    }

    try {
      const res = await api.runDebateRound({
        topic: topic.trim() || 'Ethics, Reason & Free Will',
        thinkerAId: thinkerA,
        thinkerBId: thinkerB,
        round: nextRound,
        priorArguments: baseArgs,
        userInterrupt: withInterrupt ? interruptInput.trim() : undefined,
      });
      setDebateAiStatus(res.aiStatus);
      setDebateArgs([...baseArgs, ...res.newArguments]);
      setDebateRound(nextRound);
      if (withInterrupt) setInterruptInput('');
    } catch (err) {
      setDebateError(err instanceof Error ? err.message : 'Unable to advance debate round.');
    } finally {
      setDebateLoading(false);
    }
  };

  const handleRecordSovereignJudgment = () => {
    const debateObj: Debate = {
      id: `debate-${Date.now()}`,
      topic: topic.trim() || 'Chamber Debate',
      thinkerAId: thinkerA,
      thinkerBId: thinkerB,
      arguments: debateArgs,
      userRating: {
        clarityWinner: judgmentChoice,
        strongestPointNote: judgmentNote.trim() || 'Recorded by Presiding Sovereign.',
        recordedAt: new Date().toISOString(),
      },
      createdAt: new Date().toISOString(),
    };
    onSaveDebate(debateObj);
    setDebateSavedNotice('Your Sovereign Judgment has been recorded to your Royal Debate History.');
  };

  return (
    <div className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div>
          <p className="ep-label text-[var(--accent)]">Chamber Operations</p>
          <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
            Full Royal Council & Dual-Seat Debate Arena
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubMode('council')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-tabular border cursor-pointer ${
              subMode === 'council'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--rule)]'
            }`}
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>8-Thinker Council</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('debate')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-tabular border cursor-pointer ${
              subMode === 'debate'
                ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                : 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--rule)]'
            }`}
          >
            <Gavel className="w-4 h-4" aria-hidden="true" />
            <span>The Great Debate</span>
          </button>
        </div>
      </div>

      {/* Shared Topic Input */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <label htmlFor="chamber-shared-topic" className="ep-label text-[var(--muted)] shrink-0">
          Subject Before the Court:
        </label>
        <input
          id="chamber-shared-topic"
          type="text"
          value={topic}
          onChange={(e) => onTopicChange(e.target.value)}
          className="flex-1 px-4 py-2.5 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {subMode === 'council' ? (
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="ep-label text-[var(--muted)]">
              Summon Participating Seats ({selectedSeats.length}/8 Active):
            </p>
            <div className="flex flex-wrap gap-2">
              {THINKER_ARCHETYPES.map((arch) => {
                const active = selectedSeats.includes(arch.id);
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => toggleSeat(arch.id)}
                    className={`px-3 py-1.5 text-xs font-mono-tabular border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--accent)]'
                        : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)] opacity-60'
                    }`}
                  >
                    {arch.number} · {arch.historicalThinker.displayName} ({arch.archetypeName})
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSummonCouncil} className="space-y-3">
            <textarea
              rows={2}
              value={councilQuestion}
              onChange={(e) => setCouncilQuestion(e.target.value)}
              placeholder="Pose a deep question to all summoned seats..."
              className="w-full px-4 py-3 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={councilLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{councilLoading ? 'Council Deliberating...' : 'Convene Royal Council'}</span>
              </button>
              {councilMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onSaveSession(
                      councilMessages,
                      selectedSeats,
                      topic.trim() || councilQuestion
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Save Full Council Transcript</span>
                </button>
              )}
            </div>
          </form>

          {councilError && (
            <div role="alert" className="p-4 border border-rose-500/40 bg-[var(--bg2)] text-xs text-rose-300">
              {councilError}
            </div>
          )}

          {councilAiStatus === 'unconfigured' && (
            <div className="p-4 border border-amber-500/40 bg-[var(--bg2)] flex items-start gap-3 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                GEMINI_API_KEY is not configured on the server; displaying honest archive-grounded briefs for each summoned seat instead of simulated AI turns.
              </span>
            </div>
          )}

          {councilMessages.length > 0 && (
            <div className="space-y-3 pt-2">
              {councilMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-5 border space-y-2 ${
                    msg.speaker === 'user'
                      ? 'bg-[var(--bg)] border-[var(--rule)]'
                      : 'bg-[var(--bg2)] border-[var(--rule)]'
                  }`}
                >
                  <p className="ep-label text-[var(--accent)]">{msg.speakerLabel}</p>
                  <p className="text-sm sm:text-base text-[var(--ink)] whitespace-pre-line leading-relaxed">
                    {msg.text}
                  </p>
                  {msg.keyInsight && (
                    <p className="text-xs italic text-[var(--muted)]">
                      Summary Point: {msg.keyInsight}
                    </p>
                  )}
                  {msg.citedReferences && msg.citedReferences.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.citedReferences.map((ref, idx) => (
                        <button
                          key={`${ref.route}-${idx}`}
                          type="button"
                          onClick={() => onNavigate(ref.route)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--bg)] border border-[var(--rule)] text-xs text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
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
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="ep-label text-[var(--accent)]">Seat A (Thesis)</label>
              <select
                value={thinkerA}
                onChange={(e) => {
                  const nextA = e.target.value as ThinkerArchetypeId;
                  if (nextA === thinkerB) {
                    setThinkerB(thinkerA);
                  }
                  setThinkerA(nextA);
                }}
                className="w-full px-3.5 py-2.5 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {THINKER_ARCHETYPES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.number} · {a.historicalThinker.displayName} ({a.archetypeName}) — {a.historicalThinker.civilization}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="ep-label text-[var(--accent-2)]">Seat B (Counter)</label>
              <select
                value={thinkerB}
                onChange={(e) => {
                  const nextB = e.target.value as ThinkerArchetypeId;
                  if (nextB === thinkerA) {
                    setThinkerA(thinkerB);
                  }
                  setThinkerB(nextB);
                }}
                className="w-full px-3.5 py-2.5 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {THINKER_ARCHETYPES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.number} · {a.historicalThinker.displayName} ({a.archetypeName}) — {a.historicalThinker.civilization}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={debateLoading || thinkerA === thinkerB}
              onClick={() => handleRunDebateRound(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Gavel className="w-4 h-4" aria-hidden="true" />
              <span>
                {debateLoading
                  ? 'Debating...'
                  : debateArgs.length === 0
                  ? 'Open Round 1 Debate'
                  : `Advance to Round ${debateRound + 1}`}
              </span>
            </button>
            {debateArgs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDebateArgs([]);
                  setDebateRound(1);
                  setDebateSavedNotice(null);
                }}
                className="px-4 py-2.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Reset Debate Chamber
              </button>
            )}
          </div>

          {thinkerA === thinkerB && (
            <p className="text-xs text-amber-400">Select two different seats to convene a clash.</p>
          )}

          {debateError && (
            <div role="alert" className="p-3 border border-rose-500/40 bg-[var(--bg2)] text-xs text-rose-300">
              {debateError}
            </div>
          )}

          {debateAiStatus === 'unconfigured' && (
            <div className="p-3 border border-amber-500/40 bg-[var(--bg2)] text-xs text-amber-200">
              GEMINI_API_KEY is not configured; showing comparative archival rubrics rather than simulated AI debate turns.
            </div>
          )}

          {debateArgs.length > 0 && (
            <div className="space-y-4">
              {debateArgs.map((arg) => (
                <article
                  key={arg.id}
                  className={`p-5 border space-y-2 ${
                    arg.speaker === 'user'
                      ? 'bg-[var(--bg)] border-[var(--accent)]/60'
                      : 'bg-[var(--bg2)] border-[var(--rule)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="ep-label text-[var(--accent)]">
                      Round {arg.round} · {arg.speakerLabel}
                    </span>
                    <span className="text-xs font-mono-tabular uppercase text-[var(--muted)]">
                      {arg.stance.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="font-display text-xl text-[var(--ink)]">{arg.claim}</p>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{arg.reasoning}</p>
                </article>
              ))}

              {/* Sovereign Interrupt */}
              <div className="p-4 bg-[var(--bg)] border border-[var(--rule)] space-y-3">
                <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Intervene from the Royal Throne</span>
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={interruptInput}
                    onChange={(e) => setInterruptInput(e.target.value)}
                    placeholder="Interrupt with a sharper premise or objection before the next round..."
                    className="flex-1 px-3.5 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
                  />
                  <button
                    type="button"
                    disabled={debateLoading || !interruptInput.trim()}
                    onClick={() => handleRunDebateRound(true)}
                    className="px-4 py-2 bg-[var(--bg2)] border border-[var(--accent)] text-xs font-semibold text-[var(--accent)] cursor-pointer disabled:opacity-50"
                  >
                    Inject Objection & Run Next Round
                  </button>
                </div>
              </div>

              {/* Sovereign Judgment (System never picks an automated winner) */}
              <div className="p-5 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-3">
                <p className="ep-label text-[var(--accent)]">
                  The Sovereign’s Verdict (No Automated Winner)
                </p>
                <p className="text-xs text-[var(--muted)]">
                  In the Royal Court, the platform never tells you who "won." Judge which seat argued with greater clarity, evidence, or rigor—and record why.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      key: `side-a-${thinkerA}`,
                      id: thinkerA,
                      label: `Clearer Argument: ${THINKER_ARCHETYPES.find((t) => t.id === thinkerA)?.historicalThinker.displayName}`,
                    },
                    {
                      key: `side-b-${thinkerB}`,
                      id: thinkerB,
                      label: `Clearer Argument: ${THINKER_ARCHETYPES.find((t) => t.id === thinkerB)?.historicalThinker.displayName}`,
                    },
                    { key: 'side-tie', id: 'tie' as const, label: 'Balanced / Unresolved Tension' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setJudgmentChoice(opt.id)}
                      className={`px-3 py-1.5 text-xs border cursor-pointer ${
                        judgmentChoice === opt.id
                          ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                          : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={judgmentNote}
                  onChange={(e) => setJudgmentNote(e.target.value)}
                  placeholder="Write your assessment of the strongest point and unresolved weakness..."
                  className="w-full px-3.5 py-2 bg-[var(--bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
                />
                <button
                  type="button"
                  onClick={handleRecordSovereignJudgment}
                  className="px-4 py-2 bg-[var(--accent)] text-[var(--void)] text-xs font-semibold cursor-pointer"
                >
                  Seal Verdict in Debate Archive
                </button>
                {debateSavedNotice && (
                  <p className="text-xs text-emerald-400">{debateSavedNotice}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
