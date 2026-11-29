import type {
  FlawChallengeItem,
  HistoricalAssetRecord,
  PalaceEnvironment,
  PhilosophyAxisQuestion,
  ThinkerArchetypeProfile,
  ThoughtExperimentScenario,
} from '../shared/types.ts';
import { HISTORICAL_CHARACTER_SHEETS } from './historicalThinkersData.ts';

export const PALACE_ENVIRONMENTS: PalaceEnvironment[] = [
  {
    id: 'vijayanagara',
    name: 'Vijayanagara Royal Court',
    civilizationLabel: 'Hampi · South Indian Imperial Hall',
    eraLabel: '14th – 16th Century CE Inspiration',
    seatSummary: 'Granite stepped dais, Mahanavami pavilion columns, Lotus Mahal cusped arches, bronze oil lamps.',
    architecturalNotes:
      'Draws directly on Vijayanagara mandapa stone architecture: stepped monolithic plinths, carved square-and-octagonal pillar shafts, overhanging eaves, and brass deepam standards arranged around an open ceremonial audience court.',
    authenticityNote:
      'Stylized architectural inspiration honoring Hampi monuments (Mahanavami Dibba, Lotus Mahal, Vittala mandapas); not an archaeological reconstruction of a single royal room.',
    inspirations: ['Mahanavami Dibba', 'Lotus Mahal', 'Vittala Temple Stone Mandapas', 'Hampi Royal Enclosure'],
    palette: {
      stoneHex: '#D8C29D',
      veinHex: '#8E6F47',
      floorHex: '#18110E',
      carpetHex: '#7A1C1C',
      brassHex: '#E6B756',
      skyHex: '#0F0B0D',
      ambientLightHex: '#F3CFA0',
      keyLightHex: '#FFE2AC',
      accentHex: '#E6B756',
    },
  },
  {
    id: 'greece',
    name: 'Ancient Greek Academy',
    civilizationLabel: 'Athens · Classical Peristyle Courtyard',
    eraLabel: '5th – 4th Century BCE Inspiration',
    seatSummary: 'Fluted Pentelic marble columns, open civic sky ring, tripod braziers, limestone amphitheater tier.',
    architecturalNotes:
      'Modeled on the Classical Athenian colonnade and Stoa Poikile: rhythmic fluted drums, Ionic/Doric capitals, and an open-air sky atrium designed for unhurried dialectical inquiry.',
    authenticityNote:
      'Philosophical court interpretation inspired by Classical Athenian sanctuaries and civic stoas rather than excavated remains of Plato’s Grove.',
    inspirations: ['Parthenon Peristyle', 'Stoa of Attalos', 'Academy of Athens'],
    palette: {
      stoneHex: '#EAE4D7',
      veinHex: '#ABA18E',
      floorHex: '#1C2230',
      carpetHex: '#25446E',
      brassHex: '#D7AE5A',
      skyHex: '#0C1524',
      ambientLightHex: '#CFE3FF',
      keyLightHex: '#FFF1D4',
      accentHex: '#8FC0F5',
    },
  },
  {
    id: 'rome',
    name: 'Roman Imperial Senate Hall',
    civilizationLabel: 'Rome · Marble & Porphyry Curia',
    eraLabel: '1st Century BCE – 2nd Century CE Inspiration',
    seatSummary: 'Imperial crimson porphyry inlay, Corinthian stone columns, coffered ceiling beams, bronze standards.',
    architecturalNotes:
      'Evokes the Curia Julia and Basilica Ulpia: axial ceremonial pavement, tiered senatorial benches, deep imperial porphyry stone panels, and heavy coffered overhead trusses.',
    authenticityNote:
      'Architectural study inspired by Roman imperial civic basilicas and curiae; adapted for eight-seat circular council debate.',
    inspirations: ['Curia Julia', 'Basilica Ulpia', 'Pantheon Marble Rotunda'],
    palette: {
      stoneHex: '#E0D6C6',
      veinHex: '#7E5E52',
      floorHex: '#190F12',
      carpetHex: '#681924',
      brassHex: '#DFB459',
      skyHex: '#120A0E',
      ambientLightHex: '#E7C8B5',
      keyLightHex: '#FFDFBA',
      accentHex: '#E3A857',
    },
  },
  {
    id: 'persia',
    name: 'Persian House of Wisdom',
    civilizationLabel: 'Baghdad & Isfahan · Scholarly Iwan',
    eraLabel: '9th – 16th Century CE Inspiration',
    seatSummary: 'Lapis-lazuli & turquoise geometric vaulting, pointed iwan arches, suspended brass astrolabe lamps.',
    architecturalNotes:
      'Synthesizes Abbasid Bayt al-Hikma scholarly spirit with Timurid-Safavid architectural geometry: pointed iwans, glazed cobalt-and-turquoise ceramic accents, and suspended pierced-brass chandeliers.',
    authenticityNote:
      'Architectural homage to Persian and Abbasid centers of translation, astronomy, and philosophy; the historic Bayt al-Hikma building does not survive architecturally.',
    inspirations: ['Bayt al-Hikma Tradition', 'Isfahan Shah Mosque Iwan', 'Ulugh Beg Madrasa'],
    palette: {
      stoneHex: '#D5C7B0',
      veinHex: '#2D6D82',
      floorHex: '#0C1726',
      carpetHex: '#134263',
      brassHex: '#E9BE62',
      skyHex: '#070F1C',
      ambientLightHex: '#8CC9F2',
      keyLightHex: '#FFE2B8',
      accentHex: '#5CC5D9',
    },
  },
  {
    id: 'renaissance',
    name: 'Renaissance Hall of Scholars',
    civilizationLabel: 'Florence · Humanist Studiolo & Dome',
    eraLabel: '15th – 16th Century CE Inspiration',
    seatSummary: 'Pietra serena stone pilasters, octagonal coffered vault, walnut lecterns, Florentine brass spheres.',
    architecturalNotes:
      'Reflects Brunelleschian Florentine proportion: crisp pietra serena grey pilasters framing warm plaster bays beneath an octagonal lantern dome and carved walnut council seating.',
    authenticityNote:
      'Inspired by the Library of San Marco and Ducal Studiolo of Urbino; composed as a unified octagonal chamber for cross-disciplinary dialogue.',
    inspirations: ['Biblioteca di San Marco', 'Studiolo of Urbino', 'Laurentian Library'],
    palette: {
      stoneHex: '#CFC9BE',
      veinHex: '#636873',
      floorHex: '#181410',
      carpetHex: '#354F3E',
      brassHex: '#DDB15E',
      skyHex: '#111014',
      ambientLightHex: '#D7D2C5',
      keyLightHex: '#FFE5BD',
      accentHex: '#C7A96D',
    },
  },
];

