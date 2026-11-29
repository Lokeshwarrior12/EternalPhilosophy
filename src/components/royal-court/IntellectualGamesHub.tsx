import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gavel,
  HelpCircle,
  Layers,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { api } from '../../lib/api';
import {
  FLAW_CHALLENGE_ITEMS,
  PHILOSOPHY_AXIS_QUESTIONS,
  THINKER_ARCHETYPES,
  THOUGHT_EXPERIMENT_SCENARIOS,
  WHO_ARGUES_PROMPTS,
} from '../../data/royalCourtData';
import { computePersonalPhilosophyMap } from '../../shared/royalCourtLogic';
import type {
  PhilosophyProfileMap,
  RoyalCourtUserProfile,
  ThinkerArchetypeId,
  UserDecision,
} from '../../shared/types';

interface IntellectualGamesHubProps {
  royalProfile: RoyalCourtUserProfile;
  onJumpToDebateArena: () => void;
  onRecordDecision: (decision: Omit<UserDecision, 'id' | 'recordedAt'>, preferredThinker?: ThinkerArchetypeId) => void;
  onSavePhilosophyMap: (answers: Record<string, number>) => void;
  onNavigate: (path: string) => void;
}

type GameId =
  | 'great_debate'
  | 'defend_belief'
  | 'eight_ways'
  | 'who_argues'
  | 'thought_experiment'
  | 'find_flaw'
  | 'build_philosophy'
  | 'final_judgment';

const GAMES_MENU: { id: GameId; number: string; title: string; subtitle: string; icon: typeof Gavel }[] = [
  { id: 'great_debate', number: '01', title: 'The Great Debate', subtitle: 'Pit two thinkers head-to-head & rule from the throne', icon: Gavel },
  { id: 'defend_belief', number: '02', title: 'Defend Your Belief', subtitle: 'Challenger, Investigator & Questioner probe your claim', icon: ShieldAlert },
  { id: 'eight_ways', number: '03', title: 'Eight Ways to Explain', subtitle: 'See one idea across all 8 minds & rank clarity', icon: Layers },
  { id: 'who_argues', number: '04', title: 'Who Would Argue This?', subtitle: 'Identify the reasoning seat behind the argument', icon: HelpCircle },
  { id: 'thought_experiment', number: '05', title: 'Thought Experiment Arena', subtitle: 'Trolley, Ship of Theseus, Cave, Chinese Room & more', icon: FlaskConical },
  { id: 'find_flaw', number: '06', title: 'Find the Flaw', subtitle: 'Spot causal errors, equivocation & bad citations', icon: AlertTriangle },
  { id: 'build_philosophy', number: '07', title: 'Build Your Philosophy', subtitle: 'Map continuous philosophical axes without rigid labels', icon: Compass },
  { id: 'final_judgment', number: '08', title: 'The Final Judgment', subtitle: 'Synthesize 8 arguments into your sovereign verdict', icon: Scale },
];

