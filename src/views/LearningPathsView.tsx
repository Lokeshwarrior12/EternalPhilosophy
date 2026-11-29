import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { api } from '../lib/api';
import { calculatePathProgress } from '../shared/logic';
import type { LearningPath, UserProgress } from '../shared/types';

interface LearningPathsViewProps {
  selectedSlug?: string;
  progressList: UserProgress[];
  onSaveProgress: (pathSlug: string, completedSlug?: string, quizScore?: number) => Promise<void>;
  onNavigate: (path: string) => void;
}

export function LearningPathsView({
  selectedSlug,
  progressList,
  onSaveProgress,
  onNavigate,
}: LearningPathsViewProps) {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [activePath, setActivePath] = useState<LearningPath | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getPaths()
      .then((res) => {
        if (!active) return;
        setPaths(res.paths);
        const match = res.paths.find((p) => p.slug === selectedSlug) ?? res.paths[0] ?? null;
        setActivePath(match);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load learning paths.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSlug, retryNonce]);

  const currentProgress = activePath
    ? progressList.find((p) => p.pathSlug === activePath.slug)
    : undefined;
  const completedSlugs = currentProgress?.completedSlugs ?? [];

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePath) return;
    let correct = 0;
    for (const q of activePath.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    const score = Math.round((correct / Math.max(1, activePath.quiz.length)) * 100);
    setQuizSubmitted(true);
    await onSaveProgress(activePath.slug, undefined, score);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#D4A359]">
          Guided Inquiry · Progress & Reflection Quizzes
        </p>
        <h1 className="font-serif-display text-4xl font-semibold text-[#ECEBF4]">
          Learning Paths
        </h1>
        <p className="text-sm text-[#9DA2BE] max-w-2xl">
          Structured journeys from foundational concepts to primary texts and modern cross-disciplinary debates.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#9DA2BE]">Loading learning paths...</p>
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 space-y-3">
            {paths.map((path) => {
              const pProg = progressList.find((pr) => pr.pathSlug === path.slug);
              const stats = calculatePathProgress(path, pProg?.completedSlugs ?? []);
              const isSelected = activePath?.slug === path.slug;
              return (
                <button
                  key={path.slug}
                  type="button"
                  onClick={() => {
                    setActivePath(path);
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                    onNavigate(`/paths/${path.slug}`);
                  }}
                  className={`w-full text-left p-5 rounded-xl border transition-colors space-y-2 cursor-pointer ${
                    isSelected
                      ? 'border-[#D4A359] bg-[#151A33]'
                      : 'border-white/10 bg-[#0F1224] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular text-[#D4A359]">
                    <span>
                      {path.level} · {path.totalMinutes} min
                    </span>
                    <span>{stats.percent}%</span>
                  </div>
                  <h2 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                    {path.title}
                  </h2>
                  <p className="text-xs text-[#9DA2BE] leading-relaxed">{path.subtitle}</p>
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-8 space-y-8">
            {activePath && (
              <>
                {(() => {
                  const stats = calculatePathProgress(activePath, completedSlugs);
                  return (
                    <div className="p-6 rounded-xl border border-white/10 bg-[#0F1224] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono-tabular text-[#D4A359]">
                          {stats.completedCount} of {stats.totalCount} steps completed ({stats.percent}%)
                        </span>
                        {currentProgress?.quizScore !== undefined && (
                          <span className="text-xs font-mono-tabular text-[#4EA89B]">
                            Last quiz score: {currentProgress.quizScore}%
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif-display text-3xl font-semibold text-[#ECEBF4]">
                        {activePath.title}
                      </h2>
                      <p className="text-sm text-[#B5BAD4]">{activePath.subtitle}</p>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A359] transition-all duration-300"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-3">
                  <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                    Journey Steps
                  </h3>
                  {activePath.steps.map((step) => {
                    const done = completedSlugs.includes(step.objectSlug);
                    return (
                      <div
                        key={step.objectSlug}
                        className="p-5 rounded-xl border border-white/10 bg-[#0F1224] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#9DA2BE]">
                            <span className="text-[#D4A359]">Step 0{step.order}</span>
                            <span>·</span>
                            <span>{step.estimatedMinutes} min</span>
                            <span>·</span>
                            <span>{step.difficulty}</span>
                          </div>
                          <h4 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                            {step.title}
                          </h4>
                          <p className="text-sm text-[#B5BAD4]">{step.takeaway}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSaveProgress(activePath.slug, step.objectSlug)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                              done
                                ? 'border-[#4EA89B]/60 bg-[#4EA89B]/15 text-[#7AD2C4]'
                                : 'border-white/15 text-[#C6CBE0] hover:border-[#D4A359]'
                            }`}
                          >
                            {done ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Completed</span>
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Mark Complete</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate(`/objects/${step.objectSlug}`)}
                            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] cursor-pointer"
                          >
                            <span>Read</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reflection Quiz */}
                {activePath.quiz.length > 0 && (
                  <form
                    onSubmit={handleSubmitQuiz}
                    className="p-6 rounded-xl border border-white/12 bg-[#0F1224] space-y-5"
                  >
                    <div>
                      <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                        Reflection Check
                      </h3>
                      <p className="text-xs text-[#9DA2BE] mt-1">
                        Test your understanding of primary distinctions before moving on.
                      </p>
                    </div>

                    {activePath.quiz.map((q, qIdx) => (
                      <fieldset key={q.id} className="space-y-2 border-t border-white/8 pt-4">
                        <legend className="text-sm font-medium text-[#ECEBF4]">
                          {qIdx + 1}. {q.prompt}
                        </legend>
                        <div className="space-y-1.5 pt-1">
                          {q.options.map((opt, optIdx) => {
                            const checked = quizAnswers[q.id] === optIdx;
                            return (
                              <label
                                key={optIdx}
                                className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer ${
                                  checked
                                    ? 'border-[#D4A359] bg-[#D4A359]/10 text-[#ECEBF4]'
                                    : 'border-white/8 bg-[#080912] text-[#C6CBE0]'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={q.id}
                                  checked={checked}
                                  onChange={() =>
                                    setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className="mt-0.5 accent-[#D4A359]"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <p
                            className={`text-xs mt-1.5 ${
                              quizAnswers[q.id] === q.correctIndex
                                ? 'text-[#4EA89B]'
                                : 'text-[#D97757]'
                            }`}
                          >
                            {quizAnswers[q.id] === q.correctIndex ? 'Correct: ' : 'Note: '}
                            {q.explanation}
                          </p>
                        )}
                      </fieldset>
                    ))}

                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] cursor-pointer"
                    >
                      Check Reflection Answers
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
