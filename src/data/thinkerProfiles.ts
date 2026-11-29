import type {
  ExtendedThinkerArchive,
  KnowledgeObject,
  Quote,
  Relationship,
  ThinkerWorkItem,
} from '../shared/types';

export const EXTENDED_THINKER_ARCHIVES: Record<string, ExtendedThinkerArchive> = {
  'friedrich-nietzsche': {
    slug: 'friedrich-nietzsche',
    fullName: 'Friedrich Wilhelm Nietzsche',
    alternativeNames: ['F. W. Nietzsche', 'Der Einsame von Sils Maria'],
    birthDeathLabel: 'October 15, 1844 – August 25, 1900',
    birthplace: 'Röcken, Kingdom of Prussia (now Saxony-Anhalt, Germany)',
    nationalityOrCulture: 'German / Stateless (relinquished Prussian citizenship in 1869)',
    era: '19th-Century Post-Hegelian Continental Philosophy',
    education:
      'Schulpforta classical gymnasium; University of Bonn (theology and classical philology); University of Leipzig (philology under Friedrich Ritschl, doctorate awarded without examination 1869).',
    familyAndEarlyLife:
      'Son of Lutheran pastor Carl Ludwig Nietzsche (died 1849) and Franziska Oehler; raised alongside his younger sister Elisabeth in Naumburg. Showed early brilliance in Greek, Latin, poetry, and musical composition.',
    majorLifeEvents: [
      '1865: Discovered Arthur Schopenhauer’s The World as Will and Representation in a Leipzig bookshop.',
      '1868: Met composer Richard Wagner; forged an intense philosophical-artistic friendship and later painful rupture.',
      '1869: Appointed Associate Professor of Classical Philology at the University of Basel at age 24.',
      '1870: Served briefly as a medical orderly in the Franco-Prussian War, contracting severe dysentery and diphtheria.',
      '1879: Resigned his Basel professorship due to debilitating migraines, partial blindness, and chronic pain.',
      '1881: Experienced the visionary insight of Eternal Recurrence beside Lake Silvaplana near Surlei rock in the Upper Engadine.',
      '1883–1888: Produced his most concentrated philosophical works while living modestly between Sils Maria, Nice, Genoa, and Turin.',
      'January 1889: Suffered an irreversible mental collapse in Turin, living under the care of his mother and later his sister until 1900.',
    ],
    mentorsAndInfluences: [
      {
        name: 'Arthur Schopenhauer',
        slug: 'arthur-schopenhauer',
        note: 'Early philosophical awakening regarding striving Will and tragic art, later overturned into life-affirmation.',
      },
      {
        name: 'Immanuel Kant',
        slug: 'immanuel-kant',
        note: 'Critical interlocutor on synthetic judgment, universality, and the limits of pure reason.',
      },
      {
        name: 'Heraclitus & Pre-Socratics',
        note: 'Inspired Nietzsche’s affirmation of ceaseless becoming over static Platonic Being.',
      },
      {
        name: 'Baruch Spinoza',
        slug: 'baruch-spinoza',
        note: 'Recognized by Nietzsche in 1881 as a kindred forerunner rejecting teleology and moral guilt.',
      },
    ],
    influencedPeople: [
      {
        name: 'Martin Heidegger',
        slug: 'martin-heidegger',
        note: 'Interpreted Nietzsche in landmark Freiburg lectures as completing Western metaphysics.',
      },
      {
        name: 'Michel Foucault',
        slug: 'michel-foucault',
        note: 'Adapted Nietzschean genealogy into archival studies of power, knowledge, and subjectivity.',
      },
      {
        name: 'Jean-Paul Sartre, Albert Camus, Carl Jung & Gilles Deleuze',
        note: 'Shaped 20th-century existentialism, depth psychology, and post-structuralist thought.',
      },
    ],
    historicalContext:
      'Industrialization, Bismarckian German nationalism, Darwinian evolutionary biology, biblical historical criticism, and the waning hold of traditional theological certainties across late-19th-century Europe.',
    centralPhilosophy:
      'A psychological, historical, and artistic inquiry into how human values arise—diagnosing the crisis of European nihilism ("God is dead") and proposing an earthly affirmation of becoming, self-overcoming, and perspectival honesty.',
    schoolsAndIdeologies: [
      'Life-Philosophy (Lebensphilosophie)',
      'Perspectivism & Genealogical Critique',
      'Existential Precursor',
      'Anti-dogmatic Naturalism',
    ],
    coreBeliefs: [
      'Traditional absolute moralities conceal contingent histories of resentment and power.',
      'Consciousness and grammar simplify a dynamic multiplicity of competing drives.',
      'True nobility consists in Amor Fati—affirming existence without scapegoating suffering into another world.',
      'Truth-seeking itself must turn genealogically upon the "will to truth" to avoid unexamined dogmatism.',
    ],
    existenceView:
      'Existence has no pre-scripted supernatural purpose; meaning must be forged through creative self-fashioning within transient becoming.',
    realityAndConsciousnessView:
      'Rejects rigid mind–body dualism and static "things-in-themselves." Conscious thought is a surface sign-system summarizing deeper bodily affects and interpreting drives.',
    knowledgeAndMoralityView:
      'Epistemological perspectivism holds there is no "view from nowhere," yet sharper, more honest perspectives emerge through intellectual probity. Genealogically contrasts noble self-affirmation against reactive slave morality.',
    religiousSpiritualView:
      'Fiercely criticized institutional Christianity and otherworldly asceticism as life-denying, while expressing deep respect for tragic Greek myth, the figure of Jesus in The Antichrist (distinct from Pauline theology), and Dionysian awe.',
    politicalSocialView:
      'Anti-statist, anti-nationalist, and sharply contemptuous of antisemitism and Prussian chauvinism; advocated cultural excellence and "good Europeans," though often distrusted egalitarian mass democracy.',
    distinctiveness:
      'Merged rigorous classical philology with aphoristic psychological acuity, anticipating psychoanalysis and genealogy while turning philosophy into an existential test of whether a life can be willed eternally.',
    simplePhilosophyExplanation:
      'Imagine inheriting a house full of old rules about right and wrong, purpose, and truth—and suddenly realizing nobody remembers why those rules were written. Nietzsche asks us to look honestly at where our moral rules came from, stop pretending there is a cosmic rulebook above us, and ask: if you had to live this exact life over and over again forever, could you love it enough to say yes?',
    advancedPhilosophyExplanation:
      'Nietzsche’s mature project executes a naturalistic revaluation of metaphysical dualisms ("true world" vs. "apparent world"). By exposing Platonism and Christian-moral Platonism for the masses as symptomatic interpretations arising under physiological and historical conditions (ressentiment, bad conscience, the ascetic ideal), he dismantles teleological ontology while steering clear of passive nihilism through experimental perspectivism, the diagnostic hypothesis of Will to Power, and the existential-imperative thought experiment of Eternal Recurrence.',
    works: [
      {
        id: 'fn-zarathustra',
        category: 'major_book',
        title: 'Thus Spoke Zarathustra',
        originalTitle: 'Also sprach Zarathustra',
        dateLabel: '1883–1885',
        originalLanguage: 'German',
        description:
          'A four-part philosophical prose-poem dramatizing the prophet Zarathustra descending from mountain solitude to proclaim the Übermensch and Eternal Recurrence.',
        mainIdeas: ['Übermensch (Overman)', 'Eternal Recurrence', 'Self-overcoming and value creation'],
        whyItMatters:
          'Nietzsche’s central literary-philosophical work uniting myth, parable, and existential challenge.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
        readingUrl: 'https://www.gutenberg.org/ebooks/1998',
        readingSourceLabel: 'Project Gutenberg (English Translation)',
      },
      {
        id: 'fn-bge',
        category: 'major_book',
        title: 'Beyond Good and Evil',
        originalTitle: 'Jenseits von Gut und Böse',
        dateLabel: '1886',
        originalLanguage: 'German',
        description:
          'A nine-part aphoristic dismantling of philosophical dogmatism, moral absolutism, and modern ideological herd conformity.',
        mainIdeas: ['Perspectivism', 'Critique of Metaphysical Opposites', 'Master vs. Slave Morality'],
        whyItMatters:
          'The sharpest condensed gateway into Nietzsche’s mature epistemology, psychology, and moral critique.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
        readingUrl: 'https://www.gutenberg.org/ebooks/4363',
        readingSourceLabel: 'Project Gutenberg (English Translation)',
      },
      {
        id: 'fn-genealogy',
        category: 'major_book',
        title: 'On the Genealogy of Morality',
        originalTitle: 'Zur Genealogie der Moral',
        dateLabel: '1887',
        originalLanguage: 'German',
        description:
          'Three sustained analytical essays tracing the psychological and historical origins of moral judgment, guilt ("bad conscience"), and ascetic ideals.',
        mainIdeas: ['Ressentiment', 'Origin of Guilt & Punishment', 'Critique of the Ascetic Ideal'],
        whyItMatters:
          'Pioneered the genealogical method later adopted by Foucault, historians, and contemporary moral psychology.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
        readingUrl: 'https://www.gutenberg.org/ebooks/52319',
        readingSourceLabel: 'Project Gutenberg (English Translation)',
      },
      {
        id: 'fn-gay-science',
        category: 'major_book',
        title: 'The Gay Science',
        originalTitle: 'Die fröhliche Wissenschaft',
        dateLabel: '1882 / 1887',
        originalLanguage: 'German',
        description:
          'Aphorisms and songs celebrating intellectual joy, introducing the "Madman" proclamation of the death of God, Amor Fati, and the first formulation of Eternal Recurrence.',
        mainIdeas: ['Death of God (§125)', 'Amor Fati (§276)', 'The Greatest Weight (§341)'],
        whyItMatters:
          'Bridges Nietzsche’s middle scientific-skeptical period into his culminating life-affirming philosophy.',
        difficulty: 'Beginner',
        authorshipStatus: 'original',
      },
      {
        id: 'fn-birth-tragedy',
        category: 'major_book',
        title: 'The Birth of Tragedy',
        originalTitle: 'Die Geburt der Tragödie aus dem Geiste der Musik',
        dateLabel: '1872',
        originalLanguage: 'German',
        description:
          'Examines Greek tragedy as the creative tension between Apollonian form/order and Dionysian ecstatic dissolution.',
        mainIdeas: ['Apollonian vs. Dionysian', 'Critique of Socratic Rationalism'],
        whyItMatters:
          'Transformed aesthetics and classical studies despite fierce opposition from academic philologists.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
      },
      {
        id: 'fn-twilight',
        category: 'minor_work',
        title: 'Twilight of the Idols',
        originalTitle: 'Götzen-Dämmerung',
        dateLabel: '1888 (pub. 1889)',
        originalLanguage: 'German',
        description:
          'Compact "philosophizing with a hammer"—sounding out hollow metaphysical idols from Socrates to modernity.',
        mainIdeas: ['How the "True World" Finally Became a Fable', 'Critique of Reason in Philosophy'],
        whyItMatters:
          'Widely recommended as the clearest short primer written by Nietzsche himself.',
        difficulty: 'Beginner',
        authorshipStatus: 'original',
      },
      {
        id: 'fn-truth-lies',
        category: 'essay_article',
        title: 'On Truth and Lies in a Nonmoral Sense',
        originalTitle: 'Über Wahrheit und Lüge im außermoralischen Sinne',
        dateLabel: '1873 (unpub. during lifetime)',
        originalLanguage: 'German',
        description:
          'Compact essay arguing that concepts originate in forgotten metaphors shaped for social coordination rather than mirror copies of things-in-themselves.',
        mainIdeas: ['Metaphorical origin of truth', 'Critique of correspondence metaphysics'],
        whyItMatters:
          'Foundational precursor to 20th-century philosophy of language and deconstruction.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
      },
      {
        id: 'fn-letters',
        category: 'letter',
        title: 'Selected Letters (Briefwechsel — Overbeck, Brandes, Lou Salomé, Burckhardt)',
        dateLabel: '1861–1889',
        originalLanguage: 'German',
        description:
          'Illuminating correspondence documenting Nietzsche’s isolation, editorial battles, friendship with Franz Overbeck and Georg Brandes, and intellectual honesty.',
        mainIdeas: ['Rejection of antisemitic publishers', 'Candid reflections on solitude and illness'],
        whyItMatters:
          'Provides indispensable primary evidence against political falsifications of Nietzsche’s own views.',
        difficulty: 'Beginner',
        authorshipStatus: 'original',
      },
      {
        id: 'fn-will-to-power-caution',
        category: 'posthumous_work',
        title: 'Unpublished Notebooks (Nachlass) vs. "The Will to Power"',
        originalTitle: 'Der Wille zur Macht (compilation)',
        dateLabel: '1883–1888 notes; compiled 1901 / 1906',
        originalLanguage: 'German',
        description:
          'IMPORTANT SCHOLARLY NOTE: Nietzsche never completed a book titled The Will to Power. His sister Elisabeth Förster-Nietzsche and Heinrich Köselitz selectively stitched fragments together posthumously to suit nationalist agendas.',
        mainIdeas: ['Fragments on European nihilism', 'Perspectival force dynamics'],
        whyItMatters:
          'Modern scholarship uses the chronological Colli–Montinari Critical Edition rather than the distorted 1906 compilation.',
        difficulty: 'Advanced',
        authorshipStatus: 'compilation',
      },
    ],
    theories: [
      {
        id: 'fn-th-will-power',
        name: 'Will to Power',
        summary:
          'Psychological and dynamic hypothesis that living organisms strive not merely for passive survival or pleasure, but for active expression, mastery, and expansion of formative capacity.',
        origin: 'Emerged across Thus Spoke Zarathustra (1883) and Beyond Good and Evil (1886).',
        importance:
          'Reframed human motivation from passive pleasure–pain calculus toward meaning-making and sublimation.',
        supportingViews:
          'Adlerian psychology, Foucault’s micro-physics of power, and evolutionary drive analyses acknowledge productive self-overcoming.',
        opposingViews:
          'Critics argue the concept is overly elastic or risked vulgar political misappropriation as brute domination.',
        relatedThinkers: ['Arthur Schopenhauer', 'Michel Foucault', 'Alfred Adler'],
        epistemicStatus: 'philosophical_position',
      },
      {
        id: 'fn-th-eternal-recurrence',
        name: 'Eternal Recurrence',
        summary:
          'Presented both cosmologically in drafts and existentially in The Gay Science §341: a diagnostic test asking whether one could joyfully will the infinite repetition of every single moment of one’s life.',
        origin: 'Sils Maria lake insight, August 1881.',
        importance: 'Replaces transcendent afterlife judgment with radical immanent responsibility for the present.',
        supportingViews: 'Existential interpreters (Kaufmann, Nehamas, Deleuze) read it as the ultimate standard of life-affirmation.',
        opposingViews: 'Scholars debate whether Nietzsche intended it seriously as physical cosmology or purely as a thought experiment.',
        relatedThinkers: ['Søren Kierkegaard', 'Gilles Deleuze', 'Albert Camus'],
        epistemicStatus: 'philosophical_position',
      },
      {
        id: 'fn-th-master-slave',
        name: 'Master–Slave Morality & Ressentiment',
        summary:
          'Genealogical typology distinguishing active morality rooted in overflowing vitality ("good vs. bad") from reactive morality forged through ressentiment against strength ("good vs. evil").',
        origin: 'Beyond Good and Evil §260 and On the Genealogy of Morality, First Essay (1887).',
        importance: 'Revealed how seemingly universal moral categories carry complex emotional and social histories.',
        supportingViews: 'Sociology of resentment (Max Scheler) and genealogical historiography confirm ressentiment as a real social dynamic.',
        opposingViews: 'Modern egalitarian ethicists argue compassion and universal justice need not reduce to weakness or concealed vengeance.',
        relatedThinkers: ['Michel Foucault', 'Max Scheler', 'Immanuel Kant'],
        epistemicStatus: 'historical_interpretation',
      },
    ],
    timeline: [
      {
        id: 'fn-tl-1',
        yearLabel: '1844',
        phase: 'birth_early',
        title: 'Birth in Röcken, Prussia',
        description: 'Born into a Lutheran pastor’s household; father died when Nietzsche was four.',
      },
      {
        id: 'fn-tl-2',
        yearLabel: '1858–1864',
        phase: 'education',
        title: 'Schulpforta Classical Education',
        description: 'Mastered Greek, Latin, poetry, and composition at Prussia’s premier classical boarding school.',
      },
      {
        id: 'fn-tl-3',
        yearLabel: '1865–1869',
        phase: 'encounter',
        title: 'Schopenhauer, Leipzig Philology & Appointment at Basel',
        description: 'Discovered Schopenhauer, met Richard Wagner, and became Chair of Philology at Basel at 24.',
      },
      {
        id: 'fn-tl-4',
        yearLabel: '1872',
        phase: 'publication',
        title: 'The Birth of Tragedy',
        description: 'Published his first book uniting Apollonian and Dionysian aesthetics.',
        linkedWork: 'The Birth of Tragedy',
      },
      {
        id: 'fn-tl-5',
        yearLabel: '1878–1882',
        phase: 'development',
        title: 'Free Spirit Trilogy & Sils Maria Epiphany',
        description: 'Left Basel due to illness; broke with Wagner; formulated "God is dead" and Eternal Recurrence.',
        linkedWork: 'The Gay Science',
      },
      {
        id: 'fn-tl-6',
        yearLabel: '1883–1887',
        phase: 'publication',
        title: 'Peak Philosophical Harvest',
        description: 'Wrote Zarathustra, Beyond Good and Evil, and On the Genealogy of Morality.',
        linkedWork: 'On the Genealogy of Morality',
      },
      {
        id: 'fn-tl-7',
        yearLabel: '1889–1900',
        phase: 'later_life',
        title: 'Turin Collapse & Posthumous Legacy',
        description: 'Collapsed in January 1889; died in Weimar in 1900, followed by international philosophical impact.',
      },
    ],
    similarThinkers: [
      { name: 'Baruch Spinoza', slug: 'baruch-spinoza' },
      { name: 'Søren Kierkegaard', slug: 'soren-kierkegaard' },
      { name: 'Michel Foucault', slug: 'michel-foucault' },
    ],
    opposingThinkers: [
      { name: 'Immanuel Kant', slug: 'immanuel-kant' },
      { name: 'Plato', slug: 'plato' },
      { name: 'Arthur Schopenhauer (on resignation)', slug: 'arthur-schopenhauer' },
    ],
    societalImpact: {
      science: 'Inspired developmental psychology, psychoanalysis (Freud acknowledged Nietzsche’s anticipations), and perspectival philosophy of science.',
      religion: 'Forced modern theology to confront secularization, "God is dead," and psychological honesty about institutional faith.',
      politics: 'Tragically distorted by 20th-century German fascism despite his explicit hatred of nationalism and antisemitism; later reclaimed by critical and post-structuralist political thought.',
      literature: 'Deeply shaped Thomas Mann, Rainer Maria Rilke, Hermann Hesse, Stefan Zweig, Franz Kafka, and Muhammad Iqbal.',
    },
    impactOnKnowledge:
      'Shifted modern inquiry from asking strictly what metaphysical systems claim to asking what psychological, linguistic, and historical needs generate those claims.',
    influenceOnLaterGenerations:
      'Indispensable touchstone across existentialism, phenomenology, postmodernity, literary modernism, and virtue-naturalism.',
    majorCriticisms: [
      'Tension between radical perspectivism ("only interpretations") and making authoritative psychological/historical truth claims.',
      'Aristocratic dismissals of ordinary moral empathy and democratic equality risk romanticizing hardness.',
      'Rhetorical hyperbole ("philosophizing with a hammer") invites contradictory readings across left and right.',
    ],
    controversies: [
      'Posthumous editorial falsifications and cherry-picking by Elisabeth Förster-Nietzsche for far-right patronage.',
      'Debates over whether aristocratic politics are intrinsic to his philosophy or incidental to his ideal of cultural self-overcoming.',
    ],
    modernScholarlyInterpretation:
      'Contemporary scholars (Walter Kaufmann, Maudemarie Clark, Alexander Nehamas, Brian Leiter) largely read Nietzsche as a naturalistic anti-metaphysician and brilliant moral psychologist rather than a proto-fascist ideologue.',
    stillRelevantToday:
      'His diagnosis of nihilism, algorithmic/institutional conformity, echo-chamber morality, and meaning-creation in a post-traditional world remains urgently alive.',
    historicallyLimited:
      '19th-century physiological speculations, gendered stereotypes of his era, and disdain for mass democracy reflect prejudices of his historical milieu.',
    verifiedPrimaryLinks: [
      {
        id: 'fn-sep',
        category: 'webpage',
        title: 'Friedrich Nietzsche — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/nietzsche/',
        sourceName: 'Stanford Encyclopedia of Philosophy',
        description: 'Peer-reviewed academic overview covering Nietzsche’s life, perspectivism, morality, and works.',
        level: 'Advanced',
        authorOrEditor: 'R. Lanier Anderson',
        verificationStatus: 'reference_verified',
      },
      {
        id: 'fn-nietzschesource',
        category: 'book',
        title: 'Nietzsche Source — Digital Critical Edition (eKGWB / Colli–Montinari)',
        url: 'http://www.nietzschesource.org/',
        sourceName: 'Nietzsche Source / Colli–Montinari Critical Edition',
        description: 'Authoritative critical German edition of Nietzsche’s published works and posthumous fragments.',
        level: 'Research',
        isPrimarySource: true,
        verificationStatus: 'reference_verified',
      },
      {
        id: 'fn-gutenberg',
        category: 'book',
        title: 'Beyond Good and Evil & Thus Spoke Zarathustra — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/author/779',
        sourceName: 'Project Gutenberg',
        description: 'Public-domain English translations of Nietzsche’s major works.',
        level: 'Beginner',
        isPrimarySource: true,
        verificationStatus: 'reference_verified',
      },
    ],
  },

  'adi-shankara': {
    slug: 'adi-shankara',
    fullName: 'Ādi Śaṅkarācārya (Śaṅkara)',
    alternativeNames: ['Bhagavatpāda', 'Śaṅkarācārya'],
    birthDeathLabel: 'c. 788–820 CE (scholarly consensus places c. 700–750 CE)',
    birthplace: 'Kalady, Kerala, India',
    nationalityOrCulture: 'Indian (Sanātana Dharma / Vedānta)',
    era: 'Classical Early Medieval India',
    education:
      'Traditional Vedic gurukula study followed by sannyāsa initiation under Govinda Bhagavatpāda (disciple of Gauḍapāda) on the banks of the Narmada.',
    familyAndEarlyLife:
      'Born into a Nambudiri Brahmin family in Kalady (Sivaguru and Aryamba). Renounced household life in youth after gaining his mother’s blessing to pursue non-dual realization.',
    majorLifeEvents: [
      'Studied Gauḍapāda’s Māṇḍūkya Kārikā tradition under Govinda Bhagavatpāda.',
      'Travelled extensively across the Indian subcontinent debating Mīmāṁsā, Sāṁkhya, Nyāya, and Buddhist logicians.',
      'Debate with Pūrva Mīmāṁsā scholar Maṇḍana Miśra and Ubhaya Bhāratī.',
      'Composed landmark Sanskrit commentaries (Bhāṣyas) on the Prasthānatrayī.',
      'Established four cardinal monastic seats (Maṭhas) at Sringeri, Dwarka, Puri, and Joshimath.',
    ],
    mentorsAndInfluences: [
      { name: 'Govinda Bhagavatpāda & Gauḍapāda', note: 'Direct paramparā lineage transmitting ajātivāda non-duality.' },
      { name: 'Upanishadic Rishis & Bādarāyaṇa', note: 'Root texts of the Prasthānatrayī.' },
    ],
    influencedPeople: [
      { name: 'Padmapāda, Sureśvara, Vācaspati Miśra', note: 'Immediate and classical Advaita sub-commentators.' },
      { name: 'Rāmānuja & Madhvācārya', slug: 'ramanuja', note: 'Developed major realist/theistic Vedānta responses to Śaṅkara.' },
      { name: 'Swami Vivekananda & Erwin Schrödinger', slug: 'erwin-schrodinger', note: 'Modern global reception of non-dual consciousness.' },
    ],
    historicalContext:
      'Post-Gupta India marked by vibrant philosophical debate among Vedic ritualists (Mīmāṁsā), Buddhist Madhyamaka/Yogācāra scholars, Nyāya logicians, and rising devotional movements.',
    centralPhilosophy:
      'Advaita Vedānta (Non-Duality): Reality (Brahman) is one indivisible awareness without a second; finite multiplicity is a provisional superimposition (adhyāsa) dissolved by direct self-knowledge (jñāna).',
    schoolsAndIdeologies: ['Advaita Vedānta', 'Smārta / Daśanāmī Sampradāya', 'Prasthānatrayī Vedānta'],
    coreBeliefs: [
      'Brahman alone is ultimately real (pāramārthika); empirical transaction is real provisionally (vyāvahārika).',
      'Atman and Brahman are identical—not two things merging, but one reality recognized.',
      'Moral purification and selfless duty prepare the mind, though direct insight alone liberates.',
    ],
    existenceView:
      'Human bondage stems not from original sin but existential misidentification (avidyā) of limitless consciousness with the mortal body-mind.',
    realityAndConsciousnessView:
      'Consciousness (cit) is self-luminous (svaprakāśa) and non-objectifiable witness (sākṣī) of all changing mental and physical appearances.',
    knowledgeAndMoralityView:
      'Synthesizes six epistemic pramāṇas empirically while reserving Upanishadic śabda-pramāṇa for non-dual realization; emphasizes ahiṁsā, viveka (discernment), and vairāgya (dispassion).',
    religiousSpiritualView:
      'Honored both Nirguṇa (formless) knowledge and Saguṇa devotional worship as complementary stages on the spiritual path.',
    politicalSocialView:
      'Monastic institution-builder who unified pan-Indian pilgrimage networks across linguistic boundaries.',
    distinctiveness:
      'Rather than denying the empirical world altogether, Śaṅkara formulated a three-tier ontology separating illusions (dreams), pragmatic empirical laws (world), and ultimate non-dual truth.',
    simplePhilosophyExplanation:
      'Think of a dream or a reflection of the moon in many bowls of water. The bowls look separate, and every reflection ripples differently—yet there is only one moon. Śaṅkara teaches that deep consciousness inside you is that same undivided reality shining through countless minds.',
    advancedPhilosophyExplanation:
      'In the Adhyāsa-bhāṣya preface to his Brahmasūtra commentary, Śaṅkara diagnoses cosmic and psychological error as mutual superimposition (itaretarādhyāsa) between subject (viṣayin, pure awareness) and object (viṣaya, mind-matter). Liberation (mokṣa) is neither newly produced by ritual action nor spatially attained; it is an epistemological unmasking of ever-present saccidānanda.',
    works: [
      {
        id: 'as-bsb',
        category: 'commentary_translation',
        title: 'Brahmasūtra Bhāṣya',
        originalTitle: 'ब्रह्मसूत्रभाष्यम्',
        dateLabel: 'c. 8th century CE',
        originalLanguage: 'Sanskrit',
        description: 'Śaṅkara’s magnum opus interpreting Bādarāyaṇa’s Vedānta aphorisms in full non-dual detail.',
        mainIdeas: ['Adhyāsa (superimposition)', 'Refutation of dualist schools', 'Two-tier truth'],
        whyItMatters: 'Universally agreed by critical historians as Śaṅkara’s benchmark authentic work.',
        difficulty: 'Advanced',
        authorshipStatus: 'original',
      },
      {
        id: 'as-bgb',
        category: 'commentary_translation',
        title: 'Bhagavad Gītā Bhāṣya',
        originalTitle: 'भगवद्गीताभाष्यम्',
        dateLabel: 'c. 8th century CE',
        originalLanguage: 'Sanskrit',
        description: 'Earliest extant complete Sanskrit commentary on the Bhagavad Gītā.',
        mainIdeas: ['Karma Yoga as preparation', 'Jñāna Yoga as direct liberation'],
        whyItMatters: 'Stabilized the 700-verse canonical text of the Gītā known today.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
      },
      {
        id: 'as-upadesa',
        category: 'major_book',
        title: 'Upadeśasāhasrī (A Thousand Teachings)',
        originalTitle: 'उपदेशसाहस्री',
        dateLabel: 'c. 8th century CE',
        originalLanguage: 'Sanskrit',
        description: 'Śaṅkara’s only undisputed independent non-commentarial treatise on non-dual awakening.',
        mainIdeas: ['Dialogue between teacher and student', 'Self-inquiry ("Tat Tvam Asi")'],
        whyItMatters: 'Direct pedagogical manual free of scriptural verse-by-verse constraints.',
        difficulty: 'Intermediate',
        authorshipStatus: 'original',
      },
      {
        id: 'as-vivekachudamani',
        category: 'posthumous_work',
        title: 'Vivekacūḍāmaṇi & Bhaja Govindam (Attributed / Disputed Authorship)',
        dateLabel: 'Later Classical Tradition',
        originalLanguage: 'Sanskrit',
        description:
          'Beloved didactic poems and handbooks traditionally attributed to Ādi Śaṅkara, though modern critical philologists debate whether several were composed by later Advaita ācāryas bearing the title Śaṅkarācārya.',
        mainIdeas: ['Viveka and Vairāgya', 'Devotional renunciation'],
        whyItMatters: 'Shows why distinguishing undisputed Bhāṣyas from traditional attributions matters in Indian historiography.',
        difficulty: 'Beginner',
        authorshipStatus: 'disputed',
      },
    ],
    theories: [
      {
        id: 'as-th-vivarta',
        name: 'Vivartavāda & Three Levels of Reality (Sattā-traya)',
        summary: 'Distinguishes Pāramārthika (absolute), Vyāvahārika (empirical), and Prātibhāsika (illusory/dream) reality.',
        origin: 'Prasthānatrayī Bhāṣyas (c. 8th century CE).',
        importance: 'Reconciles empirical scientific legality with ultimate non-duality.',
        supportingViews: 'Adopted and refined by Vācaspati Miśra and later Vivaraṇa & Bhāmatī sub-schools.',
        opposingViews: 'Rāmānuja and Madhvācārya argued that irreducible individual reality cannot be reduced to provisional appearance.',
        relatedThinkers: ['Rāmānuja', 'Madhvācārya', 'Nāgārjuna'],
        epistemicStatus: 'philosophical_position',
      },
    ],
    timeline: [
      { id: 'as-t1', yearLabel: 'c. 700–788 CE', phase: 'birth_early', title: 'Birth in Kalady, Kerala', description: 'Early mastery of Vedic literature.' },
      { id: 'as-t2', yearLabel: 'Youth', phase: 'encounter', title: 'Discipleship under Govinda Bhagavatpāda', description: 'Initiation along the Narmada river.' },
      { id: 'as-t3', yearLabel: 'Maturity', phase: 'publication', title: 'Prasthānatrayī Commentaries', description: 'Authored Brahmasūtra, Upaniṣad, and Gītā bhāṣyas in Varanasi & North India.', linkedWork: 'Brahmasūtra Bhāṣya' },
      { id: 'as-t4', yearLabel: 'Legacy', phase: 'legacy', title: 'Four Cardinal Maṭhas', description: 'Institutional preservation across Sringeri, Dwarka, Puri, and Jyotirmath.' },
    ],
    similarThinkers: [
      { name: 'Baruch Spinoza', slug: 'baruch-spinoza' },
      { name: 'Erwin Schrödinger', slug: 'erwin-schrodinger' },
      { name: 'Nāgārjuna', slug: 'nagarjuna' },
    ],
    opposingThinkers: [
      { name: 'Rāmānujācārya', slug: 'ramanuja' },
      { name: 'Madhvācārya', slug: 'madhvacharya' },
    ],
    societalImpact: {
      science: 'Resonated with modern physics and consciousness debates via Schrödinger and David Bohm.',
      religion: 'Reorganized Vedic monasticism and integrated devotional temple traditions across India.',
      politics: 'Created pan-Indian cultural and intellectual circulation.',
      literature: 'Masterwork of lucid, logical classical Sanskrit philosophical prose.',
    },
    impactOnKnowledge: 'Set the dialectical benchmark for all subsequent Vedānta, Nyāya, and comparative non-dual metaphysics.',
    influenceOnLaterGenerations: 'Inspired Neo-Vedānta (Vivekananda, Ramana Maharshi, Radhakrishnan) and global philosophy of consciousness.',
    majorCriticisms: [
      'Critics (Rāmānuja, Madhva) challenge the logical coherence of locating avidyā if Brahman is pure knowledge.',
      'Modern social historians debate Śaṅkara’s conservative stance regarding Vedic eligibility (adhikāra).',
    ],
    controversies: ['Authorship attribution of hundreds of later devotional stotras and prakaraṇa treatises bearing his name.'],
    modernScholarlyInterpretation: 'Critical Indologists emphasize Śaṅkara’s rigorous realism at the empirical level rather than caricaturing him as a simplistic world-denier.',
    stillRelevantToday: 'Central to modern non-dualism, witness-consciousness philosophy, and mindfulness/advaita dialogue.',
    historicallyLimited: 'Social-caste assumptions embedded in early medieval Vedic qualification rules.',
    verifiedPrimaryLinks: [
      {
        id: 'as-sep',
        category: 'webpage',
        title: 'Shankara — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/shankara/',
        sourceName: 'Stanford Encyclopedia of Philosophy',
        description: 'Scholarly entry examining Śaṅkara’s authentic works, epistemology, and non-dual metaphysics.',
        level: 'Advanced',
        verificationStatus: 'reference_verified',
      },
      {
        id: 'as-sacred',
        category: 'book',
        title: 'Brahma Sutras with Sankara Commentary (Sacred-Texts Archive)',
        url: 'https://www.sacred-texts.com/hin/sbe34/index.htm',
        sourceName: 'Sacred Books of the East (George Thibaut)',
        description: 'Complete public-domain English translation of Śaṅkara’s Brahmasūtra Bhāṣya.',
        level: 'Advanced',
        isPrimarySource: true,
        verificationStatus: 'reference_verified',
      },
    ],
  },
};

