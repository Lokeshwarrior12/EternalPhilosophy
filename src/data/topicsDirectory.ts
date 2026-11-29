export interface TopicSectionItem {
  name: string;
  subtitle: string;
  detail: string;
  linkSlug?: string;
  queryPrompt?: string;
  evidenceNote?: string;
}

export interface TopicCategoryGroup {
  id: string;
  title: string;
  domainId: string;
  civilizationSlug?: string;
  description: string;
  items: TopicSectionItem[];
}

export const TOPICS_ENCYCLOPEDIA: TopicCategoryGroup[] = [
  {
    id: 'philosophy-branches',
    title: '15 Major Branches of Philosophy',
    domainId: 'philosophy',
    description: 'Systematic fields of inquiry investigating reality, knowledge, logic, ethics, mind, language, science, and society.',
    items: [
      { name: 'Metaphysics', subtitle: 'Nature of reality', detail: 'What exists? Examines substance, monism, dualism, causation, time, and Brahman.', linkSlug: 'advaita-vedanta' },
      { name: 'Epistemology', subtitle: 'Knowledge & belief', detail: 'What can we know? Covers Pramanas, rationalism, empiricism, skepticism, and fallibilism.', linkSlug: 'nyaya' },
      { name: 'Logic', subtitle: 'Valid reasoning', detail: 'What makes an argument valid? Syllogisms, Nyaya five-member inference, and formal logic.', linkSlug: 'nyaya' },
      { name: 'Ethics', subtitle: 'Right & wrong', detail: 'How should we live? Virtue ethics, Dharma, Ubuntu, utilitarianism, and deontology.', linkSlug: 'aristotle' },
      { name: 'Aesthetics', subtitle: 'Beauty & art', detail: 'What makes something beautiful? Rasa theory (Natyashastra), wabi-sabi, and the sublime.', queryPrompt: 'What makes art or beauty meaningful across Rasa and Greek aesthetics?' },
      { name: 'Political Philosophy', subtitle: 'Power & justice', detail: 'What makes a society fair? Republic, Arthashastra, social contract, Rawls, and Ambedkar.', queryPrompt: 'What is justice across Plato, Ambedkar, and Rawls?' },
      { name: 'Philosophy of Mind', subtitle: 'Consciousness', detail: 'What is the mind? Atman, Anatta, Cartesian dualism, and the hard problem of consciousness.', linkSlug: 'hard-problem-of-consciousness' },
      { name: 'Philosophy of Language', subtitle: 'Meaning & reference', detail: 'How does language represent reality? Sphota, Apoha, School of Names, and Wittgenstein.', queryPrompt: 'How do Indian Sphota, Buddhist Apoha, and analytic philosophy view language?' },
      { name: 'Philosophy of Science', subtitle: 'Scientific knowledge', detail: 'What makes a theory scientific? Demarcation, Kuhn paradigms, and quantum measurement.', linkSlug: 'quantum-measurement-problem' },
      { name: 'Philosophy of Religion', subtitle: 'Faith & divinity', detail: 'Examines conceptions of the sacred, theism, non-duality, problem of evil, and mysticism.', linkSlug: 'vishishtadvaita' },
      { name: 'Philosophy of Mathematics', subtitle: 'Mathematical truth', detail: 'Are mathematical objects discovered (Platonism) or invented (formalism)?', queryPrompt: 'Are mathematical truths discovered or invented?' },
      { name: 'Philosophy of History', subtitle: 'Historical understanding', detail: 'Does history have a direction? Linear progress, cyclical Yugas, Ibn Khaldun, and Hegel.', queryPrompt: 'How do civilizations understand historical cycles versus linear progress?' },
      { name: 'Philosophy of Education', subtitle: 'Learning & inquiry', detail: 'What should education achieve? Socratic questioning, Shravana-Manana-Nididhyasana, Dewey, Tagore.', queryPrompt: 'What should education achieve according to classical and modern thinkers?' },
      { name: 'Environmental Philosophy', subtitle: 'Humans & nature', detail: 'What moral obligations do we have toward nature? Sumak Kawsay, Daoism, deep ecology.', linkSlug: 'sumak-kawsay' },
      { name: 'Philosophy of Technology', subtitle: 'Technology & humanity', detail: 'How does technology change human existence, computation, attention, and agency?', queryPrompt: 'How does technology transform human cognition and ethics?' },
    ],
  },
  {
    id: 'sanatana-terminology',
    title: 'Indian Philosophy & Sanatana Dharma Core Terminology',
    domainId: 'philosophy',
    civilizationSlug: 'india',
    description: 'Distinguishing traditional self-descriptions (Sanatana Dharma) from modern umbrella categories (Hinduism) and technical Sanskrit terms.',
    items: [
      { name: 'Sanātana Dharma', subtitle: 'Eternal order, duty, or way of life', detail: 'Traditional self-designation associated with enduring cosmic and ethical order.', linkSlug: 'dharma' },
      { name: 'Hinduism', subtitle: 'Diverse family of Indian traditions', detail: 'Modern umbrella term encompassing varied philosophical, ritual, and devotional lineages.', linkSlug: 'advaita-vedanta' },
      { name: 'Darśana', subtitle: 'A philosophical perspective or way of seeing', detail: 'Systematic rational-experiential viewpoints (six Astika + Nastika systems).', linkSlug: 'samkhya' },
      { name: 'Veda', subtitle: 'Sacred knowledge (Śruti)', detail: 'Rigveda, Samaveda, Yajurveda, Atharvaveda across Samhita, Brahmana, Aranyaka, Upanishad.', linkSlug: 'rigveda' },
      { name: 'Brahman & Ātman', subtitle: 'Ultimate reality & inner self', detail: 'Central Upanishadic inquiry culminating in Tat Tvam Asi and Aham Brahmasmi.', linkSlug: 'brahman' },
      { name: 'Dharma, Karma & Mokṣa', subtitle: 'Ethics, causation & liberation', detail: 'Triad uniting right conduct, moral causation, and freedom from ignorance.', linkSlug: 'moksha' },
      { name: 'Yoga & Vedānta', subtitle: 'Contemplative discipline & Upanishadic inquiry', detail: 'Mastery of mind (Patanjali) and interpretation of the Upanishads, Gita, and Brahma Sutras.', linkSlug: 'yoga-darshana' },
    ],
  },
  {
    id: 'hindu-textual-universe',
    title: 'Hindu & Sanatana Textual Universe (Shruti, Itihasa, Purana, Shastra, Agama)',
    domainId: 'religion-spirituality',
    civilizationSlug: 'india',
    description: 'Complete structural map covering the 4 Vedas, 13 Principal Upanishads, Ramayana & Mahabharata/Gita, 18 Mahapuranas, 14 Shastra disciplines, and Agamas.',
    items: [
      { name: 'The Four Vedas (Śruti)', subtitle: 'Rigveda · Samaveda · Yajurveda · Atharvaveda', detail: 'Hymns of creation (Nasadiya Sukta), musical chants, ritual formulas, and practical healing/cosmology.', linkSlug: 'rigveda' },
      { name: '13 Principal Upanishads', subtitle: 'Isha, Kena, Katha, Prashna, Mundaka, Mandukya, Taittiriya, Aitareya, Chandogya, Brihadaranyaka, Shvetashvatara, Kaushitaki, Maitri', detail: 'Investigates Brahman, Atman, Neti Neti, Tat Tvam Asi, and the four states of consciousness.', linkSlug: 'isha-upanishad' },
      { name: 'Itihāsa: Rāmāyaṇa & Mahābhārata', subtitle: 'Valmiki & Vyasa epic traditions', detail: 'Dharma, kingship, ethical dilemmas, war and peace, justice, and moral responsibility.', linkSlug: 'bhagavad-gita' },
      { name: 'Bhagavad Gītā (18 Chapters)', subtitle: 'Karma, Jnana, Bhakti, Dhyana, Kshetra, Gunatraya, Purushottama, Moksha Sannyasa', detail: '700-verse dialogue reconciling active duty in the world with contemplative liberation.', linkSlug: 'bhagavad-gita' },
      { name: 'The 18 Mahāpurāṇas', subtitle: 'Brahma, Padma, Vishnu, Shiva, Bhagavata, Narada, Markandeya, Agni, Bhavishya, Brahmavaivarta, Linga, Varaha, Skanda, Vamana, Kurma, Matsya, Garuda, Brahmanda', detail: 'Cosmological cycles, sacred geography, myth, and devotional narratives (plus Upapuranas).', queryPrompt: 'How do the 18 Mahapuranas classify cosmology and sacred geography?' },
      { name: '14 Śāstra & Sūtra Areas', subtitle: 'Yoga Sutras, Brahma Sutras, Nyaya, Vaisheshika, Mimamsa, Arthashastra, Charaka & Sushruta Samhita, Natyashastra, Ashtadhyayi, Aryabhatiya, Surya Siddhanta, Mayamata, Sangita Ratnakara, Mahabhashya', detail: 'Systematic treatises spanning logic, medicine, grammar, astronomy, architecture, music, and statecraft.', linkSlug: 'patanjali' },
      { name: 'Āgama & Tantra', subtitle: 'Shaiva, Vaishnava (Pancharatra/Vaikhanasa), Shakta & separate Buddhist Vajrayana Tantras', detail: 'Temple architecture, mantra, yantra, mandala, meditation, and subtle-body traditions.', linkSlug: 'kashmir-shaivism' },
      { name: 'Smṛti & Nīti Context', subtitle: 'Manusmriti, Yajnavalkya, Narada Smriti, Niti works', detail: 'Documented with historical and ethical context as debated social-legal texts of specific eras.', queryPrompt: 'How do historians contextualize Dharmashastras and Smriti traditions?' },
    ],
  },
  {
    id: 'six-vedanta-and-devotional',
    title: 'Six Vedanta Interpretations & Hindu Devotional Traditions',
    domainId: 'philosophy',
    civilizationSlug: 'india',
    description: 'Every Vedantic school retains an independent profile alongside Shaivism, Vaishnavism, Shaktism, Nath, Siddha, Veerashaiva, and Sikh philosophy.',
    items: [
      { name: 'Advaita Vedānta', subtitle: 'Non-dualism (Ādi Śaṅkara)', detail: 'Brahman alone is ultimately real; Atman is non-separate from Brahman.', linkSlug: 'advaita-vedanta' },
      { name: 'Viśiṣṭādvaita', subtitle: 'Qualified non-dualism (Rāmānuja)', detail: 'Individual souls (chit) and matter (achit) are real, dependent attributes of Brahman.', linkSlug: 'vishishtadvaita' },
      { name: 'Dvaita', subtitle: 'Dualism (Madhvācārya)', detail: 'Five eternal distinctions between God, individual souls, and matter.', linkSlug: 'dvaita-vedanta' },
      { name: 'Dvaitādvaita', subtitle: 'Dualistic non-dualism (Nimbārka)', detail: 'Souls and cosmos are simultaneously distinct from and non-distinct from Brahman.', queryPrompt: 'How do Nimbarka Dvaitadvaita and Ramanuja Vishishtadvaita compare?' },
      { name: 'Śuddhādvaita', subtitle: 'Pure non-dualism (Vallabhācārya)', detail: 'The world is a real, non-illusory manifestation of Brahman (Puṣṭimārga).', queryPrompt: 'How does Vallabhacharya Shuddhadvaita view the reality of the world?' },
      { name: 'Achintya Bhedābheda', subtitle: 'Inconceivable difference & non-difference (Chaitanya)', detail: 'Gaudiya Vaishnava synthesis uniting ecstatic devotion with simultaneous unity and distinction.', queryPrompt: 'What is Achintya Bhedabheda in Gaudiya Vaishnava philosophy?' },
      { name: 'Shaivism, Shaktism, Smartism, Trika, Sri Vidya, Nath, Siddha, Lingayat & Sikh Philosophy', subtitle: 'Diverse devotional, yogic & Punjab Sikh traditions', detail: 'Regional movements, Bhakti poets, Kashmir Shaivism, and Guru Granth Sahib theology.', linkSlug: 'kashmir-shaivism' },
    ],
  },
  {
    id: 'metaphysical-epistemological-ethical-theories',
    title: 'Metaphysical, Epistemological, Ethical & Political Frameworks',
    domainId: 'philosophy',
    description: 'Comprehensive classification of global philosophical theories across ontology, knowledge, morality, and political philosophy.',
    items: [
      { name: 'Metaphysical Theories (12)', subtitle: 'Monism, Dualism, Pluralism, Idealism, Physicalism, Panpsychism, Solipsism, Determinism, Free Will, Eternalism, Presentism, Process Philosophy', detail: 'Fundamental hypotheses on substance, mind, agency, and the ontology of time.', linkSlug: 'baruch-spinoza' },
      { name: 'Epistemological Theories (10)', subtitle: 'Rationalism, Empiricism, Skepticism, Foundationalism, Coherentism, Pragmatism, Constructivism, Relativism, Fallibilism, Social Epistemology', detail: 'How justified belief, perception, testimony, and falsifiability are grounded.', linkSlug: 'nyaya' },
      { name: 'Ethical Theories (9)', subtitle: 'Virtue Ethics, Utilitarianism, Deontology, Natural Law, Care Ethics, Contractualism, Ethical Egoism, Altruism, Consequentialism', detail: 'Competing standards for character, duty, relational care, and welfare outcomes.', linkSlug: 'aristotle' },
      { name: 'Political & Social Theories (18)', subtitle: 'Liberalism, Conservatism, Socialism, Marxism, Communism, Anarchism, Libertarianism, Republicanism, Feminism, Environmentalism, Communitarianism, Nationalism, Cosmopolitanism, Postcolonialism, Decolonial Theory, Social Contract, Democratic Theory, Critical Race Theory', detail: 'Structured frameworks on justice, sovereignty, rights, power, and decolonial critique.', linkSlug: 'ubuntu' },
    ],
  },
  {
    id: 'mind-and-science-frameworks',
    title: 'Consciousness, Psychology & Scientific Theories (With Evidential Tiers)',
    domainId: 'psychology-mind',
    description: 'Separates established scientific principles, widely supported theories, active research hypotheses, historical models, and philosophical interpretations.',
    items: [
      { name: 'Consciousness & Psychology (14)', subtitle: 'Dual-Process, Cognitive Dissonance, Behaviorism, Psychoanalysis, Analytical Psychology, Humanistic, Evolutionary, Predictive Processing, Global Workspace, IIT, Higher-Order, Embodied Cognition, Extended Mind, Theory of Mind', detail: 'Explicitly marked by evidential status across empirical psychology and philosophy of mind.', linkSlug: 'integrated-information-theory', evidenceNote: 'Active hypothesis / Psychological framework' },
      { name: 'Physics & Cosmology', subtitle: 'Relativity, Quantum Mechanics, Thermodynamics, Electromagnetism, Big Bang, Cosmic Inflation, Dark Matter & Energy, String Theory, Loop Quantum Gravity, Black Holes', detail: 'Separates established relativity/QM predictions from quantum gravity hypotheses.', linkSlug: 'quantum-measurement-problem', evidenceNote: 'Established & Active Hypothesis tiers' },
      { name: 'Biology, Chemistry & Neuroscience', subtitle: 'Evolution, Natural Selection, Genetics, Cell Theory, Atomic Theory, Molecular Orbitals, Neural Networks, Neuroplasticity, Brain Cognition', detail: 'Widely supported empirical frameworks across life sciences and neural computation.', linkSlug: 'erwin-schrodinger', evidenceNote: 'Widely supported scientific theory' },
      { name: 'Astronomy, Earth Science & Economics', subtitle: 'Stellar Evolution, Plate Tectonics, Climate Systems, Deep Time, Game Theory, Behavioral Economics', detail: 'Interdisciplinary natural sciences and formal social models.', queryPrompt: 'How do behavioral economics and game theory model human cooperation?' },
    ],
  },
  {
    id: 'world-religions-profile',
    title: 'World Religions, Spiritual Traditions & Comparative Theology',
    domainId: 'religion-spirituality',
    description: 'Documents origin, teachers, scriptures, branches, beliefs, rituals, cosmology, ethics, afterlife/liberation, philosophical interpretations, controversies, and contemporary practice.',
    items: [
      { name: 'Hindu, Buddhist, Jain & Sikh Traditions', subtitle: 'Vedas/Gita · Pali Canon/Sutras · Jain Agamas · Guru Granth Sahib', detail: 'Dharma, karma, liberation, ahimsa, anekantavada, Ik Onkar, and seva.', linkSlug: 'anekantavada' },
      { name: 'Judaism, Christianity & Islam', subtitle: 'Torah & Talmud · Bible · Quran & Hadith', detail: 'Monotheism, covenant, law, ethics, salvation, tawhid, and scholastic/mystical thought.', linkSlug: 'ibn-sina' },
      { name: 'Zoroastrianism, Daoist Religion, Shinto & Indigenous Spiritualities', subtitle: 'Avesta · Daoist Canon · Kojiki · Oral & Community Traditions', detail: 'Asha vs. cosmic disorder, Dao cultivation, kami purity, and land reciprocity.', linkSlug: 'daoism-wu-wei' },
    ],
  },
  {
    id: 'global-library-canon',
    title: 'Global Library of Books & Primary Manuscripts',
    domainId: 'literature-arts',
    description: 'Curated masterworks across Indian, Western, Chinese, Buddhist, Japanese, Islamic, Jewish, Persian, African, and Scientific literature.',
    items: [
      { name: 'Indian Canonical Library', subtitle: 'Bhagavad Gita, Upanishads, Yoga Sutras, Arthashastra, Dhammapada, Tattvartha Sutra, Brahma Sutras, Samkhya Karika, Charaka & Sushruta Samhita, Tirukkural, Yoga Vasistha', detail: 'Cross-referenced with chapters, Sanskrit/Pali/Tamil script, translations, and commentaries.', linkSlug: 'bhagavad-gita' },
      { name: 'Western Philosophy Library', subtitle: 'Plato, Aristotle, Marcus Aurelius, Epictetus, Seneca, Augustine, Aquinas, Descartes, Spinoza, Locke, Hume, Kant, Hegel, Marx, Nietzsche, Kierkegaard, Sartre, Beauvoir, Camus, Wittgenstein', detail: 'Primary works from Republic and Ethics to Critique of Pure Reason and The Second Sex.', linkSlug: 'plato' },
      { name: 'Eastern, Islamic, Jewish & African Library', subtitle: 'Tao Te Ching, Zhuangzi, Analects, Mencius, Shobogenzo, Hagakure, Book of Healing, Guide for the Perplexed, Shahnameh, Conference of the Birds, Philosophy of the Yoruba', detail: 'Complete multilingual heritage across regions.', linkSlug: 'ibn-sina' },
      { name: 'Science & Strategy Library', subtitle: 'Origin of Species, Principia Mathematica, Structure of Scientific Revolutions, Selfish Gene, Gödel Escher Bach, Brief History of Time, Feynman Lectures, Interpretation of Dreams, Man Who Mistook His Wife for a Hat, Art of War, The Prince, Book of Five Rings', detail: 'Indexed with historical context, central theses, and evidential status.', queryPrompt: 'How did Kuhn Structure of Scientific Revolutions reshape philosophy of science?' },
    ],
  },
  {
    id: 'medicine-and-traditional-knowledge',
    title: 'Traditional Knowledge, Medicine & Healing Systems',
    domainId: 'medicine-health',
    description: 'Respectful documentation distinguishing historical descriptions, cultural practices, clinical evidence, and unverified claims.',
    items: [
      { name: 'Ayurveda, Siddha, TCM & Unani Medicine', subtitle: 'Charaka Samhita · Sushruta Samhita · Qi · Ibn Sina Canon', detail: 'Historical physiological frameworks carefully separated from modern clinical trial efficacy.', linkSlug: 'ayurveda-tridosha', evidenceNote: 'Historical model · Clinical notice included' },
      { name: 'Indigenous Healing, Vastu, Navigation & Crafts', subtitle: 'Ecological medicine, Vastu Shastra, metallurgy, agriculture & food history', detail: 'Stewarded with community attribution and preservation notes.', linkSlug: 'sumak-kawsay' },
    ],
  },
  {
    id: 'indigenous-and-latin-american',
    title: 'Indigenous, African & Latin American Philosophies',
    domainId: 'indigenous-knowledge',
    civilizationSlug: 'africa',
    description: 'Preserving oral, ecological, rationalist, and decolonial knowledge systems without forcing every tradition into one doctrine.',
    items: [
      { name: 'Indigenous Collections (10)', subtitle: 'Native American & First Nations · Inuit · Māori · Aboriginal Australian · Andean · Maya · Aztec/Nahua · Inca · Amazonian · Pacific Islander', detail: 'Explores interconnectedness, collective responsibility, ancestral land, oral storytelling, and ecological balance.', linkSlug: 'sumak-kawsay' },
      { name: 'African Traditions (7)', subtitle: 'Ubuntu · Yoruba/Ifá (Sophie Oluwole) · Akan · Ancient Egyptian Ma’at (Ptahhotep) · Ethiopian Hatata (Zera Yacob) · Africana (Du Bois, Fanon, Wiredu) · Négritude (Césaire, Senghor)', detail: 'Independent rationalist and communitarian traditions across millennia.', linkSlug: 'zera-yacob' },
      { name: 'Latin American & Decolonial Thinkers', subtitle: 'José Martí · José Carlos Mariátegui · Leopoldo Zea · Enrique Dussel · Aníbal Quijano', detail: 'Liberation philosophy, dependency theory, and decolonial epistemology.', queryPrompt: 'What are the key contributions of Enrique Dussel and Anibal Quijano to decolonial philosophy?' },
    ],
  },
];
