import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  XCircle,
} from 'lucide-react';
import type { BookChapterStudio } from '../../shared/types';
import { adaptSlideNarrativeForLevel } from '../../shared/bookStudioLogic';
import { InteractiveDiagramView } from './InteractiveDiagramView';

interface ChapterPresentationPlayerProps {
  bookTitle: string;
  chapter: BookChapterStudio;
  chapterIndex: number;
  totalChapters: number;
  initialSlideIndex?: number;
  lightMode?: boolean;
  completedQuizIds?: string[];
  onSlidePositionChange?: (chapterIndex: number, slideIndex: number) => void;
  onSelectChapter?: (chapterIndex: number) => void;
  onQuizSolved?: (quizId: string) => void;
}

type StudioTab = 'presentation' | 'excerpt' | 'simplified' | 'diagram';
type DepthLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export function ChapterPresentationPlayer({
  bookTitle,
  chapter,
  chapterIndex,
  totalChapters,
  initialSlideIndex = 0,
  lightMode = false,
  completedQuizIds = [],
  onSlidePositionChange,
  onSelectChapter,
  onQuizSolved,
}: ChapterPresentationPlayerProps) {
  const [slideIndex, setSlideIndex] = useState(
    Math.min(Math.max(0, initialSlideIndex), Math.max(0, chapter.slides.length - 1))
  );
  const [viewMode, setViewMode] = useState<StudioTab>('presentation');
  const [depthLevel, setDepthLevel] = useState<DepthLevel>(chapter.readingLevel);
  const [fullscreen, setFullscreen] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  useEffect(() => {
    const safeIdx = Math.min(
      Math.max(0, initialSlideIndex),
      Math.max(0, chapter.slides.length - 1)
    );
    setSlideIndex(safeIdx);
    setExpandedTerm(null);
  }, [chapter.id, chapter.slides.length, initialSlideIndex]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      if (e.key === 'ArrowRight') goToSlide(slideIndex + 1);
      if (e.key === 'ArrowLeft') goToSlide(slideIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullscreen, slideIndex, chapter.slides.length]);

  const currentSlide = chapter.slides[slideIndex] ?? chapter.slides[0];

  const goToSlide = (nextIdx: number) => {
    const clamped = Math.min(Math.max(0, nextIdx), chapter.slides.length - 1);
    setSlideIndex(clamped);
    onSlidePositionChange?.(chapterIndex, clamped);
  };

  const handleQuizOption = (quizId: string, optionIdx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [quizId]: optionIdx }));
    if (optionIdx === correctIdx) {
      onQuizSolved?.(quizId);
    }
  };

  const borderCol = lightMode && !fullscreen ? 'border-[#DFD8CA]' : 'border-white/12';
  const shellBg = fullscreen
    ? 'bg-[#080912] text-[#ECEBF4]'
    : lightMode
      ? 'bg-[#F3EFE6] text-[#1C1917]'
      : 'bg-[#0F1224] text-[#ECEBF4]';
  const cardBg = fullscreen
    ? 'bg-[#0F1224]'
    : lightMode
      ? 'bg-[#FBF9F5]'
      : 'bg-[#080912]/90';
  const headingCol = fullscreen || !lightMode ? 'text-[#ECEBF4]' : 'text-[#1C1917]';
  const bodyCol = fullscreen || !lightMode ? 'text-[#D6D9EC]' : 'text-[#292524]';
  const mutedCol = fullscreen || !lightMode ? 'text-[#9DA2BE]' : 'text-[#57534E]';
  const accentCol = fullscreen || !lightMode ? 'text-[#E3B55B]' : 'text-[#8A5A19]';
  const activeBtn =
    fullscreen || !lightMode
      ? 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold'
      : 'bg-[#8A5A19] text-[#FBF9F5] border-[#8A5A19] font-semibold';
  const idleBtn =
    fullscreen || !lightMode
      ? 'bg-[#080912] text-[#C6CBE0] border-white/15 hover:border-[#E3B55B]/60'
      : 'bg-[#FBF9F5] text-[#44403C] border-[#DFD8CA] hover:border-[#8A5A19]';

  const adapted = currentSlide
    ? adaptSlideNarrativeForLevel(currentSlide, depthLevel)
    : null;

  const progressPct = Math.round(
    ((slideIndex + 1) / Math.max(1, chapter.slides.length)) * 100
  );

  const playerContent = (
    <div
      className={`${
        fullscreen
          ? 'fixed inset-0 z-[90] overflow-y-auto p-5 sm:p-10 flex flex-col justify-between'
          : 'rounded-2xl border p-5 sm:p-7 space-y-6'
      } ${borderCol} ${shellBg}`}
      role={fullscreen ? 'dialog' : undefined}
      aria-modal={fullscreen ? 'true' : undefined}
      aria-label={`Presentation Studio: ${chapter.title}`}
    >
      {/* Header Strip */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className={`text-xs font-medium ${accentCol}`}>
              {bookTitle} · Chapter {chapter.chapterNumber} of {totalChapters} · {chapter.estimatedMinutes} min
            </p>
            <h3 className={`font-serif-display text-2xl sm:text-3xl font-semibold ${headingCol}`}>
              {chapter.title}
            </h3>
            {chapter.subtitle && (
              <p className={`text-xs ${mutedCol}`}>{chapter.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Explanation depth">
              {(['Beginner', 'Intermediate', 'Advanced'] as DepthLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDepthLevel(lvl)}
                  aria-pressed={depthLevel === lvl}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                    depthLevel === lvl ? activeBtn : idleBtn
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFullscreen((v) => !v)}
              aria-label={fullscreen ? 'Exit presentation fullscreen' : 'Enter presentation fullscreen'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border cursor-pointer ${idleBtn}`}
            >
              {fullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Fullscreen</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Book study modes">
          {(
            [
              { id: 'presentation', label: 'Visual Presentation' },
              { id: 'diagram', label: 'Interactive Diagram' },
              { id: 'simplified', label: 'Simplified Explanation' },
              { id: 'excerpt', label: 'Read Excerpt & Context' },
            ] as { id: StudioTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={viewMode === tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                viewMode === tab.id ? activeBtn : idleBtn
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Slide Progress Bar */}
        {viewMode === 'presentation' && (
          <div className="space-y-1.5">
            <div className={`flex items-center justify-between text-xs font-mono-tabular ${mutedCol}`}>
              <span>
                Slide {slideIndex + 1} of {chapter.slides.length}
              </span>
              <span>{progressPct}% complete</span>
            </div>
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${fullscreen || !lightMode ? 'bg-white/10' : 'bg-[#DFD8CA]'}`}>
              <div
                className="h-full bg-[#E3B55B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Active Mode Canvas */}
      <div className={fullscreen ? 'my-6 max-w-5xl mx-auto w-full' : ''}>
        {viewMode === 'presentation' && currentSlide && adapted && (
          <div className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${borderCol} ${cardBg}`}>
            <div className="space-y-2">
              <p className={`text-xs font-medium ${accentCol}`}>
                {currentSlide.title}
                {currentSlide.subtitle ? ` · ${currentSlide.subtitle}` : ''}
              </p>
              <h4 className={`font-serif-display text-2xl sm:text-3xl font-semibold leading-tight ${headingCol}`}>
                {adapted.headline}
              </h4>
            </div>

            {/* Distinct Author Claim vs. Studio Commentary blocks */}
            {currentSlide.authorClaim && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border ${borderCol} ${shellBg} space-y-1.5`}>
                  <p className={`text-xs font-semibold ${accentCol}`}>Author’s Position</p>
                  <p className={`text-sm leading-relaxed ${bodyCol}`}>
                    {currentSlide.authorClaim}
                  </p>
                </div>
                <div className={`p-4 rounded-xl border ${borderCol} ${shellBg} space-y-1.5`}>
                  <p className={`text-xs font-semibold ${accentCol}`}>Studio Commentary</p>
                  <p className={`text-sm leading-relaxed ${bodyCol}`}>{adapted.body}</p>
                </div>
              </div>
            )}

            {!currentSlide.authorClaim && (
              <p className={`text-base leading-relaxed max-w-3xl ${bodyCol}`}>
                {adapted.body}
              </p>
            )}

            {currentSlide.visualCallout && (
              <div className={`p-4 rounded-xl border ${borderCol} ${shellBg}`}>
                <p className={`text-sm font-serif-display italic ${headingCol}`}>
                  {currentSlide.visualCallout}
                </p>
              </div>
            )}

            {currentSlide.verifiedQuote && (
              <blockquote className={`p-5 rounded-xl border ${borderCol} ${shellBg} space-y-2`}>
                <p className={`font-serif-display italic text-lg leading-relaxed ${headingCol}`}>
                  “{currentSlide.verifiedQuote.text}”
                </p>
                <footer className={`text-xs ${mutedCol}`}>
                  {currentSlide.verifiedQuote.citation}
                </footer>
              </blockquote>
            )}

            {adapted.points.length > 0 && (
              <ul className={`space-y-2 list-disc pl-5 text-sm leading-relaxed ${bodyCol}`}>
                {adapted.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            )}

            {currentSlide.diagram && (
              <InteractiveDiagramView
                diagram={currentSlide.diagram}
                lightMode={lightMode && !fullscreen}
              />
            )}

            {/* Clickable Key Terms */}
            {currentSlide.terms && currentSlide.terms.length > 0 && (
              <div className="space-y-2.5">
                <p className={`text-xs font-semibold ${accentCol}`}>
                  Click a term to inspect its definition in context:
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentSlide.terms.map((t) => {
                    const isOpen = expandedTerm === t.term;
                    return (
                      <button
                        key={t.term}
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedTerm(isOpen ? null : t.term)}
                        className={`px-3.5 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                          isOpen ? activeBtn : idleBtn
                        }`}
                      >
                        {t.term}
                      </button>
                    );
                  })}
                </div>
                {expandedTerm && (
                  <div className={`p-4 rounded-xl border ${borderCol} ${shellBg} space-y-1`}>
                    {currentSlide.terms
                      .filter((t) => t.term === expandedTerm)
                      .map((t) => (
                        <div key={t.term} className="space-y-1 text-xs sm:text-sm">
                          <p className={`font-semibold ${headingCol}`}>{t.term}</p>
                          <p className={bodyCol}>{t.definition}</p>
                          <p className={`text-xs ${mutedCol}`}>In this work: {t.contextInBook}</p>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Interactive Quiz Check */}
            {currentSlide.quiz && (
              <div className={`p-5 rounded-xl border ${borderCol} ${shellBg} space-y-3`}>
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-xs font-semibold ${accentCol}`}>Knowledge Check</p>
                  {completedQuizIds.includes(currentSlide.quiz.id) && (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>
                <p className={`text-sm sm:text-base font-medium ${headingCol}`}>
                  {currentSlide.quiz.prompt}
                </p>
                <div className="space-y-2">
                  {currentSlide.quiz.options.map((opt, idx) => {
                    const chosen = selectedAnswers[currentSlide.quiz!.id];
                    const hasAnswered = typeof chosen === 'number';
                    const isThisChosen = chosen === idx;
                    const isCorrect = idx === currentSlide.quiz!.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          handleQuizOption(
                            currentSlide.quiz!.id,
                            idx,
                            currentSlide.quiz!.correctIndex
                          )
                        }
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2.5 transition-colors cursor-pointer ${
                          hasAnswered && isCorrect
                            ? 'border-emerald-500/70 bg-emerald-500/10'
                            : hasAnswered && isThisChosen && !isCorrect
                              ? 'border-rose-500/70 bg-rose-500/10'
                              : idleBtn
                        }`}
                      >
                        <span className="font-mono-tabular font-semibold shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {hasAnswered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {hasAnswered && isThisChosen && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {typeof selectedAnswers[currentSlide.quiz.id] === 'number' && (
                  <p className={`text-xs leading-relaxed pt-1 ${mutedCol}`}>
                    {currentSlide.quiz.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {viewMode === 'diagram' && (
          <InteractiveDiagramView
            diagram={chapter.diagram}
            lightMode={lightMode && !fullscreen}
          />
        )}

        {viewMode === 'simplified' && (
          <div className={`rounded-2xl border p-6 space-y-5 ${borderCol} ${cardBg}`}>
            <p className={`text-xs font-medium ${accentCol}`}>
              Plain-Language Guide · Core Question
            </p>
            <h4 className={`font-serif-display text-2xl font-semibold ${headingCol}`}>
              {chapter.coreQuestion}
            </h4>
            <p className={`text-base leading-relaxed ${bodyCol}`}>
              {chapter.simplifiedSummary}
            </p>
            <div className="space-y-2">
              <p className={`text-xs font-semibold ${accentCol}`}>Key Takeaways</p>
              <ul className={`list-disc pl-5 space-y-1.5 text-sm ${bodyCol}`}>
                {chapter.keyTakeaways.map((tk, i) => (
                  <li key={i}>{tk}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {viewMode === 'excerpt' && (
          <div className={`rounded-2xl border p-6 space-y-5 ${borderCol} ${cardBg}`}>
            <div className="flex items-center gap-2">
              <BookOpen className={`w-4 h-4 ${accentCol}`} aria-hidden="true" />
              <p className={`text-xs font-semibold ${accentCol}`}>
                Chapter Context & Textual Structure
              </p>
            </div>
            <p className={`text-base leading-relaxed ${bodyCol}`}>
              {chapter.excerptOrContext}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className={`p-4 rounded-xl border ${borderCol} ${shellBg} space-y-1`}>
                <p className={`text-xs font-semibold ${accentCol}`}>Primary Author Claim</p>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {chapter.authorClaimSummary}
                </p>
              </div>
              <div className={`p-4 rounded-xl border ${borderCol} ${shellBg} space-y-1`}>
                <p className={`text-xs font-semibold ${accentCol}`}>Scholarly Commentary</p>
                <p className={`text-sm leading-relaxed ${bodyCol}`}>
                  {chapter.commentarySummary}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Navigation Bar */}
      {viewMode === 'presentation' && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={slideIndex === 0}
            onClick={() => goToSlide(slideIndex - 1)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs border transition-colors ${
              slideIndex === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            } ${idleBtn}`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous Slide</span>
          </button>

          <div className="flex items-center gap-1.5" role="group" aria-label="Jump to slide">
            {chapter.slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Slide ${idx + 1}: ${sl.title}`}
                aria-current={slideIndex === idx ? 'step' : undefined}
                className={`px-2.5 py-1 rounded-md text-xs font-mono-tabular border cursor-pointer ${
                  slideIndex === idx ? activeBtn : idleBtn
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {slideIndex < chapter.slides.length - 1 ? (
            <button
              type="button"
              onClick={() => goToSlide(slideIndex + 1)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs border cursor-pointer ${activeBtn}`}
            >
              <span>Next Slide</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : chapterIndex + 1 < totalChapters && onSelectChapter ? (
            <button
              type="button"
              onClick={() => onSelectChapter(chapterIndex + 1)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs border cursor-pointer ${activeBtn}`}
            >
              <span>Next Chapter</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <span className={`text-xs font-medium ${accentCol}`}>End of Chapter Deck</span>
          )}
        </div>
      )}
    </div>
  );

  return playerContent;
}