const WORK_CATEGORY_LABELS: Record<ThinkerWorkItem['category'], string> = {
  major_book: 'Major Books',
  minor_work: 'Minor Works',
  essay_article: 'Essays & Articles',
  research_paper: 'Research Papers',
  letter: 'Letters & Correspondence',
  speech_lecture: 'Speeches & Lectures',
  poem_literary: 'Poems & Literary Works',
  manuscript_fragment: 'Manuscripts & Fragments',
  commentary_translation: 'Commentaries & Translations',
  posthumous_work: 'Attributed / Posthumous Works',
};

export function getWorkCategoryLabel(cat: ThinkerWorkItem['category']): string {
  return WORK_CATEGORY_LABELS[cat] ?? 'Works';
}

export function buildThinkerArchive(
  object: KnowledgeObject,
  related: { edge: Relationship; object: KnowledgeObject }[],
  quotes: Quote[]
): ExtendedThinkerArchive {
  const curated = EXTENDED_THINKER_ARCHIVES[object.slug];
  if (curated) return curated;

  const influencers = related
    .filter((r) => r.edge.relationshipClass === 'influence')
    .map((r) => ({
      name: r.object.title,
      slug: r.object.slug,
      note: r.edge.justification,
    }));

  const similar = related
    .filter((r) => r.edge.relationshipClass === 'similarity')
    .map((r) => ({ name: r.object.title, slug: r.object.slug }));

  const opposing = related
    .filter((r) => r.edge.relationshipClass === 'disagreement')
    .map((r) => ({ name: r.object.title, slug: r.object.slug }));

  const works: ThinkerWorkItem[] = object.citations.map((cit, idx) => ({
    id: `${object.slug}-work-${idx}`,
    category: object.language.includes('Sanskrit') ? 'commentary_translation' : 'major_book',
    title: cit.locator,
    dateLabel: object.periodLabel,
    originalLanguage: object.language,
    description: cit.excerpt || object.summary,
    mainIdeas: object.body.mainPrinciples.slice(0, 3),
    whyItMatters: object.body.modernInterpretations,
    difficulty: 'Intermediate',
    authorshipStatus: object.preservation === 'reconstructed' ? 'attributed' : 'original',
  }));

  const sepSlugMap: Record<string, string> = {
    'immanuel-kant': 'https://plato.stanford.edu/entries/kant/',
    'socrates': 'https://plato.stanford.edu/entries/socrates/',
    'aristotle': 'https://plato.stanford.edu/entries/aristotle/',
    'plato': 'https://plato.stanford.edu/entries/plato/',
    'baruch-spinoza': 'https://plato.stanford.edu/entries/spinoza/',
    'nagarjuna': 'https://plato.stanford.edu/entries/nagarjuna/',
    'ibn-sina': 'https://plato.stanford.edu/entries/ibn-sina/',
    'ibn-rushd': 'https://plato.stanford.edu/entries/ibn-rushd/',
    'al-ghazali': 'https://plato.stanford.edu/entries/al-ghazali/',
    'confucius': 'https://plato.stanford.edu/entries/confucius/',
    'laozi': 'https://plato.stanford.edu/entries/laozi/',
    'dogen': 'https://plato.stanford.edu/entries/dogen/',
    'ramanuja': 'https://plato.stanford.edu/entries/ramanuja/',
    'madhvacharya': 'https://plato.stanford.edu/entries/madhva/',
    'arthur-schopenhauer': 'https://plato.stanford.edu/entries/schopenhauer/',
    'soren-kierkegaard': 'https://plato.stanford.edu/entries/kierkegaard/',
    'martin-heidegger': 'https://plato.stanford.edu/entries/heidegger/',
    'michel-foucault': 'https://plato.stanford.edu/entries/foucault/',
    'zera-yacob': 'https://plato.stanford.edu/entries/zera-yacob/',
  };

  const sepUrl = sepSlugMap[object.slug];

  return {
    slug: object.slug,
    fullName: object.title,
    alternativeNames: [object.titleNative, object.transliteration].filter(Boolean) as string[],
    birthDeathLabel: object.periodLabel,
    birthplace: object.body.geography,
    nationalityOrCulture: object.language,
    era: object.periodLabel,
    education: object.body.originAndHistory,
    familyAndEarlyLife: object.body.originAndHistory,
    majorLifeEvents: [
      object.body.originAndHistory,
      ...object.body.mainPrinciples.slice(0, 2),
    ],
    mentorsAndInfluences:
      influencers.length > 0
        ? influencers
        : object.body.keyThinkers
            .filter((k) => !k.toLowerCase().includes(object.title.toLowerCase()))
            .map((k) => ({ name: k, note: 'Historical and intellectual interlocutor.' })),
    influencedPeople: similar.map((s) => ({
      name: s.name,
      slug: s.slug,
      note: 'Connected through shared philosophical inquiry in the Knowledge Graph.',
    })),
    historicalContext: `${object.body.originAndHistory} Active across ${object.body.geography}.`,
    centralPhilosophy: object.summary,
    schoolsAndIdeologies: object.domainIds,
    coreBeliefs: object.body.mainPrinciples,
    existenceView: object.body.overview,
    realityAndConsciousnessView: object.body.definitionAndTerminology,
    knowledgeAndMoralityView: object.body.mainPrinciples.join(' '),
    religiousSpiritualView: object.claimType === 'tradition_teaches'
      ? 'Integrated spiritual and philosophical practice within living tradition.'
      : 'Critical philosophical reflection engaging religious and metaphysical questions.',
    politicalSocialView: object.body.modernInterpretations,
    distinctiveness: object.body.definitionAndTerminology,
    simplePhilosophyExplanation: object.summary,
    advancedPhilosophyExplanation: `${object.body.overview} ${object.body.definitionAndTerminology}`,
    works,
    theories: object.body.mainPrinciples.map((principle, idx) => ({
      id: `${object.slug}-th-${idx}`,
      name: principle.split(':')[0].slice(0, 72),
      summary: principle,
      origin: object.body.originAndHistory,
      importance: object.body.modernInterpretations,
      supportingViews: object.body.overview,
      opposingViews: object.body.argumentsAndDebates[0] ?? 'Debated across rival traditions.',
      relatedThinkers: object.body.keyThinkers,
      epistemicStatus:
        object.claimType === 'historical_record'
          ? 'philosophical_position'
          : 'historical_interpretation',
    })),
    timeline: [
      {
        id: `${object.slug}-tl-1`,
        yearLabel: object.periodLabel,
        phase: 'birth_early',
        title: `Historical Era (${object.body.geography})`,
        description: object.body.originAndHistory,
      },
      {
        id: `${object.slug}-tl-2`,
        yearLabel: 'Core Contribution',
        phase: 'development',
        title: object.title,
        description: object.body.overview,
        linkedWork: object.citations[0]?.locator,
      },
      {
        id: `${object.slug}-tl-3`,
        yearLabel: 'Modern Legacy',
        phase: 'legacy',
        title: 'Contemporary Reception',
        description: object.body.modernInterpretations,
      },
    ],
    similarThinkers: similar,
    opposingThinkers: opposing,
    societalImpact: {
      science: object.domainIds.includes('science')
        ? object.body.modernInterpretations
        : 'Dialogues with empirical inquiry and methodology.',
      religion: object.domainIds.includes('religion-spirituality')
        ? object.body.overview
        : 'Engaged critical inquiry into traditional belief.',
      politics: object.domainIds.includes('society-politics')
        ? object.body.modernInterpretations
        : 'Contributed ethical frameworks for civic responsibility.',
      literature: object.body.modernInterpretations,
    },
    impactOnKnowledge: object.body.modernInterpretations,
    influenceOnLaterGenerations:
      related.map((r) => `${r.object.title}: ${r.edge.justification}`).join(' ') ||
      object.body.modernInterpretations,
    majorCriticisms: object.body.argumentsAndDebates,
    controversies:
      object.preservation === 'reconstructed'
        ? ['Complete original texts are reconstructed or mediated through later accounts; attribution requires careful historical qualification.']
        : object.body.argumentsAndDebates,
    modernScholarlyInterpretation: object.body.modernInterpretations,
    stillRelevantToday: object.summary,
    historicallyLimited:
      quotes.length === 0
        ? 'Only verified primary citations are shown; full-text corpus requires external critical editions.'
        : 'Embedded within specific linguistic and historical assumptions of its era.',
    verifiedPrimaryLinks: sepUrl
      ? [
          {
            id: `${object.slug}-sep`,
            category: 'webpage',
            title: `${object.title} — Stanford Encyclopedia of Philosophy`,
            url: sepUrl,
            sourceName: 'Stanford Encyclopedia of Philosophy',
            description: `Authoritative peer-reviewed academic reference on ${object.title}.`,
            level: 'Advanced',
            verificationStatus: 'reference_verified',
          },
        ]
      : [],
    archiveNotice:
      object.preservation === 'reconstructed'
        ? 'Historical preservation note: primary works are fragmentary or reconstructed through disciples and later records.'
        : undefined,
  };
}
