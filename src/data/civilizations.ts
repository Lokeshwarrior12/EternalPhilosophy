import type { ThemeId } from '../themes/themes';

export interface CivilizationMilestone {
  period: string;
  title: string;
  detail: string;
}

export interface CivilizationPillar {
  title: string;
  subtitle: string;
  items: string[];
  linkPath: string;
}

export interface FeaturedBookItem {
  title: string;
  author: string;
  period: string;
  nativeTitle?: string;
  summary: string;
  route: string;
  motif: 'lotus' | 'scroll' | 'column' | 'eagle' | 'ankh' | 'lantern' | 'torii' | 'star' | 'adinkra';
}

export interface CivilizationSpec {
  slug: Exclude<ThemeId, 'cosmos'>;
  themeId: Exclude<ThemeId, 'cosmos'>;
  name: string;
  nativeName: string;
  nativeLang: string;
  descriptor: string;
  promise: string;
  atlasButtonLabel: string;
  regionFilterId: string;
  timeline: CivilizationMilestone[];
  pillars: CivilizationPillar[];
  featuredWorks: FeaturedBookItem[];
  bigQuestions: string[];
  connections: {
    targetSlug: Exclude<ThemeId, 'cosmos'>;
    targetName: string;
    relation: string;
    note: string;
  }[];
}