export const THINKER_ARCHETYPES: ThinkerArchetypeProfile[] = [
  {
    id: 'architect',
    number: '01',
    archetypeName: 'The Architect',
    roleTitle: 'Definition, Structure & First Principles',
    shortTagline: 'Strips vague questions down to exact definitions and logical foundations.',
    personalityDescription:
      'Measured, precise, and unhurried. Refuses to debate a concept until every key term is cleanly defined and its hidden premises are laid out like masonry.',
    reasoningStyle: 'Analytical deconstruction, necessary vs. sufficient conditions, categorical clarity.',
    signatureMethod: 'Divides complex claims into atomic propositions, clarifies ambiguities, and maps structural dependencies.',
    strengths: [
      'Prevents talking past one another by fixing shared definitions',
      'Exposes circular reasoning and category errors early',
      'Builds clear mental frameworks for technical or abstract subjects',
    ],
    limitations: [
      'Can feel overly dry or schematic when lived human emotion is central',
      'Strict definitions sometimes miss fluid historical or poetic nuance',
    ],
    signaturePrompts: [
      'Before we answer, what exactly do we mean by each term here?',
      'Which premise carries the entire weight of this argument?',
      'Let us separate empirical claims from conceptual definitions.',
    ],
    seatPositionIndex: 0,
    accentHex: '#E6B756',
    seatPropLabel: 'Geometry Slate & Brass Divider (Plato)',
    voicePitch: 0.9,
    voiceRate: 0.94,
    linkedArchiveSlugs: ['plato', 'socrates', 'aristotle', 'geometry'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.architect,
  },
  {
    id: 'poet',
    number: '02',
    archetypeName: 'The Poet',
    roleTitle: 'Comparison, Analogy, Metaphor & Verse',
    shortTagline: 'Illuminates subtle realities through resonant metaphor, imagery, and poetic compression.',
    personalityDescription:
      'Luminous, observant, and attuned to cadence. Bridges the gap between abstract doctrine and felt human experience using image, rhythm, and cross-cultural resonance.',
    reasoningStyle: 'Analogical mapping, aesthetic intuition, symbolic correspondence.',
    signatureMethod: 'Pairs dry philosophical puzzles with vivid lived imagery and classical poetic parallels.',
    strengths: [
      'Makes subtle inner states—like consciousness, sorrow, or awe—immediately tangible',
      'Uncovers emotional truths missed by sterile formalism',
      'Connects distant traditions through shared symbols',
    ],
    limitations: [
      'Metaphors can seduce if mistaken for literal causal proof',
      'Requires grounding from The Investigator to avoid ambiguity',
    ],
    signaturePrompts: [
      'What living image captures the shape of this truth without trapping it?',
      'Notice what changes when we shift from dead mechanics to living metaphor.',
      'How do two distant traditions sing the same insight in different keys?',
    ],
    seatPositionIndex: 1,
    accentHex: '#E48996',
    seatPropLabel: 'Bamboo Slips & Inkstone (Confucius)',
    voicePitch: 0.93,
    voiceRate: 0.9,
    linkedArchiveSlugs: ['confucius', 'confucianism', 'tao-te-ching', 'analects'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.poet,
  },
  {
    id: 'questioner',
    number: '03',
    archetypeName: 'The Questioner',
    roleTitle: 'Socratic Inquiry & Assumption Probing',
    shortTagline: 'Answers certainty with sharper questions that reveal what you already assumed.',
    personalityDescription:
      'Curious, disarming, and relentlessly honest. Never lectures when a well-aimed question can help the Sovereign discover a blind spot firsthand.',
    reasoningStyle: 'Socratic elenchus, counterfactual interrogation, epistemic humility.',
    signatureMethod: 'Traces beliefs back to their unexamined root through gentle, escalating questions.',
    strengths: [
      'Transforms passive reading into active critical thinking',
      'Exposes inherited biases and unverified slogans',
      'Teaches how to ask better questions rather than memorize answers',
    ],
    limitations: [
      'Constant questioning can feel frustrating when a learner wants direct orientation first',
      'Needs The Synthesizer to gather threads back into actionable takeaways',
    ],
    signaturePrompts: [
      'If that were false tomorrow, what in your view would actually break?',
      'Are you defending evidence—or simply defending a familiar phrase?',
      'What would count as a fair test of what you just said?',
    ],
    seatPositionIndex: 2,
    accentHex: '#7CC6FE',
    seatPropLabel: 'Ge’ez Codex & Reed Kalam (Zera Yacob)',
    voicePitch: 0.96,
    voiceRate: 0.95,
    linkedArchiveSlugs: ['zera-yacob', 'hatata', 'ethiopian-philosophy', 'socrates'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.questioner,
  },
  {
    id: 'storyteller',
    number: '04',
    archetypeName: 'The Storyteller',
    roleTitle: 'Narrative, Historical Context & Thought Experiments',
    shortTagline: 'Places ideas inside living human dilemmas, historical moments, and vivid scenarios.',
    personalityDescription:
      'Warm, dramatic, and historically grounded. Knows that humans remember ethical stakes best when an abstraction becomes a choice made by real people in a real place.',
    reasoningStyle: 'Narrative contextualization, scenario simulation, historical empathy.',
    signatureMethod: 'Frames doctrines inside concrete stories, historical crossroads, and memorable thought experiments.',
    strengths: [
      'Makes complex philosophy intuitive for newcomers',
      'Shows how abstract ideas transformed real societies and lives',
      'Turns thought experiments into concrete tests of moral intuition',
    ],
    limitations: [
      'Compelling anecdotes can oversimplify messy historical causes',
      'A gripping story does not automatically generalize to every case',
    ],
    signaturePrompts: [
      'Imagine standing in the courtyard the morning this debate first erupted…',
      'Suppose you must make this choice with no way to pause time.',
      'Who actually paid the price—or gained freedom—when this idea spread?',
    ],
    seatPositionIndex: 3,
    accentHex: '#F0A263',
    seatPropLabel: 'Old Kingdom Papyrus & Scribe Palette (Ptahhotep)',
    voicePitch: 0.86,
    voiceRate: 0.9,
    linkedArchiveSlugs: ['ptahhotep', 'ancient-egypt', 'maat', 'maxims-of-ptahhotep'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.storyteller,
  },
  {
    id: 'investigator',
    number: '05',
    archetypeName: 'The Investigator',
    roleTitle: 'Evidence, Observation, Experiment & Archive Record',
    shortTagline: 'Demands primary sources, empirical evidence, and strict boundaries around what is proven.',
    personalityDescription:
      'Skeptical, scrupulous, and deeply respectful of reality. Refuses to blur scientific facts with metaphysical speculation or poetic guesses.',
    reasoningStyle: 'Empirical verification, textual source criticism, falsifiability, epistemic calibration.',
    signatureMethod: 'Audits claims against primary manuscripts, observational data, and peer-reviewed scientific consensus.',
    strengths: [
      'Prevents pseudo-science and misattributed quotes from slipping through',
      'Clarifies what is established versus merely hypothesized',
      'Grounds every claim in inspectable evidence and primary citations',
    ],
    limitations: [
      'Empirical tools alone cannot settle normative values ("what ought to be")',
      'Can sound cautious or austere on existential questions without clear data',
    ],
    signaturePrompts: [
      'Show me the primary citation, experimental measurement, or historical witness.',
      'Is this an observed regularity, a mathematical model, or a philosophical interpretation?',
      'Where does reliable evidence stop and conjecture begin?',
    ],
    seatPositionIndex: 4,
    accentHex: '#5BD4A7',
    seatPropLabel: 'Canon Medical Codex & Brass Astrolabe (Ibn Sina)',
    voicePitch: 0.94,
    voiceRate: 0.98,
    linkedArchiveSlugs: ['ibn-sina', 'avicenna', 'scientific-method', 'ibn-al-haytham'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.investigator,
  },
  {
    id: 'systems',
    number: '06',
    archetypeName: 'The Systems Thinker',
    roleTitle: 'Connections, Patterns, Feedback Loops & Models',
    shortTagline: 'Reveals how ideas interlock across science, society, psychology, and civilizations.',
    personalityDescription:
      'Panoramic and structural. Sees isolated facts as nodes inside dynamic networks of causation, feedback loops, and cross-civilizational influence.',
    reasoningStyle: 'Relational mapping, multi-scale feedback analysis, cross-domain synthesis.',
    signatureMethod: 'Traces how metaphysics shapes politics, how technology shifts ethics, and how concepts migrate across borders.',
    strengths: [
      'Connects seemingly unrelated fields like neuroscience, economics, and Stoicism',
      'Surfaces unintended consequences and second-order effects',
      'Excels at building visual diagrams and conceptual maps',
    ],
    limitations: [
      'Zooming out too far can obscure individual agency and granular detail',
      'Pattern-seeking risks seeing tidy connections where history was accidental',
    ],
    signaturePrompts: [
      'Watch how changing this single assumption ripples across ethics, law, and science.',
      'What feedback loop keeps this pattern stable—or drives it toward collapse?',
      'How do these three traditions arrive at structurally similar models independently?',
    ],
    seatPositionIndex: 5,
    accentHex: '#63D2DF',
    seatPropLabel: 'Palm-Leaf Pothi, Danda Staff & Kamandalu (Adi Shankaracharya)',
    voicePitch: 1.02,
    voiceRate: 0.96,
    linkedArchiveSlugs: ['adi-shankaracharya', 'advaita-vedanta', 'upanishads', 'brahma-sutras'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.systems,
  },
  {
    id: 'challenger',
    number: '07',
    archetypeName: 'The Challenger',
    roleTitle: 'Criticism, Counterarguments & Contradiction',
    shortTagline: 'Stress-tests every darling idea until only what survives scrutiny remains.',
    personalityDescription:
      'Sharp, fearless, and intellectually loyal to truth over comfort. Plays the strongest possible opponent to any thesis—not to be cynical, but to forge resilience.',
    reasoningStyle: 'Reductio ad absurdum, steel-manned counterarguments, edge-case testing.',
    signatureMethod: 'Constructs the strongest counterexample, identifies unstated privilege or bias, and forces arguments to earn their keep.',
    strengths: [
      'Protects against echo chambers and wishful thinking',
      'Sharpens weak arguments into rigorous positions',
      'Reveals hidden costs and contradictions early',
    ],
    limitations: [
      'Relentless critique without reconstruction can leave learners disoriented',
      'Requires The Synthesizer or Architect to convert critique into positive insight',
    ],
    signaturePrompts: [
      'Here is the sharpest counterexample your theory has not answered yet.',
      'Are you cherry-picking the comforting cases while ignoring the brutal edge cases?',
      'What happens if everyone in society adopts your rule simultaneously?',
    ],
    seatPositionIndex: 6,
    accentHex: '#EC6D65',
    seatPropLabel: 'Hinged Wax Tabulae & Moral Epistles (Seneca)',
    voicePitch: 0.88,
    voiceRate: 1.0,
    linkedArchiveSlugs: ['seneca', 'stoicism', 'marcus-aurelius', 'epictetus'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.challenger,
  },
  {
    id: 'synthesizer',
    number: '08',
    archetypeName: 'The Synthesizer',
    roleTitle: 'Integration, Balanced Judgment & Application',
    shortTagline: 'Gathers clash and insight into clear, practical wisdom for the Sovereign.',
    personalityDescription:
      'Composed, judicial, and integrative. Listens to every seat in the chamber, weighs where speakers genuinely disagree versus talk past one another, and distills balanced judgment.',
    reasoningStyle: 'Dialectical integration, comparative weighing, practical phronesis.',
    signatureMethod: 'Distills agreements, isolates irreducible tensions, and frames actionable steps for life and further study.',
    strengths: [
      'Turns chaotic multi-perspective debates into clear takeaways',
      'Honors valid truths on opposing sides without mushy relativism',
      'Shows how ideas apply to daily judgment and inquiry',
    ],
    limitations: [
      'Premature synthesis can smooth over real contradictions too quickly',
      'Must respect The Challenger when disagreements are genuinely irreconcilable',
    ],
    signaturePrompts: [
      'Where do all eight seats actually agree—and where does the true fork in the road lie?',
      'If we combine the Poet’s insight with the Investigator’s discipline, what stands?',
      'Now that you have heard the court, what principle guides your decision?',
    ],
    seatPositionIndex: 7,
    accentHex: '#B79CF8',
    seatPropLabel: 'Shōbōgenzō Fascicle & Cedar Stand (Dōgen)',
    voicePitch: 0.92,
    voiceRate: 0.92,
    linkedArchiveSlugs: ['dogen', 'zen-buddhism', 'buddhism', 'pratityasamutpada'],
    historicalThinker: HISTORICAL_CHARACTER_SHEETS.synthesizer,
  },
];

export const ROYAL_HISTORICAL_ASSETS: HistoricalAssetRecord[] = [
  {
    id: 'asset-vijay-mahanavami',
    title: 'Mahanavami Dibba Stepped Stone Platform, Vijayanagara',
    creator: 'Vijayanagara Royal Stone Artisans (documented via Wikimedia Commons / ASI archives)',
    source: 'Archaeological Survey of India',
    license: 'Public Domain / Open Cultural Heritage Reference',
    attribution: 'Archaeological Survey of India & Wikimedia Commons contributors',
    period: '14th – 16th Century CE',
    location: 'Hampi, Karnataka, India',
    description:
      'Multi-tiered carved granite ceremonial audience platform within the Royal Enclosure at Hampi, informing the elevated central royal dais and stepped plinth silhouette.',
    palaceThemeId: 'vijayanagara',
    referenceUrl: 'https://commons.wikimedia.org/wiki/Category:Mahanavami_Dibba',
  },
  {
    id: 'asset-vijay-lotus-mahal',
    title: 'Lotus Mahal (Chitrangini Mahal) Pavilion Arches',
    creator: 'Vijayanagara Court Architects (UNESCO World Heritage Group of Monuments at Hampi)',
    source: 'UNESCO World Heritage Centre',
    license: 'UNESCO / Wikimedia Commons Reference Documentation',
    attribution: 'UNESCO World Heritage Centre · Group of Monuments at Hampi',
    period: '16th Century CE',
    location: 'Zenana Enclosure, Hampi, India',
    description:
      'Symmetrical two-tiered pavilion combining Deccani cusped arches with South Indian stepped roof tiers; informs our court cusped arcades and cool sandstone rhythm.',
    palaceThemeId: 'vijayanagara',
    referenceUrl: 'https://whc.unesco.org/en/list/241/',
  },
  {
    id: 'asset-vijay-vittala-pillars',
    title: 'Vittala Temple Pillared Mandapa Geometry',
    creator: 'Vijayanagara Sculptors (Tuluva Dynasty)',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA / Public Domain Photographic Archives',
    attribution: 'Wikimedia Commons Contributors · Hampi Architectural Archive',
    period: '15th – 16th Century CE',
    location: 'Vittala Complex, Hampi, India',
    description:
      'Complex granite composite columns featuring stepped square bases, octagonal shafts, and bracket capitals—translated cleanly into our procedural 3D pillars.',
    palaceThemeId: 'vijayanagara',
    referenceUrl: 'https://commons.wikimedia.org/wiki/Category:Vittala_Temple,_Hampi',
  },
  {
    id: 'asset-greece-stoa-attalos',
    title: 'Reconstructed Stoa of Attalos Colonnade, Ancient Agora',
    creator: 'Hellenistic Pergamene Builders (Agora Excavations)',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA / Public Domain Archive Reference',
    attribution: 'Wikimedia Commons · Ancient Agora of Athens Collection',
    period: 'c. 150 BCE',
    location: 'Athens, Greece',
    description:
      'Two-story Doric and Ionic marble colonnade illustrating how civic philosophy and public dialogue shared sunlit architectural space.',
    palaceThemeId: 'greece',
    referenceUrl: 'https://commons.wikimedia.org/wiki/Category:Stoa_of_Attalos',
  },
  {
    id: 'asset-rome-curia-julia',
    title: 'Curia Julia Senate House Interior & Polychrome Floor',
    creator: 'Roman Imperial Architects (Julius Caesar / Diocletian rebuild)',
    source: 'Wikimedia Commons',
    license: 'CC BY-SA / Cultural Heritage Documentation',
    attribution: 'Wikimedia Commons · Roman Forum Curia Julia Archive',
    period: '44 BCE – 283 CE',
    location: 'Roman Forum, Rome, Italy',
    description:
      'Stepped bilateral seating tiers, opus sectile marble pavement, and grand bronze doors informing the Roman Senate theme.',
    palaceThemeId: 'rome',
    referenceUrl: 'https://commons.wikimedia.org/wiki/Category:Curia_Julia',
  },
  {
    id: 'asset-persia-astrolabe-met',
    title: 'Planispheric Brass Astrolabe & Geometric Inscription Reference',
    creator: 'Medieval Islamic Astronomers & Metalworkers',
    source: 'The Metropolitan Museum of Art',
    license: 'CC0 1.0 Universal Open Access',
    attribution: 'The Metropolitan Museum of Art Open Access Collection',
    period: '13th – 14th Century CE',
    location: 'Syria / Persia / Baghdad Intellectual Tradition',
    description:
      'Pierced brass astronomical instrument whose concentric rings and calibrated degree markings inspire our suspended Persian House of Wisdom chandeliers and Architect seat prop.',
    palaceThemeId: 'persia',
    referenceUrl: 'https://www.metmuseum.org/art/collection/search/444408',
  },
  {
    id: 'asset-persia-isfahan-vault',
    title: 'Glazed Tilework & Pointed Iwan Geometry, Isfahan Tradition',
    creator: 'Safavid Master Tilemakers and Architects',
    source: 'Victoria and Albert Museum',
    license: 'V&A Open Collections Reference',
    attribution: 'Victoria and Albert Museum · Islamic Middle East Collection',
    period: '16th – 17th Century CE',
    location: 'Isfahan, Iran',
    description:
      'Cobalt-blue, turquoise, and ochre glazed ceramic geometries informing the color palette and iwan arches of the Persian chamber.',
    palaceThemeId: 'persia',
    referenceUrl: 'https://collections.vam.ac.uk/',
  },
  {
    id: 'asset-ren-san-marco',
    title: 'Library Hall of San Marco (Michelozzo di Bartolomeo)',
    creator: 'Michelozzo di Bartolomeo',
    source: 'Europeana',
    license: 'Public Domain / Europeana Heritage Metadata',
    attribution: 'Europeana Cultural Heritage · Florentine Renaissance Architecture',
    period: 'c. 1444 CE',
    location: 'Florence, Italy',
    description:
      'Barrel-vaulted three-aisle humanist library framed by pietra serena columns, informing the Renaissance Hall of Scholars proportions.',
    palaceThemeId: 'renaissance',
    referenceUrl: 'https://www.europeana.eu/',
  },
  {
    id: 'asset-bl-manuscript',
    title: 'Illuminated Sanskrit & Classical Manuscript Foliation Studies',
    creator: 'Historical Scribes & Archivists',
    source: 'British Library',
    license: 'British Library Public Domain Digitised Manuscripts',
    attribution: 'British Library Digitised Manuscripts Archive',
    period: '12th – 18th Century CE',
    location: 'South Asia & Mediterranean Collections',
    description:
      'Historical palm-leaf and parchment manuscript proportions informing the Storyteller’s scroll prop and manuscript visual plates.',
    palaceThemeId: 'vijayanagara',
    referenceUrl: 'https://www.bl.uk/',
  },
  {
    id: 'asset-loc-architectural',
    title: 'Classical & Renaissance Elevation Drawings Archive',
    creator: 'Historic Architectural Draftsmen',
    source: 'Library of Congress',
    license: 'No Known Restrictions on Publication (Library of Congress)',
    attribution: 'Library of Congress Prints and Photographs Division',
    period: '16th – 19th Century CE',
    location: 'Washington, D.C. Archive',
    description:
      'Historic architectural elevation drawings used as proportional reference for colonnade spacing and dome coffer rhythm.',
    palaceThemeId: 'renaissance',
    referenceUrl: 'https://www.loc.gov/pictures/',
  },
];

export const THOUGHT_EXPERIMENT_SCENARIOS: ThoughtExperimentScenario[] = [
  {
    id: 'trolley-problem',
    title: 'The Trolley Problem',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Normative Ethics · Philippa Foot & Judith Jarvis Thomson',
    setup:
      'A runaway tram speeds toward five track workers who cannot hear it coming. You stand beside a lever that can divert the tram onto a side spur where one worker stands.',
    dilemmaQuestion: 'Do you pull the lever, or refuse to actively redirect lethal harm onto an uninvolved person?',
    choices: [
      {
        id: 'pull-lever',
        label: 'Pull the lever (save five, one dies)',
        traditionEcho: 'Act Utilitarian / Consequentialist reasoning (Bentham, Mill)',
        consequences: 'Minimizes total loss of life from five to one, treating outcomes as morally decisive.',
        hiddenAssumptions: [
          'Human lives can be aggregated morally by net count.',
          'Failing to act carries the same moral weight as acting.',
        ],
      },
      {
        id: 'do-not-pull',
        label: 'Do not pull the lever (refuse to redirect lethal harm)',
        traditionEcho: 'Deontological / Doctrine of Doing vs. Allowing (Kant, Foot)',
        consequences: 'Preserves your duty not to become the active causal agent killing an innocent bystander.',
        hiddenAssumptions: [
          'Intending or redirecting harm violates rights even to produce a better outcome.',
          'Moral integrity forbids treating a person merely as a means to save others.',
        ],
      },
      {
        id: 'compare-footbridge',
        label: 'Pull lever here, but reject pushing someone in the Footbridge variant',
        traditionEcho: 'Rights-based & causal-intervention ethics (Thomson)',
        consequences: 'Separates redirecting an existing threat from initiating a new lethal assault upon a person.',
        hiddenAssumptions: [
          'Causal pathway and bodily agency matter morally beyond final headcount.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Philosophical normative thought experiment—not an empirical psychological prediction, though moral psychologists study how humans actually react.',
    relatedSlug: 'virtue-ethics',
  },
  {
    id: 'ship-of-theseus',
    title: 'The Ship of Theseus',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Metaphysics & Personal Identity · Plutarch & Thomas Hobbes',
    setup:
      'Over decades of voyages, every single decaying wooden plank of Theseus’s ship is replaced one by one with fresh timber. Meanwhile, an archivist collects every discarded plank and reassembles them into a second ship.',
    dilemmaQuestion: 'Which vessel is the true Ship of Theseus—and what does this imply about your own changing body and mind?',
    choices: [
      {
        id: 'continuous-form',
        label: 'The sailing ship with continuous history and form',
        traditionEcho: 'Aristotelian Form & Buddhist Continuity without Fixed Essence (Anātman)',
        consequences: 'Identity consists in unbroken functional continuity, not unchanging material particles.',
        hiddenAssumptions: [
          'A persistent essence is unnecessary for coherent historical identity.',
        ],
      },
      {
        id: 'original-matter',
        label: 'The reassembled ship built from the original timber',
        traditionEcho: 'Material Continuity View',
        consequences: 'Ties identity strictly to original physical substrate.',
        hiddenAssumptions: [
          'Identity cannot survive replacement of constituent matter (creating tension with human cellular turnover).',
        ],
      },
      {
        id: 'conventional-label',
        label: 'Neither possesses an absolute metaphysical "ship-soul"—it is a linguistic convention',
        traditionEcho: 'Madhyamaka Empty Designations (Nāgārjuna) & Derek Parfit',
        consequences: 'Dissolves the riddle as an artifact of demanding binary sameness where only overlapping continuity exists.',
        hiddenAssumptions: [
          'All-or-nothing identity matters less than degrees of continuity and connection.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Conceptual metaphysical puzzle examining identity criteria; biology confirms human cells and molecules turn over continuously while pattern persists.',
    relatedSlug: 'madhyamaka',
  },
  {
    id: 'platos-cave',
    title: 'Plato’s Allegory of the Cave',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Epistemology & Education · Plato (Republic VII)',
    setup:
      'Prisoners chained since childhood see only shadows cast by puppets before a fire on a cavern wall. One prisoner is freed, dragged painfully into sunlight, and later returns to warn the others—who mock his blinded eyes.',
    dilemmaQuestion: 'How do we distinguish genuine knowledge from comfortable illusions shaped by habit and authority?',
    choices: [
      {
        id: 'pursue-dialectic',
        label: 'Endure intellectual discomfort to test foundational illusions',
        traditionEcho: 'Platonic Dialectic & Upanishadic Viveka (Discrimination)',
        consequences: 'Commits to critical examination even when society rewards consensus shadows.',
        hiddenAssumptions: [
          'An objective deeper order exists beyond sensory appearance.',
        ],
      },
      {
        id: 'suspect-elitism',
        label: 'Question who claims to own "sunlight" so philosophy does not become elitism',
        traditionEcho: 'Pragmatism & Democratic Epistemology (Dewey, Ambedkar)',
        consequences: 'Guards against philosophers declaring themselves sole guardians of truth.',
        hiddenAssumptions: [
          'Inquiry must remain publicly testable rather than resting on privileged insight.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Allegorical philosophical model of education and illusion—distinct from empirical perceptual neuroscience, which explains sensory construction via brain circuits.',
    relatedSlug: 'plato',
  },
  {
    id: 'experience-machine',
    title: 'Nozick’s Experience Machine',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Value Theory & Well-Being · Robert Nozick (1974)',
    setup:
      'Neuroscientists offer a machine that can give you any pleasurable, meaningful, or heroic life experience you desire—while floating unconscious in a tank, believing it is all real.',
    dilemmaQuestion: 'Would you plug in permanently? If not, what matters to a good human life besides pleasant inner states?',
    choices: [
      {
        id: 'refuse-machine',
        label: 'Refuse to plug in—contact with reality and genuine agency matter',
        traditionEcho: 'Aristotelian Eudaimonia, Stoicism & Nishkāma Karma',
        consequences: 'Values real relationships, true achievement, and truthful contact with the world above mere felt pleasure.',
        hiddenAssumptions: [
          'Authentic connection with external reality has intrinsic, non-reducible value.',
        ],
      },
      {
        id: 'accept-machine',
        label: 'Plug in—lived conscious well-being is what ultimately constitutes value',
        traditionEcho: 'Strict Experiential Hedonism',
        consequences: 'Prioritizes minimizing suffering and maximizing felt quality of consciousness.',
        hiddenAssumptions: [
          'Nothing outside conscious experience can make a life better or worse for the subject.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Philosophical value-theory test—asking what humans ought to value, not whether simulation technology exists.',
    relatedSlug: 'aristotle',
  },
  {
    id: 'schrodingers-cat',
    title: 'Schrödinger’s Cat',
    category: 'Empirical Science Concept',
    domainLabel: 'Quantum Mechanics Interpretation · Erwin Schrödinger (1935)',
    setup:
      'A quantum radioactive atom in a superposition is hypothetically coupled to a Geiger counter and vial inside a sealed box. Schrödinger designed this paradox to critique naive application of microscopic superposition to macroscopic objects.',
    dilemmaQuestion: 'What does quantum superposition actually describe—and why does a macroscopic cat never sit half-alive and half-dead in daily physics?',
    choices: [
      {
        id: 'decoherence-boundary',
        label: 'Environmental decoherence rapidly suppresses macroscopic interference',
        traditionEcho: 'Established Quantum Decoherence Physics (Zeh, Zurek)',
        consequences: 'Explains why macroscopic classical outcomes emerge rapidly without mystical observer claims.',
        hiddenAssumptions: [
          'The measurement problem still prompts competing ontological interpretations (Copenhagen, Many-Worlds, Bohmian).',
        ],
      },
      {
        id: 'reject-quantum-idealism',
        label: 'Caution: physics does not prove consciousness creates mountains or stars',
        traditionEcho: 'Knowledge Integrity Lab Boundary',
        consequences: 'Prevents conflating technical Hilbert-space measurement with human awareness.',
        hiddenAssumptions: [
          'Careful distinction between empirical mathematics and philosophical metaphysics is essential.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Physics thought experiment highlighting the quantum-to-classical measurement question. Quantum theory itself is rigorously tested; competing ontological interpretations remain philosophical/active physics.',
    relatedSlug: 'quantum-mechanics',
  },
  {
    id: 'prisoners-dilemma',
    title: 'The Prisoner’s Dilemma',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Game Theory, Trust & Social Cooperation · Flood & Dresher / Tucker',
    setup:
      'Two rational agents cannot communicate. If both cooperate, both get a moderate reward. If one defects while the other cooperates, the defector goes free while the cooperator pays heavily. If both defect, both receive stiff penalties.',
    dilemmaQuestion: 'Why does narrow self-interest trap rational individuals into mutually worse outcomes—and what breaks the trap?',
    choices: [
      {
        id: 'iterated-reciprocity',
        label: 'Repeated interaction & reputation transform cooperation into rational strength',
        traditionEcho: 'Evolutionary Cooperation & Confucian Reciprocity (Shu / 恕)',
        consequences: 'Long-term memory, civic norms, and institutions align individual prudence with shared flourishing.',
        hiddenAssumptions: [
          'Future interactions cast a shadow over present temptation.',
        ],
      },
      {
        id: 'moral-commitment',
        label: 'Ethical duty forbids exploiting a partner’s trust even in a one-shot game',
        traditionEcho: 'Dharma & Kantian Universalizability',
        consequences: 'Anchors social trust when enforcement mechanisms fail.',
        hiddenAssumptions: [
          'Rationality includes principled commitments, not purely payoff maximization.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Mathematical game-theoretic model applied across evolutionary biology, economics, and political philosophy.',
    relatedSlug: 'confucianism',
  },
  {
    id: 'chinese-room',
    title: 'Searle’s Chinese Room',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Philosophy of Mind & Computation · John Searle (1980)',
    setup:
      'A person who knows no Chinese sits inside a locked room with an exhaustive English rulebook matching incoming Chinese character shapes to outgoing character shapes. Outsiders receive fluent Chinese replies.',
    dilemmaQuestion: 'Does manipulating formal symbols by syntax alone ever generate real understanding and conscious meaning (semantics)?',
    choices: [
      {
        id: 'syntax-not-semantics',
        label: 'Syntax is insufficient for genuine understanding—biological or grounded experience matters',
        traditionEcho: 'Biological Naturalism & Phenomenology (Searle, Husserl)',
        consequences: 'Distinguishes linguistic simulation from inner first-person intentionality.',
        hiddenAssumptions: [
          'Conscious understanding involves qualitative intentionality beyond token manipulation.',
        ],
      },
      {
        id: 'systems-reply',
        label: 'The whole system (agent + rulebook + world feedback), not the clerk alone, understands',
        traditionEcho: 'Functionalism & Extended Mind (Dennett, Clark)',
        consequences: 'Treats cognition as an emergent property of integrated information-processing systems.',
        hiddenAssumptions: [
          'Mental understanding reduces to complex causal-functional organization.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Philosophical argument in philosophy of mind; empirically, modern computing proves syntax manipulation can simulate language fluently, leaving consciousness and semantics philosophically debated.',
    relatedSlug: 'consciousness',
  },
  {
    id: 'veil-of-ignorance',
    title: 'Rawls’s Veil of Ignorance',
    category: 'Philosophical Thought Experiment',
    domainLabel: 'Political & Justice Theory · John Rawls (1971)',
    setup:
      'You must design the laws, taxes, liberties, and healthcare of a society—without knowing beforehand whether you will be born rich or poor, healthy or disabled, majority or minority.',
    dilemmaQuestion: 'What rules of justice become undeniably fair once you remove knowledge of your own lucky or unlucky birth?',
    choices: [
      {
        id: 'protect-least-advantaged',
        label: 'Guarantee equal basic liberties and ensure inequalities benefit the least advantaged',
        traditionEcho: 'Rawlsian Difference Principle & Constitutional Egalitarianism (Rawls, Ambedkar)',
        consequences: 'Builds structural safety floors against arbitrary misfortune.',
        hiddenAssumptions: [
          'Behind radical uncertainty, rational choosers protect against worst-case deprivation.',
        ],
      },
      {
        id: 'desert-and-liberty',
        label: 'Protect strict earned entitlements and voluntary exchange over redistribution',
        traditionEcho: 'Libertarian / Entitlement Theory (Nozick)',
        consequences: 'Minimizes coercive state redistribution while emphasizing self-ownership.',
        hiddenAssumptions: [
          'Historical fairness of initial acquisition and transfer defines justice more than final distribution.',
        ],
      },
    ],
    scienceDistinctionNote:
      'Normative political thought experiment modeling impartiality—not a literal historical constitutional convention.',
    relatedSlug: 'social-contract',
  },
];

export const FLAW_CHALLENGE_ITEMS: FlawChallengeItem[] = [
  {
    id: 'flaw-1',
    title: 'Correlation Mistaken for Causation',
    domain: 'Scientific Method & Statistics',
    statement:
      'A study finds that cities with more philosophical bookstores also have higher life expectancy. Therefore, buying philosophy books directly extends human biological lifespan.',
    flawOptions: [
      'Confounding variable & correlation-causation fallacy',
      'Circular definition',
      'Ad hominem attack',
      'Equivocation on the word "city"',
    ],
    correctIndex: 0,
    flawType: 'Causal Fallacy (Cum hoc ergo propter hoc)',
    explanation:
      'Both bookstore density and longevity correlate with third variables such as household income, healthcare access, and civic infrastructure. Correlation alone never establishes causal direction.',
  },
  {
    id: 'flaw-2',
    title: 'Quantum Ambiguity Slip',
    domain: 'Physics & Philosophy of Mind',
    statement:
      'In quantum mechanics, "observation" collapses a wavefunction. Since humans observe the world with their minds, quantum physics proves human consciousness physically creates reality.',
    flawOptions: [
      'Appeal to antiquity',
      'Equivocation fallacy on "observer" + unwarranted leap beyond physics',
      'False dilemma',
      'Genetic fallacy',
    ],
    correctIndex: 1,
    flawType: 'Equivocation Fallacy',
    explanation:
      'In physics, "observation" refers to any physical interaction (such as a photon striking a detector) transferring information—not human conscious awareness. Conflating technical measurement with mental perception commits equivocation.',
  },
  {
    id: 'flaw-3',
    title: 'The Naturalistic Leap',
    domain: 'Evolution & Ethics',
    statement:
      'Competition and hierarchy occur throughout animal evolution. Therefore, human societies ought to abandon legal equality because hierarchy is natural.',
    flawOptions: [
      'Is–Ought / Appeal to Nature fallacy',
      'Post hoc ergo propter hoc',
      'Sampling bias',
      'Straw man misrepresentation',
    ],
    correctIndex: 0,
    flawType: 'Appeal to Nature / Is–Ought Gap (Hume)',
    explanation:
      'Describing what occurs in nature ("is") never by itself prescribes what moral rules humans should adopt ("ought"). Moreover, human evolution also heavily features cooperation, care, and reciprocity.',
  },
  {
    id: 'flaw-4',
    title: 'Straw Man Dismissal',
    domain: 'Stoicism & Psychology',
    statement:
      'Stoicism teaches that human beings must suppress all feelings and turn into unfeeling stone. Since humans need emotion to love their families, Stoicism is psychologically harmful.',
    flawOptions: [
      'False cause',
      'Straw man fallacy (misrepresenting apatheia as total emotional numbness)',
      'Circular reasoning',
      'Slippery slope',
    ],
    correctIndex: 1,
    flawType: 'Straw Man Fallacy',
    explanation:
      'Classical Stoics distinguished destructive passions (pathe) from healthy rational affections (eupatheiai, including familial care, joy, and civic goodwill). Attacking "robotic numbness" refutes a distorted caricature.',
  },
  {
    id: 'flaw-5',
    title: 'Unverified Historical Attribution',
    domain: 'Historical Textual Criticism',
    statement:
      'A popular viral quote attributed to Gautama Buddha ("Believe nothing, no matter where you read it… unless it agrees with your own reason") circulates widely online, so it must accurately record Pali Canon scripture.',
    flawOptions: [
      'Fabricated / paraphrased attribution bypassing primary textual verification',
      'Deductive contradiction',
      'Begging the question',
      'Tu quoque hypocrisy charge',
    ],
    correctIndex: 0,
    flawType: 'Misattributed Quotation / Missing Citation',
    explanation:
      'The genuine Kālāma Sutta (AN 3.65) actually cautions against blind hearsay AND mere personal preference, advising testing teachings against what leads to welfare vs. harm in dialogue with the wise. Viral paraphrase replaces textual verification.',
  },
];

export const PHILOSOPHY_AXIS_QUESTIONS: PhilosophyAxisQuestion[] = [
  {
    id: 'axis-epistemology',
    prompt: 'When seeking fundamental truth about reality, where do you place primary trust?',
    axis: 'empiricismVsRationalism',
    leftLabel: 'Observed Evidence & Experience',
    rightLabel: 'Pure Reason & First Principles',
    challengerCounter:
      'Observation without conceptual models is blind—yet pure reason untested against experience easily spins castles in the air.',
  },
  {
    id: 'axis-society',
    prompt: 'In tension between personal autonomy and collective duty, which should carry greater weight?',
    axis: 'individualVsCommunal',
    leftLabel: 'Individual Conscience & Liberty',
    rightLabel: 'Communal Harmony & Mutual Duty',
    challengerCounter:
      'Unchecked individualism can erode solidarity; unchecked collectivism can crush dissenters.',
  },
  {
    id: 'axis-mind',
    prompt: 'How do you understand consciousness in relation to the physical universe?',
    axis: 'materialVsIdealist',
    leftLabel: 'Emergent Property of Matter',
    rightLabel: 'Irreducible or Fundamental Reality',
    challengerCounter:
      'Materialism struggles to explain why neural firings feel like anything; idealism struggles to explain how brain lesions alter thought.',
  },
  {
    id: 'axis-tradition',
    prompt: 'How should present generations treat ancient moral and spiritual traditions?',
    axis: 'traditionVsRevision',
    leftLabel: 'Continuity with Tested Wisdom',
    rightLabel: 'Radical Reform by Critical Inquiry',
    challengerCounter:
      'Reverence alone preserves historical injustices; rootless novelty repeats old mistakes.',
  },
  {
    id: 'axis-ethics',
    prompt: 'When an action produces great overall benefit yet violates an explicit moral duty, what governs?',
    axis: 'prudenceVsPrinciple',
    leftLabel: 'Consequences & Practical Harm Reduction',
    rightLabel: 'Inviolable Moral Principles & Rights',
    challengerCounter:
      'Pure consequentialism risks sacrificing the innocent; rigid absolutism risks catastrophic avoidable harm.',
  },
];

export const WHO_ARGUES_PROMPTS: {
  id: string;
  statement: string;
  correctArchetypeId: ThinkerArchetypeProfile['id'];
  options: ThinkerArchetypeProfile['id'][];
  explanation: string;
}[] = [
  {
    id: 'who-1',
    statement:
      '"Before we debate whether artificial intelligence can think, specify three distinct senses of the word think—pattern prediction, biological metabolism, and phenomenal awareness—and examine each separately."',
    correctArchetypeId: 'architect',
    options: ['architect', 'poet', 'storyteller', 'challenger'],
    explanation:
      'The Architect always begins by dismantling overloaded terms into crisp definitions and structural distinctions.',
  },
  {
    id: 'who-2',
    statement:
      '"Consciousness is less like a coin locked in a drawer and more like music rising from tensioned strings: touch only the wood and you miss the song; shatter the instrument and the song vanishes."',
    correctArchetypeId: 'poet',
    options: ['investigator', 'poet', 'systems', 'architect'],
    explanation:
      'The Poet illuminates subtle concepts through vivid, living metaphor rather than dry formalism.',
  },
  {
    id: 'who-3',
    statement:
      '"Your explanation assumes people always know what they value before acting. Wait—what observation or control group rules out the possibility that people invent reasons only afterward?"',
    correctArchetypeId: 'investigator',
    options: ['questioner', 'investigator', 'poet', 'synthesizer'],
    explanation:
      'The Investigator demands empirical testability, control comparisons, and primary evidence boundaries.',
  },
  {
    id: 'who-4',
    statement:
      '"Notice how printing technology transformed monastery literacy, which altered political legitimacy, which reshaped scientific peer review—these are gears inside one historical feedback machine."',
    correctArchetypeId: 'systems',
    options: ['systems', 'challenger', 'storyteller', 'architect'],
    explanation:
      'The Systems Thinker traces multi-domain feedback loops and structural interconnections across domains.',
  },
  {
    id: 'who-5',
    statement:
      '"Your rule sounds noble when shared among saints—now test what happens to society the moment cynical actors exploit it to disarm honest citizens."',
    correctArchetypeId: 'challenger',
    options: ['poet', 'challenger', 'storyteller', 'synthesizer'],
    explanation:
      'The Challenger stress-tests every pleasing rule against adversarial edge cases and contradictions.',
  },
  {
    id: 'who-6',
    statement:
      '"Let us hold onto The Investigator’s empirical humility about brain mechanisms while honoring The Questioner’s warning not to reduce moral responsibility to mere chemical reflex."',
    correctArchetypeId: 'synthesizer',
    options: ['architect', 'investigator', 'synthesizer', 'challenger'],
    explanation:
      'The Synthesizer weaves opposing insights into balanced, actionable judgment without erasing real tensions.',
  },
];
