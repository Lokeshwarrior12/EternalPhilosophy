import type {
  BuffetCategoryId,
  PhilosophyRoomCollection,
  PhilosophyRoomTopic,
} from '../shared/types';

export const BUFFET_CATEGORIES: {
  id: BuffetCategoryId;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'popular-ideas',
    label: 'Explore Popular Ideas',
    subtitle: 'Foundational concepts that spark lifelong philosophical inquiry',
  },
  {
    id: 'ancient-wisdom',
    label: 'Ancient Wisdom',
    subtitle: 'Vedic, Upaniṣadic, Classical Greek, Daoist, and Kemetic foundations',
  },
  {
    id: 'unanswered-questions',
    label: 'Unanswered Questions',
    subtitle: 'The mysteries still resisting physics, neuroscience, and logic',
  },
  {
    id: 'mind-and-reality',
    label: 'Mind and Reality',
    subtitle: 'Consciousness, perception, quantum measurement, and AI minds',
  },
  {
    id: 'eastern-and-western',
    label: 'Eastern and Western Thought',
    subtitle: 'Cross-cultural bridges between Asia, Africa, and Europe',
  },
  {
    id: 'philosophical-debates',
    label: 'Philosophical Debates',
    subtitle: 'Enduring arguments across ethics, free will, and human meaning',
  },
];

export const PHILOSOPHY_ROOM_COLLECTIONS: PhilosophyRoomCollection[] = [
  {
    id: 'fundamental-philosophy',
    code: 'A',
    title: 'Fundamental Philosophy',
    subtitle: 'Metaphysics · Epistemology · Ethics · Logic',
    accentHex: '#EEC26A',
    motifGlyph: 'Φ',
    description:
      'The core pillars of philosophical inquiry: what exists, how knowledge is justified, how reason avoids fallacy, and how human beings ought to live.',
  },
  {
    id: 'questions-of-existence',
    code: 'B',
    title: 'Questions of Existence',
    subtitle: 'Reality · Time · Death · Meaning · Free Will',
    accentHex: '#5BE0F5',
    motifGlyph: '∞',
    description:
      'Confront humanity’s oldest existential enigmas: why anything exists at all, whether choice is genuinely free, and how impermanence shapes meaning.',
  },
  {
    id: 'mind-and-consciousness',
    code: 'C',
    title: 'Mind & Consciousness',
    subtitle: 'Awareness · Subjective Experience · AI Mind',
    accentHex: '#C792EA',
    motifGlyph: '◎',
    description:
      'How subjective experience arises in a physical universe, bridging contemplative traditions, neuroscience, panpsychism, and machine intelligence.',
  },
  {
    id: 'indian-philosophy',
    code: 'D',
    title: 'Indian Philosophy',
    subtitle: 'Upaniṣads · Advaita · Sāṁkhya · Nyāya · Yoga',
    accentHex: '#FF9F38',
    motifGlyph: 'ॐ',
    description:
      'Five millennia of Astika and Nastika darśanas debating Brahman, Ātman, dharma, pramāṇa epistemology, karma, and liberation.',
  },
  {
    id: 'greek-roman-philosophy',
    code: 'E',
    title: 'Greek & Roman Philosophy',
    subtitle: 'Socrates · Plato · Aristotle · Stoicism · Epicureanism',
    accentHex: '#7CC6FE',
    motifGlyph: 'Δ',
    description:
      'From Ionian cosmologists and Athenian dialogues to Hellenistic Stoic resilience and Epicurean tranquility.',
  },
  {
    id: 'eastern-philosophy',
    code: 'F',
    title: 'Eastern Philosophy',
    subtitle: 'Buddhism · Taoism · Zen · Confucianism',
    accentHex: '#4FD1A5',
    motifGlyph: '道',
    description:
      'Relational harmony, dependent co-arising, non-coercive action (wu wei), and direct meditative awakening across East Asia.',
  },
  {
    id: 'modern-contemporary',
    code: 'G',
    title: 'Modern & Contemporary',
    subtitle: 'Existentialism · Phenomenology · Rationalism · Empiricism',
    accentHex: '#F48FB1',
    motifGlyph: '∃',
    description:
      'Descartes, Spinoza, Kant, Nietzsche, Sartre, and contemporary thinkers grappling with modernity, alienation, and language.',
  },
  {
    id: 'political-science-philosophy',
    code: 'H',
    title: 'Political & Science Philosophy',
    subtitle: 'Justice · Democracy · Quantum Reality · Cosmology',
    accentHex: '#F3C669',
    motifGlyph: 'Ψ',
    description:
      'How social contracts, human dignity, Ubuntu, relativity, and quantum measurement reshape our picture of shared reality.',
  },
];

