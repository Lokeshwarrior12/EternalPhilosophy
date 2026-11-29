export type DomainIconName =
  | 'Infinity'
  | 'Flame'
  | 'Atom'
  | 'Sigma'
  | 'Landmark'
  | 'BookOpenText'
  | 'Brain'
  | 'Scale'
  | 'Cpu'
  | 'Leaf'
  | 'HeartPulse'
  | 'GraduationCap';

export interface DomainSpec {
  index: string;
  id: string;
  slug: string;
  title: string;
  descriptor: string;
  accent: string;
  icon: DomainIconName;
  ring: 1 | 2 | 3;
  angleRad: number;
  heroKind:
    | 'armillary'
    | 'flame-lotus'
    | 'atom'
    | 'polyhedra'
    | 'monolith'
    | 'scrolls'
    | 'neural'
    | 'scales'
    | 'circuit'
    | 'earth-weave'
    | 'organic-flow'
    | 'academy';
  branches: { name: string; focus: string; question: string }[];
  bigQuestions: string[];
}

export const KNOWLEDGE_DOMAINS: DomainSpec[] = [
  {
    index: '01',
    id: 'philosophy',
    slug: 'philosophy',
    title: 'Philosophy',
    descriptor: 'Reality, existence, ethics, reason',
    accent: '#E3B55B',
    icon: 'Infinity',
    ring: 1,
    angleRad: 0,
    heroKind: 'armillary',
    branches: [
      { name: 'Metaphysics', focus: 'Nature of reality & being', question: 'What exists?' },
      { name: 'Epistemology', focus: 'Knowledge, pramana & justification', question: 'What can we know?' },
      { name: 'Logic', focus: 'Valid reasoning & Nyaya inference', question: 'What makes an argument valid?' },
      { name: 'Ethics', focus: 'Right, dharma & the good life', question: 'How should we live?' },
      { name: 'Aesthetics', focus: 'Beauty, rasa & artistic experience', question: 'What makes something beautiful?' },
      { name: 'Political Philosophy', focus: 'Power, justice & civic order', question: 'What makes a society fair?' },
      { name: 'Philosophy of Mind', focus: 'Consciousness & intentionality', question: 'What is the mind?' },
      { name: 'Philosophy of Language', focus: 'Meaning, sphota & reference', question: 'How does language represent reality?' },
      { name: 'Philosophy of Science', focus: 'Demarcation, laws & induction', question: 'What makes a theory scientific?' },
      { name: 'Philosophy of Religion', focus: 'Divinity, faith & liberation', question: 'How do traditions understand the sacred?' },
      { name: 'Philosophy of Mathematics', focus: 'Number, infinity & discovery', question: 'Are mathematical objects discovered or invented?' },
      { name: 'Philosophy of History', focus: 'Memory, cycles & direction', question: 'Does history have a direction?' },
      { name: 'Philosophy of Education', focus: 'Paideia, guru-shishya & inquiry', question: 'What should education achieve?' },
      { name: 'Environmental Philosophy', focus: 'Humans, cosmos & ecology', question: 'What moral duties do we owe nature?' },
      { name: 'Philosophy of Technology', focus: 'Tools, agency & human futures', question: 'How does technology transform humanity?' },
    ],
    bigQuestions: [
      'What is consciousness?',
      'How do Advaita Vedanta and Dvaita disagree on reality?',
      'What does Nagarjuna mean by emptiness?',
      'What makes an argument valid across Nyaya and Aristotle?',
      'How do Ubuntu and Aristotle define living well?',
    ],
  },
  {
    index: '02',
    id: 'religion-spirituality',
    slug: 'religion-spirituality',
    title: 'Religion & Spirituality',
    descriptor: 'Faith, traditions, sacred teachings',
    accent: '#F29A4B',
    icon: 'Flame',
    ring: 1,
    angleRad: Math.PI / 2,
    heroKind: 'flame-lotus',
    branches: [
      { name: 'Hindu & Sanatana Traditions', focus: 'Vedas, Upanishads, Vedanta & Bhakti', question: 'How do dharma and moksha relate?' },
      { name: 'Buddhist Lineages', focus: 'Theravada, Mahayana, Vajrayana & Zen', question: 'How does dependent origination explain suffering?' },
      { name: 'Jain & Sikh Traditions', focus: 'Ahimsa, Anekantavada & Ik Onkar', question: 'Why is non-absolutism central to Jain ethics?' },
      { name: 'Abrahamic Traditions', focus: 'Judaism, Christianity, Islam & Mysticism', question: 'How do covenant, revelation, and reason interact?' },
      { name: 'East Asian & Persian Sacred Paths', focus: 'Daoism, Shinto & Zoroastrianism', question: 'What is cosmic harmony (Dao / Asha)?' },
      { name: 'Indigenous Spiritualities', focus: 'Ancestral land, reciprocity & oral law', question: 'How are land, community, and sacredness woven?' },
    ],
    bigQuestions: [
      'What is the difference between Sanatana Dharma and modern Hinduism?',
      'How do mystical traditions describe union or non-duality?',
      'How do scriptures preserve oral vs. written lineages?',
      'What does Ahimsa require in thought, speech, and action?',
      'How do religions separate historical composition from theological meaning?',
    ],
  },
  {
    index: '03',
    id: 'science',
    slug: 'science',
    title: 'Science',
    descriptor: 'Nature, matter, life, universe',
    accent: '#4FD1E8',
    icon: 'Atom',
    ring: 1,
    angleRad: Math.PI,
    heroKind: 'atom',
    branches: [
      { name: 'Physics & Quantum Foundations', focus: 'Relativity, quantum mechanics, thermodynamics', question: 'What happens during quantum measurement?' },
      { name: 'Cosmology & Astronomy', focus: 'Big Bang, dark matter, stellar evolution', question: 'How did cosmic structure emerge?' },
      { name: 'Biology & Life Sciences', focus: 'Evolution, genetics, ecology, origin of life', question: 'How does complexity evolve naturally?' },
      { name: 'Chemistry & Atomic Theory', focus: 'Molecular orbitals, chemical bonding', question: 'How do emergent properties arise from atoms?' },
      { name: 'Neuroscience', focus: 'Neural circuits, plasticity, perception', question: 'What are the neural correlates of awareness?' },
      { name: 'Earth & Climate Systems', focus: 'Plate tectonics, biosphere, deep time', question: 'How do planetary systems regulate life?' },
    ],
    bigQuestions: [
      'How do quantum measurement interpretations relate to philosophy?',
      'What separates established scientific laws from active hypotheses?',
      'How does modern atomism compare to Vaisheshika and Democritus?',
      'What is the nature of time in relativity vs. lived experience?',
      'How do neuroscience and phenomenology dialogue on awareness?',
    ],
  },
  {
    index: '04',
    id: 'mathematics-logic',
    slug: 'mathematics-logic',
    title: 'Mathematics & Logic',
    descriptor: 'Numbers, proofs, formal reasoning',
    accent: '#8FA8FF',
    icon: 'Sigma',
    ring: 1,
    angleRad: (3 * Math.PI) / 2,
    heroKind: 'polyhedra',
    branches: [
      { name: 'Number Theory & Arithmetic', focus: 'Zero, infinity, primes & algebra', question: 'Why was zero a conceptual revolution?' },
      { name: 'Geometry & Topology', focus: 'Sulba Sutras, Euclid, non-Euclidean manifolds', question: 'Is geometry discovered or constructed?' },
      { name: 'Mathematical Logic', focus: 'Syllogism, Nyaya hetu, Gödel incompleteness', question: 'What are the limits of formal proof?' },
      { name: 'Information & Computability', focus: 'Panini grammar, Turing machines, entropy', question: 'What can be computed in principle?' },
      { name: 'Probability & Game Theory', focus: 'Decision under uncertainty & equilibrium', question: 'How can rational agents cooperate?' },
    ],
    bigQuestions: [
      'Are mathematical truths discovered in nature or invented by mind?',
      'How did Panini Ashtadhyayi anticipate formal generative rules?',
      'How do Nyaya five-step inferences compare to Aristotelian syllogisms?',
      'What did Gödel prove about consistency and completeness?',
      'How did Aryabhata and Al-Khwarizmi transform algebra and astronomy?',
    ],
  },
  {
    index: '05',
    id: 'history-civilization',
    slug: 'history-civilization',
    title: 'History & Civilization',
    descriptor: 'Humanity, cultures, empires',
    accent: '#D98C5F',
    icon: 'Landmark',
    ring: 2,
    angleRad: Math.PI / 4,
    heroKind: 'monolith',
    branches: [
      { name: 'Ancient River Civilizations', focus: 'Indus Valley, Mesopotamia, Egypt, Yellow River', question: 'How did writing transform human memory?' },
      { name: 'Classical Corridors', focus: 'Mauryan India, Greece, Rome, Han China', question: 'How did ideas travel across the Silk Road?' },
      { name: 'Centers of Learning', focus: 'Nalanda, Takshashila, Alexandria, House of Wisdom', question: 'How did ancient universities debate across traditions?' },
      { name: 'Renaissance & Revolutions', focus: 'Scientific Revolution, Enlightenment, Modernity', question: 'What triggered the rise of experimental science?' },
      { name: 'Decolonial & Global Histories', focus: 'Recovering erased philosophies and archives', question: 'How do we build non-Eurocentric intellectual history?' },
    ],
    bigQuestions: [
      'What was debated at Nalanda Mahavihara across Buddhist and Hindu schools?',
      'How did Islamic translation movements preserve Greek and Indian science?',
      'Why do some ancient traditions survive only through opponents critiques?',
      'How did oral memory preserve philosophy across millennia?',
      'What distinguishes historical record from traditional legend?',
    ],
  },
  {
    index: '06',
    id: 'literature-arts',
    slug: 'literature-arts',
    title: 'Literature & Arts',
    descriptor: 'Books, poetry, aesthetics',
    accent: '#E67AA3',
    icon: 'BookOpenText',
    ring: 2,
    angleRad: (3 * Math.PI) / 4,
    heroKind: 'scrolls',
    branches: [
      { name: 'World Epics & Poetics', focus: 'Ramayana, Mahabharata, Homer, Shahnameh', question: 'How do epics encode ethical dilemmas?' },
      { name: 'Rasa & Aesthetics', focus: 'Natyashastra, Abhinavagupta, Kantian sublime', question: 'Why does tragic or sacred art move us?' },
      { name: 'Mythology & Storytelling', focus: 'Puranas, folklore, oral cosmologies', question: 'How does myth communicate philosophical insight?' },
      { name: 'Sacred Architecture & Music', focus: 'Vastu Shastra, Sangita Ratnakara, Parthenon', question: 'How do proportion and sound evoke stillness?' },
      { name: 'Linguistics & Hermeneutics', focus: 'Bhartrihari, rhetoric & literary criticism', question: 'Does poetry reveal truth beyond literal prose?' },
    ],
    bigQuestions: [
      'How does Natyashastra Rasa theory explain emotional transformation?',
      'What ethical dilemmas appear in the Mahabharata and Ramayana?',
      'How did Attar Conference of the Birds allegorize spiritual seeking?',
      'Why do classical philosophies often take poetic verse or dialogue form?',
      'How does Abhinavagupta bridge Kashmir Shaivism and aesthetics?',
    ],
  },
  {
    index: '07',
    id: 'psychology-mind',
    slug: 'psychology-mind',
    title: 'Psychology & Mind',
    descriptor: 'Consciousness, behavior, cognition',
    accent: '#B48CFF',
    icon: 'Brain',
    ring: 2,
    angleRad: (5 * Math.PI) / 4,
    heroKind: 'neural',
    branches: [
      { name: 'Consciousness Studies', focus: 'Hard problem, IIT, Global Workspace, Higher-Order', question: 'Why does physical brain activity feel like anything?' },
      { name: 'Yogic & Contemplative Mind', focus: 'Patanjali citta-vritti, Abhidharma, Mandukya states', question: 'How do waking, dreaming, and deep sleep illuminate awareness?' },
      { name: 'Cognitive & Predictive Mind', focus: 'Predictive processing, embodied & extended mind', question: 'Is perception controlled hallucination or direct contact?' },
      { name: 'Depth & Humanistic Psychology', focus: 'Psychoanalysis, analytical, humanistic models', question: 'How do unconscious drives shape meaning?' },
      { name: 'Memory, Decision & Emotion', focus: 'Dual-process theory, dissonance, well-being', question: 'How do reason and emotion guide action?' },
    ],
    bigQuestions: [
      'Is consciousness irreducible or emergent from information integration?',
      'How does Patanjali map mental fluctuations (vrittis) and samadhi?',
      'How do Yogacara storehouse consciousness and predictive processing compare?',
      'What is the difference between Atman and Anatta in theories of self?',
      'What empirical predictions distinguish Global Workspace and IIT?',
    ],
  },
  {
    index: '08',
    id: 'society-politics',
    slug: 'society-politics',
    title: 'Society & Politics',
    descriptor: 'Government, law, economics',
    accent: '#6FD3A5',
    icon: 'Scale',
    ring: 2,
    angleRad: (7 * Math.PI) / 4,
    heroKind: 'scales',
    branches: [
      { name: 'Theories of Justice & Law', focus: 'Dharma, Ma-at, Natural Law, Rawls, Ambedkar', question: 'What makes a law or constitution just?' },
      { name: 'Statecraft & Governance', focus: 'Arthashastra, Confucius, Republic, Social Contract', question: 'What are the duties of rulers and citizens?' },
      { name: 'Political & Social Theories', focus: 'Liberalism, socialism, republicanism, cosmopolitanism', question: 'How should liberty and equality be balanced?' },
      { name: 'Decolonial & Feminist Thought', focus: 'Postcolonialism, decoloniality, intersectional ethics', question: 'How does power shape whose knowledge counts?' },
      { name: 'Economics & Collective Flourishing', focus: 'Behavioral economics, commons, Sumak Kawsay', question: 'Can economies measure well-being beyond GDP?' },
    ],
    bigQuestions: [
      'How did Ambedkar, Rawls, and Plato approach justice differently?',
      'What does Ma-at teach about cosmic and social balance?',
      'How do Kautilya Arthashastra and Machiavelli compare on statecraft?',
      'What is Ubuntu relational ethics in civic life?',
      'How do Mohism and utilitarianism evaluate impartial care?',
    ],
  },
  {
    index: '09',
    id: 'technology',
    slug: 'technology',
    title: 'Technology',
    descriptor: 'Inventions, computing, engineering',
    accent: '#5C9DFF',
    icon: 'Cpu',
    ring: 3,
    angleRad: Math.PI / 6,
    heroKind: 'circuit',
    branches: [
      { name: 'Computation & Information', focus: 'Algorithms, AI, information theory', question: 'Can machines understand or only simulate meaning?' },
      { name: 'Ancient Engineering & Architecture', focus: 'Metallurgy, stepwells, aqueducts, Mayamata', question: 'How did ancient societies solve water and structure?' },
      { name: 'Navigation & Instruments', focus: 'Astrolabes, astronomical clocks, maritime maps', question: 'How did precision instruments reshape worldviews?' },
      { name: 'Ethics of Artificial Intelligence', focus: 'Alignment, bias, automation, human agency', question: 'Who bears responsibility for autonomous systems?' },
    ],
    bigQuestions: [
      'What can formal grammars and Turing machines never compute?',
      'How does technology reshape attention, memory, and community?',
      'What were the great engineering traditions of India, China, and Islam?',
      'Can an information-theoretic system be conscious?',
      'How do ethical frameworks guide emerging biotechnologies and AI?',
    ],
  },
  {
    index: '10',
    id: 'indigenous-knowledge',
    slug: 'indigenous-knowledge',
    title: 'Indigenous Knowledge',
    descriptor: 'Land, ecology, oral traditions',
    accent: '#A8C76B',
    icon: 'Leaf',
    ring: 3,
    angleRad: (2 * Math.PI) / 3,
    heroKind: 'earth-weave',
    branches: [
      { name: 'Americas & Andean Cosmologies', focus: 'Sumak Kawsay, Maya, Nahua, First Nations', question: 'What does living in harmony with Pachamama mean?' },
      { name: 'Oceania & Pacific Traditions', focus: 'Māori whakapapa, Aboriginal Dreaming, wayfinding', question: 'How does celestial navigation encode oral geography?' },
      { name: 'African & Oral Memory Systems', focus: 'Ifa corpus, Akan proverbs, Ubuntu lineages', question: 'How do oral traditions transmit rigorous philosophy?' },
      { name: 'Ecological Stewardship & Protocols', focus: 'Seed keeping, fire ecology, community consent', question: 'Why must community attribution and sacred boundaries be honored?' },
    ],
    bigQuestions: [
      'Why does UNESCO protect oral expressions as living philosophical heritage?',
      'What does Sumak Kawsay propose as an alternative to extractivism?',
      'How do Māori and Aboriginal traditions understand kinship with land?',
      'What distinguishes community-stewarded knowledge from public-domain text?',
      'How did Polynesian navigators read ocean swells and stars?',
    ],
  },
  {
    index: '11',
    id: 'medicine-health',
    slug: 'medicine-health',
    title: 'Medicine & Health',
    descriptor: 'Healing, anatomy, medical systems',
    accent: '#FF7D7D',
    icon: 'HeartPulse',
    ring: 3,
    angleRad: (7 * Math.PI) / 6,
    heroKind: 'organic-flow',
    branches: [
      { name: 'Ayurveda & Siddha Systems', focus: 'Charaka & Sushruta Samhita, tridosha theory', question: 'How did Ayurveda distinguish constitutional health?' },
      { name: 'Traditional Chinese & Unani Medicine', focus: 'Qi balance, Galen-Ibn Sina Canon of Medicine', question: 'How did Ibn Sina systematize clinical observation?' },
      { name: 'Modern Biomedical & Evidence Standards', focus: 'Clinical trials, anatomy, neuroscience, public health', question: 'Why must historical practices be separated from clinical claims?' },
      { name: 'Medical Ethics & Whole-Person Care', focus: 'Charaka oath, Hippocratic ethics, mind-body health', question: 'How can traditional insights be studied ethically today?' },
    ],
    bigQuestions: [
      'How do we separate historical Ayurveda descriptions from clinical evidence?',
      'What surgical and anatomical contributions appear in Sushruta Samhita?',
      'How did Ibn Sina Canon of Medicine shape global medical education?',
      'What is the difference between holistic wellness and clinical efficacy?',
      'How do psychological states interact with somatic health?',
    ],
  },
  {
    index: '12',
    id: 'education-learning',
    slug: 'education-learning',
    title: 'Education & Learning',
    descriptor: 'Knowledge, teaching, epistemology',
    accent: '#F2D16B',
    icon: 'GraduationCap',
    ring: 3,
    angleRad: (5 * Math.PI) / 3,
    heroKind: 'academy',
    branches: [
      { name: 'Classical Pedagogies', focus: 'Gurukula, Socratic elenchus, Nalanda debate', question: 'How does dialogue awaken independent understanding?' },
      { name: 'Epistemology of Learning', focus: 'Shravana, manana, nididhyasana; constructivism', question: 'How do hearing, reflection, and meditation deepen insight?' },
      { name: 'Critical & Global Pedagogy', focus: 'Dewey pragmatism, Freire, Tagore Santiniketan', question: 'How should education cultivate freedom and curiosity?' },
      { name: 'Memory, Orality & Literacy', focus: 'Vedic recitation precision, manuscript transmission', question: 'How were entire texts preserved orally with zero drift?' },
    ],
    bigQuestions: [
      'What are shravana, manana, and nididhyasana in Vedantic study?',
      'How did Nalanda practice open scholarly debate across rival schools?',
      'How did Socrates and Tagore both challenge rote instruction?',
      'What makes a learning path move from curiosity to genuine synthesis?',
      'How should primary sources be taught without cultural bias?',
    ],
  },
];