export function IntellectualGamesHub({
  royalProfile,
  onJumpToDebateArena,
  onRecordDecision,
  onSavePhilosophyMap,
  onNavigate,
}: IntellectualGamesHubProps) {
  const [activeGame, setActiveGame] = useState<GameId>('thought_experiment');

  // Game 02: Defend Your Belief
  const [beliefClaim, setBeliefClaim] = useState(
    'Human morality cannot exist without objective universal duties independent of culture.'
  );
  const [beliefDefense, setBeliefDefense] = useState('');
  const [beliefEval, setBeliefEval] = useState<{
    aiStatus: string;
    feedback: string;
    strengths: string[];
    blindSpots: string[];
    followUpQuestion: string;
  } | null>(null);
  const [beliefLoading, setBeliefLoading] = useState(false);
  const [beliefError, setBeliefError] = useState<string | null>(null);

  // Game 03: Eight Ways to Explain
  const [eightConcept, setEightConcept] = useState('Consciousness');
  const [votedArchetype, setVotedArchetype] = useState<ThinkerArchetypeId | null>(null);

  // Game 04: Who Would Argue This?
  const [whoIdx, setWhoIdx] = useState(0);
  const [whoChoice, setWhoChoice] = useState<ThinkerArchetypeId | null>(null);

  // Game 05: Thought Experiment Arena
  const [expId, setExpId] = useState(THOUGHT_EXPERIMENT_SCENARIOS[0].id);
  const [expChoiceId, setExpChoiceId] = useState<string | null>(null);

  // Game 06: Find the Flaw
  const [flawIdx, setFlawIdx] = useState(0);
  const [flawChoice, setFlawChoice] = useState<number | null>(null);

  // Game 07: Build Your Own Philosophy
  const [axisValues, setAxisValues] = useState<Record<string, number>>(() => ({
    'axis-epistemology': royalProfile.philosophyAnswers?.['axis-epistemology'] ?? -15,
    'axis-society': royalProfile.philosophyAnswers?.['axis-society'] ?? 10,
    'axis-mind': royalProfile.philosophyAnswers?.['axis-mind'] ?? 20,
    'axis-tradition': royalProfile.philosophyAnswers?.['axis-tradition'] ?? 15,
    'axis-ethics': royalProfile.philosophyAnswers?.['axis-ethics'] ?? 25,
  }));
  const [philosophyMap, setPhilosophyMap] = useState<PhilosophyProfileMap | null>(null);

  // Game 08: The Final Judgment
  const [judgmentQuestion, setJudgmentQuestion] = useState(
    'Should society regulate advanced AI systems primarily by measurable outcomes, inviolable human rights, or democratic deliberation?'
  );
  const [userVerdict, setUserVerdict] = useState('');
  const [verdictEval, setVerdictEval] = useState<{
    aiStatus: string;
    feedback: string;
    strengths: string[];
    blindSpots: string[];
    followUpQuestion: string;
  } | null>(null);
  const [verdictLoading, setVerdictLoading] = useState(false);
  const [verdictError, setVerdictError] = useState<string | null>(null);

  const activeScenario =
    THOUGHT_EXPERIMENT_SCENARIOS.find((s) => s.id === expId) ?? THOUGHT_EXPERIMENT_SCENARIOS[0];
  const activeChoice = activeScenario.choices.find((c) => c.id === expChoiceId) ?? null;
  const activeWho = WHO_ARGUES_PROMPTS[whoIdx % WHO_ARGUES_PROMPTS.length];
  const activeFlaw = FLAW_CHALLENGE_ITEMS[flawIdx % FLAW_CHALLENGE_ITEMS.length];

  const handleEvaluateBelief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beliefDefense.trim()) return;
    setBeliefLoading(true);
    setBeliefError(null);
    try {
      const res = await api.evaluateRoyalGame({
        gameType: 'defend_belief',
        prompt: beliefClaim,
        userInput: beliefDefense,
      });
      setBeliefEval(res);
      onRecordDecision({
        gameType: 'defend_belief',
        prompt: beliefClaim,
        decisionSummary: beliefDefense.slice(0, 180),
      });
    } catch (err) {
      setBeliefError(err instanceof Error ? err.message : 'Unable to evaluate belief defense.');
    } finally {
      setBeliefLoading(false);
    }
  };

  const handleEvaluateVerdict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userVerdict.trim()) return;
    setVerdictLoading(true);
    setVerdictError(null);
    try {
      const res = await api.evaluateRoyalGame({
        gameType: 'final_judgment',
        prompt: judgmentQuestion,
        userInput: userVerdict,
      });
      setVerdictEval(res);
      onRecordDecision({
        gameType: 'final_judgment',
        prompt: judgmentQuestion,
        decisionSummary: userVerdict.slice(0, 180),
      });
    } catch (err) {
      setVerdictError(err instanceof Error ? err.message : 'Unable to evaluate Sovereign verdict.');
    } finally {
      setVerdictLoading(false);
    }
  };

  return (
    <div className="rounded-none bg-[var(--card-bg)] border border-[var(--rule)] p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div className="space-y-1.5">
          <p className="ep-label text-[var(--accent)]">Sovereign Gymnasium</p>
          <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
            Eight Intellectual Games & Challenges
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Practice rigorous questioning, logical critique, thought-experiment analysis, and balanced synthesis.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs font-mono-tabular text-[var(--accent)]">
          <Award className="w-4 h-4" aria-hidden="true" />
          <span>{royalProfile.gamesCompletedCount} Challenges Completed</span>
        </span>
      </div>

      {/* 8-Game Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {GAMES_MENU.map((g) => {
          const Icon = g.icon;
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className={`p-4 text-left border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg2)] border-[var(--accent)]'
                  : 'bg-[var(--bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono-tabular text-xs text-[var(--accent)]">GAME {g.number}</span>
                <Icon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              </div>
              <p className="font-display text-lg text-[var(--ink)] leading-snug">{g.title}</p>
              <p className="text-xs text-[var(--muted)] mt-1">{g.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* GAME PANELS */}
      <div className="p-5 sm:p-6 bg-[var(--bg)] border border-[var(--rule)] space-y-5">
        {activeGame === 'great_debate' && (
          <div className="space-y-4">
            <h3 className="font-display text-2xl text-[var(--ink)]">
              Game 01 · The Great Debate
            </h3>
            <p className="text-sm text-[var(--muted)]">
              Select any two seats from the chamber, set a disputed question, intervene from the throne between rounds, and issue your own Sovereign verdict.
            </p>
            <button
              type="button"
              onClick={onJumpToDebateArena}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer"
            >
              <Gavel className="w-4 h-4" aria-hidden="true" />
              <span>Open Dual-Seat Debate Arena</span>
            </button>
            {royalProfile.debateHistory.length > 0 && (
              <div className="pt-3 border-t border-[var(--rule)] space-y-2">
                <p className="ep-label text-[var(--muted)]">Your Recorded Verdicts ({royalProfile.debateHistory.length})</p>
                {royalProfile.debateHistory.slice(0, 4).map((d) => (
                  <div key={d.id} className="p-3 bg-[var(--card-bg)] border border-[var(--rule)] text-xs space-y-1">
                    <p className="font-semibold text-[var(--ink)]">{d.topic}</p>
                    <p className="text-[var(--muted)]">
                      {d.thinkerAId} vs. {d.thinkerBId} · Verdict: {d.userRating?.clarityWinner} — {d.userRating?.strongestPointNote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeGame === 'defend_belief' && (
          <div className="space-y-4">
            <h3 className="font-display text-2xl text-[var(--ink)]">
              Game 02 · Defend Your Belief
            </h3>
            <div className="space-y-2">
              <label className="ep-label text-[var(--muted)]">1. State Your Claim or Belief</label>
              <input
                type="text"
                value={beliefClaim}
                onChange={(e) => setBeliefClaim(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--rule)]">
                <p className="ep-label text-[#EC6D65]">07 · Seneca (The Challenger) asks:</p>
                <p className="text-[var(--ink)] mt-1">
                  What is the strongest counterexample where your claim fails or produces harm?
                </p>
              </div>
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--rule)]">
                <p className="ep-label text-[#5BD4A7]">05 · Ibn Sina (The Investigator) asks:</p>
                <p className="text-[var(--ink)] mt-1">
                  What observable evidence, historical record, or experiment separates your belief from mere preference?
                </p>
              </div>
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--rule)]">
                <p className="ep-label text-[#7CC6FE]">03 · Zera Yacob (The Questioner) asks:</p>
                <p className="text-[var(--ink)] mt-1">
                  What hidden assumption would you refuse to give up even if contested?
                </p>
              </div>
            </div>

            <form onSubmit={handleEvaluateBelief} className="space-y-3">
              <label className="ep-label text-[var(--muted)]">2. Write Your Defense or Revision</label>
              <textarea
                rows={3}
                value={beliefDefense}
                onChange={(e) => setBeliefDefense(e.target.value)}
                placeholder="Answer the three seats directly—or refine your claim..."
                className="w-full px-3.5 py-2.5 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              />
              <button
                type="submit"
                disabled={beliefLoading || !beliefDefense.trim()}
                className="px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {beliefLoading ? 'Evaluating Defense...' : 'Submit Defense to Panel'}
              </button>
            </form>

            {beliefError && (
              <div role="alert" className="p-3 border border-rose-500/40 bg-[var(--bg2)] text-xs text-rose-300">
                {beliefError}
              </div>
            )}

            {beliefEval && (
              <div className="p-4 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-2 text-sm">
                <p className="ep-label text-[var(--accent)]">
                  Panel Review ({beliefEval.aiStatus === 'configured' ? 'Gemini Council' : 'Structured Self-Audit Rubric'})
                </p>
                <p className="text-[var(--ink)]">{beliefEval.feedback}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <p className="font-semibold text-emerald-400">Strengths</p>
                    <ul className="list-disc pl-4 text-[var(--muted)]">
                      {beliefEval.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-amber-400">Remaining Blind Spots</p>
                    <ul className="list-disc pl-4 text-[var(--muted)]">
                      {beliefEval.blindSpots.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                </div>
                {beliefEval.followUpQuestion && (
                  <p className="text-xs italic text-[var(--accent)] pt-1">
                    Next Question: {beliefEval.followUpQuestion}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {activeGame === 'eight_ways' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl text-[var(--ink)]">
                  Game 03 · Eight Ways to Explain “{eightConcept}”
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Compare how every seat approaches the same concept, then mark which reasoning style illuminated it most clearly for you.
                </p>
              </div>
              <select
                value={eightConcept}
                onChange={(e) => {
                  setEightConcept(e.target.value);
                  setVotedArchetype(null);
                }}
                className="px-3.5 py-2 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              >
                {['Consciousness', 'Justice & Dharma', 'Evolution', 'Time & Impermanence', 'Truth & Evidence'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {THINKER_ARCHETYPES.map((arch) => {
                const chosen = votedArchetype === arch.id;
                return (
                  <div key={arch.id} className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <p className="ep-label" style={{ color: arch.accentHex }}>
                        {arch.number} · {arch.historicalThinker.displayName} ({arch.archetypeName})
                      </p>
                      <p className="text-sm text-[var(--ink)] leading-relaxed">
                        {arch.shortTagline} Applied to <strong>{eightConcept}</strong>: “{arch.signaturePrompts[0]}”
                      </p>
                    </div>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-[var(--muted)] font-mono-tabular">
                        Helpful votes: {royalProfile.preferredExplanationCounts?.[arch.id] ?? 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setVotedArchetype(arch.id);
                          onRecordDecision(
                            {
                              gameType: 'eight_ways',
                              prompt: `Eight Ways: ${eightConcept}`,
                              decisionSummary: `Preferred ${arch.archetypeName}'s framing`,
                            },
                            arch.id
                          );
                        }}
                        className={`px-3 py-1 text-xs border cursor-pointer ${
                          chosen
                            ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                            : 'bg-[var(--bg2)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {chosen ? 'Selected Most Helpful' : 'Most Helpful Lens'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeGame === 'who_argues' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-2xl text-[var(--ink)]">
                Game 04 · Who Would Argue This? ({whoIdx + 1}/{WHO_ARGUES_PROMPTS.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setWhoIdx((i) => (i + 1) % WHO_ARGUES_PROMPTS.length);
                  setWhoChoice(null);
                }}
                className="px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                Next Quote
              </button>
            </div>

            <blockquote className="p-5 bg-[var(--card-bg)] border-l-2 border-[var(--accent)] font-display text-xl text-[var(--ink)]">
              {activeWho.statement}
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeWho.options.map((optId, idx) => {
                const arch = THINKER_ARCHETYPES.find((t) => t.id === optId)!;
                const picked = whoChoice === optId;
                const isCorrect = activeWho.correctArchetypeId === optId;
                return (
                  <button
                    key={`${optId}-${idx}`}
                    type="button"
                    onClick={() => {
                      setWhoChoice(optId);
                      if (optId === activeWho.correctArchetypeId) {
                        onRecordDecision({
                          gameType: 'who_argues',
                          prompt: activeWho.id,
                          decisionSummary: `Identified ${arch.archetypeName}`,
                        });
                      }
                    }}
                    className={`p-3.5 text-left border cursor-pointer ${
                      whoChoice
                        ? isCorrect
                          ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200'
                          : picked
                          ? 'bg-rose-950/40 border-rose-500 text-rose-200'
                          : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--muted)]'
                        : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <p className="font-mono-tabular text-xs text-[var(--accent)]">
                      {arch.number} · {arch.historicalThinker.civilization.split('(')[0].trim()}
                    </p>
                    <p className="font-medium text-sm">
                      {arch.historicalThinker.displayName} ({arch.archetypeName}) — {arch.roleTitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {whoChoice && (
              <div className="p-4 bg-[var(--bg2)] border border-[var(--rule)] text-sm text-[var(--ink)]">
                <strong className="text-[var(--accent)]">Why:</strong> {activeWho.explanation}
              </div>
            )}
          </div>
        )}

        {activeGame === 'thought_experiment' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-2xl text-[var(--ink)]">
                Game 05 · The Thought Experiment Arena
              </h3>
              <span className="px-2.5 py-1 bg-[var(--bg2)] border border-[var(--accent)]/40 text-xs font-mono-tabular text-[var(--accent)]">
                {activeScenario.category}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {THOUGHT_EXPERIMENT_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setExpId(sc.id);
                    setExpChoiceId(null);
                  }}
                  className={`px-3 py-1.5 text-xs border cursor-pointer ${
                    sc.id === activeScenario.id
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--card-bg)] text-[var(--muted)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            <div className="p-5 bg-[var(--card-bg)] border border-[var(--rule)] space-y-3">
              <p className="ep-label text-[var(--muted)]">{activeScenario.domainLabel}</p>
              <h4 className="font-display text-2xl text-[var(--ink)]">{activeScenario.title}</h4>
              <p className="text-sm sm:text-base text-[var(--ink)] leading-relaxed">{activeScenario.setup}</p>
              <p className="text-sm font-semibold text-[var(--accent)]">{activeScenario.dilemmaQuestion}</p>
              <p className="text-xs text-[var(--muted)] border-t border-[var(--rule)] pt-2">
                <strong>Epistemic Boundary:</strong> {activeScenario.scienceDistinctionNote}
              </p>
            </div>

            <div className="space-y-2">
              {activeScenario.choices.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setExpChoiceId(ch.id);
                    onRecordDecision({
                      gameType: 'thought_experiment',
                      prompt: activeScenario.title,
                      decisionSummary: ch.label,
                    });
                  }}
                  className={`w-full p-4 text-left border cursor-pointer transition-colors ${
                    expChoiceId === ch.id
                      ? 'bg-[var(--bg2)] border-[var(--accent)]'
                      : 'bg-[var(--card-bg)] border-[var(--rule)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <p className="text-sm font-semibold text-[var(--ink)]">{ch.label}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{ch.traditionEcho}</p>
                </button>
              ))}
            </div>

            {activeChoice && (
              <div className="p-5 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-2 text-sm">
                <p className="ep-label text-[var(--accent)]">Consequences & Hidden Assumptions Exposed</p>
                <p className="text-[var(--ink)]">{activeChoice.consequences}</p>
                <ul className="list-disc pl-5 text-xs text-[var(--muted)] space-y-1">
                  {activeChoice.hiddenAssumptions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
                {activeScenario.relatedSlug && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`/objects/${activeScenario.relatedSlug}`)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--accent)] underline cursor-pointer"
                  >
                    <span>Explore related archive study</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeGame === 'find_flaw' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-2xl text-[var(--ink)]">
                Game 06 · Find the Flaw ({flawIdx + 1}/{FLAW_CHALLENGE_ITEMS.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFlawIdx((i) => (i + 1) % FLAW_CHALLENGE_ITEMS.length);
                  setFlawChoice(null);
                }}
                className="px-3 py-1.5 bg-[var(--bg2)] border border-[var(--rule)] text-xs text-[var(--ink)] cursor-pointer"
              >
                Next Argument
              </button>
            </div>

            <div className="p-5 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
              <p className="ep-label text-[var(--accent)]">{activeFlaw.domain} · {activeFlaw.title}</p>
              <p className="text-base text-[var(--ink)] leading-relaxed">{activeFlaw.statement}</p>
            </div>

            <div className="space-y-2">
              {activeFlaw.flawOptions.map((opt, idx) => {
                const isCorrect = idx === activeFlaw.correctIndex;
                const picked = flawChoice === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setFlawChoice(idx);
                      if (isCorrect) {
                        onRecordDecision({
                          gameType: 'find_flaw',
                          prompt: activeFlaw.title,
                          decisionSummary: `Spotted ${activeFlaw.flawType}`,
                        });
                      }
                    }}
                    className={`w-full p-3.5 text-left border text-sm cursor-pointer ${
                      flawChoice !== null
                        ? isCorrect
                          ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200'
                          : picked
                          ? 'bg-rose-950/40 border-rose-500 text-rose-200'
                          : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--muted)]'
                        : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {flawChoice !== null && (
              <div className="p-4 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-1 text-sm">
                <p className="font-semibold text-[var(--accent)]">{activeFlaw.flawType}</p>
                <p className="text-[var(--ink)]">{activeFlaw.explanation}</p>
              </div>
            )}
          </div>
        )}

        {activeGame === 'build_philosophy' && (
          <div className="space-y-5">
            <h3 className="font-display text-2xl text-[var(--ink)]">
              Game 07 · Build Your Own Philosophy
            </h3>
            <p className="text-sm text-[var(--muted)]">
              Position your convictions along five philosophical axes. The Challenger offers counterweights to each extreme; the chamber builds a living map without forcing a rigid single-word label.
            </p>

            <div className="space-y-4">
              {PHILOSOPHY_AXIS_QUESTIONS.map((q) => (
                <div key={q.id} className="p-4 bg-[var(--card-bg)] border border-[var(--rule)] space-y-2">
                  <p className="text-sm font-medium text-[var(--ink)]">{q.prompt}</p>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={5}
                    value={axisValues[q.id] ?? 0}
                    onChange={(e) =>
                      setAxisValues((prev) => ({ ...prev, [q.id]: Number(e.target.value) }))
                    }
                    className="w-full accent-[var(--accent)]"
                  />
                  <div className="flex justify-between text-xs font-mono-tabular text-[var(--muted)]">
                    <span>{q.leftLabel}</span>
                    <span>Balance ({axisValues[q.id] ?? 0})</span>
                    <span>{q.rightLabel}</span>
                  </div>
                  <p className="text-xs italic text-[var(--muted)]">
                    Challenger Check: {q.challengerCounter}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const map = computePersonalPhilosophyMap(axisValues, PHILOSOPHY_AXIS_QUESTIONS);
                setPhilosophyMap(map);
                onSavePhilosophyMap(axisValues);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Generate & Save Personal Philosophy Map</span>
            </button>

            {philosophyMap && (
              <div className="p-5 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-4 text-sm">
                <p className="text-[var(--ink)] leading-relaxed">{philosophyMap.reflectiveSummary}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="ep-label text-emerald-400">Resonant Archive Traditions</p>
                    {philosophyMap.resonantTraditions.map((r) => (
                      <button
                        key={r.slug}
                        type="button"
                        onClick={() => onNavigate(r.slug)}
                        className="block w-full text-left p-3 bg-[var(--card-bg)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <p className="font-semibold text-[var(--ink)]">{r.title}</p>
                        <p className="text-xs text-[var(--muted)]">{r.reason}</p>
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <p className="ep-label text-amber-400">Productive Tensions to Study</p>
                    {philosophyMap.productiveTensions.map((t) => (
                      <button
                        key={t.slug}
                        type="button"
                        onClick={() => onNavigate(t.slug)}
                        className="block w-full text-left p-3 bg-[var(--card-bg)] border border-[var(--rule)] hover:border-[var(--accent)] cursor-pointer"
                      >
                        <p className="font-semibold text-[var(--ink)]">{t.title}</p>
                        <p className="text-xs text-[var(--muted)]">{t.reason}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeGame === 'final_judgment' && (
          <div className="space-y-4">
            <h3 className="font-display text-2xl text-[var(--ink)]">
              Game 08 · The Final Judgment
            </h3>
            <div className="space-y-2">
              <label className="ep-label text-[var(--muted)]">Chamber Question Before You</label>
              <input
                type="text"
                value={judgmentQuestion}
                onChange={(e) => setJudgmentQuestion(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
              {THINKER_ARCHETYPES.map((a) => (
                <div key={a.id} className="p-3 bg-[var(--card-bg)] border border-[var(--rule)]">
                  <p className="font-mono-tabular" style={{ color: a.accentHex }}>
                    {a.number} · {a.historicalThinker.displayName} ({a.archetypeName})
                  </p>
                  <p className="text-[var(--muted)] mt-1">{a.shortTagline}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleEvaluateVerdict} className="space-y-3">
              <label className="ep-label text-[var(--muted)]">Render Your Sovereign Verdict</label>
              <textarea
                rows={3}
                value={userVerdict}
                onChange={(e) => setUserVerdict(e.target.value)}
                placeholder="Weigh the eight lenses above and write your balanced verdict..."
                className="w-full px-3.5 py-2.5 bg-[var(--card-bg)] border border-[var(--rule)] text-sm text-[var(--ink)]"
              />
              <button
                type="submit"
                disabled={verdictLoading || !userVerdict.trim()}
                className="px-5 py-2.5 bg-[var(--accent)] text-[var(--void)] text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {verdictLoading ? 'Synthesizer Reviewing...' : 'Deliver Verdict to Seat 08 (Synthesizer)'}
              </button>
            </form>

            {verdictError && (
              <div role="alert" className="p-3 border border-rose-500/40 bg-[var(--bg2)] text-xs text-rose-300">
                {verdictError}
              </div>
            )}

            {verdictEval && (
              <div className="p-4 bg-[var(--bg2)] border border-[var(--accent)]/40 space-y-2 text-sm">
                <p className="ep-label text-[var(--accent)] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>The Synthesizer’s Critique</span>
                </p>
                <p className="text-[var(--ink)]">{verdictEval.feedback}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <p className="font-semibold text-emerald-400">Verdict Strengths</p>
                    <ul className="list-disc pl-4 text-[var(--muted)]">
                      {verdictEval.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-amber-400">Unnoticed Trade-Offs</p>
                    <ul className="list-disc pl-4 text-[var(--muted)]">
                      {verdictEval.blindSpots.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
