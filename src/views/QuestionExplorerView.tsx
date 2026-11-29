import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, HelpCircle, Scale, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { QuestionResponse } from '../shared/types';
import { formatAttributionConfidence } from '../components/CredibilityMeta';

interface QuestionExplorerViewProps {
  initialQuestion?: string;
  onNavigate: (path: string) => void;
}

const PRESET_QUESTIONS = [
  'What is consciousness?',
  'How do Advaita Vedanta and Dvaita disagree on reality?',
  'What does Dharma mean across traditions?',
  'How do quantum measurement interpretations relate to Madhyamaka emptiness?',
  'How do Ubuntu and Aristotle define living well?',
];

export function QuestionExplorerView({
  initialQuestion = 'What is consciousness?',
  onNavigate,
}: QuestionExplorerViewProps) {
  const [question, setQuestion] = useState(initialQuestion);
  const [result, setResult] = useState<QuestionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3) {
      setError('Please enter at least 3 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.askQuestion(trimmed);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to query Question Explorer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuestion) {
      setQuestion(initialQuestion);
      void runQuestion(initialQuestion);
    }
  }, [initialQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runQuestion(question);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-medium text-[#D4A359]">
          Retrieval-Grounded Synthesis · Zero Uncited Claims
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#ECEBF4]">
          Question Explorer
        </h1>
        <p className="text-sm sm:text-base text-[#9DA2BE] leading-relaxed">
          Ask any deep philosophical, ethical, or scientific question. Responses are assembled strictly from reviewed knowledge objects, verified citations, and real quote records—never fabricated.
        </p>
      </div>

      {/* Question Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#0F1224] border border-white/12 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="question-explorer-input" className="sr-only">
            Ask a philosophical or scientific question
          </label>
          <input
            id="question-explorer-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question such as 'What is consciousness?' or 'How do traditions understand Karma?'"
            className="flex-1 bg-[#080912] border border-white/15 rounded-lg px-4 py-3 text-sm text-[#ECEBF4] placeholder-[#7B809D] focus:outline-none focus:border-[#D4A359]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 text-xs font-semibold bg-[#D4A359] text-[#080912] rounded-lg hover:bg-[#E0B36B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? 'Synthesizing...' : 'Generate Cited Map'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#9DA2BE]">Explore examples:</span>
          {PRESET_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuestion(q);
                void runQuestion(q);
              }}
              className="px-2.5 py-1 rounded bg-[#141830] text-[#C6CBE0] hover:text-[#D4A359] border border-white/8 transition-colors cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-[#D97757]/50 bg-[#D97757]/10 text-sm text-[#F4C4B6] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void runQuestion(question)}
            className="px-3.5 py-1.5 rounded bg-[#D4A359] text-[#080912] text-xs font-semibold cursor-pointer"
          >
            Retry Query
          </button>
        </div>
      )}

      {loading && !result && (
        <div className="p-8 rounded-xl border border-white/10 bg-[#0F1224] text-sm text-[#9DA2BE]">
          Retrieving verified traditions, primary texts, and scientific frameworks...
        </div>
      )}

      {result && (
        <div className="space-y-8" data-testid="question-explorer-result">
          {/* Summary Banner */}
          <section className="p-6 rounded-xl border border-white/12 bg-[#0F1224] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular text-[#D4A359]">
              <span>
                Intent: {result.intent.replace(/_/g, ' ')} · Coverage:{' '}
                {result.confidence.replace(/_/g, ' ')}
              </span>
              <span className="text-[#9DA2BE]">
                Source mode: {result.mode === 'gemini-rag' ? 'Gemini RAG (Verified Context)' : 'Verified Archive Retrieval'}
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#ECEBF4]">
              {result.question}
            </h2>
            <p className="text-base text-[#D6D9EC] leading-relaxed">{result.summary}</p>
          </section>

          {/* Perspectives Grid */}
          {result.perspectives.length > 0 && (
            <section className="space-y-4">
              <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                Philosophical & Spiritual Perspectives
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {result.perspectives.map((p) => (
                  <div
                    key={p.objectSlug}
                    className="p-5 rounded-xl border border-white/10 bg-[#0F1224] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tabular text-[#D4A359]">
                          {p.stance} · {p.claimType.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                        {p.tradition}
                      </h4>
                      <p className="text-sm text-[#B5BAD4] leading-relaxed">{p.summary}</p>
                    </div>
                    <div className="border-t border-white/8 pt-3 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular text-[#9DA2BE] truncate">
                        Source: {p.citationLocator}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/objects/${p.objectSlug}`)}
                        className="inline-flex items-center gap-1 text-[#D4A359] hover:underline shrink-0 cursor-pointer"
                      >
                        <span>Open Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Scientific & Empirical Frameworks */}
          {result.sciences.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4EA89B]" aria-hidden="true" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                  Scientific & Theoretical Models
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {result.sciences.map((s) => (
                  <div
                    key={s.objectSlug}
                    className="p-5 rounded-xl border border-[#4EA89B]/30 bg-[#0D1623] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-mono-tabular text-[#4EA89B]">
                        {s.evidenceStatus.replace(/_/g, ' ')}
                      </p>
                      <h4 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                        {s.title}
                      </h4>
                      <p className="text-xs text-[#C6CBE0] leading-relaxed">{s.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/objects/${s.objectSlug}`)}
                      className="text-left text-xs font-medium text-[#4EA89B] hover:underline cursor-pointer"
                    >
                      Inspect Evidence & Citations →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Primary Texts & Verified Quotes */}
          {result.texts.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D4A359]" aria-hidden="true" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
                  Verified Primary Passages
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.texts.map((t, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-xl border border-white/10 bg-[#0F1224] space-y-2"
                  >
                    <p className="font-serif-display italic text-lg text-[#FBF9F5]">
                      “{t.quoteText}”
                    </p>
                    <p className="text-xs text-[#9DA2BE]">
                      {t.title} · {t.sourceLocation} ·{' '}
                      {formatAttributionConfidence(t.attributionConfidence)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Active Debates & Open Questions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="p-6 rounded-xl border border-white/10 bg-[#0F1224] space-y-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#D97757]" aria-hidden="true" />
                <h3 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                  Key Debates & Disagreements
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-[#C6CBE0] list-disc pl-5">
                {result.debates.map((d, i) => (
                  <li key={i} className="leading-relaxed">{d}</li>
                ))}
              </ul>
            </section>

            <section className="p-6 rounded-xl border border-white/10 bg-[#0F1224] space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#8B7EC8]" aria-hidden="true" />
                <h3 className="font-serif-display text-xl font-semibold text-[#ECEBF4]">
                  What Remains Open
                </h3>
              </div>
              <ul className="space-y-2 text-sm text-[#C6CBE0] list-disc pl-5">
                {result.openQuestions.map((oq, i) => (
                  <li key={i} className="leading-relaxed">{oq}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