export const CIVILIZATIONS: CivilizationSpec[] = [
  {
    slug: 'india',
    themeId: 'india',
    name: 'India (Bharat)',
    nativeName: 'भारत',
    nativeLang: 'sa',
    descriptor: 'Vedas, Darshanas, Upanishads, Gita',
    promise: 'Three millennia of Vedic insight, six orthodox darshanas, Vedanta, Tantra, and Nastika logic.',
    atlasButtonLabel: 'Enter the Atlas of India',
    regionFilterId: 'india',
    timeline: [
      { period: 'c. 1500 BCE', title: 'Rigveda & Shruti', detail: 'Oral Samhita hymns including Nasadiya Sukta and cosmic order (Rta).' },
      { period: 'c. 800–400 BCE', title: 'Principal Upanishads', detail: 'Inquiry into Brahman, Atman, Neti Neti, and states of consciousness.' },
      { period: 'c. 400 BCE–200 CE', title: 'Itihasa & Bhagavad Gita', detail: 'Mahabharata, Ramayana, and synthesis of Karma, Jnana, and Bhakti Yoga.' },
      { period: 'c. 200 BCE–500 CE', title: 'Shad Darshanas', detail: 'Codification of Samkhya, Yoga, Nyaya, Vaisheshika, Mimamsa, and Vedanta.' },
      { period: '8th–16th CE', title: 'Vedanta & Kashmir Shaivism', detail: 'Shankara, Ramanuja, Madhva, Nimbarka, Vallabha, Chaitanya, and Abhinavagupta.' },
    ],
    pillars: [
      {
        title: 'Shruti',
        subtitle: 'Four Vedas & 13 Principal Upanishads',
        items: ['Rigveda, Samaveda, Yajurveda, Atharvaveda', 'Samhitas, Brahmanas, Aranyakas, Upanishads', 'Isha, Kena, Katha, Mandukya, Chandogya, Brihadaranyaka'],
        linkPath: '/texts/rigveda',
      },
      {
        title: 'Itihasa',
        subtitle: 'Ramayana, Mahabharata & Bhagavad Gita',
        items: ['Valmiki Ramayana · Dharma & leadership', 'Vyasa Mahabharata · Moral complexity', 'Bhagavad Gita · 18 chapters of Yoga'],
        linkPath: '/texts/bhagavad-gita',
      },
      {
        title: 'Purana',
        subtitle: '18 Mahapuranas & Upapuranas',
        items: ['Bhagavata, Vishnu, Shiva, Markandeya, Devi', 'Cosmology, cosmic cycles & sacred geography', 'Ethical parables & devotional lineages'],
        linkPath: '/explore?region=india&q=Purana',
      },
      {
        title: 'Shastra & Sutra',
        subtitle: '14 Systematic Disciplines',
        items: ['Patanjali Yoga Sutras, Brahma Sutras, Nyaya Sutras', 'Arthashastra, Charaka & Sushruta Samhita', 'Natyashastra, Ashtadhyayi, Aryabhatiya, Surya Siddhanta'],
        linkPath: '/explore?region=india&q=Sutra',
      },
      {
        title: 'Agama & Tantra',
        subtitle: 'Shaiva, Vaishnava & Shakta Lineages',
        items: ['Kashmir Shaivism & Trika (Pratyabhijna)', 'Pancharatra & Vaikhanasa Agamas', 'Sri Vidya, Mantra, Yantra & Mandala'],
        linkPath: '/objects/kashmir-shaivism',
      },
      {
        title: 'Six Darshanas',
        subtitle: 'Astika Philosophical Systems',
        items: ['Samkhya (Purusha & Prakriti)', 'Yoga (Citta-vritti-nirodha)', 'Nyaya, Vaisheshika, Mimamsa & Vedanta'],
        linkPath: '/explore?region=india&type=school',
      },
      {
        title: 'Vedanta Schools',
        subtitle: 'Six Realist & Non-Dual Readings',
        items: ['Advaita (Shankara) · Vishishtadvaita (Ramanuja)', 'Dvaita (Madhva) · Dvaitadvaita (Nimbarka)', 'Shuddhadvaita (Vallabha) · Achintya Bhedabheda'],
        linkPath: '/compare?ids=advaita-vedanta,dvaita-vedanta,vishishtadvaita',
      },
      {
        title: 'Bhakti & Regional',
        subtitle: 'Devotional, Nath, Siddha & Sikh',
        items: ['Nath & Siddha yogic traditions', 'Lingayat / Veerashaiva & Bhakti poets', 'Sikh philosophy & Guru Granth Sahib'],
        linkPath: '/explore?region=india',
      },
    ],
    featuredWorks: [
      {
        title: 'Principal Upanishads',
        author: 'Vedic Rishis',
        period: 'c. 800–400 BCE',
        nativeTitle: 'उपनिषदः',
        summary: 'Foundational inquiries into Brahman, Atman, Tat Tvam Asi, and non-dual awareness.',
        route: '/texts/isha-upanishad',
        motif: 'lotus',
      },
      {
        title: 'Bhagavad Gītā',
        author: 'Vyāsa (trad.)',
        period: 'c. 400 BCE–200 CE',
        nativeTitle: 'भगवद्गीता',
        summary: '700-verse synthesis of Karma Yoga, Jnana Yoga, Bhakti Yoga, and Dhyana.',
        route: '/texts/bhagavad-gita',
        motif: 'lotus',
      },
      {
        title: 'Yoga Sūtras',
        author: 'Patañjali',
        period: 'c. 200 BCE–400 CE',
        nativeTitle: 'योगसूत्राणि',
        summary: 'Classical eight-limbed psychological discipline for stilling mental fluctuations.',
        route: '/texts/yoga-sutras',
        motif: 'lotus',
      },
      {
        title: 'Brahma Sūtra Bhāṣya',
        author: 'Ādi Śaṅkara',
        period: 'c. 788–820 CE',
        nativeTitle: 'ब्रह्मसूत्रभाष्यम्',
        summary: 'Milestone Advaita Vedanta commentary harmonizing Upanishadic non-duality.',
        route: '/objects/adi-shankara',
        motif: 'scroll',
      },
    ],
    bigQuestions: [
      'What is consciousness across Upanishads, Samkhya, and Advaita?',
      'How do Advaita Vedanta and Dvaita disagree on reality?',
      'What is the difference between Sanatana Dharma and Hinduism?',
      'How did Nyaya formulate five-step logical inference?',
      'Why does Ayurveda separate historical tradition from clinical evidence?',
    ],
    connections: [
      { targetSlug: 'buddhist', targetName: 'Buddhist World', relation: 'Shared Shramana Dialectic', note: 'Centuries of debate at Nalanda between Nyaya, Vedanta, Madhyamaka, and Yogacara.' },
      { targetSlug: 'greece', targetName: 'Greece', relation: 'Parallel Atomism & Ethics', note: 'Vaisheshika paramanu and Democritus atomism; Upanishads and Eleatic Being.' },
      { targetSlug: 'islamic', targetName: 'Islamic & Persian World', relation: 'Mathematical & Textual Exchange', note: 'Sanskrit astronomy, zero, and Upanishadic translations into Persian.' },
    ],
  },
  {
    slug: 'buddhist',
    themeId: 'buddhist',
    name: 'Buddhist World',
    nativeName: 'बुद्धधम्म · 佛法',
    nativeLang: 'sa',
    descriptor: 'The path of awakening',
    promise: 'From the Pali Canon and Bodh Gaya to Nagarjuna, Yogacara consciousness, Tibetan logic, and Chan/Zen.',
    atlasButtonLabel: 'Enter the Buddhist Atlas',
    regionFilterId: 'india',
    timeline: [
      { period: 'c. 5th BCE', title: 'Early Sangha & Pali Canon', detail: 'Four Noble Truths, Eightfold Path, Anatta, and dependent origination.' },
      { period: 'c. 150–250 CE', title: 'Nāgārjuna & Madhyamaka', detail: 'Mulamadhyamakakarika proves emptiness (sunyata) equals interdependence.' },
      { period: '4th–5th CE', title: 'Yogācāra Mind-Only', detail: 'Asanga and Vasubandhu analyze eight consciousnesses and perception.' },
      { period: '5th–12th CE', title: 'Nālandā & Pramāṇa Logic', detail: 'Dignaga and Dharmakirti transform Asian epistemology and debate.' },
      { period: '6th–14th CE', title: 'Chan, Zen & Tibetan Synthesis', detail: 'Direct insight in East Asia; Tsongkhapa and Nalanda lineages in Tibet.' },
    ],
    pillars: [
      { title: 'Theravada', subtitle: 'Pali Canon & Abhidhamma', items: ['Four Noble Truths & Eightfold Path', 'Vipassana & Buddhaghosa Visuddhimagga', 'Dhammapada & Sutta Pitaka'], linkPath: '/texts/dhammapada' },
      { title: 'Madhyamaka', subtitle: 'Middle Way & Śūnyatā', items: ['Nāgārjuna & Candrakīrti', 'Two Truths (Conventional & Ultimate)', 'Interdependence (Pratītyasamutpāda)'], linkPath: '/objects/madhyamaka' },
      { title: 'Yogācāra', subtitle: 'Consciousness & Cognition', items: ['Vasubandhu & Asaṅga', 'Ālaya-vijñāna (Storehouse Consciousness)', 'Three Natures & Phenomenology'], linkPath: '/explore?q=Yogacara' },
      { title: 'Buddhist Epistemology', subtitle: 'Dignāga & Dharmakīrti', items: ['Perception (Pratyakṣa) & Inference', 'Apoha theory of linguistic meaning', 'Debate traditions of Nālandā'], linkPath: '/explore?q=Nagarjuna' },
      { title: 'Chan / Zen', subtitle: 'Direct Insight & Presence', items: ['Huīnéng Platform Sutra', 'Dōgen Shōbōgenzō & Zazen', 'Rinzai kōans & Sōtō stillness'], linkPath: '/civilizations/japan' },
      { title: 'Vajrayāna & Tibetan', subtitle: 'Debate, Logic & Tantra', items: ['Heart Sutra & Diamond Sutra', 'Tsongkhapa & Madhyamaka synthesis', 'Visualization & compassion (Karuna)'], linkPath: '/explore?q=Madhyamaka' },
    ],
    featuredWorks: [
      { title: 'Dhammapada', author: 'Early Buddhist Sangha', period: 'c. 3rd BCE', nativeTitle: 'धम्मपद', summary: 'Poetic aphorisms on the primacy of mind, ethical clarity, and non-hatred.', route: '/texts/dhammapada', motif: 'lotus' },
      { title: 'Mūlamadhyamakakārikā', author: 'Nāgārjuna', period: 'c. 200 CE', nativeTitle: 'मूलमध्यमककारिका', summary: 'Foundational verses showing all conditioned phenomena are empty of independent essence.', route: '/objects/nagarjuna', motif: 'lotus' },
      { title: 'Heart & Diamond Sūtras', author: 'Mahāyāna Tradition', period: 'c. 1st–4th CE', nativeTitle: 'प्रज्ञापारमिताहृदय', summary: 'Concise Prajñāpāramitā expositions on form and emptiness.', route: '/objects/madhyamaka', motif: 'scroll' },
    ],
    bigQuestions: [
      'What does Nagarjuna mean by emptiness (sunyata)?',
      'How do Buddhism (Anatta) and Upanishads (Atman) differ on the self?',
      'How does dependent origination connect to relational physics?',
      'Why was the Kalama Sutta misquoted online as "Believe nothing"?',
      'What is the role of storehouse consciousness in Yogacara?',
    ],
    connections: [
      { targetSlug: 'india', targetName: 'India (Bharat)', relation: 'Origins & Debate', note: 'Shared ethical vocabulary of karma and liberation alongside deep debate over Atman.' },
      { targetSlug: 'china', targetName: 'China', relation: 'Chan Synthesis', note: 'Prajnaparamita texts dialoguing with Daoist naturalness to birth Chan Buddhism.' },
      { targetSlug: 'japan', targetName: 'Japan', relation: 'Zen & Pure Land', note: 'Dogen Shobogenzo and Kyoto School phenomenology bridging East and West.' },
    ],
  },
  {
    slug: 'greece',
    themeId: 'greece',
    name: 'Greece',
    nativeName: 'Ἑλλάς',
    nativeLang: 'el',
    descriptor: 'Where Western philosophy began',
    promise: 'From Ionian natural inquiry and Pythagorean harmony to Socratic dialectic, Plato, Aristotle, and Hellenistic schools.',
    atlasButtonLabel: 'Enter the Greek Atlas',
    regionFilterId: 'greece',
    timeline: [
      { period: '6th–5th BCE', title: 'Pre-Socratics', detail: 'Thales, Pythagoras, Heraclitus, Parmenides, and Democritus inquire into physis.' },
      { period: '469–399 BCE', title: 'Socrates & Elenchus', detail: 'Ethical questioning in the Athenian Agora; "The unexamined life is not worth living."' },
      { period: '428–347 BCE', title: 'Plato & The Academy', detail: 'Theory of Forms, justice in the Republic, and philosophical education.' },
      { period: '384–322 BCE', title: 'Aristotle & The Lyceum', detail: 'Formal syllogistic logic, four causes, metaphysics, and eudaimonia.' },
      { period: '3rd BCE–2nd CE', title: 'Hellenistic Schools', detail: 'Stoicism (Zeno), Epicureanism, Pyrrhonian Skepticism, Cynicism, and Neoplatonism.' },
    ],
    pillars: [
      { title: 'Pre-Socratics', subtitle: 'Cosmos, Change & Atomism', items: ['Thales · Water & natural causes', 'Heraclitus · Flux & Logos', 'Parmenides · Being; Democritus · Atoms'], linkPath: '/explore?region=greece' },
      { title: 'Socratic Method', subtitle: 'Self-Knowledge & Inquiry', items: ['Delphic "Know thyself"', 'Elenchus cross-examination', 'Plato Apology & Crito'], linkPath: '/quotes' },
      { title: 'Platonic Academy', subtitle: 'Forms, Justice & Episteme', items: ['Republic & Philosopher-Rulers', 'Symposium & ascent of love', 'Timaeus cosmology'], linkPath: '/objects/plato' },
      { title: 'Aristotelian Lyceum', subtitle: 'Logic, Causation & Virtue', items: ['Organon syllogistic logic', 'Nicomachean Ethics · Eudaimonia', 'Metaphysics · Four Causes'], linkPath: '/objects/aristotle' },
      { title: 'Hellenistic Schools', subtitle: 'Philosophy as Way of Life', items: ['Stoicism · Virtue & Logos', 'Epicureanism · Ataraxia & Letter to Menoeceus', 'Skepticism (Pyrrho) & Cynicism (Diogenes)'], linkPath: '/explore?region=greece' },
      { title: 'Mathematics & Science', subtitle: 'Proof & Astronomy', items: ['Pythagorean mathematical order', 'Euclid Elements & Archimedes', 'Aristarchus & Hipparchus'], linkPath: '/domains/mathematics-logic' },
    ],
    featuredWorks: [
      { title: 'The Republic', author: 'Plato', period: 'c. 375 BCE', nativeTitle: 'Πολιτεία', summary: 'Dialogue on justice, the tripartite soul, the Allegory of the Cave, and the Form of the Good.', route: '/objects/plato', motif: 'column' },
      { title: 'Nicomachean Ethics', author: 'Aristotle', period: 'c. 340 BCE', nativeTitle: 'Ἠθικὰ Νικομάχεια', summary: 'Systematic treatise on character virtue, practical wisdom (phronesis), and human flourishing.', route: '/objects/aristotle', motif: 'column' },
      { title: 'Letter to Menoeceus', author: 'Epicurus', period: 'c. 300 BCE', nativeTitle: 'Ἐπιστολὴ πρὸς Μενοικέα', summary: 'Clear philosophical medicine against fear of death and pursuit of tranquil friendship.', route: '/explore?region=greece', motif: 'scroll' },
    ],
    bigQuestions: [
      'How do Aristotle and Ubuntu both define living well in community?',
      'Is mathematical order discovered as Plato argued or constructed?',
      'How do Stoic apatheia and Gita equanimity compare?',
      'Why did Parmenides deny change while Heraclitus affirmed flux?',
      'What makes a syllogism valid in Aristotle vs. Nyaya?',
    ],
    connections: [
      { targetSlug: 'rome', targetName: 'Rome', relation: 'Hellenistic Continuation', note: 'Greek Stoicism and Epicureanism transformed into Roman civic ethics.' },
      { targetSlug: 'islamic', targetName: 'Islamic & Persian World', relation: 'Baghdad Translation Movement', note: 'Al-Farabi, Ibn Sina, and Ibn Rushd preserved, critiqued, and expanded Aristotle.' },
      { targetSlug: 'india', targetName: 'India (Bharat)', relation: 'Comparative Skepticism & Atomism', note: 'Pyrrho encountered Indian gymnosophists; Vaisheshika paralleled Greek atomism.' },
    ],
  },
  {
    slug: 'rome',
    themeId: 'rome',
    name: 'Rome',
    nativeName: 'ROMA · SPQR',
    nativeLang: 'la',
    descriptor: 'Law, empire, Stoic thought',
    promise: 'Roman jurisprudence, civic duty, Cicero, Lucretius, Seneca, Epictetus, and Marcus Aurelius.',
    atlasButtonLabel: 'Enter the Roman Atlas',
    regionFilterId: 'greece',
    timeline: [
      { period: '1st BCE', title: 'Cicero & Lucretius', detail: 'Latin philosophical vocabulary, natural law, and De Rerum Natura atomism.' },
      { period: '1st CE', title: 'Seneca & Musonius Rufus', detail: 'Letters from a Stoic on mortality, anger, friendship, and moral resilience.' },
      { period: 'c. 50–135 CE', title: 'Epictetus', detail: 'Former enslaved thinker teaching inner freedom in Discourses and Enchiridion.' },
      { period: '161–180 CE', title: 'Marcus Aurelius', detail: 'Meditations composed on campaign: cosmopolitan duty and rational stewardship.' },
      { period: '3rd–6th CE', title: 'Neoplatonism & Roman Law', detail: 'Plotinus Enneads, Augustine Confessions, and Corpus Juris Civilis.' },
    ],
    pillars: [
      { title: 'Roman Stoicism', subtitle: 'Dichotomy of Control & Cosmopolis', items: ['Seneca · Letters from a Stoic', 'Epictetus · Discourses & Enchiridion', 'Marcus Aurelius · Meditations'], linkPath: '/explore?q=Stoic' },
      { title: 'Jurisprudence & Natural Law', subtitle: 'Civic Order & Universal Reason', items: ['Cicero · De Legibus & De Officiis', 'Jus Gentium & Legal Codification', 'Constitutional balance & republic'], linkPath: '/domains/society-politics' },
      { title: 'Epicurean Poetics', subtitle: 'Lucretius & Naturalism', items: ['De Rerum Natura', 'Atomic swerve (clinamen) & agency', 'Fearless observation of nature'], linkPath: '/explore?q=Epicurus' },
      { title: 'Late Antiquity & Patristics', subtitle: 'Plotinus & Augustine', items: ['Plotinus · The One & Emanation', 'Augustine · Confessions & philosophy of time', 'Boethius · Consolation of Philosophy'], linkPath: '/explore?q=Augustine' },
    ],
    featuredWorks: [
      { title: 'Meditations', author: 'Marcus Aurelius', period: 'c. 170–180 CE', nativeTitle: 'Τὰ εἰς ἑαυτόν', summary: 'Private philosophical notebooks on impermanence, justice, and cosmic citizenship.', route: '/explore?q=Stoic', motif: 'eagle' },
      { title: 'Letters from a Stoic', author: 'Seneca', period: 'c. 65 CE', nativeTitle: 'Epistulae Morales', summary: '124 letters applying Stoic ethics to time, grief, public duty, and self-command.', route: '/explore?q=Seneca', motif: 'eagle' },
      { title: 'Discourses & Enchiridion', author: 'Epictetus', period: 'c. 108 CE', nativeTitle: 'Ἐγχειρίδιον', summary: 'Practical manual distinguishing what rests in our choice from external events.', route: '/explore?q=Epictetus', motif: 'scroll' },
    ],
    bigQuestions: [
      'How does Epictetus define freedom regardless of social circumstance?',
      'What did Augustine discover when asking "What then is time?"',
      'How do Stoic cosmopolitanism and natural law shape human rights?',
      'How does Marcus Aurelius view anger and civic duty?',
      'What separates Roman Stoicism from pure asceticism?',
    ],
    connections: [
      { targetSlug: 'greece', targetName: 'Greece', relation: 'Stoic & Epicurean Roots', note: 'Adapted Hellenistic schools into practical Roman governance and ethics.' },
      { targetSlug: 'egypt', targetName: 'Egypt', relation: 'Alexandrian Scholarship', note: 'Alexandria served as crucible for Neoplatonism, Hermeticism, and astronomy.' },
    ],
  },
  {
    slug: 'egypt',
    themeId: 'egypt',
    name: 'Egypt',
    nativeName: '𓆎𓅓𓏏𓊖 · Kemet',
    nativeLang: 'en',
    descriptor: "Ma'at, writing, eternity",
    promise: 'Three millennia of Nilotic wisdom literature, cosmic truth-justice (Ma’at), medicine, astronomy, and Alexandrian science.',
    atlasButtonLabel: 'Enter the Egyptian Atlas',
    regionFilterId: 'africa',
    timeline: [
      { period: 'c. 2400 BCE', title: 'Instructions of Ptahhotep', detail: 'Old Kingdom ethical treatise on listening, humility, justice, and speech.' },
      { period: 'c. 2000–1500 BCE', title: 'Sebayt Wisdom Literature', detail: 'Teachings of Amenemope, Merikare, and the Eloquent Peasant on Ma’at.' },
      { period: 'c. 1550 BCE', title: 'Ebers & Edwin Smith Papyri', detail: 'Systematic surgical examination, prognosis, and empirical medicine.' },
      { period: 'c. 3rd BCE', title: 'Library of Alexandria', detail: 'Euclid, Eratosthenes measuring Earth, and cross-cultural translation.' },
      { period: '3rd–5th CE', title: 'Plotinus & Hypatia', detail: 'Alexandrian Neoplatonism, mathematics, and philosophical synthesis.' },
    ],
    pillars: [
      { title: "Ma'at & Cosmic Order", subtitle: 'Truth, Balance & Reciprocity', items: ['Weighing of the Heart & Negative Confession', 'Social justice for the vulnerable', 'Harmony of cosmos, state, and word'], linkPath: '/explore?region=africa&q=Egypt' },
      { title: 'Sebayt Wisdom Texts', subtitle: 'Ethics of Speech & Listening', items: ['Maxims of Ptahhotep', 'Teaching of Amenemope', 'The Eloquent Peasant'], linkPath: '/explore?region=africa' },
      { title: 'Science & Medicine', subtitle: 'Empirical Diagnostic Papyri', items: ['Edwin Smith Surgical Papyrus', 'Solar calendar & Nilometer geometry', 'Eratosthenes circumference of Earth'], linkPath: '/domains/medicine-health' },
      { title: 'Alexandrian Synthesis', subtitle: 'Library & Hypatia', items: ['Philo of Alexandria', 'Plotinus & Ammonius Saccas', 'Hypatia of Alexandria · Astronomy & conic sections'], linkPath: '/domains/history-civilization' },
    ],
    featuredWorks: [
      { title: 'Instructions of Ptahhotep', author: 'Ptahhotep', period: 'c. 2400 BCE', nativeTitle: '𓋴𓃀𓄿𓇌𓏏', summary: 'One of humanity’s oldest preserved ethical texts on wise speech, humility, and Ma’at.', route: '/explore?region=africa', motif: 'ankh' },
      { title: 'Egyptian Book of Going Forth by Day', author: 'New Kingdom Scribes', period: 'c. 1550 BCE', nativeTitle: '𓂋𓄿𓏤𓈖𓊪𓂋𓏏𓅓𓉔𓂋𓅱', summary: 'Funerary wisdom articulating ethical accountability before the scales of Ma’at.', route: '/explore?region=africa', motif: 'ankh' },
      { title: 'Enneads', author: 'Plotinus (born in Egypt)', period: 'c. 270 CE', nativeTitle: 'Ἐννεάδες', summary: 'Six groups of nine treatises exploring The One, Intellect, and the World Soul.', route: '/explore?q=Neoplatonism', motif: 'scroll' },
    ],
    bigQuestions: [
      'What does Ma’at teach about the unity of cosmic order and social justice?',
      'How do Ptahhotep’s maxims precede Greek ethical philosophy by two millennia?',
      'What scientific discoveries emerged from the Library of Alexandria?',
      'How did Egyptian medicine separate clinical diagnosis from ritual?',
      'Why is ancient Egyptian philosophy central to African intellectual history?',
    ],
    connections: [
      { targetSlug: 'africa', targetName: 'Africa & Indigenous', relation: 'Nilotic & Continental Heritage', note: 'Ma’at moral order resonates with African communitarian ethics across the continent.' },
      { targetSlug: 'greece', targetName: 'Greece', relation: 'Alexandrian & Classical Exchange', note: 'Greek thinkers studied in Egypt and later converged at Alexandria.' },
    ],
  },
  {
    slug: 'china',
    themeId: 'china',
    name: 'China',
    nativeName: '華夏 · 中國哲學',
    nativeLang: 'zh',
    descriptor: 'Dao, Confucius, Mohism',
    promise: 'The Hundred Schools of Thought: Confucian ren, Daoist wu wei, Mohist impartial care, Legalism, and Neo-Confucianism.',
    atlasButtonLabel: 'Enter the Chinese Atlas',
    regionFilterId: 'china',
    timeline: [
      { period: '551–479 BCE', title: 'Confucius & Analects', detail: 'Humaneness (Ren), ritual propriety (Li), and moral cultivation of the Junzi.' },
      { period: 'c. 4th BCE', title: 'Laozi & Zhuangzi (Daoism)', detail: 'Tao Te Ching, naturalness (Ziran), and effortless action (Wu Wei).' },
      { period: 'c. 470–391 BCE', title: 'Mozi & Mohism', detail: 'Impartial care (Jian’ai), meritocracy, and early Chinese formal logic.' },
      { period: '3rd BCE', title: 'Legalism & School of Names', detail: 'Han Feizi institutional statecraft; Gongsun Long paradoxes of language.' },
      { period: '12th CE', title: 'Zhu Xi & Neo-Confucianism', detail: 'Synthesis of Principle (Li) and vital energy (Qi) across the Four Books.' },
    ],
    pillars: [
      { title: 'Confucianism (Ruism)', subtitle: 'Ren, Li & Moral Cultivation', items: ['Confucius Analects & Mencius', 'Xunzi on ritual & human nature', 'Zhu Xi Neo-Confucian synthesis'], linkPath: '/explore?region=china' },
      { title: 'Daoism (Taoism)', subtitle: 'Dao, Ziran & Wu Wei', items: ['Tao Te Ching (Laozi)', 'Zhuangzi perspectivism & butterfly dream', 'Yin-Yang complementary polarity'], linkPath: '/texts/tao-te-ching' },
      { title: 'Mohism', subtitle: 'Impartial Care & Logic', items: ['Jian’ai (Universal impartial concern)', 'Rejection of aggressive war', 'Later Mohist optics & logic'], linkPath: '/explore?region=china' },
      { title: 'Legalism & Statecraft', subtitle: 'Fa, Shu & Shi', items: ['Han Feizi & Shang Yang', 'Sun Tzu Art of War strategy', 'Institutional law vs. moral suasion'], linkPath: '/explore?region=china' },
      { title: 'School of Names', subtitle: 'Language & Paradox', items: ['Gongsun Longzi ("White Horse")', 'Hui Shi paradoxes of infinity', 'Semantics & categorization'], linkPath: '/domains/mathematics-logic' },
      { title: 'Science & Medicine', subtitle: 'Astronomy, Qi & Four Inventions', items: ['Traditional Chinese Medicine & meridians', 'Needham scientific traditions', 'Magnetic compass, papermaking & printing'], linkPath: '/domains/medicine-health' },
    ],
    featuredWorks: [
      { title: 'Tao Te Ching (Dàodéjīng)', author: 'Laozi (trad.)', period: 'c. 4th BCE', nativeTitle: '道德經', summary: '81 chapters on the unnameable Dao, yielding strength, and non-forcing harmony.', route: '/texts/tao-te-ching', motif: 'lantern' },
      { title: 'Analects (Lúnyǔ)', author: 'Confucius & Disciples', period: 'c. 5th–3rd BCE', nativeTitle: '論語', summary: 'Recorded dialogues on benevolence (ren), filial care, governance, and lifelong learning.', route: '/explore?region=china', motif: 'lantern' },
      { title: 'Zhuangzi', author: 'Zhuang Zhou', period: 'c. 3rd BCE', nativeTitle: '莊子', summary: 'Playful, profound essays on perspective, transformation, and wandering freely.', route: '/objects/daoism-wu-wei', motif: 'scroll' },
    ],
    bigQuestions: [
      'What does wu wei mean in politics, craft, and personal ethics?',
      'How do Confucianism and Mohism disagree on partial vs. impartial care?',
      'What did Zhuangzi mean by the Butterfly Dream and relativism of perspective?',
      'How did Chan Buddhism emerge from Daoist and Buddhist dialogue?',
      'What is the relationship between Li (Principle) and Qi in Zhu Xi?',
    ],
    connections: [
      { targetSlug: 'buddhist', targetName: 'Buddhist World', relation: 'Silk Road & Chan Synthesis', note: 'Kumarajiva, Xuanzang, and Huineng transformed Indian Buddhism in Chinese idiom.' },
      { targetSlug: 'japan', targetName: 'Japan', relation: 'Shared Classics & Zen', note: 'Confucian classics, calligraphy, and Chan lines deeply shaped Japanese philosophy.' },
    ],
  },
  {
    slug: 'japan',
    themeId: 'japan',
    name: 'Japan',
    nativeName: '日本 · 和の哲学',
    nativeLang: 'ja',
    descriptor: 'Zen, Shinto, aesthetics',
    promise: 'Shinto reverence for kami and nature, Dogen’s Zen, Shinran’s Pure Land, aesthetic ma, and the Kyoto School.',
    atlasButtonLabel: 'Enter the Japanese Atlas',
    regionFilterId: 'china',
    timeline: [
      { period: '8th CE', title: 'Kojiki & Shinto Thought', detail: 'Mythic and ritual awareness of kami, purity, and sacredness of nature.' },
      { period: '12th–13th CE', title: 'Kamakura Awakening', detail: 'Dogen (Soto Zen), Eisai (Rinzai), and Shinran (Jodo Shinshu Pure Land).' },
      { period: '16th–17th CE', title: 'Bushidō & Way of Art', detail: 'Miyamoto Musashi Book of Five Rings, Sen no Rikyu tea aesthetics, and Hagakure.' },
      { period: '18th CE', title: 'Kokugaku & Motoori Norinaga', detail: 'Mono no aware — sensitivity to the fleeting beauty of things.' },
      { period: '20th CE', title: 'Kyoto School', detail: 'Nishida Kitaro and Nishitani Keiji bridging Zen nothingness and phenomenology.' },
    ],
    pillars: [
      { title: 'Shinto Philosophy', subtitle: 'Kami, Purity & Nature', items: ['Kojiki & Nihon Shoki', 'Matsuri & Musubi creative spirit', 'Harmony with living landscape'], linkPath: '/explore?region=china' },
      { title: 'Soto & Rinzai Zen', subtitle: 'Zazen, Koan & Shobogenzo', items: ['Dōgen · Being-Time (Uji) & Genjōkōan', 'Rinzai kōan breakthrough', 'Mindfulness in everyday craft'], linkPath: '/explore?q=Zen' },
      { title: 'Pure Land & Aesthetics', subtitle: 'Wabi-sabi, Ma & Mono no aware', items: ['Hōnen & Shinran Tariki grace', 'Wabi-sabi impermanent beauty', 'Spatial pause (Ma) & Tea ceremony'], linkPath: '/domains/literature-arts' },
      { title: 'Kyoto School', subtitle: 'East-West Dialogue', items: ['Nishida Kitarō · Logic of Place (Basho)', 'Nishitani Keiji · Emptiness & Nihilism', 'Pure experience & non-ego'], linkPath: '/explore?q=consciousness' },
    ],
    featuredWorks: [
      { title: 'Shōbōgenzō', author: 'Eihei Dōgen', period: '1231–1253 CE', nativeTitle: '正法眼蔵', summary: 'Philosophical masterwork on "Being-Time" (Uji), Buddha-nature, and practice-realization.', route: '/explore?region=china', motif: 'torii' },
      { title: 'The Book of Five Rings', author: 'Miyamoto Musashi', period: '1645 CE', nativeTitle: '五輪書', summary: 'Treatise on strategy, emptiness of mind, and disciplined mastery across crafts.', route: '/explore?region=china', motif: 'torii' },
      { title: 'An Inquiry into the Good', author: 'Nishida Kitarō', period: '1911 CE', nativeTitle: '善の研究', summary: 'Foundational Kyoto School work grounding philosophy in pre-reflective pure experience.', route: '/objects/hard-problem-of-consciousness', motif: 'scroll' },
    ],
    bigQuestions: [
      'What does Dogen mean by "Being-Time" (Uji) in Shobogenzo?',
      'How do wabi-sabi and mono no aware turn impermanence into beauty?',
      'How did Nishida Kitaro bridge Zen nothingness and Western phenomenology?',
      'What distinguishes Shinto kami from Western monotheistic concepts?',
      'How do Rinzai koans and Soto shikantaza differ in method?',
    ],
    connections: [
      { targetSlug: 'china', targetName: 'China', relation: 'Chan & Neo-Confucian Lineage', note: 'Direct transmission of Chan and classical texts into unique Japanese forms.' },
      { targetSlug: 'buddhist', targetName: 'Buddhist World', relation: 'Mahayana Transformation', note: 'Culmination of Yogacara and Madhyamaka insights in Zen and Pure Land.' },
    ],
  },
  {
    slug: 'islamic',
    themeId: 'islamic',
    name: 'Islamic & Persian World',
    nativeName: 'الفلسفة الإسلامية والفارسية',
    nativeLang: 'ar',
    descriptor: 'Falsafa, Sufism, science',
    promise: 'Zoroastrian Asha, Baghdad’s House of Wisdom, Avicenna, Al-Ghazali, Averroes, Rumi, Attar, and Jewish-Islamic dialogue.',
    atlasButtonLabel: 'Enter the Islamic & Persian Atlas',
    regionFilterId: 'persia',
    timeline: [
      { period: 'c. 1000 BCE', title: 'Zoroastrian Philosophy', detail: 'Avesta Gathas: Asha (truth/order) vs. Druj and ethical choice.' },
      { period: '9th–10th CE', title: 'Al-Kindi & Al-Farabi', detail: 'House of Wisdom; synthesis of revelation, logic, and the Virtuous City.' },
      { period: '980–1037 CE', title: 'Ibn Sina (Avicenna)', detail: 'Flying Man thought experiment, Necessary Existence, and Canon of Medicine.' },
      { period: '11th–12th CE', title: 'Al-Ghazali & Ibn Rushd', detail: 'The Incoherence of the Philosophers and Averroes response on reason & faith.' },
      { period: '12th–13th CE', title: 'Maimonides, Attar & Rumi', detail: 'Guide for the Perplexed, Conference of the Birds, and Sufi Illumination.' },
    ],
    pillars: [
      { title: 'Falsafa & Metaphysics', subtitle: 'Al-Farabi, Ibn Sina & Ibn Rushd', items: ['Necessary vs. Contingent Being', 'Ibn Sina Flying Man consciousness argument', 'Averroes harmony of philosophy & scripture'], linkPath: '/objects/ibn-sina' },
      { title: 'Kalam & Critique', subtitle: 'Al-Ghazali & Causation', items: ['The Incoherence of the Philosophers', 'Occasionalism vs. natural necessity', 'Deliverance from Error'], linkPath: '/explore?region=persia' },
      { title: 'Sufism & Persian Poetics', subtitle: 'Rumi, Attar & Suhrawardi', items: ['Attar · Conference of the Birds', 'Rumi · Masnavi & love', 'Suhrawardi · Illuminationist Philosophy (Ishraq)'], linkPath: '/explore?region=persia' },
      { title: 'Science, Algebra & Medicine', subtitle: 'Al-Khwarizmi, Alhazen & Canon', items: ['Al-Khwarizmi algebra & algorithms', 'Ibn al-Haytham Book of Optics (experimental method)', 'Ibn Sina Canon of Medicine & Unani'], linkPath: '/domains/science' },
      { title: 'Persian & Jewish Traditions', subtitle: 'Zoroastrianism & Maimonides', items: ['Zoroastrian Asha & moral responsibility', 'Firdausi Shahnameh', 'Maimonides Guide for the Perplexed'], linkPath: '/explore?region=persia' },
    ],
    featuredWorks: [
      { title: 'The Book of Healing (Al-Shifa)', author: 'Ibn Sīnā (Avicenna)', period: '1027 CE', nativeTitle: 'كتاب الشفاء', summary: 'Monumental encyclopedia of logic, natural science, and metaphysics introducing the Floating Man.', route: '/objects/ibn-sina', motif: 'star' },
      { title: 'The Incoherence of the Philosophers', author: 'Al-Ghazālī', period: 'c. 1095 CE', nativeTitle: 'تهافت الفلاسفة', summary: 'Trenchant epistemological critique of Aristotelian metaphysics and causation.', route: '/explore?region=persia', motif: 'star' },
      { title: 'The Conference of the Birds', author: 'Farīd ud-Dīn ʿAṭṭār', period: '1177 CE', nativeTitle: 'منطق الطیر', summary: 'Persian allegorical poem tracing thirty birds seeking the Simurgh—and finding their own unity.', route: '/explore?region=persia', motif: 'scroll' },
    ],
    bigQuestions: [
      'How does Ibn Sina Flying Man argument illuminate self-awareness?',
      'What did Al-Ghazali and Ibn Rushd debate about causation and reason?',
      'How did Ibn al-Haytham pioneer controlled scientific experimentation?',
      'What connects Persian Illuminationism, Sufism, and Vedantic non-duality?',
      'How did Jewish and Islamic philosophers co-develop medieval rationalism?',
    ],
    connections: [
      { targetSlug: 'greece', targetName: 'Greece', relation: 'Preservation & Innovation', note: 'Arabic commentaries preserved Aristotle and sparked European Scholasticism.' },
      { targetSlug: 'india', targetName: 'India (Bharat)', relation: 'Astronomical & Sufi Exchange', note: 'Al-Biruni Tarikh al-Hind and Dara Shikoh translation of the Upanishads.' },
    ],
  },
  {
    slug: 'africa',
    themeId: 'africa',
    name: 'Africa & Indigenous Worlds',
    nativeName: 'Ubuntu · Ifá · Sumak Kawsay',
    nativeLang: 'en',
    descriptor: 'Ubuntu, Ifa, oral memory',
    promise: 'African communitarian and rationalist traditions alongside Native American, Andean, Maya, Māori, and Aboriginal wisdom.',
    atlasButtonLabel: 'Enter the Global Ancestral Atlas',
    regionFilterId: 'africa',
    timeline: [
      { period: 'Ancient–Oral', title: 'Aboriginal Songlines & Ifá', detail: 'UNESCO-recognized oral philosophies encoding ecology, ethics, and cosmology.' },
      { period: '15th–16th CE', title: 'Andean & Mesoamerican Synthesis', detail: 'Tawantinsuyu Sumak Kawsay reciprocity, Maya astronomy, and Nahua Tlamatinime.' },
      { period: '1667 CE', title: 'Zera Yacob Hatata (Ethiopia)', detail: 'Independent African treatise defending critical reason (Hasasa) and equality.' },
      { period: '19th–20th CE', title: 'Africana, Negritude & Liberation', detail: 'Du Bois, Césaire, Senghor, Fanon, Wiredu, Sophie Oluwole, and Enrique Dussel.' },
      { period: 'Contemporary', title: 'Ubuntu & Decolonial Ecological Ethics', detail: 'Relational personhood and constitutional Rights of Nature.' },
    ],
    pillars: [
      { title: 'Ubuntu & Communitarian Ethics', subtitle: 'Relational Personhood', items: ['"Umuntu ngumuntu ngabantu"', 'Restorative justice & mutual dignity', 'Kwasi Wiredu & Mogobe Ramose'], linkPath: '/objects/ubuntu' },
      { title: 'Yoruba Ifá & Akan Thought', subtitle: 'Oral Philosophy & Personhood', items: ['Sophie Oluwole · Socrates and Orunmila', 'Ifá corpus epistemology & destiny', 'Akan proverbs & moral responsibility'], linkPath: '/explore?region=africa' },
      { title: 'Ethiopian Rationalism', subtitle: 'Zera Yacob & Walda Heywat', items: ['Hatata (Inquiry) in Ge’ez', 'Light of reason & gender equality', 'Independent 17th-century Enlightenment'], linkPath: '/objects/zera-yacob' },
      { title: 'Andean & Mesoamerican', subtitle: 'Sumak Kawsay, Maya & Nahua', items: ['Buen Vivir / Living in Harmony', 'Nahua Tlamatinime ("truth as rootedness")', 'Maya & Inca ecological calendars'], linkPath: '/objects/sumak-kawsay' },
      { title: 'First Nations, Inuit & Oceania', subtitle: 'Land, Kinship & Wayfinding', items: ['Haudenosaunee Seven Generations principle', 'Māori whakapapa & kaitiakitanga', 'Aboriginal Dreaming & Pacific star navigation'], linkPath: '/explore?region=indigenous' },
      { title: 'Africana & Decolonial Thought', subtitle: 'Freedom, Identity & Justice', items: ['W.E.B. Du Bois, Frantz Fanon, Aimé Césaire', 'Léopold Senghor & Négritude', 'Mariátegui, Zea, Dussel & Quijano'], linkPath: '/domains/society-politics' },
    ],
    featuredWorks: [
      { title: 'Hatata (The Inquiry)', author: 'Zera Yacob', period: '1667 CE', nativeTitle: 'ሐተታ ዘርአ ያዕቆብ', summary: 'Ethiopian philosophical autobiography arguing all people share equal capacity for reason.', route: '/objects/zera-yacob', motif: 'adinkra' },
      { title: 'Socrates and Orunmila', author: 'Sophie Oluwole', period: '2014 CE', nativeTitle: 'Ifá Corpus', summary: 'Comparative demonstration of rigorous Yoruba oral philosophy alongside Ancient Greece.', route: '/objects/ubuntu', motif: 'adinkra' },
      { title: 'Sumak Kawsay (Living Well)', author: 'Andean Quechua Communities', period: 'Living Oral Tradition', nativeTitle: 'Sumak Kawsay', summary: 'Community-stewarded relational philosophy recognizing human and ecological interdependence.', route: '/objects/sumak-kawsay', motif: 'adinkra' },
    ],
    bigQuestions: [
      'How does Zera Yacob Hatata parallel and precede European Enlightenment rationalism?',
      'Why does UNESCO classify oral traditions as living philosophical heritage?',
      'What does Ubuntu mean by "a person becomes a person through other persons"?',
      'How do Sumak Kawsay and Western economics view nature differently?',
      'Why must community attribution and sacred consent govern oral archives?',
    ],
    connections: [
      { targetSlug: 'egypt', targetName: 'Egypt', relation: 'African Antiquity', note: 'Shared emphasis on cosmic harmony, social balance (Ma’at), and moral responsibility.' },
      { targetSlug: 'greece', targetName: 'Greece', relation: 'Oral Dialectic Comparison', note: 'Sophie Oluwole compares Socratic dialogue directly with Yoruba Ifa literary verses.' },
    ],
  },
];

export function getCivilizationBySlug(slug: string): CivilizationSpec | undefined {
  return CIVILIZATIONS.find((c) => c.slug === slug);
}