export const PHILOSOPHY_ROOM_TOPICS: PhilosophyRoomTopic[] = [
  {
    slug: 'consciousness',
    title: 'Consciousness',
    collectionId: 'mind-and-consciousness',
    buffetCategories: ['popular-ideas', 'unanswered-questions', 'mind-and-reality', 'eastern-and-western'],
    motifSymbol: '◎',
    accentHex: '#C792EA',
    shortDescription:
      'Why does physical brain activity feel like something from the inside? Explore the Hard Problem alongside Upaniṣadic sākṣin and Integrated Information Theory.',
    relatedThinkers: [
      { name: 'David Chalmers', slug: 'david-chalmers' },
      { name: 'Adi Śaṅkarācārya', slug: 'adi-shankara' },
      { name: 'Erwin Schrödinger', slug: 'erwin-schrodinger' },
    ],
    relatedBooks: [
      { title: 'The Conscious Mind', author: 'David Chalmers', bookSlug: 'the-conscious-mind' },
      { title: 'Principal Upaniṣads', author: 'Vedic Tradition', bookSlug: 'isha-upanishad' },
    ],
    connectedConceptsCount: 18,
    featuredQuestion: 'Is consciousness fundamental to reality or emergent from neural complexity?',
    exploreSlug: 'consciousness',
  },
  {
    slug: 'what-is-reality',
    title: 'What is Reality?',
    collectionId: 'questions-of-existence',
    buffetCategories: ['popular-ideas', 'unanswered-questions', 'mind-and-reality'],
    motifSymbol: '∞',
    accentHex: '#5BE0F5',
    shortDescription:
      'From Plato’s Forms and Śaṅkara’s non-dual Brahman to quantum fields and relational physics—investigate what endures beneath appearances.',
    relatedThinkers: [
      { name: 'Plato', slug: 'plato' },
      { name: 'Nāgārjuna', slug: 'nagarjuna' },
      { name: 'Carlo Rovelli', slug: 'carlo-rovelli' },
    ],
    relatedBooks: [
      { title: 'The Republic', author: 'Plato', bookSlug: 'the-republic' },
      { title: 'Mūlamadhyamakakārikā', author: 'Nāgārjuna', bookSlug: 'mulamadhyamakakarika' },
    ],
    connectedConceptsCount: 22,
    featuredQuestion: 'Does physical reality possess observer-independent properties at its deepest layer?',
    exploreSlug: 'brahman',
  },
  {
    slug: 'free-will',
    title: 'Free Will',
    collectionId: 'questions-of-existence',
    buffetCategories: ['popular-ideas', 'unanswered-questions', 'philosophical-debates'],
    motifSymbol: '⚖',
    accentHex: '#5BE0F5',
    shortDescription:
      'If physics governs every particle and conditioning shapes every impulse, can human beings genuinely author their own choices?',
    relatedThinkers: [
      { name: 'Baruch Spinoza', slug: 'baruch-spinoza' },
      { name: 'Immanuel Kant', slug: 'immanuel-kant' },
      { name: 'Daniel Dennett', slug: 'daniel-dennett' },
    ],
    relatedBooks: [
      { title: 'Ethics', author: 'Baruch Spinoza', bookSlug: 'ethics-spinoza' },
      { title: 'Critique of Practical Reason', author: 'Immanuel Kant', bookSlug: 'critique-of-pure-reason' },
    ],
    connectedConceptsCount: 14,
    featuredQuestion: 'Are determinism and moral responsibility compatible?',
  },
  {
    slug: 'existentialism',
    title: 'Existentialism',
    collectionId: 'modern-contemporary',
    buffetCategories: ['popular-ideas', 'philosophical-debates'],
    motifSymbol: '∃',
    accentHex: '#F48FB1',
    shortDescription:
      'Existence precedes essence: how Kierkegaard, Nietzsche, Sartre, Beauvoir, and Camus confront absurdity, freedom, and authentic responsibility.',
    relatedThinkers: [
      { name: 'Søren Kierkegaard', slug: 'soren-kierkegaard' },
      { name: 'Simone de Beauvoir', slug: 'simone-de-beauvoir' },
      { name: 'Albert Camus', slug: 'albert-camus' },
    ],
    relatedBooks: [
      { title: 'The Ethics of Ambiguity', author: 'Simone de Beauvoir', bookSlug: 'ethics-of-ambiguity' },
      { title: 'Thus Spoke Zarathustra', author: 'Friedrich Nietzsche', bookSlug: 'thus-spoke-zarathustra' },
    ],
    connectedConceptsCount: 16,
    featuredQuestion: 'How do we forge authentic meaning in a world with no pre-written script?',
  },
  {
    slug: 'advaita-vedanta',
    title: 'Advaita Vedānta',
    collectionId: 'indian-philosophy',
    buffetCategories: ['ancient-wisdom', 'mind-and-reality', 'eastern-and-western'],
    motifSymbol: 'ॐ',
    accentHex: '#FF9F38',
    shortDescription:
      'Adi Śaṅkarācārya’s non-dual philosophy: Ātman is non-different from Brahman, and multiplicity appears through superimposition (adhyāsa).',
    relatedThinkers: [
      { name: 'Adi Śaṅkarācārya', slug: 'adi-shankara' },
      { name: 'Yājñavalkya', slug: 'yajnavalkya' },
      { name: 'Ramana Maharshi', slug: 'ramana-maharshi' },
    ],
    relatedBooks: [
      { title: 'Brahma Sūtra Bhāṣya', author: 'Adi Śaṅkarācārya', bookSlug: 'brahma-sutra-bhashya' },
      { title: 'Bhagavad Gītā', author: 'Vyāsa', bookSlug: 'bhagavad-gita' },
    ],
    connectedConceptsCount: 20,
    featuredQuestion: 'How can one indivisible reality appear as countless conscious beings?',
    exploreSlug: 'advaita-vedanta',
  },
  {
    slug: 'stoicism',
    title: 'Stoicism',
    collectionId: 'greek-roman-philosophy',
    buffetCategories: ['popular-ideas', 'ancient-wisdom', 'eastern-and-western'],
    motifSymbol: 'Δ',
    accentHex: '#7CC6FE',
    shortDescription:
      'Virtue is the sole good: Zeno, Epictetus, Seneca, and Marcus Aurelius teach equanimity by separating what lies in our power from external fortune.',
    relatedThinkers: [
      { name: 'Marcus Aurelius', slug: 'marcus-aurelius' },
      { name: 'Epictetus', slug: 'epictetus' },
      { name: 'Seneca', slug: 'seneca' },
    ],
    relatedBooks: [
      { title: 'Meditations', author: 'Marcus Aurelius', bookSlug: 'meditations' },
      { title: 'Enchiridion', author: 'Epictetus', bookSlug: 'enchiridion' },
    ],
    connectedConceptsCount: 15,
    featuredQuestion: 'What happens to suffering when we stop judging external events as harms?',
    exploreSlug: 'stoicism',
  },
  {
    slug: 'taoism',
    title: 'Taoism & Wu Wei',
    collectionId: 'eastern-philosophy',
    buffetCategories: ['ancient-wisdom', 'eastern-and-western'],
    motifSymbol: '道',
    accentHex: '#4FD1A5',
    shortDescription:
      'Attune to the Dao through effortless efficacy (wu wei), spontaneous naturalness (ziran), and the supple strength of water.',
    relatedThinkers: [
      { name: 'Laozi', slug: 'laozi' },
      { name: 'Zhuangzi', slug: 'zhuangzi' },
    ],
    relatedBooks: [
      { title: 'Dao De Jing', author: 'Laozi', bookSlug: 'dao-de-jing' },
      { title: 'Zhuangzi', author: 'Zhuangzi', bookSlug: 'zhuangzi-book' },
    ],
    connectedConceptsCount: 14,
    featuredQuestion: 'Why does forceful control often produce the opposite of wisdom?',
    exploreSlug: 'daoism-wu-wei',
  },
  {
    slug: 'buddhist-emptiness',
    title: 'Buddhism & Dependent Origination',
    collectionId: 'eastern-philosophy',
    buffetCategories: ['ancient-wisdom', 'mind-and-reality', 'eastern-and-western'],
    motifSymbol: '☸',
    accentHex: '#4FD1A5',
    shortDescription:
      'Nothing exists in isolation: Gautama Buddha and Nāgārjuna reveal how impermanence and interdependence (pratītyasamutpāda) dissolve fixed clinging.',
    relatedThinkers: [
      { name: 'Gautama Buddha', slug: 'gautama-buddha' },
      { name: 'Nāgārjuna', slug: 'nagarjuna' },
      { name: 'Dōgen', slug: 'dogen' },
    ],
    relatedBooks: [
      { title: 'Mūlamadhyamakakārikā', author: 'Nāgārjuna', bookSlug: 'mulamadhyamakakarika' },
      { title: 'Shōbōgenzō', author: 'Dōgen', bookSlug: 'shobogenzo' },
    ],
    connectedConceptsCount: 19,
    featuredQuestion: 'If nothing has an independent unchanging essence, how does compassion arise?',
    exploreSlug: 'madhyamaka',
  },
  {
    slug: 'plato-forms',
    title: 'Plato & The World of Forms',
    collectionId: 'greek-roman-philosophy',
    buffetCategories: ['ancient-wisdom', 'mind-and-reality'],
    motifSymbol: 'Φ',
    accentHex: '#7CC6FE',
    shortDescription:
      'Inside the Allegory of the Cave, shifting sensory shadows are contrasted with eternal mathematical and moral Forms grasped by reason.',
    relatedThinkers: [
      { name: 'Plato', slug: 'plato' },
      { name: 'Socrates', slug: 'socrates' },
      { name: 'Aristotle', slug: 'aristotle' },
    ],
    relatedBooks: [
      { title: 'The Republic', author: 'Plato', bookSlug: 'the-republic' },
      { title: 'Nicomachean Ethics', author: 'Aristotle', bookSlug: 'nicomachean-ethics' },
    ],
    connectedConceptsCount: 17,
    featuredQuestion: 'Do mathematical truths and justice exist independently of human opinion?',
    exploreSlug: 'plato',
  },
  {
    slug: 'quantum-measurement',
    title: 'Quantum Measurement & Reality',
    collectionId: 'political-science-philosophy',
    buffetCategories: ['unanswered-questions', 'mind-and-reality', 'philosophical-debates'],
    motifSymbol: 'Ψ',
    accentHex: '#F3C669',
    shortDescription:
      'Why does the deterministic Schrödinger wave equation yield a single definite outcome upon observation? Compare Copenhagen, Many-Worlds, and Decoherence.',
    relatedThinkers: [
      { name: 'Erwin Schrödinger', slug: 'erwin-schrodinger' },
      { name: 'Niels Bohr', slug: 'niels-bohr' },
      { name: 'Roger Penrose', slug: 'roger-penrose' },
    ],
    relatedBooks: [
      { title: 'What Is Life? & Mind and Matter', author: 'Erwin Schrödinger', bookSlug: 'what-is-life' },
      { title: 'Helgoland', author: 'Carlo Rovelli', bookSlug: 'helgoland' },
    ],
    connectedConceptsCount: 13,
    featuredQuestion: 'What actually constitutes a "measurement" in quantum mechanics?',
    exploreSlug: 'quantum-measurement-problem',
  },
  {
    slug: 'artificial-consciousness',
    title: 'Artificial Intelligence & Mind',
    collectionId: 'mind-and-consciousness',
    buffetCategories: ['unanswered-questions', 'mind-and-reality', 'philosophical-debates'],
    motifSymbol: '◈',
    accentHex: '#C792EA',
    shortDescription:
      'Can silicon architectures truly experience qualia, or does symbol manipulation remain forever distinct from biological sentience?',
    relatedThinkers: [
      { name: 'Alan Turing', slug: 'alan-turing' },
      { name: 'Luciano Floridi', slug: 'luciano-floridi' },
      { name: 'Nick Bostrom', slug: 'nick-bostrom' },
    ],
    relatedBooks: [
      { title: 'The Conscious Mind', author: 'David Chalmers', bookSlug: 'the-conscious-mind' },
      { title: 'Computing Machinery and Intelligence', author: 'Alan Turing', bookSlug: 'computing-machinery-and-intelligence' },
    ],
    connectedConceptsCount: 12,
    featuredQuestion: 'Could an artificial intelligence possess moral standing or inner experience?',
  },
  {
    slug: 'ethics-and-dharma',
    title: 'Ethics, Virtue & Dharma',
    collectionId: 'fundamental-philosophy',
    buffetCategories: ['popular-ideas', 'eastern-and-western', 'philosophical-debates'],
    motifSymbol: '⚖',
    accentHex: '#EEC26A',
    shortDescription:
      'Compare Kantian duty, utilitarian consequences, Aristotelian flourishing, Bhagavad Gītā karma-yoga, and African Ubuntu.',
    relatedThinkers: [
      { name: 'Aristotle', slug: 'aristotle' },
      { name: 'Immanuel Kant', slug: 'immanuel-kant' },
      { name: 'Kwame Gyekye', slug: 'kwame-gyekye' },
    ],
    relatedBooks: [
      { title: 'Nicomachean Ethics', author: 'Aristotle', bookSlug: 'nicomachean-ethics' },
      { title: 'Bhagavad Gītā', author: 'Vyāsa', bookSlug: 'bhagavad-gita' },
    ],
    connectedConceptsCount: 21,
    featuredQuestion: 'What makes an action right: duty, character, consequences, or relational care?',
    exploreSlug: 'dharma',
  },
  {
    slug: 'philosophy-of-death',
    title: 'Time, Death & Impermanence',
    collectionId: 'questions-of-existence',
    buffetCategories: ['popular-ideas', 'ancient-wisdom', 'philosophical-debates'],
    motifSymbol: '⏳',
    accentHex: '#5BE0F5',
    shortDescription:
      'From Nachiketa questioning Yama in the Kaṭha Upaniṣad to Epicurus, Heidegger’s Being-toward-Death, and modern cosmology.',
    relatedThinkers: [
      { name: 'Nachiketa', slug: 'nachiketa' },
      { name: 'Epicurus', slug: 'epicurus' },
      { name: 'Martin Heidegger', slug: 'martin-heidegger' },
    ],
    relatedBooks: [
      { title: 'Kaṭha Upaniṣad', author: 'Vedic Tradition', bookSlug: 'katha-upanishad' },
      { title: 'Being and Time', author: 'Martin Heidegger', bookSlug: 'being-and-time' },
    ],
    connectedConceptsCount: 15,
    featuredQuestion: 'Does confronting mortality diminish life’s value or illuminate what matters?',
  },
  {
    slug: 'epistemology-and-logic',
    title: 'Knowledge, Truth & Pramāṇa',
    collectionId: 'fundamental-philosophy',
    buffetCategories: ['ancient-wisdom', 'eastern-and-western', 'philosophical-debates'],
    motifSymbol: '∴',
    accentHex: '#EEC26A',
    shortDescription:
      'How do we distinguish reliable knowledge from illusion? Explore Indian Nyāya inference, Jain many-sidedness (Anekāntavāda), Humean skepticism, and Karl Popper.',
    relatedThinkers: [
      { name: 'Akṣapāda Gautama', slug: 'akshapada-gautama' },
      { name: 'David Hume', slug: 'david-hume' },
      { name: 'Karl Popper', slug: 'karl-popper' },
    ],
    relatedBooks: [
      { title: 'Nyāya Sūtras', author: 'Akṣapāda Gautama', bookSlug: 'nyaya-sutras' },
      { title: 'Critique of Pure Reason', author: 'Immanuel Kant', bookSlug: 'critique-of-pure-reason' },
    ],
    connectedConceptsCount: 18,
    featuredQuestion: 'What grounds justify claiming a belief is true rather than merely useful?',
    exploreSlug: 'nyaya',
  },
  {
    slug: 'justice-and-human-dignity',
    title: 'Justice, Equality & Social Contract',
    collectionId: 'political-science-philosophy',
    buffetCategories: ['popular-ideas', 'philosophical-debates', 'eastern-and-western'],
    motifSymbol: '⚚',
    accentHex: '#F3C669',
    shortDescription:
      'Trace ideas of justice from Plato, Kautilya, and Ibn Khaldun to John Rawls, B. R. Ambedkar, Martha Nussbaum, and Ubuntu.',
    relatedThinkers: [
      { name: 'B. R. Ambedkar', slug: 'b-r-ambedkar' },
      { name: 'John Rawls', slug: 'john-rawls' },
      { name: 'Martha Nussbaum', slug: 'martha-nussbaum' },
    ],
    relatedBooks: [
      { title: 'Annihilation of Caste', author: 'B. R. Ambedkar', bookSlug: 'annihilation-of-caste' },
      { title: 'A Theory of Justice', author: 'John Rawls', bookSlug: 'theory-of-justice' },
    ],
    connectedConceptsCount: 16,
    featuredQuestion: 'What principles of justice would rational citizens choose behind a veil of ignorance?',
    exploreSlug: 'ubuntu',
  },
  {
    slug: 'samkhya-yoga',
    title: 'Sāṁkhya, Yoga & The Inner Self',
    collectionId: 'indian-philosophy',
    buffetCategories: ['ancient-wisdom', 'mind-and-reality'],
    motifSymbol: '☸',
    accentHex: '#FF9F38',
    shortDescription:
      'Analyze how Sāṁkhya distinguishes silent witness-consciousness (Puruṣa) from dynamic nature (Prakṛti), and how Patañjali stills mental fluctuations.',
    relatedThinkers: [
      { name: 'Kapila', slug: 'kapila' },
      { name: 'Patañjali', slug: 'patanjali' },
      { name: 'Abhinavagupta', slug: 'abhinavagupta' },
    ],
    relatedBooks: [
      { title: 'Yoga Sūtras of Patañjali', author: 'Patañjali', bookSlug: 'yoga-sutras' },
      { title: 'Bhagavad Gītā', author: 'Vyāsa', bookSlug: 'bhagavad-gita' },
    ],
    connectedConceptsCount: 16,
    featuredQuestion: 'How does disciplined observation untangle awareness from habitual mental turbulence?',
    exploreSlug: 'samkhya',
  },
  {
    slug: 'rationalism-vs-empiricism',
    title: 'Rationalism vs. Empiricism',
    collectionId: 'modern-contemporary',
    buffetCategories: ['eastern-and-western', 'philosophical-debates'],
    motifSymbol: '⚖',
    accentHex: '#F48FB1',
    shortDescription:
      'Descartes, Spinoza, and Leibniz argue for innate rational structure; Locke, Berkeley, and Hume insist all ideas trace back to sensory experience.',
    relatedThinkers: [
      { name: 'René Descartes', slug: 'rene-descartes' },
      { name: 'Baruch Spinoza', slug: 'baruch-spinoza' },
      { name: 'David Hume', slug: 'david-hume' },
    ],
    relatedBooks: [
      { title: 'Meditations on First Philosophy', author: 'René Descartes', bookSlug: 'meditations-descartes' },
      { title: 'An Enquiry Concerning Human Understanding', author: 'David Hume', bookSlug: 'enquiry-hume' },
    ],
    connectedConceptsCount: 14,
    featuredQuestion: 'Does knowledge begin in pure reason, sensory impression, or Kant’s synthesis of both?',
    exploreSlug: 'immanuel-kant',
  },
  {
    slug: 'cosmology-and-origins',
    title: 'Cosmic Origins & Time',
    collectionId: 'political-science-philosophy',
    buffetCategories: ['unanswered-questions', 'ancient-wisdom'],
    motifSymbol: '✦',
    accentHex: '#F3C669',
    shortDescription:
      'Bridge the Ṛgveda’s Nāsadīya Sūkta ("Who truly knows?") with Einsteinian spacetime curvature and modern Big Bang cosmology.',
    relatedThinkers: [
      { name: 'Albert Einstein', slug: 'albert-einstein' },
      { name: 'Stephen Hawking', slug: 'stephen-hawking' },
      { name: 'Āryabhaṭa', slug: 'aryabhata' },
    ],
    relatedBooks: [
      { title: 'Relativity: The Special and General Theory', author: 'Albert Einstein', bookSlug: 'relativity-einstein' },
      { title: 'Ṛgveda (Nāsadīya Sūkta)', author: 'Vedic Ṛṣis', bookSlug: 'rigveda' },
    ],
    connectedConceptsCount: 15,
    featuredQuestion: 'Did time itself begin with the universe, or is cosmic expansion part of a deeper cycle?',
    exploreSlug: 'rigveda',
  },
];
