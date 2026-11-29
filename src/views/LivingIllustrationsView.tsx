import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Info, Layers, Orbit, Sparkles } from 'lucide-react';

interface LivingIllustrationsViewProps {
  onNavigate: (path: string) => void;
}

type IllustrationTabId =
  | 'plato-cave'
  | 'schrodinger-cat'
  | 'chariot-analogy'
  | 'five-sheaths'
  | 'relativity-curvature'
  | 'consciousness-map';

const TABS: { id: IllustrationTabId; title: string; tradition: string }[] = [
  { id: 'plato-cave', title: "Plato's Allegory of the Cave", tradition: 'Ancient Greek Philosophy' },
  { id: 'schrodinger-cat', title: "Schrödinger's Cat & Measurement", tradition: 'Quantum Foundations' },
  { id: 'chariot-analogy', title: 'The Chariot Analogy', tradition: 'Kaṭha Upaniṣad & Phaedrus' },
  { id: 'five-sheaths', title: 'Pañca Kośa (Five Sheaths)', tradition: 'Taittirīya Upaniṣad & Vedānta' },
  { id: 'relativity-curvature', title: 'Spacetime Curvature', tradition: 'General Relativity' },
  { id: 'consciousness-map', title: 'Theories of Consciousness', tradition: 'Philosophy of Mind & Neuroscience' },
];

