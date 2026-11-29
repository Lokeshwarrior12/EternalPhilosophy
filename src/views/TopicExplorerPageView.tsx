import { useEffect, useState } from 'react';
import { ArrowLeft, Search, Sparkles } from 'lucide-react';
import { TopicExplorerSection } from '../components/explorer/TopicExplorerSection';

interface TopicExplorerPageViewProps {
  initialTopic?: string;
  onNavigate: (path: string) => void;
}

const SUGGESTED_TOPICS = [
  'Consciousness',
  'Friedrich Nietzsche',
  'Advaita Vedanta',
  'Stoicism',
  'Quantum Entanglement',
  'Trolley Problem',
  'Taoism',
  'Ibn Rushd',
];

export function TopicExplorerPageView({
  initialTopic = 'Consciousness',
  onNavigate,
}: TopicExplorerPageViewProps) {
  const [inputTopic, setInputTopic] = useState(initialTopic);
  const [activeTopic, setActiveTopic] = useState(initialTopic);

  useEffect(() => {
    const clean = initialTopic.trim() || 'Consciousness';
    setInputTopic(clean);
    setActiveTopic(clean);
  }, [initialTopic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputTopic.trim();
    if (clean.length < 2) return;
    setActiveTopic(clean);
    onNavigate(`/explore/topic?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-16 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="inline-flex items-center gap-1.5 text-xs text-[#9DA2BE] hover:text-[#ECEBF4] mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Knowledge Explorer</span>
          </button>
          <p className="ep-label text-[#E3B55B] tracking-[0.22em]">
            Universal Learning Gateway
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#ECEBF4] mt-1">
            AI Knowledge Explorer
          </h1>
          <p className="text-sm text-[#9DA2BE] mt-2 max-w-2xl">
            Enter any philosophy, thinker, scientific theory, religion, historical movement, mathematical concept, or book for a multi-depth structured guide and verified internet learning resources.
          </p>
        </div>
      </div>

      {/* Topic Query Bar */}
      <form
        onSubmit={handleSubmit}
        className="glass rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#E3B55B] absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="topic-explorer-input" className="sr-only">
              Enter any topic to explore
            </label>
            <input
              id="topic-explorer-input"
              type="text"
              value={inputTopic}
              onChange={(e) => setInputTopic(e.target.value)}
              placeholder="Explore any topic: Stoicism, Friedrich Nietzsche, Consciousness, Quantum Entanglement..."
              className="w-full bg-[#080912] border border-white/15 rounded-xl pl-11 pr-4 py-3 text-sm text-[#ECEBF4] placeholder-[#7B809D] focus:outline-none focus:border-[#E3B55B]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-[#E3B55B] text-[#05060B] hover:bg-[#EBC273] shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Explore Topic</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono-tabular text-[#9DA2BE] mr-1">Try:</span>
          {SUGGESTED_TOPICS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setInputTopic(preset);
                setActiveTopic(preset);
                onNavigate(`/explore/topic?q=${encodeURIComponent(preset)}`);
              }}
              className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                activeTopic.toLowerCase() === preset.toLowerCase()
                  ? 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold'
                  : 'bg-[#080912] text-[#C6CBE0] border-white/12 hover:border-[#E3B55B]/60'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </form>

      <TopicExplorerSection
        topic={activeTopic}
        lightMode={false}
        onNavigate={onNavigate}
      />
    </div>
  );
}
