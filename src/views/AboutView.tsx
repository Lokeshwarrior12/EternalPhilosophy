import type { LibraryEntry, SourceRecord } from '../shared/types';

interface AboutViewProps {
  libraries: LibraryEntry[];
  sources: SourceRecord[];
}

export function AboutView({ libraries, sources }: AboutViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <header className="space-y-3">
        <p className="text-xs font-medium text-[#D4A359]">
          Editorial Standards · Epistemic Honesty · Source Attribution
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#ECEBF4]">
          Methodology, Credibility Labels & Sources
        </h1>
        <p className="text-base text-[#B5BAD4] leading-relaxed max-w-3xl">
          Eternal Philosophy is designed as a Knowledge Universe rather than a flattened encyclopedia. Each tradition speaks in its own intellectual lineage without assuming a single cultural default, while strictly separating tradition claims, historical consensus, and scientific evidence.
        </p>
      </header>

      {/* Core Principles */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
          01. Six Editorial Principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#C6CBE0]">
          {[
            ['Connected, not siloed', 'Every tradition, text, thinker, and theory is linked inside a typed knowledge graph with explicit justifications.'],
            ['Plural, not Western-default', 'Indian, Chinese, African, Persian, Indigenous, and European lineages stand on equal footing; no single count of philosophies is claimed.'],
            ['Honest about evidence', 'Tradition teachings, historical records, scientific consensus, and speculative hypotheses carry separate labels.'],
            ['Source-first', 'Every page includes primary or scholarly citations, translation credits, preservation status, and a last-reviewed date.'],
            ['Respectful of living knowledge', 'Oral and sacred traditions carry community attribution flags and display rules.'],
            ['Medical evidence distinction', 'Traditional health frameworks explicitly separate historical practice from clinical evidence.'],
          ].map(([title, desc]) => (
            <div key={title} className="p-5 rounded-xl border border-white/10 bg-[#0F1224] space-y-1.5">
              <h3 className="font-semibold text-[#ECEBF4]">{title}</h3>
              <p className="text-xs text-[#9DA2BE] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Credibility Label System */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
          02. Labels That Protect Credibility
        </h2>
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0F1224]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/12 text-[#D4A359]">
                <th className="p-3.5 font-semibold w-48">Label Set</th>
                <th className="p-3.5 font-semibold">Values & Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-[#C6CBE0]">
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Claim type</td>
                <td className="p-3.5">Tradition teaches / Historical record / Scholarly consensus / Disputed / Speculative</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Evidence status (science)</td>
                <td className="p-3.5">Established principle / Widely supported theory / Active hypothesis / Historical model / Philosophical interpretation / Speculative</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Source level</td>
                <td className="p-3.5">Primary / Scholarly / Reference / Educational / Community</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Preservation</td>
                <td className="p-3.5">Directly preserved / Fragmentary / Reconstructed from secondary accounts</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Relationship type</td>
                <td className="p-3.5">Historical influence / Conceptual similarity / Genuine disagreement</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium text-[#ECEBF4]">Sensitivity</td>
                <td className="p-3.5">Open / Community-attributed / Restricted-sacred (display rules apply)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Primary & Scholarly Sources */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
          03. Verified Sources & Licensing Registry ({sources.length})
        </h2>
        <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-[#0F1224]">
          {sources.map((s) => (
            <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-medium text-[#ECEBF4]">{s.title}</p>
                <p className="text-[#9DA2BE] mt-0.5">
                  {s.author}
                  {s.translator ? ` · Trans. ${s.translator}` : ''}
                  {s.publisher ? ` · ${s.publisher} (${s.year})` : ''}
                </p>
              </div>
              <span className="font-mono-tabular text-[#D4A359] shrink-0">
                {s.level} · {s.license}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 45 Master Libraries */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold text-[#ECEBF4]">
          04. Starting Taxonomy: 45 Master Libraries
        </h2>
        <p className="text-xs text-[#9DA2BE]">
          This is a starting taxonomy, not a claim that there are exactly 45 branches of knowledge. Every object may belong to several libraries.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {libraries.map((l) => (
            <div
              key={l.slug}
              className="p-2.5 rounded-lg border border-white/8 bg-[#0F1224] text-xs text-[#C6CBE0]"
            >
              <span className="font-mono-tabular text-[#D4A359] mr-1.5">{l.number}</span>
              <span>{l.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