export function LivingIllustrationsView({ onNavigate }: LivingIllustrationsViewProps) {
  const [activeTab, setActiveTab] = useState<IllustrationTabId>('plato-cave');

  // 1. Plato's Cave stage
  const [caveStage, setCaveStage] = useState<0 | 1 | 2 | 3>(0);

  // 2. Schrodinger's Cat state
  const [boxObserved, setBoxObserved] = useState(false);
  const [quantumInterp, setQuantumInterp] = useState<'copenhagen' | 'many-worlds' | 'decoherence'>('copenhagen');

  // 3. Chariot Analogy selected part
  const [chariotPart, setChariotPart] = useState<'horses' | 'reins' | 'charioteer' | 'passenger' | 'chariot'>('charioteer');

  // 4. Five Sheaths selected layer
  const [activeSheath, setActiveSheath] = useState<number>(0);

  // 5. Spacetime curvature mass
  const [stellarMass, setStellarMass] = useState<number>(55);

  // 6. Consciousness theory selected node
  const [selectedMindTheory, setSelectedMindTheory] = useState<string>('hard-problem');

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-10">
      <header className="space-y-3">
        <p className="ep-label text-[var(--accent)] tracking-[0.22em]">
          Living Knowledge Illustrations
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[var(--ink)]">
          Interactive Philosophical & Scientific Visualizers
        </h1>
        <p className="text-base text-[var(--muted)] max-w-3xl leading-relaxed">
          Explore classic thought experiments, contemplative models, and physical theories through interactive visual diagrams paired with primary philosophical context and explicit model limitations.
        </p>
      </header>

      {/* Tab Selector */}
      <nav aria-label="Interactive Illustrations" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={selected}
              className={`text-left p-4 rounded-none border transition-colors cursor-pointer ${
                selected
                  ? 'bg-[var(--bg2)] border-[var(--accent)] text-[var(--ink)]'
                  : 'bg-[var(--card-bg)] border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)]/60'
              }`}
            >
              <span className="text-xs font-mono-tabular text-[var(--accent)] block">
                {tab.tradition}
              </span>
              <span className="font-display text-xl font-normal block mt-1">{tab.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Stage */}
      <section className="rounded-none border border-[var(--rule)] bg-[var(--card-bg)] p-5 sm:p-8 space-y-6">
        {/* 1. PLATO'S CAVE */}
        {activeTab === 'plato-cave' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                  Plato’s Allegory of the Cave (Republic VII)
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Step through the four epistemic stages from sensory illusion (eikasia) to intellectual illumination (noesis).
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/objects/plato')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                <span>Open Plato Profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                '1. Shadows on the Wall',
                '2. Turning Toward the Fire',
                '3. Ascent Out of the Cave',
                '4. Contemplating the Sun',
              ].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setCaveStage(idx as 0 | 1 | 2 | 3)}
                  aria-pressed={caveStage === idx}
                  className={`px-3.5 py-2 rounded-[2px] text-xs font-mono-tabular border cursor-pointer ${
                    caveStage === idx
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 bg-[var(--bg)] rounded-none border border-[var(--rule)] p-4">
                <svg viewBox="0 0 680 320" className="w-full h-auto" role="img" aria-label="Plato Allegory of the Cave interactive diagram">
                  {/* Sky / Outside */}
                  <rect x="430" y="0" width="250" height="320" fill={caveStage >= 2 ? '#162447' : '#0B1024'} />
                  {/* Sun */}
                  <circle
                    cx="590"
                    cy="68"
                    r={caveStage === 3 ? 36 : 26}
                    fill="#F5C451"
                    opacity={caveStage >= 2 ? 0.95 : 0.35}
                  />
                  {/* Cave Rock Structure */}
                  <path d="M 0 0 L 460 0 L 430 105 L 405 180 L 455 320 L 0 320 Z" fill="#121420" stroke="#2D3148" strokeWidth="2" />
                  {/* Cave Wall (Left) */}
                  <rect x="24" y="65" width="18" height="205" fill="#2A2D40" rx="4" />
                  {/* Shadow projection */}
                  <ellipse cx="48" cy="178" rx="10" ry="26" fill="#05060B" opacity={caveStage === 0 ? 0.95 : 0.45} />
                  {/* Prisoners */}
                  <circle cx="130" cy="215" r="14" fill={caveStage === 0 ? '#E3B55B' : '#6F7594'} />
                  <rect x="116" y="232" width="28" height="36" rx="6" fill={caveStage === 0 ? '#E3B55B' : '#4C526D'} />
                  {/* Puppeteer Wall & Object */}
                  <rect x="225" y="195" width="16" height="75" fill="#323750" />
                  <polygon points="233,155 247,188 219,188" fill={caveStage === 1 ? '#E3B55B' : '#7E85A8'} />
                  {/* Fire */}
                  <polygon points="318,175 338,225 298,225" fill="#EA580C" opacity={caveStage === 1 ? 1 : 0.75} />
                  <circle cx="318" cy="195" r="34" fill="#F59E0B" opacity={caveStage === 1 ? 0.25 : 0.12} />
                  {/* Light Rays */}
                  <line x1="305" y1="190" x2="55" y2="175" stroke="#F59E0B" strokeOpacity="0.35" strokeDasharray="5 5" strokeWidth="2" />
                  {/* Ascent Path & Figure */}
                  <path d="M 350 260 Q 430 220 510 190" fill="none" stroke="#4EA89B" strokeWidth="2.5" strokeDasharray="4 4" />
                  {caveStage >= 2 && (
                    <g>
                      <circle cx={caveStage === 2 ? 465 : 540} cy={caveStage === 2 ? 175 : 155} r="14" fill="#E3B55B" />
                      <rect x={caveStage === 2 ? 452 : 527} y={caveStage === 2 ? 192 : 172} width="26" height="36" rx="6" fill="#E3B55B" />
                    </g>
                  )}
                  <text x="28" y="45" fontSize="12" fill="#9DA2BE">Shadow Wall (Eikasia)</text>
                  <text x="275" y="45" fontSize="12" fill="#9DA2BE">Fire & Objects (Pistis)</text>
                  <text x="515" y="30" fontSize="12" fill="#F5C451">The Form of the Good</text>
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-4">
                {caveStage === 0 && (
                  <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                    <h3 className="font-display text-2xl text-[var(--accent)]">Stage 1: Eikasia (Shadows)</h3>
                    <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                      Prisoners mistaking projected shadows for ultimate reality symbolize unexamined sensory opinions, inherited conventions, and secondhand appearances.
                    </p>
                  </div>
                )}
                {caveStage === 1 && (
                  <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                    <h3 className="font-display text-2xl text-[var(--accent)]">Stage 2: Pistis (Turning Around)</h3>
                    <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                      Turning toward the fire causes temporary dazzlement: realizing that physical objects cast shadows reveals a deeper causal layer behind immediate appearances.
                    </p>
                  </div>
                )}
                {caveStage === 2 && (
                  <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                    <h3 className="font-display text-2xl text-[var(--accent)]">Stage 3: Dianoia (The Steep Ascent)</h3>
                    <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                      Stepping outside into daylight mirrors mathematical and dialectical reasoning—learning through reflections before looking directly at intelligible principles.
                    </p>
                  </div>
                )}
                {caveStage === 3 && (
                  <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                    <h3 className="font-display text-2xl text-[var(--accent)]">Stage 4: Noesis (The Sun) & Return</h3>
                    <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                      The Sun represents the Form of the Good—the source of intelligibility and truth. Plato insists the philosopher must then descend back into the cave to serve civic justice.
                    </p>
                  </div>
                )}
                <div className="p-4 rounded-none border border-[var(--rule)] bg-[var(--bg2)] text-xs text-[var(--muted)] leading-relaxed flex gap-2.5">
                  <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Analogy Limit:</strong> Plato presents the Cave as an educational allegory of philosophical awakening, not a literal denial of empirical observation.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. SCHRODINGER'S CAT */}
        {activeTab === 'schrodinger-cat' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                  Schrödinger’s Cat & Quantum Measurement (1935)
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Toggle between an isolated entangled quantum state and measurement, and compare major physical interpretations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/objects/quantum-measurement-problem')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                <span>Open Measurement Problem Profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setBoxObserved((v) => !v)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] text-sm font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                {boxObserved ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                <span>{boxObserved ? 'Close Isolated Chamber (Superposition)' : 'Perform Measurement (Open Box)'}</span>
              </button>

              {(['copenhagen', 'many-worlds', 'decoherence'] as const).map((interp) => (
                <button
                  key={interp}
                  type="button"
                  onClick={() => setQuantumInterp(interp)}
                  aria-pressed={quantumInterp === interp}
                  className={`px-3.5 py-2 rounded-[2px] text-xs font-mono-tabular border capitalize cursor-pointer ${
                    quantumInterp === interp
                      ? 'bg-[var(--bg2)] text-[var(--accent)] border-[var(--accent)]'
                      : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)] hover:text-[var(--ink)]'
                  }`}
                >
                  {interp.replace('-', ' ')}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 bg-[var(--bg)] rounded-none border border-[var(--rule)] p-4">
                <svg viewBox="0 0 680 300" className="w-full h-auto" role="img" aria-label="Schrodinger Cat thought experiment diagram">
                  <rect x="60" y="35" width="560" height="230" rx="14" fill="#0F1224" stroke={boxObserved ? '#4EA89B' : '#E3B55B'} strokeWidth="2.5" strokeDasharray={boxObserved ? undefined : '8 6'} />
                  {/* Radioactive atom & wave */}
                  <circle cx="155" cy="150" r="28" fill="#182040" stroke="#60A5FA" strokeWidth="2" />
                  <circle cx="155" cy="150" r="8" fill="#60A5FA" />
                  <text x="155" y="205" textAnchor="middle" fontSize="11" fill="#9DA2BE">Quantum Atom |ψ⟩</text>

                  {/* Wave connecting to Geiger counter */}
                  <path d="M 190 150 Q 225 115 260 150 T 330 150" fill="none" stroke="#E3B55B" strokeWidth="2.5" />

                  {/* Outcome branches */}
                  {!boxObserved ? (
                    <g>
                      <rect x="355" y="70" width="230" height="160" rx="12" fill="#161A32" stroke="#E3B55B" strokeOpacity="0.6" />
                      <text x="470" y="128" textAnchor="middle" fontSize="18" fontWeight="600" fill="#E3B55B">
                        α|Undecayed⟩ + β|Decayed⟩
                      </text>
                      <text x="470" y="156" textAnchor="middle" fontSize="12" fill="#D6D9EC">
                        Macroscopic Entanglement Paradox
                      </text>
                      <text x="470" y="182" textAnchor="middle" fontSize="11" fill="#9DA2BE">
                        (Thought experiment challenging naive collapse)
                      </text>
                    </g>
                  ) : (
                    <g>
                      <rect x="360" y="65" width="220" height="72" rx="10" fill={quantumInterp === 'many-worlds' ? '#132A26' : '#132A26'} stroke="#4EA89B" strokeWidth="2" />
                      <text x="470" y="96" textAnchor="middle" fontSize="14" fontWeight="600" fill="#6EE7B7">
                        Branch A: Undecayed (50%)
                      </text>
                      <text x="470" y="118" textAnchor="middle" fontSize="11" fill="#C6CBE0">
                        {quantumInterp === 'many-worlds' ? 'Realized in Decoherent Branch A' : 'Observed definite outcome'}
                      </text>

                      <rect x="360" y="160" width="220" height="72" rx="10" fill={quantumInterp === 'many-worlds' ? '#2A1822' : '#161A2E'} stroke={quantumInterp === 'many-worlds' ? '#E07A5F' : '#4C526D'} strokeWidth="1.5" />
                      <text x="470" y="191" textAnchor="middle" fontSize="14" fontWeight="600" fill={quantumInterp === 'many-worlds' ? '#FCA5A5' : '#9DA2BE'}>
                        Branch B: Decayed (50%)
                      </text>
                      <text x="470" y="213" textAnchor="middle" fontSize="11" fill="#9DA2BE">
                        {quantumInterp === 'many-worlds' ? 'Realized in Non-Interfering Branch B' : 'Unobserved / decohered alternative'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                  <h3 className="font-display text-2xl text-[var(--accent)] capitalize">
                    {quantumInterp.replace('-', ' ')} Interpretation
                  </h3>
                  <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                    {quantumInterp === 'copenhagen' &&
                      'Treats the wave function as a predictive tool for measurement outcomes at a classical apparatus boundary, without asserting an underlying collapse mechanism.'}
                    {quantumInterp === 'many-worlds' &&
                      'Everettian unitary evolution removes wave-function collapse altogether: both macroscopic branches evolve deterministically without mutual interference.'}
                    {quantumInterp === 'decoherence' &&
                      'Shows that thermal and electromagnetic interactions with a macroscopic environment rapidly suppress interference between alive and dead states—explaining apparent classicality without solving why a single outcome is experienced.'}
                  </p>
                </div>
                <div className="p-4 rounded-none border border-[var(--rule)] bg-[var(--bg2)] text-xs text-[var(--muted)] leading-relaxed flex gap-2.5">
                  <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Historical Purpose:</strong> Erwin Schrödinger designed this scenario in 1935 as a <em>reductio ad absurdum</em> to highlight the tension between unitary quantum equations and macroscopic observation—not to claim quantum mechanics proves mystical consciousness collapse.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. CHARIOT ANALOGY */}
        {activeTab === 'chariot-analogy' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                  The Chariot Analogy: Kaṭha Upaniṣad & Plato’s Phaedrus
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Click any component of the chariot to compare classical Indian psychology of self-mastery with Plato’s tripartite soul.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/compare?ids=atman,plato')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                <span>Compare Ātman & Plato</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'passenger', label: 'Passenger (Ātman)' },
                  { id: 'charioteer', label: 'Charioteer (Buddhi / Reason)' },
                  { id: 'reins', label: 'Reins (Manas / Mind)' },
                  { id: 'horses', label: 'Horses (Indriyas / Desires)' },
                  { id: 'chariot', label: 'Chariot (Śarīra / Body)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChariotPart(item.id)}
                  aria-pressed={chariotPart === item.id}
                  className={`px-3.5 py-2 rounded-[2px] text-xs font-mono-tabular border cursor-pointer ${
                    chariotPart === item.id
                      ? 'bg-[var(--accent)] text-[var(--void)] border-[var(--accent)] font-semibold'
                      : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--rule)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 bg-[var(--bg)] rounded-none border border-[var(--rule)] p-4">
                <svg viewBox="0 0 680 300" className="w-full h-auto" role="img" aria-label="Chariot Analogy interactive diagram">
                  {/* Ground road */}
                  <line x1="30" y1="255" x2="650" y2="255" stroke="#2A304A" strokeWidth="3" />
                  {/* Chariot body */}
                  <g onClick={() => setChariotPart('chariot')} className="cursor-pointer">
                    <rect x="75" y="130" width="185" height="90" rx="12" fill={chariotPart === 'chariot' ? '#2A2212' : '#12162A'} stroke={chariotPart === 'chariot' ? '#E3B55B' : '#4C526D'} strokeWidth="2.5" />
                    <circle cx="165" cy="228" r="34" fill="#0B0E1E" stroke={chariotPart === 'chariot' ? '#E3B55B' : '#9DA2BE'} strokeWidth="3" />
                    <circle cx="165" cy="228" r="8" fill="#E3B55B" />
                  </g>
                  {/* Passenger */}
                  <g onClick={() => setChariotPart('passenger')} className="cursor-pointer">
                    <circle cx="122" cy="96" r="18" fill={chariotPart === 'passenger' ? '#E3B55B' : '#6F7594'} />
                    <rect x="104" y="116" width="36" height="44" rx="8" fill={chariotPart === 'passenger' ? '#E3B55B' : '#4C526D'} />
                    <text x="122" y="66" textAnchor="middle" fontSize="11" fill="#E3B55B">Ātman (Self)</text>
                  </g>
                  {/* Charioteer */}
                  <g onClick={() => setChariotPart('charioteer')} className="cursor-pointer">
                    <circle cx="212" cy="92" r="17" fill={chariotPart === 'charioteer' ? '#4EA89B' : '#6F7594'} />
                    <rect x="195" y="112" width="34" height="48" rx="8" fill={chariotPart === 'charioteer' ? '#4EA89B' : '#4C526D'} />
                    <text x="215" y="64" textAnchor="middle" fontSize="11" fill="#6EE7B7">Buddhi (Intellect)</text>
                  </g>
                  {/* Reins */}
                  <g onClick={() => setChariotPart('reins')} className="cursor-pointer">
                    <path d="M 229 124 Q 335 155 445 142" fill="none" stroke={chariotPart === 'reins' ? '#F5C451' : '#7C85A8'} strokeWidth={chariotPart === 'reins' ? 4 : 2.5} />
                    <path d="M 229 132 Q 345 175 455 170" fill="none" stroke={chariotPart === 'reins' ? '#F5C451' : '#7C85A8'} strokeWidth={chariotPart === 'reins' ? 4 : 2.5} />
                    <text x="345" y="132" textAnchor="middle" fontSize="11" fill="#F5C451">Manas (Reins / Mind)</text>
                  </g>
                  {/* Horses */}
                  <g onClick={() => setChariotPart('horses')} className="cursor-pointer">
                    <rect x="445" y="120" width="160" height="86" rx="14" fill={chariotPart === 'horses' ? '#2B1815' : '#141930'} stroke={chariotPart === 'horses' ? '#E07A5F' : '#565D7E'} strokeWidth="2.5" />
                    <text x="525" y="158" textAnchor="middle" fontSize="14" fontWeight="600" fill="#ECEBF4">Senses / Drives</text>
                    <text x="525" y="180" textAnchor="middle" fontSize="11" fill="#9DA2BE">Indriyas (Kaṭha) · Two Steeds (Phaedrus)</text>
                  </g>
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2.5">
                  <h3 className="font-display text-2xl text-[var(--accent)]">
                    {chariotPart === 'passenger' && 'The Passenger (Rathī / Ātman)'}
                    {chariotPart === 'charioteer' && 'The Charioteer (Sārathi / Buddhi & Logos)'}
                    {chariotPart === 'reins' && 'The Reins (Pragraha / Manas)'}
                    {chariotPart === 'horses' && 'The Horses (Indriyas & Two Steeds)'}
                    {chariotPart === 'chariot' && 'The Chariot Body (Śarīra)'}
                  </h3>
                  <p className="text-sm text-[var(--ink)]/85 leading-relaxed">
                    {chariotPart === 'passenger' &&
                      'In Kaṭha Upaniṣad 1.3.3–9, the embodied Self (Ātman) is the silent passenger riding toward liberation—distinguished from bodily instruments yet guiding the ultimate destination.'}
                    {chariotPart === 'charioteer' &&
                      'Discriminating intellect (Buddhi) in the Upaniṣads parallels Plato’s rational soul (Logistikon) in Phaedrus 246a: without steady discernment, sensory energy scatters the journey.'}
                    {chariotPart === 'reins' &&
                      'Manas (mind-attention) acts as the reins linking intellect to sense-organs. Disordered reins let impulse overtake wisdom; steady attention aligns action with discernment.'}
                    {chariotPart === 'horses' &&
                      'Kaṭha maps the horses to the five senses (Indriyas); Plato contrasts a noble spirited steed (Thymos) with an unruly appetitive steed (Epithymia). Neither tradition calls for destroying energy—both teach skillful direction.'}
                    {chariotPart === 'chariot' &&
                      'The physical body (Śarīra) is the vehicle enabling action, perception, and moral realization along the road of lived experience.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. FIVE SHEATHS */}
        {activeTab === 'five-sheaths' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                Pañca Kośa: The Five Concentric Sheaths (Taittirīya Upaniṣad)
              </h2>
              <p className="text-sm text-[var(--muted)] mt-1">
                Move inward from gross physical form to subtle mind, discerning intellect, and innermost bliss.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 flex justify-center bg-[var(--bg)] rounded-none border border-[var(--rule)] p-6">
                <svg viewBox="0 0 360 360" className="w-full max-w-[340px] h-auto" role="img" aria-label="Panca Kosa Five Sheaths concentric model">
                  {[
                    { r: 160, name: 'Annamaya', color: '#334155' },
                    { r: 130, name: 'Prāṇamaya', color: '#0F766E' },
                    { r: 100, name: 'Manomaya', color: '#2563EB' },
                    { r: 70, name: 'Vijñānamaya', color: '#9333EA' },
                    { r: 40, name: 'Ānandamaya', color: '#D97706' },
                  ].map((layer, idx) => (
                    <g key={layer.name} onClick={() => setActiveSheath(idx)} className="cursor-pointer">
                      <circle
                        cx="180"
                        cy="180"
                        r={layer.r}
                        fill={layer.color}
                        fillOpacity={activeSheath === idx ? 0.38 : 0.14}
                        stroke={activeSheath === idx ? '#F5C451' : layer.color}
                        strokeWidth={activeSheath === idx ? 3 : 1.5}
                      />
                      <text
                        x="180"
                        y={180 - layer.r + 18}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={activeSheath === idx ? '700' : '500'}
                        fill={activeSheath === idx ? '#F5C451' : '#ECEBF4'}
                      >
                        {layer.name}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="lg:col-span-6 space-y-3">
                {[
                  {
                    title: '1. Annamaya Kośa (Physical / Food Sheath)',
                    desc: 'The anatomical body sustained by nourishment, physical chemistry, and environmental exchange.',
                  },
                  {
                    title: '2. Prāṇamaya Kośa (Vital / Breath Sheath)',
                    desc: 'Physiological vitality, respiration, circulation, and metabolic energy animating the organism.',
                  },
                  {
                    title: '3. Manomaya Kośa (Mental / Sensory Sheath)',
                    desc: 'Perceptual processing, emotional reactions, memory associations, and habitual mental chatter.',
                  },
                  {
                    title: '4. Vijñānamaya Kośa (Intellect / Discernment Sheath)',
                    desc: 'Reflective judgment, ethical reasoning, scientific inquiry, and conceptual discrimination.',
                  },
                  {
                    title: '5. Ānandamaya Kośa (Bliss / Causal Sheath)',
                    desc: 'Deep restorative stillness and aesthetic/contemplative joy—pointing beyond itself toward non-dual Ātman.',
                  },
                ].map((sheath, idx) => (
                    <button
                    key={sheath.title}
                    type="button"
                    onClick={() => setActiveSheath(idx)}
                    className={`w-full text-left p-4 rounded-none border transition-colors cursor-pointer ${
                      activeSheath === idx
                        ? 'bg-[var(--bg2)] border-[var(--accent)]'
                        : 'bg-[var(--bg)] border-[var(--rule)] hover:border-[var(--accent)]/40'
                    }`}
                  >
                    <h3 className="text-sm font-semibold text-[var(--ink)]">{sheath.title}</h3>
                    <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">{sheath.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. SPACETIME CURVATURE */}
        {activeTab === 'relativity-curvature' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                  General Relativity: Mass-Energy & Spacetime Geometry
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Adjust stellar mass to visualize how stress-energy curves spacetime geodesics (and note the 2D rubber-sheet analogy limit).
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/thinkers/albert-einstein')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                <span>Open Albert Einstein Profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label htmlFor="mass-slider" className="text-sm font-medium text-[var(--ink)]">
                Central Mass Density: <strong className="text-[var(--accent)] font-mono-tabular">{stellarMass}%</strong>
              </label>
              <input
                id="mass-slider"
                type="range"
                min={10}
                max={95}
                value={stellarMass}
                onChange={(e) => setStellarMass(Number(e.target.value))}
                className="w-64 accent-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 bg-[var(--bg)] rounded-none border border-[var(--rule)] p-4">
                <svg viewBox="0 0 680 300" className="w-full h-auto" role="img" aria-label="Spacetime curvature interactive mesh">
                  {Array.from({ length: 9 }, (_, row) => {
                    const baseY = 75 + row * 22;
                    const depth = (stellarMass / 100) * 95 * Math.exp(-Math.pow((row - 4) / 2.6, 2));
                    const d = `M 40 ${baseY} Q 340 ${baseY + depth} 640 ${baseY}`;
                    return <path key={row} d={d} fill="none" stroke="#4EA89B" strokeOpacity={0.55} strokeWidth="1.5" />;
                  })}
                  {Array.from({ length: 13 }, (_, col) => {
                    const baseX = 60 + col * 46;
                    const shift = (340 - baseX) * (stellarMass / 380) * Math.exp(-Math.pow((col - 6) / 3.5, 2));
                    return (
                      <path
                        key={col}
                        d={`M ${baseX} 68 Q ${baseX + shift} 165 ${baseX} 260`}
                        fill="none"
                        stroke="#60A5FA"
                        strokeOpacity={0.35}
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  <circle cx="340" cy={135 + (stellarMass / 100) * 24} r={14 + (stellarMass / 100) * 18} fill="#F5C451" />
                  <ellipse cx="340" cy={145 + (stellarMass / 100) * 18} rx="145" ry="38" fill="none" stroke="#E3B55B" strokeDasharray="4 4" strokeWidth="1.8" />
                  <circle cx="482" cy={145 + (stellarMass / 100) * 18} r="7" fill="#60A5FA" />
                </svg>
              </div>
              <div className="lg:col-span-4 space-y-3">
                <div className="p-4 rounded-none bg-[var(--bg)] border border-[var(--rule)] space-y-2">
                  <h3 className="font-display text-xl text-[var(--accent)]">Einstein Field Equations</h3>
                  <p className="text-xs font-mono-tabular text-[var(--ink)]">G_μν + Λg_μν = (8πG/c⁴) T_μν</p>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    Matter and energy tell spacetime how to curve; curved spacetime tells freely falling objects and light rays how to move along geodesics.
                  </p>
                </div>
                <div className="p-4 rounded-none border border-[var(--rule)] bg-[var(--bg2)] text-xs text-[var(--muted)] leading-relaxed">
                  <strong>Analogy Limit:</strong> Unlike a 2D trampoline dipping downward under Earth’s gravity, 4D spacetime curves intrinsically—time itself runs measurably slower deeper in a gravitational well.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. CONSCIOUSNESS MAP */}
        {activeTab === 'consciousness-map' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-normal text-[var(--ink)]">
                  Theories of Consciousness: Cross-Tradition Concept Map
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Inspect how contemporary neuroscience, analytic philosophy of mind, and Asian non-dual traditions frame subjective experience.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/objects/consciousness')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
              >
                <span>Open Consciousness Profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                {
                  id: 'hard-problem',
                  title: 'The Hard Problem (Chalmers)',
                  tag: 'Philosophical Argument',
                  desc: 'Asks why physical neural processing is accompanied by subjective inner experience ("what it is like").',
                  slug: 'hard-problem-of-consciousness',
                },
                {
                  id: 'gwt',
                  title: 'Global Workspace Theory (Baars / Dehaene)',
                  tag: 'Scientific Hypothesis',
                  desc: 'Models conscious access as widespread ignition broadcasting specialized neural information across cortical hubs.',
                  slug: 'global-workspace-theory',
                },
                {
                  id: 'iit',
                  title: 'Integrated Information Theory (Tononi)',
                  tag: 'Active Hypothesis',
                  desc: 'Proposes consciousness corresponds to irreducible cause-effect integration (Φ), currently debated in adversarial testing.',
                  slug: 'integrated-information-theory',
                },
                {
                  id: 'panpsychism',
                  title: 'Panpsychism (Spinoza / Russellian)',
                  tag: 'Metaphysical Framework',
                  desc: 'Treats experiential or proto-experiential properties as fundamental features alongside physical structure.',
                  slug: 'panpsychism',
                },
                {
                  id: 'advaita',
                  title: 'Advaita Witness Awareness (Sākṣin)',
                  tag: 'Contemplative Tradition',
                  desc: 'Distinguishes non-objectifiable witnessing awareness from transient thoughts, sensations, and ego-identification.',
                  slug: 'advaita-vedanta',
                },
                {
                  id: 'madhyamaka',
                  title: 'Buddhist Dependent Mind (Citta / Vijñāna)',
                  tag: 'Buddhist Epistemology',
                  desc: 'Analyzes consciousness not as an eternal substance, but as a conditioned, moment-to-moment stream of knowing.',
                  slug: 'madhyamaka',
                },
              ].map((node) => (
                <article
                  key={node.id}
                  className={`text-left p-4 rounded-none border transition-colors space-y-2.5 flex flex-col justify-between ${
                    selectedMindTheory === node.id
                      ? 'bg-[var(--bg2)] border-[var(--accent)]'
                      : 'bg-[var(--bg)] border-[var(--rule)] hover:border-[var(--accent)]/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono-tabular text-[var(--accent)]">{node.tag}</span>
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl text-[var(--ink)]">{node.title}</h3>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{node.desc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMindTheory(node.id)}
                      aria-pressed={selectedMindTheory === node.id}
                      className="text-xs font-mono-tabular text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      {selectedMindTheory === node.id ? 'Selected' : 'Highlight'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/objects/${node.slug}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      <span>Read Full Profile</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bottom Cross-Links */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--rule)]">
        <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
          <Layers className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Explore deeper epistemic claims in the Knowledge Integrity Lab or enter the 3D Room.</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/integrity-lab')}
            className="px-4 py-2 rounded-[2px] text-xs font-mono-tabular border border-[var(--rule)] bg-[var(--card-bg)] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
          >
            Open Knowledge Integrity Lab
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/philosophy-room')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-xs font-semibold bg-[var(--accent)] text-[var(--void)] cursor-pointer"
          >
            <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enter Philosophy Room</span>
          </button>
        </div>
      </div>
    </div>
  );
}
