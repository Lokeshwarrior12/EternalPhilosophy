import type { BookOverviewRecord, BookSummaryCard } from '../shared/types';

export const BOOK_CATALOG: BookOverviewRecord[] = [
  {
    slug: 'beyond-good-and-evil',
    title: 'Beyond Good and Evil',
    originalTitle: 'Jenseits von Gut und Böse',
    author: 'Friedrich Nietzsche',
    authorSlug: 'friedrich-nietzsche',
    publicationYear: '1886',
    originalLanguage: 'German',
    traditionOrDiscipline: 'Continental Philosophy · Moral Psychology',
    readingLevel: 'Intermediate',
    historicalContext:
      'Self-published by Nietzsche in 1886 after completing Thus Spoke Zarathustra, confronting nineteenth-century German academic dogmatism, utilitarianism, and herd moralities.',
    introduction:
      'Beyond Good and Evil: Prelude to a Philosophy of the Future dismantles dogmatic assumptions of classical metaphysics—such as binary moral absolutes, naive soul-atomism, and disinterested "pure reason"—while modeling a rigorous, perspectival psychology of values.',
    whyAuthorWroteIt:
      'Nietzsche wanted to translate the poetic parables of Thus Spoke Zarathustra into incisive aphorisms and prose arguments, preparing "free spirits" to examine how moral systems arise from human drives and power relations.',
    centralArgument:
      'Philosophical systems are rarely neutral deductions; they reflect underlying physiological and psychological value-standpoints. Rather than clinging to rigid oppositions like "pure good vs. pure evil," inquiry should evaluate whether values cultivate vitality, intellectual honesty, and creative self-overcoming.',
    majorThemes: [
      'Critique of Philosophical Dogmatism',
      'Perspectivism vs. Absolute Certainty',
      'Genealogy of Master and Herd Moralities',
      'The Free Spirit & Self-Overcoming',
      'Will to Power as Interpretive Drive',
    ],
    keyConclusions: [
      'Truth is approached through disciplined multiple perspectives rather than a disembodied "view from nowhere."',
      'Moral values have histories and psychological functions, not timeless immunity from critique.',
      'Genuine nobility requires intellectual courage, solitude, and responsibility for creating meaning.',
    ],
    influenceAndLegacy:
      'Profoundly reshaped existentialism, phenomenology, psychoanalysis, and twentieth-century hermeneutics of suspicion (Foucault, Derrida, Sartre, Camus).',
    copyrightNotice:
      'Public-domain original (1886); Project Gutenberg / Wikisource English translations linked below alongside original studio commentary.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/4363',
    publicDomainReadLabel: 'Read Full Text on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL98026W/Beyond_Good_and_Evil',
    chapters: [
      {
        id: 'bge-ch-1',
        chapterNumber: 1,
        title: 'On the Prejudices of Philosophers',
        subtitle: 'Part I (§1–§23)',
        readingLevel: 'Intermediate',
        estimatedMinutes: 8,
        coreQuestion: 'Why do philosophers mistake personal moral preferences for objective metaphysical truths?',
        simplifiedSummary:
          'Nietzsche opens by challenging the myth that philosophers think purely objectively. Instead, their theories often act as disguised autobiographies defending pre-existing moral instincts.',
        excerptOrContext:
          'In §§1–23, Nietzsche questions the "Will to Truth" itself (§1), rejects strict faith in opposite values (§2), and suggests psychology should become the "queen of the sciences" (§23) by examining how drives shape abstract doctrines.',
        authorClaimSummary:
          'Author’s Claim: Even seemingly abstract logic and ontology emerge from physiological needs and moral valuations—asking "why truth?" exposes hidden prejudices.',
        commentarySummary:
          'Studio Commentary: Nietzsche is not arguing that facts are arbitrary; rather, he asks what life-promoting or life-denying values motivate our standards of truth.',
        keyTakeaways: [
          'The "Will to Truth" is itself open to questioning rather than self-evidently sacred (§1).',
          'Binary opposites ("good vs. evil", "truth vs. error") may mask subtle gradations (§2).',
          'Philosophical systems often function as unconscious confessions of character (§6).',
        ],
        diagram: {
          kind: 'mindmap',
          title: 'Part I: How Prejudices Shape Philosophy',
          caption: 'Click any node to inspect Nietzsche’s psychological critique of traditional metaphysics.',
          nodes: [
            { id: 'truth', label: 'Will to Truth (§1)', role: 'Core Question', detail: 'Why do we unconditionally prefer truth over appearance or untruth?' },
            { id: 'opposites', label: 'Myth of Opposites (§2)', role: 'Metaphysical Critique', detail: 'Good and evil may share common genealogical roots rather than pure duality.' },
            { id: 'confession', label: 'Confession (§6)', role: 'Psychological Claim', detail: 'Every great philosophy is a personal memoir of its author’s moral drives.' },
            { id: 'persp', label: 'Perspectivism', role: 'Constructive Shift', detail: 'Acknowledge bounded vantage points to achieve greater intellectual honesty.' },
          ],
          edges: [
            { from: 'truth', to: 'opposites', label: 'exposes' },
            { from: 'truth', to: 'confession', label: 'reveals' },
            { from: 'confession', to: 'persp', label: 'leads to' },
          ],
        },
        slides: [
          {
            id: 'bge-ch1-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Part I: On the Prejudices of Philosophers',
            subtitle: 'Beyond Good and Evil · §§1–23',
            headline: 'Suppose Truth Is Not Neutral: What Drives Our Need for Certainty?',
            explanatoryCommentary:
              'Nietzsche begins his mature philosophical critique not by offering a new dogma, but by putting traditional philosophers on the psychological couch.',
            bulletPoints: [
              'Asks why philosophy has worshiped "Truth" without questioning its value for human flourishing.',
              'Challenges Cartesian "I think" certainty as an oversimplification of mental grammar.',
              'Proposes depth psychology as the royal road to fundamental philosophical problems.',
            ],
            visualCallout: 'Opening provocation: "The Will to Truth, which is to tempt us to many a hazardous enterprise..." (§1)',
          },
          {
            id: 'bge-ch1-s2',
            slideNumber: 2,
            kind: 'deep_argument',
            title: 'Author’s Claim vs. Explanatory Context',
            subtitle: 'Distinguishing Text From Commentary',
            headline: 'Is Nietzsche Rejecting Truth or Dogmatic Certainty?',
            authorClaim:
              'Nietzsche claims in §2 that faith in strict antithetical values ("pure reason" divorced from life) is the fundamental prejudice of metaphysicians.',
            explanatoryCommentary:
              'Modern scholars note Nietzsche does not endorse lazy relativism here; he argues that recognizing embodied human perspectives yields sharper objectivity than pretending to occupy God’s eye.',
            bulletPoints: [
              'Critique of Descartes: "thinking" happens to us rather than by an isolated ego-atom (§17).',
              'Critique of Kant’s synthetic a priori: explains survival utility, not metaphysical necessity (§11).',
              'Call for "physio-psychology" free of moralistic squeamishness (§23).',
            ],
            verifiedQuote: {
              text: 'The falseness of a judgment is to us not necessarily an objection to a judgment... The question is to what extent it is life-advancing, life-preserving.',
              citation: 'Beyond Good and Evil, Part I, §4 (Helen Zimmern trans.)',
              attributionConfidence: 'verified',
            },
          },
          {
            id: 'bge-ch1-s3',
            slideNumber: 3,
            kind: 'visual_diagram',
            title: 'Part I Conceptual Map',
            subtitle: 'Interactive Diagram',
            headline: 'From Moral Instincts to Philosophical Doctrines',
            explanatoryCommentary:
              'Select each node in the map to see how §1–§23 connect psychology, epistemology, and critique.',
            bulletPoints: [
              'Drives & affects precede conscious rationalizations.',
              'Dogmatism freezes one perspective into an eternal rule.',
              'Perspectivism multiplies viewpoints without collapsing into nihilism.',
            ],
            diagram: {
              kind: 'mindmap',
              title: 'Part I: How Prejudices Shape Philosophy',
              caption: 'Click any node to explore its textual role.',
              nodes: [
                { id: 'truth', label: 'Will to Truth (§1)', role: 'Core Question', detail: 'Why do we unconditionally prefer truth over appearance or untruth?' },
                { id: 'opposites', label: 'Myth of Opposites (§2)', role: 'Metaphysical Critique', detail: 'Good and evil may share common genealogical roots rather than pure duality.' },
                { id: 'confession', label: 'Confession (§6)', role: 'Psychological Claim', detail: 'Every great philosophy is a personal memoir of its author’s moral drives.' },
                { id: 'persp', label: 'Perspectivism', role: 'Constructive Shift', detail: 'Acknowledge bounded vantage points to achieve greater intellectual honesty.' },
              ],
              edges: [
                { from: 'truth', to: 'opposites', label: 'exposes' },
                { from: 'truth', to: 'confession', label: 'reveals' },
                { from: 'confession', to: 'persp', label: 'leads to' },
              ],
            },
          },
          {
            id: 'bge-ch1-s4',
            slideNumber: 4,
            kind: 'concepts',
            title: 'Key Terms & Critical Reflection',
            subtitle: 'Glossary & Knowledge Check',
            headline: 'Essential Vocabulary of Part I',
            explanatoryCommentary:
              'Review the core concepts below before testing your grasp of Nietzsche’s opening argument.',
            bulletPoints: [
              'Perspectivism: Knowledge is always situated from biological, historical, and linguistic angles.',
              'Dogmatism: Treating local moral or conceptual habits as universal absolutes.',
            ],
            terms: [
              {
                term: 'Will to Truth',
                definition: 'The unquestioned philosophical drive that prizes truth above all other values.',
                contextInBook: 'Questioned in §1: what is the value of truth itself?',
              },
              {
                term: 'Physio-Psychology',
                definition: 'Understanding abstract beliefs through bodily vitality, affects, and drives.',
                contextInBook: 'Proposed in §23 as the new foundational discipline.',
              },
            ],
            quiz: {
              id: 'bge-ch1-q1',
              prompt: 'Why does Nietzsche call philosophical systems "involuntary memoirs" (§6)?',
              options: [
                'Because a thinker’s moral instincts subtly steer their apparently abstract arguments.',
                'Because philosophers only write autobiographies rather than treatises.',
                'Because logic is mathematically impossible.',
              ],
              correctIndex: 0,
              explanation:
                'Nietzsche observes that behind supposed pure reason stand the philosopher’s dominant drives and moral temperament.',
            },
          },
        ],
      },
      {
        id: 'bge-ch-2',
        chapterNumber: 2,
        title: 'The Free Spirit & Masking of Depth',
        subtitle: 'Part II (§24–§44)',
        readingLevel: 'Intermediate',
        estimatedMinutes: 7,
        coreQuestion: 'What distinguishes a genuine "free spirit" from a superficial cynic or conformist?',
        simplifiedSummary:
          'Nietzsche distinguishes true intellectual independence—testing ideas with discipline and solitude—from mere rebellion or shallow conformity to fashionable skepticism.',
        excerptOrContext:
          'Across §§24–44, Nietzsche examines how simplification aids survival (§24), why profound thinkers wear masks (§40), and why future philosophers must experiment rather than rest in dogmas (§42–§44).',
        authorClaimSummary:
          'Author’s Claim: Free spirits embrace intellectual dangerousness and nuance, refusing both dogmatic obedience and simplistic egalitarian slogans.',
        commentarySummary:
          'Studio Commentary: Crucially, Nietzsche explicitly rejects conflating his "free spirits" with populist anti-clerical or anarchist movements of his own century (§44).',
        keyTakeaways: [
          'True independence demands self-mastery and historical awareness, not mere rule-breaking.',
          'Deep insight often requires irony or protective masks (§40).',
          'Philosophers of the future are "attempters" (Versucher) who test ideas experimentally (§42).',
        ],
        diagram: {
          kind: 'flowchart',
          title: 'Evolution of the Free Spirit',
          caption: 'Trace how conformity transforms into creative philosophical inquiry.',
          nodes: [
            { id: 'herd', label: 'Simplification (§24)', role: 'Baseline', detail: 'Habitual categories make daily life smooth but mask complexity.' },
            { id: 'solitude', label: 'Solitude & Masks (§40)', role: 'Discipline', detail: 'Refusing easy applause preserves nuance against misunderstanding.' },
            { id: 'attempter', label: 'The Attempter (§42)', role: 'Method', detail: 'Treats values and hypotheses as courageous experiments.' },
            { id: 'future', label: 'Free Spirit (§44)', role: 'Horizon', detail: 'Creates standards grounded in life-affirmation rather than ressentiment.' },
          ],
          edges: [
            { from: 'herd', to: 'solitude', label: 'breaks from' },
            { from: 'solitude', to: 'attempter', label: 'forges' },
            { from: 'attempter', to: 'future', label: 'cultivates' },
          ],
        },
        slides: [
          {
            id: 'bge-ch2-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Part II: The Free Spirit',
            subtitle: 'Beyond Good and Evil · §§24–44',
            headline: 'Independence Is Earned Through Discipline, Not Mere Rebellion',
            explanatoryCommentary:
              'Nietzsche outlines the psychological traits of thinkers capable of enduring uncertainty without inventing comforting illusions.',
            bulletPoints: [
              'Contrasts "free thinkers" (shallow slogans) with authentic "free spirits" (§44).',
              'Explains why depth protects itself behind composure and irony (§40).',
            ],
          },
          {
            id: 'bge-ch2-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Trajectory of the Free Spirit',
            subtitle: 'Interactive Diagram',
            headline: 'From Social Habit to Experimental Inquiry',
            explanatoryCommentary: 'Click each stage to read its grounding in §§24–44.',
            bulletPoints: [
              'Simplification serves utility; philosophy seeks nuance.',
              'Experimental rigor replaces dogmatic certainty.',
            ],
            diagram: {
              kind: 'flowchart',
              title: 'Evolution of the Free Spirit',
              caption: 'Interactive progression from §24 to §44.',
              nodes: [
                { id: 'herd', label: 'Simplification (§24)', role: 'Baseline', detail: 'Habitual categories make daily life smooth but mask complexity.' },
                { id: 'solitude', label: 'Solitude & Masks (§40)', role: 'Discipline', detail: 'Refusing easy applause preserves nuance against misunderstanding.' },
                { id: 'attempter', label: 'The Attempter (§42)', role: 'Method', detail: 'Treats values and hypotheses as courageous experiments.' },
                { id: 'future', label: 'Free Spirit (§44)', role: 'Horizon', detail: 'Creates standards grounded in life-affirmation rather than ressentiment.' },
              ],
              edges: [
                { from: 'herd', to: 'solitude', label: 'breaks from' },
                { from: 'solitude', to: 'attempter', label: 'forges' },
                { from: 'attempter', to: 'future', label: 'cultivates' },
              ],
            },
          },
          {
            id: 'bge-ch2-s3',
            slideNumber: 3,
            kind: 'knowledge_check',
            title: 'Part II Synthesis & Quiz',
            subtitle: 'Active Recall',
            headline: 'Clarifying the "Free Spirit"',
            explanatoryCommentary: 'Verify how Nietzsche differentiates philosophical independence from mere political slogans.',
            bulletPoints: [
              'Experimental thinking tests even its own cherished commitments.',
              'Intellectual honesty resists easy herd consensus.',
            ],
            quiz: {
              id: 'bge-ch2-q1',
              prompt: 'In Part II (§42–44), how does Nietzsche characterize "philosophers of the future"?',
              options: [
                'As experimental "attempters" who reject easy slogans and test values rigorously.',
                'As followers of traditional university scholasticism.',
                'As thinkers who avoid solitude and seek universal popularity.',
              ],
              correctIndex: 0,
              explanation:
                'Nietzsche calls them Versucher ("attempters" or experimenters) who cultivate demanding intellectual independence.',
            },
          },
        ],
      },
      {
        id: 'bge-ch-3',
        chapterNumber: 3,
        title: 'Natural History of Morals & What Is Noble',
        subtitle: 'Parts V & IX (§186–§296)',
        readingLevel: 'Advanced',
        estimatedMinutes: 9,
        coreQuestion: 'How do distinct moral codes ("master" vs. "herd") emerge historically, and what constitutes nobility?',
        simplifiedSummary:
          'Nietzsche proposes studying morality historically and comparatively—asking how cultural codes form—before contrasting self-affirming "noble" creation with reactive conformity.',
        excerptOrContext:
          'In Part V (§186–§203), Nietzsche urges a "typology of morals" before Part IX (§257–§296) explores "What Is Noble," including the famous distinction between master-morality (good vs. bad) and slave-morality (good vs. evil) in §260.',
        authorClaimSummary:
          'Author’s Claim: Universal "one-size-fits-all" morality suppresses human excellence; healthy cultures recognize rank-ordering of values created from abundance rather than fear.',
        commentarySummary:
          'Studio Commentary: Later critics rightly challenge Nietzsche’s aristocratic politics and anti-egalitarianism, while philosophers praise his penetrating analysis of moral psychology and ressentiment.',
        keyTakeaways: [
          'Distinguishes "good vs. bad" (noble self-affirmation) from "good vs. evil" (reactive moralization) in §260.',
          'Warns that modern Europe risks leveling excellence into comfortable mediocrity.',
          'Debated intensely by ethicists for elitism vs. psychological realism.',
        ],
        diagram: {
          kind: 'comparison',
          title: 'Part IX (§260): Two Moral Frameworks',
          caption: 'Compare the structural logic of Noble vs. Herd morality in Nietzsche’s typology.',
          nodes: [
            { id: 'noble', label: 'Master / Noble (§260)', role: 'Good vs. Bad', detail: 'Values originate in self-affirming strength, gratitude, and creative excellence.' },
            { id: 'reactive', label: 'Slave / Herd (§260)', role: 'Good vs. Evil', detail: 'Values originate reactively by condemning external threats as "evil" and praising safety.' },
            { id: 'critique', label: 'Ethical Debate', role: 'Critical Reception', detail: 'Critics note modern human rights protect dignity; Nietzsche exposes hidden moral vanity.' },
          ],
          edges: [
            { from: 'noble', to: 'reactive', label: 'contrasts with' },
            { from: 'noble', to: 'critique', label: 'evaluated by' },
            { from: 'reactive', to: 'critique', label: 'evaluated by' },
          ],
        },
        slides: [
          {
            id: 'bge-ch3-s1',
            slideNumber: 1,
            kind: 'deep_argument',
            title: 'Master vs. Herd Moralities (§260)',
            subtitle: 'Parts V & IX',
            headline: 'Comparing Two Origins of Moral Language',
            authorClaim:
              'Nietzsche claims in §260 that noble morality begins with "good" (self-affirmation) and treats "bad" merely as derivative, whereas reactive morality begins by labeling the threatening other "evil."',
            explanatoryCommentary:
              'Note that Nietzsche sees most modern individuals as psychological blends containing both tendencies, not simplistic caricatures.',
            bulletPoints: [
              '§186 calls for empirical comparison of moral codes across history instead of premature preaching.',
              '§260 introduces master/slave typology as analytical ideal types.',
              '§295 closes with a reflective invocation of Dionysus and intellectual depth.',
            ],
          },
          {
            id: 'bge-ch3-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Typology Comparison Diagram',
            subtitle: 'Interactive Comparison',
            headline: 'Inspect Both Moral Axes and Critical Reception',
            explanatoryCommentary: 'Click each node to inspect claims alongside ethical counterarguments.',
            bulletPoints: [
              'Noble evaluation creates values from fullness.',
              'Egalitarian ethics critiques Nietzsche’s neglect of structural vulnerability.',
            ],
            diagram: {
              kind: 'comparison',
              title: 'Part IX (§260): Two Moral Frameworks',
              caption: 'Click any node to examine Nietzsche’s claim and critical ethics debate.',
              nodes: [
                { id: 'noble', label: 'Master / Noble (§260)', role: 'Good vs. Bad', detail: 'Values originate in self-affirming strength, gratitude, and creative excellence.' },
                { id: 'reactive', label: 'Slave / Herd (§260)', role: 'Good vs. Evil', detail: 'Values originate reactively by condemning external threats as "evil" and praising safety.' },
                { id: 'critique', label: 'Ethical Debate', role: 'Critical Reception', detail: 'Critics note modern human rights protect dignity; Nietzsche exposes hidden moral vanity.' },
              ],
              edges: [
                { from: 'noble', to: 'reactive', label: 'contrasts with' },
                { from: 'noble', to: 'critique', label: 'evaluated by' },
                { from: 'reactive', to: 'critique', label: 'evaluated by' },
              ],
            },
          },
          {
            id: 'bge-ch3-s3',
            slideNumber: 3,
            kind: 'knowledge_check',
            title: 'Part IX Critical Check',
            subtitle: 'Active Recall',
            headline: 'Evaluate Historical Claims Carefully',
            explanatoryCommentary: 'Confirm your understanding of Nietzsche’s typology and scholarly nuance.',
            bulletPoints: [
              'Typology describes historical value-origins, not a simplistic biological caste doctrine.',
            ],
            quiz: {
              id: 'bge-ch3-q1',
              prompt: 'In §260 of Beyond Good and Evil, how do the terms "good" and "evil" originate in reactive morality?',
              options: [
                'By first condemning external power as "evil" and defining "good" in opposition to it.',
                'By ignoring power relationships altogether.',
                'By deriving moral axioms strictly from Euclidean geometry.',
              ],
              correctIndex: 0,
              explanation:
                'Nietzsche argues reactive morality originates with a negative judgment against what threatens safety, whereas noble morality begins with affirmative self-respect.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Thus Spoke Zarathustra',
        author: 'Friedrich Nietzsche',
        slug: 'thus-spoke-zarathustra',
        reason: 'Poetic philosophical narrative preceding Beyond Good and Evil.',
      },
      {
        title: 'On the Genealogy of Morality',
        author: 'Friedrich Nietzsche',
        slug: 'on-the-genealogy-of-morality',
        reason: 'Systematic three-essay sequel expanding Part V & Part IX.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Friedrich Nietzsche', slug: 'friedrich-nietzsche', relation: 'author' },
      { title: 'Arthur Schopenhauer', slug: 'arthur-schopenhauer', relation: 'critiqued mentor' },
      { title: 'Immanuel Kant', slug: 'immanuel-kant', relation: 'epistemological interlocutor' },
      { title: 'Michel Foucault', slug: 'michel-foucault', relation: 'genealogical successor' },
    ],
    externalResources: [
      {
        id: 'bge-gutenberg',
        category: 'book',
        title: 'Beyond Good and Evil — Public Domain Full Text',
        url: 'https://www.gutenberg.org/ebooks/4363',
        sourceName: 'Project Gutenberg',
        description: 'Complete public-domain English translation (Helen Zimmern).',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
      {
        id: 'bge-sep',
        category: 'academic',
        title: 'Friedrich Nietzsche — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/nietzsche/',
        sourceName: 'Stanford Encyclopedia of Philosophy',
        description: 'Peer-reviewed overview of perspectivism, morality critique, and free spirits.',
        level: 'Advanced',
        verificationStatus: 'reference_verified',
      },
      {
        id: 'bge-yt',
        category: 'youtube',
        title: 'Beyond Good and Evil — University Philosophy Lectures',
        url: 'https://www.youtube.com/results?search_query=Beyond+Good+and+Evil+Nietzsche+university+lecture',
        sourceName: 'YouTube Search',
        description: 'Academic commentary and close reading lectures on Nietzsche’s 1886 work.',
        level: 'Intermediate',
        verificationStatus: 'search_fallback',
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'thus-spoke-zarathustra',
    title: 'Thus Spoke Zarathustra',
    originalTitle: 'Also sprach Zarathustra',
    author: 'Friedrich Nietzsche',
    authorSlug: 'friedrich-nietzsche',
    publicationYear: '1883–1885',
    originalLanguage: 'German',
    traditionOrDiscipline: 'Philosophical Literature · Existentialism',
    readingLevel: 'Intermediate',
    historicalContext:
      'Composed across Sils Maria and Rapallo (1883–1885) as a four-part lyrical narrative in deliberate literary tension with biblical prose and Schopenhauerian pessimism.',
    introduction:
      'A Book for All and None follows the wandering sage Zarathustra as he descends from ten years of mountain solitude to confront nihilism after the collapse of traditional absolutes.',
    whyAuthorWroteIt:
      'Nietzsche sought an artistic and affirmative medium—parables, speeches, and songs—to articulate how human beings can affirm earthly existence without otherworldly guarantees.',
    centralArgument:
      'When traditional transcendent foundations lose credibility ("God is dead"), humanity faces two paths: passive comfort ("the Last Man") or creative self-overcoming ("Übermensch") culminating in total affirmation of life (Amor Fati / Eternal Recurrence).',
    majorThemes: [
      'Three Metamorphoses (Camel, Lion, Child)',
      'Overcoming Passive Nihilism (The Last Man vs. Übermensch)',
      'Affirming Earthly Life & Body',
      'Eternal Recurrence as Existential Test',
    ],
    keyConclusions: [
      'Destroying old idols (the Lion) is insufficient without playful creative renewal (the Child).',
      'Meaning is forged through earthly courage and artistic transformation, not escapism.',
    ],
    influenceAndLegacy:
      'Inspired Mahler’s Symphony No. 3, Richard Strauss’s tone poem, existential philosophy, and modern literary modernism.',
    copyrightNotice:
      'Public-domain original (1883–1885); Thomas Common translation available via Project Gutenberg alongside original analytical slides.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/1998',
    publicDomainReadLabel: 'Read Full Text on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL98021W/Thus_Spoke_Zarathustra',
    chapters: [
      {
        id: 'tsz-ch-1',
        chapterNumber: 1,
        title: 'Prologue & On the Three Metamorphoses',
        subtitle: 'Part I',
        readingLevel: 'Beginner',
        estimatedMinutes: 7,
        coreQuestion: 'How does human spirit progress from obedience through critique to genuine creativity?',
        simplifiedSummary:
          'In one of philosophy’s most vivid allegories, Zarathustra traces three spiritual stages: the dutiful Camel, the rebellious Lion, and the playful Child who begins anew.',
        excerptOrContext:
          'After descending from his mountain cave and mourning the apathy of crowds drawn only to comfort ("the Last Man"), Zarathustra delivers his first speech describing the Camel, Lion, and Child.',
        authorClaimSummary:
          'Author’s Claim: Pure critique ("No!") clears ground for freedom, yet only innocent creative affirmation ("Yes!") produces new values.',
        commentarySummary:
          'Studio Commentary: Many readers stop at the Lion—equating philosophy with rebellious critique—missing Nietzsche’s insistence that maturity requires the Child’s creative joy.',
        keyTakeaways: [
          'Camel: bears heavy inherited duties to build strength.',
          'Lion: confronts "Thou Shalt" with "I Will" to win inner space for freedom.',
          'Child: innocence, forgetting, and creative new beginning.',
        ],
        diagram: {
          kind: 'timeline',
          title: 'The Three Metamorphoses of the Spirit',
          caption: 'Click each metamorphosis stage to inspect Nietzsche’s symbolic progression.',
          nodes: [
            { id: 'camel', label: '1. The Camel', role: 'Reverence & Weight', detail: 'Carries inherited traditions, hard questions, and disciplined study into the desert.' },
            { id: 'lion', label: '2. The Lion', role: 'Sacred "No"', detail: 'Slays the dragon "Thou Shalt" to claim freedom from inherited dogma—yet cannot create.' },
            { id: 'child', label: '3. The Child', role: 'Sacred "Yes"', detail: 'Innocence and creative play—a self-propelling wheel that affirms life anew.' },
          ],
          edges: [
            { from: 'camel', to: 'lion', label: 'rebels into' },
            { from: 'lion', to: 'child', label: 'clears space for' },
          ],
        },
        slides: [
          {
            id: 'tsz-ch1-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Part I: The Three Metamorphoses',
            subtitle: 'Thus Spoke Zarathustra · First Speech',
            headline: 'Why Critique Alone Cannot Create Meaning',
            explanatoryCommentary:
              'Nietzsche uses three memorable symbols to map how an individual outgrows passive inheritance without stalling in cynical rebellion.',
            bulletPoints: [
              'Camel = disciplined endurance of demanding truths.',
              'Lion = courageous refusal of false authority.',
              'Child = joyful, unresentful creation.',
            ],
          },
          {
            id: 'tsz-ch1-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Three Metamorphoses Progression',
            subtitle: 'Interactive Diagram',
            headline: 'Inspect Every Stage of Spiritual Transformation',
            explanatoryCommentary: 'Select Camel, Lion, or Child to explore its symbolic meaning.',
            bulletPoints: [
              'Freedom *from* (Lion) precedes freedom *for* (Child).',
            ],
            diagram: {
              kind: 'timeline',
              title: 'The Three Metamorphoses of the Spirit',
              caption: 'Click each stage to inspect its psychological significance.',
              nodes: [
                { id: 'camel', label: '1. The Camel', role: 'Reverence & Weight', detail: 'Carries inherited traditions, hard questions, and disciplined study into the desert.' },
                { id: 'lion', label: '2. The Lion', role: 'Sacred "No"', detail: 'Slays the dragon "Thou Shalt" to claim freedom from inherited dogma—yet cannot create.' },
                { id: 'child', label: '3. The Child', role: 'Sacred "Yes"', detail: 'Innocence and creative play—a self-propelling wheel that affirms life anew.' },
              ],
              edges: [
                { from: 'camel', to: 'lion', label: 'rebels into' },
                { from: 'lion', to: 'child', label: 'clears space for' },
              ],
            },
          },
          {
            id: 'tsz-ch1-s3',
            slideNumber: 3,
            kind: 'knowledge_check',
            title: 'Knowledge Check: Part I',
            subtitle: 'Active Recall',
            headline: 'Verify the Role of the Lion vs. the Child',
            explanatoryCommentary: 'Answer below to confirm the structural point of the opening speech.',
            bulletPoints: ['Critique clears space; creation builds meaning.'],
            quiz: {
              id: 'tsz-ch1-q1',
              prompt: 'Why can the Lion in Zarathustra not create new values on its own?',
              options: [
                'Because the Lion wins freedom by saying "No," whereas creating values requires the Child’s innocent "Yes."',
                'Because the Lion represents blind obedience.',
                'Because Zarathustra advises returning to passive conformity.',
              ],
              correctIndex: 0,
              explanation:
                'The Lion’s strength lies in confronting external "Thou Shalt" commands, creating the liberty required for the Child’s creative beginning.',
            },
          },
        ],
      },
      {
        id: 'tsz-ch-2',
        chapterNumber: 2,
        title: 'The Convalescent & Eternal Recurrence',
        subtitle: 'Part III',
        readingLevel: 'Advanced',
        estimatedMinutes: 8,
        coreQuestion: 'Would you affirm your exact life again infinitely, with every joy and sorrow intact?',
        simplifiedSummary:
          'Eternal Recurrence functions as an existential mirror: rather than despairing at time’s repetition, can one love life deeply enough to will its return without subtraction?',
        excerptOrContext:
          'In "On the Vision and the Riddle" and "The Convalescent" (Part III), Zarathustra confronts the crushing thought that smallness and suffering recur alongside greatness—ultimately emerging into Amor Fati.',
        authorClaimSummary:
          'Author’s Claim: The supreme test of human vitality is affirming every moment of existence so completely that one would embrace its eternal return.',
        commentarySummary:
          'Studio Commentary: Most philosophers treat Eternal Recurrence in Zarathustra primarily as a practical-existential test rather than a literal cosmological physics theorem.',
        keyTakeaways: [
          'Challenges escapist hopes for an effortless afterlife.',
          'Measures whether resentment or gratitude governs one’s relation to time.',
        ],
        diagram: {
          kind: 'concept_cycle',
          title: 'Existential Cycle of Eternal Recurrence',
          caption: 'Explore the tension between despair and affirmation in Part III.',
          nodes: [
            { id: 'time', label: 'Gate of the Moment', role: 'Present Choice', detail: 'Past and future lanes converge at the lived present.' },
            { id: 'dread', label: 'Weight of Repetition', role: 'Crisis', detail: 'Every failure and sorrow must return if life recurs unchanged.' },
            { id: 'amor', label: 'Amor Fati (Love of Fate)', role: 'Affirmation', detail: 'Saying an unconditional "Yes" to finite existence as a whole.' },
          ],
          edges: [
            { from: 'time', to: 'dread', label: 'confronts' },
            { from: 'dread', to: 'amor', label: 'overcome via' },
            { from: 'amor', to: 'time', label: 'transforms' },
          ],
        },
        slides: [
          {
            id: 'tsz-ch2-s1',
            slideNumber: 1,
            kind: 'deep_argument',
            title: 'Part III: Eternal Recurrence',
            subtitle: 'Existential Thought Experiment',
            headline: 'Love of Life Under Infinite Return',
            authorClaim:
              'Zarathustra portrays joy as deeper than sorrow, willing every fleeting instant to return eternally.',
            explanatoryCommentary:
              'Contrast this with Schopenhauer’s resignation: Nietzsche reverses pessimism by treating finite existence itself as worthy of affirmation.',
            bulletPoints: [
              'Connects finite choices to eternal weight.',
              'Rejects historical misrepresentation as deterministic fatalism.',
            ],
            diagram: {
              kind: 'concept_cycle',
              title: 'Existential Cycle of Eternal Recurrence',
              caption: 'Click nodes to trace the psychological turn from dread to affirmation.',
              nodes: [
                { id: 'time', label: 'Gate of the Moment', role: 'Present Choice', detail: 'Past and future lanes converge at the lived present.' },
                { id: 'dread', label: 'Weight of Repetition', role: 'Crisis', detail: 'Every failure and sorrow must return if life recurs unchanged.' },
                { id: 'amor', label: 'Amor Fati (Love of Fate)', role: 'Affirmation', detail: 'Saying an unconditional "Yes" to finite existence as a whole.' },
              ],
              edges: [
                { from: 'time', to: 'dread', label: 'confronts' },
                { from: 'dread', to: 'amor', label: 'overcome via' },
                { from: 'amor', to: 'time', label: 'transforms' },
              ],
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Beyond Good and Evil',
        author: 'Friedrich Nietzsche',
        slug: 'beyond-good-and-evil',
        reason: 'Translates Zarathustra’s poetic insights into sharp prose critique.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Friedrich Nietzsche', slug: 'friedrich-nietzsche', relation: 'author' },
      { title: 'Søren Kierkegaard', slug: 'soren-kierkegaard', relation: 'existential parallel' },
    ],
    externalResources: [
      {
        id: 'tsz-gutenberg',
        category: 'book',
        title: 'Thus Spoke Zarathustra — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/1998',
        sourceName: 'Project Gutenberg',
        description: 'Complete public-domain English text.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'on-the-genealogy-of-morality',
    title: 'On the Genealogy of Morality',
    originalTitle: 'Zur Genealogie der Moral',
    author: 'Friedrich Nietzsche',
    authorSlug: 'friedrich-nietzsche',
    publicationYear: '1887',
    originalLanguage: 'German',
    traditionOrDiscipline: 'Moral Philosophy · Historical Critique',
    readingLevel: 'Advanced',
    historicalContext:
      'Written in 1887 as three tightly structured essays explicitly intended to clarify and substantiate Beyond Good and Evil.',
    introduction:
      'Rather than assuming moral concepts dropped ready-made from heaven, Nietzsche investigates the psychological, linguistic, and social history of "good/evil," "guilt/bad conscience," and "ascetic ideals."',
    whyAuthorWroteIt:
      'To critique ahistorical English moral psychologists (like Paul Rée) and demonstrate how moral emotions—especially guilt and resentment—evolved over time.',
    centralArgument:
      'Moral values are contingent historical formations shaped by power struggles, internalized drives, and attempts to make human suffering meaningful through ascetic discipline.',
    majorThemes: [
      'First Essay: Good/Bad vs. Good/Evil & Ressentiment',
      'Second Essay: Guilt (Schuld), Debt, and Bad Conscience',
      'Third Essay: Meaning of Ascetic Ideals in Religion & Science',
    ],
    keyConclusions: [
      'Punishment precedes its modern moral rationalizations.',
      'Even modern secular science can inherit the ascetic ideal’s unconditional faith in truth.',
    ],
    influenceAndLegacy:
      'Foundational text for Michel Foucault’s genealogy of power/knowledge, Bernard Williams’s ethics, and critical history.',
    copyrightNotice: 'Public-domain original (1887); study guide presents structured argument analysis.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/52319',
    publicDomainReadLabel: 'Read Public Domain Edition on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL98042W/On_the_Genealogy_of_Morality',
    chapters: [
      {
        id: 'gm-ch-1',
        chapterNumber: 1,
        title: 'Essay I: "Good and Evil", "Good and Bad"',
        subtitle: 'Linguistic & Psychological Genealogy',
        readingLevel: 'Advanced',
        estimatedMinutes: 8,
        coreQuestion: 'How did "good" shift from meaning noble excellence to self-effacing meekness?',
        simplifiedSummary:
          'Nietzsche traces early moral vocabulary across Greek, Latin, and German, arguing that moral inversion occurred when powerless groups rebranded strength as "evil."',
        excerptOrContext:
          'Essay I analyzes etymology alongside the psychology of ressentiment—where suppressed frustration generates creative moral reversal.',
        authorClaimSummary:
          'Author’s Claim: Moral values are forged inside historical conflicts over dignity, agency, and interpretation.',
        commentarySummary:
          'Studio Commentary: Historians note Nietzsche’s etymologies are uneven, yet his psychological diagnosis of reactive moralizing remains landmark.',
        keyTakeaways: [
          'Distinguishes etymological origins of "good" from modern moral assumptions.',
          'Defines ressentiment as creative revenge through re-evaluation.',
        ],
        diagram: {
          kind: 'comparison',
          title: 'Essay I: Two Origins of Moral Valuation',
          caption: 'Inspect the contrast analyzed across Essay I.',
          nodes: [
            { id: 'knightly', label: 'Aristocratic Axis', role: 'Good / Bad', detail: 'Self-affirming judgment rooted in agency, openness, and physical vitality.' },
            { id: 'priestly', label: 'Reactive Axis', role: 'Good / Evil', detail: 'Inverts values through ressentiment, deepening interiority and moral complexity.' },
            { id: 'synthesis', label: 'Modern Hybrid', role: 'Tension', detail: 'Contemporary conscience inherits unresolved conflict between both ideals.' },
          ],
          edges: [
            { from: 'knightly', to: 'priestly', label: 'inverted by' },
            { from: 'knightly', to: 'synthesis', label: 'persists in' },
            { from: 'priestly', to: 'synthesis', label: 'persists in' },
          ],
        },
        slides: [
          {
            id: 'gm-ch1-s1',
            slideNumber: 1,
            kind: 'deep_argument',
            title: 'Essay I: Genealogy of Moral Inversion',
            subtitle: 'On the Genealogy of Morality',
            headline: 'How Ressentiment Becomes Creative in Moral History',
            authorClaim:
              'Nietzsche argues that human interiority and depth actually expanded through the "slave revolt in morality," even as it introduced self-torment.',
            explanatoryCommentary:
              'Notice Nietzsche’s nuance: he credits reactive morality with making the human soul "deep" and interesting, not merely dismissible.',
            bulletPoints: [
              'Morality is dynamic and historical, never static.',
              'Psychological honesty asks what drives sustain our ideals.',
            ],
            diagram: {
              kind: 'comparison',
              title: 'Essay I: Two Origins of Moral Valuation',
              caption: 'Click any node to see how Essay I frames the moral shift.',
              nodes: [
                { id: 'knightly', label: 'Aristocratic Axis', role: 'Good / Bad', detail: 'Self-affirming judgment rooted in agency, openness, and physical vitality.' },
                { id: 'priestly', label: 'Reactive Axis', role: 'Good / Evil', detail: 'Inverts values through ressentiment, deepening interiority and moral complexity.' },
                { id: 'synthesis', label: 'Modern Hybrid', role: 'Tension', detail: 'Contemporary conscience inherits unresolved conflict between both ideals.' },
              ],
              edges: [
                { from: 'knightly', to: 'priestly', label: 'inverted by' },
                { from: 'knightly', to: 'synthesis', label: 'persists in' },
                { from: 'priestly', to: 'synthesis', label: 'persists in' },
              ],
            },
            quiz: {
              id: 'gm-ch1-q1',
              prompt: 'What does Nietzsche say the "ascetic" or reactive turn contributed to human psychology?',
              options: [
                'It made human beings "interesting" and inward-looking, even while generating guilt.',
                'It eliminated all social conflict permanently.',
                'It proved that language never changes meaning.',
              ],
              correctIndex: 0,
              explanation:
                'Nietzsche repeatedly notes that the internalization of drives deepened human subjectivity alongside producing bad conscience.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Beyond Good and Evil',
        author: 'Friedrich Nietzsche',
        slug: 'beyond-good-and-evil',
        reason: 'Directly precedes On the Genealogy of Morality.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Friedrich Nietzsche', slug: 'friedrich-nietzsche', relation: 'author' },
      { title: 'Michel Foucault', slug: 'michel-foucault', relation: 'genealogical successor' },
    ],
    externalResources: [
      {
        id: 'gm-gutenberg',
        category: 'book',
        title: 'The Genealogy of Morals — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/52319',
        sourceName: 'Project Gutenberg',
        description: 'Public-domain English edition.',
        level: 'Intermediate',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'bhagavad-gita',
    title: 'Bhagavad Gītā',
    originalTitle: 'श्रीमद्भगवद्गीता',
    author: 'Attributed to Vyāsa (Mahābhārata Tradition)',
    authorSlug: 'adi-shankara',
    publicationYear: 'c. 2nd century BCE – 2nd century CE',
    originalLanguage: 'Sanskrit',
    traditionOrDiscipline: 'Indian Philosophy · Vedānta & Yoga Ethics',
    readingLevel: 'Beginner',
    historicalContext:
      'Embedded as Chapters 23–40 of the Bhīṣmaparva in the Mahābhārata, synthesizing Upaniṣadic non-duality, Sāṁkhya psychology, Yoga steadiness, and Bhakti devotion.',
    introduction:
      'Set on the moral crossroads of Kurukṣetra, the Bhagavad Gītā examines how a human being can act decisively in complex ethical dilemmas without ego-driven anxiety or escapism.',
    whyAuthorWroteIt:
      'To reconcile the apparent tension between renouncing worldly action (saṁnyāsa) and fulfilling civic/ethical responsibility (dharma) through inner non-attachment.',
    centralArgument:
      'True renunciation is not abandoning duty, but acting wholeheartedly while relinquishing anxious obsession over personal outcomes (niṣkāma karma), anchored in self-knowledge (jñāna), steadiness (yoga), and devotion (bhakti).',
    majorThemes: [
      'Niṣkāma Karma (Action Without Egotistic Attachment)',
      'Sthitaprajña (Steadiness of Wisdom Amid Crisis)',
      'Synthesis of Karma, Bhakti, Jñāna & Dhyāna Yogas',
      'Plurality of Vedāntic Interpretations (Advaita, Viśiṣṭādvaita, Dvaita)',
    ],
    keyConclusions: [
      'Ethical paralysis arises from egoic attachment; clarity comes from equanimity and discernment.',
      'Action, wisdom, and devotion reinforce rather than oppose one another.',
    ],
    influenceAndLegacy:
      'Commented upon by Ādi Śaṅkara, Rāmānuja, Madhva, and modern thinkers including Mahatma Gandhi, Swami Vivekananda, and J. Robert Oppenheimer.',
    copyrightNotice:
      'Classical Sanskrit heritage; public-domain translations (Edwin Arnold / Sacred-Texts) linked alongside multi-school commentary notes.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/2388',
    publicDomainReadLabel: 'Read Public Domain Translation (Edwin Arnold)',
    openLibraryUrl: 'https://openlibrary.org/works/OL15165824W/Bhagavad_Gita',
    chapters: [
      {
        id: 'bg-ch-2',
        chapterNumber: 2,
        title: 'Sāṁkhya Yoga: Crisis, Clarity & Equanimity',
        subtitle: 'Chapter 2 (Verses 2.11–2.72)',
        readingLevel: 'Beginner',
        estimatedMinutes: 8,
        coreQuestion: 'How do we act with integrity when every available choice carries sorrow and uncertainty?',
        simplifiedSummary:
          'Faced with Arjuna’s collapse on the battlefield, Kṛṣṇa distinguishes the enduring witness-self from shifting bodily forms and introduces Karma Yoga: do your best work with steady presence, releasing anxiety over outcomes.',
        excerptOrContext:
          'Chapter 2 moves from Arjuna’s grief (2.7) to metaphysical discernment (2.16–2.20), the foundational Karma Yoga teaching (2.47–2.48), and the portrait of the person of steady wisdom (sthitaprajña, 2.54–2.72).',
        authorClaimSummary:
          'Textual Teaching (2.47–48): You have stewardship over right action itself, never absolute control over results; steadiness (samatva) is Yoga.',
        commentarySummary:
          'Tradition & Commentary: Ādi Śaṅkara emphasizes 2.11–20 as pointing to non-dual Self-knowledge (jñāna), whereas Rāmānuja highlights selfless service and personal grace.',
        keyTakeaways: [
          'Distinguishes the enduring ground of consciousness (Ātman) from transient states.',
          'Defines Yoga as equanimity in success and failure (2.48).',
          'Describes emotional regulation in the Sthitaprajña verses (2.55–72).',
        ],
        diagram: {
          kind: 'mindmap',
          title: 'Architecture of Chapter 2 (Sāṁkhya Yoga)',
          caption: 'Click any node to trace how Chapter 2 bridges crisis to equanimity.',
          nodes: [
            { id: 'crisis', label: 'Moral Crisis (2.7)', role: 'Starting Point', detail: 'Arjuna admits confusion between conflicting duties and refuses impulsive action.' },
            { id: 'viveka', label: 'Discernment (2.16)', role: 'Metaphysics', detail: 'Distinguishes enduring truth (sat) from transient appearances (asat).' },
            { id: 'karma', label: 'Niṣkāma Karma (2.47)', role: 'Action Principle', detail: 'Commit fully to skillful action while releasing obsessive anxiety over rewards.' },
            { id: 'sthit', label: 'Sthitaprajña (2.55)', role: 'Steady Wisdom', detail: 'Like an ocean unmoved by entering rivers, wisdom stays calm amid praise or loss.' },
          ],
          edges: [
            { from: 'crisis', to: 'viveka', label: 'clarified by' },
            { from: 'viveka', to: 'karma', label: 'enables' },
            { from: 'karma', to: 'sthit', label: 'ripens into' },
          ],
        },
        slides: [
          {
            id: 'bg-ch2-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Chapter 2: From Paralysis to Steady Wisdom',
            subtitle: 'Bhagavad Gītā · Sāṁkhya Yoga',
            headline: 'Why Equanimity Precedes Effective Ethical Action',
            explanatoryCommentary:
              'Before recommending any external action, the dialogue addresses inner clarity—showing why panic clouds moral judgment.',
            bulletPoints: [
              'Action divorced from clarity produces burnout or compulsion.',
              'Renunciation means releasing ego-attachment, not abandoning life.',
            ],
            verifiedQuote: {
              text: 'karmaṇy evādhikāras te mā phaleṣu kadācana — Your right is to action alone, never to its fruits.',
              citation: 'Bhagavad Gītā 2.47 (Traditional Sanskrit & Standard English Rendering)',
              attributionConfidence: 'verified',
            },
          },
          {
            id: 'bg-ch2-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Chapter 2 Conceptual Flow',
            subtitle: 'Interactive Diagram',
            headline: 'How Discernment Supports Engaged Action',
            explanatoryCommentary: 'Select any node to inspect its verse anchor and philosophical role.',
            bulletPoints: [
              'Connects metaphysical discernment directly to everyday psychological steadiness.',
            ],
            diagram: {
              kind: 'mindmap',
              title: 'Architecture of Chapter 2 (Sāṁkhya Yoga)',
              caption: 'Click any node to explore its verse foundation.',
              nodes: [
                { id: 'crisis', label: 'Moral Crisis (2.7)', role: 'Starting Point', detail: 'Arjuna admits confusion between conflicting duties and refuses impulsive action.' },
                { id: 'viveka', label: 'Discernment (2.16)', role: 'Metaphysics', detail: 'Distinguishes enduring truth (sat) from transient appearances (asat).' },
                { id: 'karma', label: 'Niṣkāma Karma (2.47)', role: 'Action Principle', detail: 'Commit fully to skillful action while releasing obsessive anxiety over rewards.' },
                { id: 'sthit', label: 'Sthitaprajña (2.55)', role: 'Steady Wisdom', detail: 'Like an ocean unmoved by entering rivers, wisdom stays calm amid praise or loss.' },
              ],
              edges: [
                { from: 'crisis', to: 'viveka', label: 'clarified by' },
                { from: 'viveka', to: 'karma', label: 'enables' },
                { from: 'karma', to: 'sthit', label: 'ripens into' },
              ],
            },
          },
          {
            id: 'bg-ch2-s3',
            slideNumber: 3,
            kind: 'knowledge_check',
            title: 'Chapter 2 Knowledge Check',
            subtitle: 'Active Recall',
            headline: 'Does Niṣkāma Karma Mean Indifference?',
            explanatoryCommentary: 'Verify the core distinction taught in Verse 2.47–2.48.',
            bulletPoints: ['Skillful engagement without egoic anxiety.'],
            quiz: {
              id: 'bg-ch2-q1',
              prompt: 'In Bhagavad Gītā 2.47–48, what does "not being attached to the fruits of action" actually teach?',
              options: [
                'Acting skillfully and wholeheartedly while staying balanced regardless of praise or failure.',
                'Becoming lazy and refusing to perform any ethical responsibilities.',
                'Acting recklessly without considering consequences to others.',
              ],
              correctIndex: 0,
              explanation:
                'Verse 2.47 explicitly warns against inaction (mā te saṅgo ’stv akarmaṇi); equanimity empowers disciplined, unselfish care.',
            },
          },
        ],
      },
      {
        id: 'bg-ch-12',
        chapterNumber: 12,
        title: 'Bhakti Yoga: Path of Devotion & Universal Compassion',
        subtitle: 'Chapter 12 (Verses 12.1–12.20)',
        readingLevel: 'Beginner',
        estimatedMinutes: 6,
        coreQuestion: 'How do abstract contemplation of the unmanifest and heartfelt devotion relate?',
        simplifiedSummary:
          'Chapter 12 bridges pure metaphysical meditation and warm relational devotion, concluding with a portrait of ethical friendliness toward all beings.',
        excerptOrContext:
          'Arjuna asks whether meditating on the formless unmanifest (avyakta) or loving a personal divine form is superior; the text affirms both reach the same goal while noting embodied devotion is gentler for embodied minds.',
        authorClaimSummary:
          'Textual Teaching (12.13–20): The truest mark of spiritual maturity is non-hatred toward any creature, compassion, patience, and freedom from arrogance.',
        commentarySummary:
          'Tradition & Commentary: Rāmānuja sees Chapter 12 as elevating loving surrender (bhakti); Śaṅkara reads 12.13–20 as equally describing the ethical conduct of a realized sage.',
        keyTakeaways: [
          'Affirms multiple temperaments (contemplative vs. devotional).',
          'Grounds spirituality in concrete friendliness and non-envy (12.13).',
        ],
        diagram: {
          kind: 'comparison',
          title: 'Two Complementary Approaches in Chapter 12',
          caption: 'Compare the meditative and devotional pathways synthesized in Verses 12.1–20.',
          nodes: [
            { id: 'nirguna', label: 'Unmanifest Inquiry', role: '12.3–5', detail: 'Contemplation of the formless absolute; rigorous and subtle for embodied minds.' },
            { id: 'saguna', label: 'Relational Bhakti', role: '12.6–12', detail: 'Anchored focus, selfless offering of actions, and steady loving trust.' },
            { id: 'ethics', label: 'Compassionate Character', role: '12.13–20', detail: 'Shared fruit: friendliness (maitraḥ), compassion (karuṇaḥ), steadiness.' },
          ],
          edges: [
            { from: 'nirguna', to: 'ethics', label: 'expressed as' },
            { from: 'saguna', to: 'ethics', label: 'expressed as' },
          ],
        },
        slides: [
          {
            id: 'bg-ch12-s1',
            slideNumber: 1,
            kind: 'main_idea',
            title: 'Chapter 12: Devotion Meets Compassion',
            subtitle: 'Bhagavad Gītā · Verses 12.13–20',
            headline: 'Non-Hatred Toward All Beings as the Shared Benchmark',
            explanatoryCommentary:
              'Regardless of whether one practices formless contemplation or personal devotion, Chapter 12 measures authenticity through character.',
            bulletPoints: [
              'Adveṣṭā sarvabhūtānām: harbors ill-will toward no living being (12.13).',
              'Free from agitation, fear, and envy (12.15).',
            ],
            diagram: {
              kind: 'comparison',
              title: 'Two Complementary Approaches in Chapter 12',
              caption: 'Click any node to inspect the verse synthesis.',
              nodes: [
                { id: 'nirguna', label: 'Unmanifest Inquiry', role: '12.3–5', detail: 'Contemplation of the formless absolute; rigorous and subtle for embodied minds.' },
                { id: 'saguna', label: 'Relational Bhakti', role: '12.6–12', detail: 'Anchored focus, selfless offering of actions, and steady loving trust.' },
                { id: 'ethics', label: 'Compassionate Character', role: '12.13–20', detail: 'Shared fruit: friendliness (maitraḥ), compassion (karuṇaḥ), steadiness.' },
              ],
              edges: [
                { from: 'nirguna', to: 'ethics', label: 'expressed as' },
                { from: 'saguna', to: 'ethics', label: 'expressed as' },
              ],
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Īśā Upaniṣad',
        author: 'Vedic / Upaniṣadic Tradition',
        slug: 'isha-upanishad',
        reason: 'Concise 18-verse Upaniṣad teaching engagement with non-attachment.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Ādi Śaṅkara', slug: 'adi-shankara', relation: 'classic Advaita commentator' },
      { title: 'Rāmānuja', slug: 'ramanuja', relation: 'Viśiṣṭādvaita commentator' },
      { title: 'Advaita Vedānta', slug: 'advaita-vedanta', relation: 'tradition' },
    ],
    externalResources: [
      {
        id: 'bg-gutenberg',
        category: 'book',
        title: 'The Song Celestial (Bhagavad Gītā) — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/2388',
        sourceName: 'Project Gutenberg',
        description: 'Classic public-domain English verse translation by Sir Edwin Arnold.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'the-republic',
    title: 'The Republic',
    originalTitle: 'Πολιτεία (Politeia)',
    author: 'Plato',
    authorSlug: 'plato',
    publicationYear: 'c. 375 BCE',
    originalLanguage: 'Ancient Greek',
    traditionOrDiscipline: 'Classical Greek Philosophy · Political Ethics',
    readingLevel: 'Intermediate',
    historicalContext:
      'Written in fourth-century BCE Athens after the Peloponnesian War and the trial of Socrates, asking whether justice is intrinsically worthwhile.',
    introduction:
      'In ten books structured as a dialogue led by Socrates, The Republic investigates the nature of justice inside both the human soul and the political community—giving Western philosophy the Allegory of the Cave and the Theory of Forms.',
    whyAuthorWroteIt:
      'To refute the sophistic claim (voiced by Thrasymachus) that justice is merely the advantage of the stronger, demonstrating instead that inner harmony constitutes genuine well-being.',
    centralArgument:
      'Justice is not merely external rule-following; it is an ordered harmony in which reason guides spirit and appetite, mirroring a society governed by wisdom rather than faction.',
    majorThemes: [
      'Justice in the Soul vs. Justice in the City',
      'The Divided Line & Theory of Forms',
      'Allegory of the Cave (Education as Turning the Soul)',
      'Critique of Unchecked Tyranny & Demagoguery',
    ],
    keyConclusions: [
      'Inner integrity outperforms unjust power because injustice fractures the soul.',
      'Education is not pouring facts into passive eyes, but turning attention toward truth.',
    ],
    influenceAndLegacy:
      'Cornerstone of political philosophy, epistemology, and pedagogy; directly critiqued by Aristotle’s Politics and Karl Popper’s The Open Society.',
    copyrightNotice: 'Public-domain classic (Benjamin Jowett translation linked below).',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/1497',
    publicDomainReadLabel: 'Read Full Text on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL51910W/The_Republic',
    chapters: [
      {
        id: 'rep-ch-7',
        chapterNumber: 7,
        title: 'Book VII: The Allegory of the Cave',
        subtitle: 'Books VI–VII (The Sun, Divided Line & Cave)',
        readingLevel: 'Beginner',
        estimatedMinutes: 8,
        coreQuestion: 'Why do human beings often resist genuine enlightenment and prefer familiar shadows?',
        simplifiedSummary:
          'Prisoners chained inside a cave mistake flickering shadows on a wall for total reality. Escaping into sunlight dazzles painfully at first—showing why education takes patience and courage.',
        excerptOrContext:
          'At the opening of Book VII (514a–520a), Socrates pairs the Cave Allegory with the Divided Line of Book VI, illustrating four levels of awareness from illusion to rational grasp of the Good.',
        authorClaimSummary:
          'Author’s Claim: True education (paideia) is turning the entire orientation of the soul from fleeting appearances toward intelligible reality, followed by civic duty to return and serve others.',
        commentarySummary:
          'Studio Commentary: Later thinkers debate Plato’s philosopher-king politics, yet the Cave remains a timeless warning about echo chambers, media illusions, and intellectual inertia.',
        keyTakeaways: [
          'Distinguishes passive opinion (doxa) from reasoned understanding (episteme).',
          'Returning to the cave emphasizes ethical responsibility, not ivory-tower escape.',
        ],
        diagram: {
          kind: 'flowchart',
          title: 'Plato’s Ascent From Shadows to Understanding (Books VI–VII)',
          caption: 'Click any stage along the Divided Line & Cave ascent.',
          nodes: [
            { id: 'shadows', label: '1. Shadows (Eikasia)', role: 'Illusion', detail: 'Secondhand impressions, rumors, and unexamined media images.' },
            { id: 'objects', label: '2. Physical Things (Pistis)', role: 'Belief', detail: 'Sensory objects inside the cave—real, yet still changing.' },
            { id: 'math', label: '3. Mathematical Reason (Dianoia)', role: 'Hypotheses', detail: 'Abstract reasoning using diagrams and clear logical steps.' },
            { id: 'forms', label: '4. Sunlight / The Good (Noesis)', role: 'Insight', detail: 'Grasping unified first principles, followed by compassionate return.' },
          ],
          edges: [
            { from: 'shadows', to: 'objects', label: 'turn around to' },
            { from: 'objects', to: 'math', label: 'ascend via' },
            { from: 'math', to: 'forms', label: 'culminates in' },
          ],
        },
        slides: [
          {
            id: 'rep-ch7-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Book VII: The Allegory of the Cave',
            subtitle: 'The Republic · 514a–520a',
            headline: 'Why Leaving Echo Chambers Hurts Before It Clarifies',
            explanatoryCommentary:
              'Plato captures the visceral discomfort of discovering that lifelong assumptions were incomplete shadows.',
            bulletPoints: [
              'Shadows feel comfortable because they are familiar.',
              'Sunlight temporarily blinds someone accustomed to darkness.',
              'The liberated thinker must return with patience rather than contempt.',
            ],
          },
          {
            id: 'rep-ch7-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Ascent Along the Divided Line',
            subtitle: 'Interactive Diagram',
            headline: 'Four Degrees of Clarity in Books VI–VII',
            explanatoryCommentary: 'Click each stage to compare sensory belief with intelligible understanding.',
            bulletPoints: [
              'Knowledge deepens through questioning assumptions rather than memorizing answers.',
            ],
            diagram: {
              kind: 'flowchart',
              title: 'Plato’s Ascent From Shadows to Understanding (Books VI–VII)',
              caption: 'Click any stage to read its meaning in Books VI–VII.',
              nodes: [
                { id: 'shadows', label: '1. Shadows (Eikasia)', role: 'Illusion', detail: 'Secondhand impressions, rumors, and unexamined media images.' },
                { id: 'objects', label: '2. Physical Things (Pistis)', role: 'Belief', detail: 'Sensory objects inside the cave—real, yet still changing.' },
                { id: 'math', label: '3. Mathematical Reason (Dianoia)', role: 'Hypotheses', detail: 'Abstract reasoning using diagrams and clear logical steps.' },
                { id: 'forms', label: '4. Sunlight / The Good (Noesis)', role: 'Insight', detail: 'Grasping unified first principles, followed by compassionate return.' },
              ],
              edges: [
                { from: 'shadows', to: 'objects', label: 'turn around to' },
                { from: 'objects', to: 'math', label: 'ascend via' },
                { from: 'math', to: 'forms', label: 'culminates in' },
              ],
            },
          },
          {
            id: 'rep-ch7-s3',
            slideNumber: 3,
            kind: 'knowledge_check',
            title: 'Book VII Knowledge Check',
            subtitle: 'Active Recall',
            headline: 'Why Does the Liberated Prisoner Return to the Cave?',
            explanatoryCommentary: 'Check the ethical climax of Plato’s allegory.',
            bulletPoints: ['Civic responsibility balances contemplative insight.'],
            quiz: {
              id: 'rep-ch7-q1',
              prompt: 'In Book VII, why must the philosopher return back down into the cave after seeing the sunlight?',
              options: [
                'Because genuine wisdom carries a civic duty to share clarity and serve the whole community.',
                'Because the sunlight proved to be an optical illusion.',
                'Because Plato argued education is useless for society.',
              ],
              correctIndex: 0,
              explanation:
                'Socrates insists in 519d–520c that philosophy serves the harmony of the entire city, not private escape.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Nicomachean Ethics',
        author: 'Aristotle',
        slug: 'nicomachean-ethics',
        reason: 'Aristotle’s practical virtue ethics responding directly to Plato’s Form of the Good.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Plato', slug: 'plato', relation: 'author' },
      { title: 'Socrates', slug: 'socrates', relation: 'central interlocutor' },
      { title: 'Aristotle', slug: 'aristotle', relation: 'student & critic' },
    ],
    externalResources: [
      {
        id: 'rep-gutenberg',
        category: 'book',
        title: 'The Republic — Project Gutenberg (Jowett)',
        url: 'https://www.gutenberg.org/ebooks/1497',
        sourceName: 'Project Gutenberg',
        description: 'Complete public-domain translation.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'nicomachean-ethics',
    title: 'Nicomachean Ethics',
    originalTitle: 'Ἠθικὰ Νικομάχεια',
    author: 'Aristotle',
    authorSlug: 'aristotle',
    publicationYear: 'c. 340 BCE',
    originalLanguage: 'Ancient Greek',
    traditionOrDiscipline: 'Virtue Ethics · Practical Philosophy',
    readingLevel: 'Beginner',
    historicalContext:
      'Compiled from Aristotle’s Lyceum lectures in Athens, grounding ethics in observable human flourishing rather than Plato’s abstract Form of the Good.',
    introduction:
      'Every human action aims at some good—and the highest human good is eudaimonia (flourishing across a complete life), cultivated through practical wisdom (phronēsis), habituated virtues, and true friendship.',
    whyAuthorWroteIt:
      'To create an actionable guide to character formation and civic life—recognizing that ethics cannot carry mathematical precision, yet still demands disciplined discernment.',
    centralArgument:
      'Virtue is neither innate perfection nor cold rule-obedience; it is an excellence of character formed through habit, finding the wise "Golden Mean" relative to context through practical judgment.',
    majorThemes: [
      'Eudaimonia (Human Flourishing as Active Excellence)',
      'Virtue as the Golden Mean Between Excess and Deficiency',
      'Phronēsis (Practical Wisdom)',
      'Three Kinds of Friendship (Utility, Pleasure, Character)',
    ],
    keyConclusions: [
      'We become just by doing just acts—character is shaped by repeated practice.',
      'Good fortune and supportive community matter alongside individual effort.',
    ],
    influenceAndLegacy:
      'Shaped medieval Islamic philosophy (Ibn Rushd, Al-Fārābī), Thomas Aquinas, and contemporary virtue ethics (Alasdair MacIntyre, Martha Nussbaum).',
    copyrightNotice: 'Public-domain classic (W. D. Ross / Rackham editions linked below).',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/8438',
    publicDomainReadLabel: 'Read Public Domain Edition on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL15262739W/Nicomachean_Ethics',
    chapters: [
      {
        id: 'ne-ch-2',
        chapterNumber: 2,
        title: 'Book II: Character Virtue & The Golden Mean',
        subtitle: 'Habituation & Moral Balance',
        readingLevel: 'Beginner',
        estimatedMinutes: 7,
        coreQuestion: 'How do habits turn abstract values into reliable moral character?',
        simplifiedSummary:
          'Just as musicians learn by playing an instrument, people build courage, generosity, or honesty through consistent everyday choices—aiming between reckless excess and timid deficiency.',
        excerptOrContext:
          'In Book II (1103a–1109b), Aristotle distinguishes intellectual virtue (taught by instruction) from character virtue (ethikē, formed by habit / ethos) and maps virtues as rational means.',
        authorClaimSummary:
          'Author’s Claim: Virtue is a settled state of choice (hexis) guided by practical reason between two symmetrical vices—too little and too much.',
        commentarySummary:
          'Studio Commentary: The "Golden Mean" is NOT arithmetic mediocrity (50% honest); it is hitting the exact right intensity, timing, and motive for the situation.',
        keyTakeaways: [
          'Courage sits between cowardice (deficiency) and rashness (excess).',
          'Generosity sits between stinginess and wasteful prodigality.',
        ],
        diagram: {
          kind: 'comparison',
          title: 'Aristotle’s Virtue Triad (Book II)',
          caption: 'Click any column to see how excellence balances deficiency and excess.',
          nodes: [
            { id: 'def', label: 'Deficiency (Too Little)', role: 'Vice', detail: 'e.g., Cowardice or Stinginess — shrinking away from what the moment asks.' },
            { id: 'mean', label: 'The Mean (Virtue)', role: 'Excellence', detail: 'e.g., Courage or Generosity — right action, at the right time, for the right reason.' },
            { id: 'exc', label: 'Excess (Too Much)', role: 'Vice', detail: 'e.g., Rashness or Wastefulness — reckless overreaction lacking discernment.' },
          ],
          edges: [
            { from: 'def', to: 'mean', label: 'overcome toward' },
            { from: 'exc', to: 'mean', label: 'tempered toward' },
          ],
        },
        slides: [
          {
            id: 'ne-ch2-s1',
            slideNumber: 1,
            kind: 'main_idea',
            title: 'Book II: Habituation & The Golden Mean',
            subtitle: 'Nicomachean Ethics · 1103a–1107a',
            headline: 'Character Is Built Like Craftsmanship',
            explanatoryCommentary:
              'Aristotle rejects the idea that knowing a rule automatically makes us virtuous; emotional balance requires practice.',
            bulletPoints: [
              'Virtue is contextual—courage looks different for a firefighter than a diplomat.',
              'Pleasure and pain act as diagnostic signals of what our habits love.',
            ],
            diagram: {
              kind: 'comparison',
              title: 'Aristotle’s Virtue Triad (Book II)',
              caption: 'Click any node to examine Aristotle’s structure of moral balance.',
              nodes: [
                { id: 'def', label: 'Deficiency (Too Little)', role: 'Vice', detail: 'e.g., Cowardice or Stinginess — shrinking away from what the moment asks.' },
                { id: 'mean', label: 'The Mean (Virtue)', role: 'Excellence', detail: 'e.g., Courage or Generosity — right action, at the right time, for the right reason.' },
                { id: 'exc', label: 'Excess (Too Much)', role: 'Vice', detail: 'e.g., Rashness or Wastefulness — reckless overreaction lacking discernment.' },
              ],
              edges: [
                { from: 'def', to: 'mean', label: 'overcome toward' },
                { from: 'exc', to: 'mean', label: 'tempered toward' },
              ],
            },
            quiz: {
              id: 'ne-ch2-q1',
              prompt: 'In Aristotle’s ethics, is the "Golden Mean" the exact midpoint for everyone in every situation?',
              options: [
                'No—it is relative to context and judged by practical wisdom (phronēsis), not mechanical arithmetic.',
                'Yes—it always means doing half of every action.',
                'No—virtue prefers extremes over balance.',
              ],
              correctIndex: 0,
              explanation:
                'Aristotle emphasizes in 1106b that the mean is relative to us, requiring situational discernment rather than a fixed numeric average.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'The Republic',
        author: 'Plato',
        slug: 'the-republic',
        reason: 'Platonic counterpart grounding justice in transcendent Forms.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Aristotle', slug: 'aristotle', relation: 'author' },
      { title: 'Ibn Rushd', slug: 'ibn-rushd', relation: 'medieval commentator' },
    ],
    externalResources: [
      {
        id: 'ne-gutenberg',
        category: 'book',
        title: 'The Nicomachean Ethics — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/8438',
        sourceName: 'Project Gutenberg',
        description: 'Full public-domain text.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'relativity-the-special-and-general-theory',
    title: 'Relativity: The Special and General Theory',
    originalTitle: 'Über die spezielle und die allgemeine Relativitätstheorie',
    author: 'Albert Einstein',
    publicationYear: '1916',
    originalLanguage: 'German',
    traditionOrDiscipline: 'Theoretical Physics · Philosophy of Space & Time',
    readingLevel: 'Beginner',
    historicalContext:
      'Written by Albert Einstein in 1916 (first English edition 1920) specifically so general readers without advanced tensor calculus could grasp the revolution in space, time, and gravitation.',
    introduction:
      'Einstein walks step-by-step from classical Galilean mechanics through the constancy of the speed of light, showing why simultaneity is relative and how gravity emerges as spacetime curvature.',
    whyAuthorWroteIt:
      'To demystify special and general relativity for thoughtful non-specialists using transparent thought experiments—trains, lightning bolts, and accelerating elevators.',
    centralArgument:
      'Space and time are not a rigid cosmic stage independent of motion and mass-energy; measurements of duration and length depend on observer frames, and gravity is indistinguishable locally from acceleration—manifesting the geometry of spacetime.',
    majorThemes: [
      'Relativity of Simultaneity (Train-Embankment Experiment)',
      'Invariant Speed of Light & Time Dilation',
      'Equivalence Principle (Gravity & Acceleration)',
      'Spacetime Curvature & Cosmological Geometry',
    ],
    keyConclusions: [
      'No absolute universal "now" exists across separated observers in relative motion.',
      'Mass-energy shapes spacetime geometry, verified empirically by starlight bending and gravitational time dilation.',
    ],
    influenceAndLegacy:
      'Underpins GPS satellite timing correction, black hole astrophysics, gravitational wave detection (LIGO), and modern philosophy of time.',
    copyrightNotice:
      'Public-domain 1920 Robert W. Lawson translation available on Project Gutenberg.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/5001',
    publicDomainReadLabel: 'Read Full Text on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL14869214W/Relativity',
    chapters: [
      {
        id: 'rel-ch-1',
        chapterNumber: 1,
        title: 'Special Relativity: Simultaneity & Train Thought Experiment',
        subtitle: 'Part I (§§1–17)',
        readingLevel: 'Beginner',
        estimatedMinutes: 8,
        coreQuestion: 'If the speed of light is identical for every observer, how can two people disagree on whether events happened at the same time?',
        simplifiedSummary:
          'Using two lightning strikes and a moving train, Einstein demonstrates that two events simultaneous on an embankment cannot be simultaneous for a passenger moving toward one flash and away from the other.',
        excerptOrContext:
          'In §§7–12, Einstein reconciles the Principle of Relativity with Maxwell’s electrodynamics (constant c) by abandoning Newton’s assumption of absolute, universal time.',
        authorClaimSummary:
          'Scientific Principle: Both the laws of physics and the vacuum speed of light (c) are invariant across inertial frames, yielding Lorentz transformations, time dilation, and E = mc².',
        commentarySummary:
          'Studio Commentary: Crucially, relativity does NOT mean "everything is subjective"—spacetime intervals and light speed remain exact physical invariants.',
        keyTakeaways: [
          'Constant light speed forces simultaneity to become frame-dependent.',
          'Time dilation and length contraction follow mathematically from two simple postulates.',
        ],
        diagram: {
          kind: 'flowchart',
          title: 'From Two Postulates to Spacetime Geometry',
          caption: 'Click any node to trace Einstein’s logical chain in Part I.',
          nodes: [
            { id: 'p1', label: 'Postulate 1: Equivalence', role: 'Inertial Frames', detail: 'Physical laws take identical form in all unaccelerated frames.' },
            { id: 'p2', label: 'Postulate 2: Constant c', role: 'Light Speed', detail: 'Light travels at constant speed c regardless of source motion.' },
            { id: 'sim', label: 'Relative Simultaneity', role: 'Train Experiment', detail: 'Events simultaneous on the platform occur at different times on the train.' },
            { id: 'lorentz', label: 'Time Dilation & E=mc²', role: 'Consequences', detail: 'Moving clocks tick slower; mass and energy are interconvertible.' },
          ],
          edges: [
            { from: 'p1', to: 'sim', label: 'combined with c' },
            { from: 'p2', to: 'sim', label: 'forces' },
            { from: 'sim', to: 'lorentz', label: 'yields' },
          ],
        },
        slides: [
          {
            id: 'rel-ch1-s1',
            slideNumber: 1,
            kind: 'opening',
            title: 'Part I: The Train & Embankment Thought Experiment',
            subtitle: 'Special Relativity · §§8–9',
            headline: 'Why Two Observers Honestly Disagree About "At the Same Time"',
            explanatoryCommentary:
              'Einstein uses everyday train travel to overturn two centuries of Newtonian intuition without a single differential equation.',
            bulletPoints: [
              'Light moves at fixed speed c for both platform and passenger.',
              'Because the passenger moves toward the front flash, they encounter it earlier.',
            ],
          },
          {
            id: 'rel-ch1-s2',
            slideNumber: 2,
            kind: 'visual_diagram',
            title: 'Logical Architecture of Special Relativity',
            subtitle: 'Interactive Flowchart',
            headline: 'Trace How Two Postulates Transform Space & Time',
            explanatoryCommentary: 'Click any step to review its empirical meaning.',
            bulletPoints: [
              'GPS satellites must adjust atomic clocks for both special and general relativistic time shifts.',
            ],
            diagram: {
              kind: 'flowchart',
              title: 'From Two Postulates to Spacetime Geometry',
              caption: 'Click any node to inspect the deductive step.',
              nodes: [
                { id: 'p1', label: 'Postulate 1: Equivalence', role: 'Inertial Frames', detail: 'Physical laws take identical form in all unaccelerated frames.' },
                { id: 'p2', label: 'Postulate 2: Constant c', role: 'Light Speed', detail: 'Light travels at constant speed c regardless of source motion.' },
                { id: 'sim', label: 'Relative Simultaneity', role: 'Train Experiment', detail: 'Events simultaneous on the platform occur at different times on the train.' },
                { id: 'lorentz', label: 'Time Dilation & E=mc²', role: 'Consequences', detail: 'Moving clocks tick slower; mass and energy are interconvertible.' },
              ],
              edges: [
                { from: 'p1', to: 'sim', label: 'combined with c' },
                { from: 'p2', to: 'sim', label: 'forces' },
                { from: 'sim', to: 'lorentz', label: 'yields' },
              ],
            },
            quiz: {
              id: 'rel-ch1-q1',
              prompt: 'In Special Relativity, which physical quantity stays identical for all inertial observers?',
              options: [
                'The speed of light in vacuum (c) and the laws of physics.',
                'The elapsed clock time between two distant events.',
                'Absolute simultaneous "now" across the entire universe.',
              ],
              correctIndex: 0,
              explanation:
                'Clock rates and distances vary between moving frames precisely because c stays constant for every inertial observer.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'What Is Life?',
        author: 'Erwin Schrödinger',
        slug: 'what-is-life',
        reason: 'Companion scientist-authored classic bridging physics, biology, and philosophy of mind.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Albert Einstein', relation: 'author' },
      { title: 'Erwin Schrödinger', slug: 'erwin-schrodinger', relation: 'quantum physics peer' },
    ],
    externalResources: [
      {
        id: 'rel-gutenberg',
        category: 'book',
        title: 'Relativity: The Special and General Theory — Project Gutenberg',
        url: 'https://www.gutenberg.org/ebooks/5001',
        sourceName: 'Project Gutenberg',
        description: 'Authorized public-domain English translation by Robert W. Lawson.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'what-is-life',
    title: 'What Is Life?',
    originalTitle: 'What Is Life? The Physical Aspect of the Living Cell',
    author: 'Erwin Schrödinger',
    authorSlug: 'erwin-schrodinger',
    publicationYear: '1944',
    originalLanguage: 'English',
    traditionOrDiscipline: 'Biophysics · Philosophy of Mind & Vedānta Dialogue',
    readingLevel: 'Intermediate',
    historicalContext:
      'Delivered as Trinity College Dublin lectures in 1943 and published in 1944, inspiring Watson, Crick, and Wilkins in discovering the structure of DNA.',
    introduction:
      'Nobel physicist Erwin Schrödinger asks how physical and chemical laws explain heredity inside tiny biological cells—predicting an "aperiodic crystal" genetic code—before closing with an epilogue engaging Upaniṣadic non-duality.',
    whyAuthorWroteIt:
      'To bridge physics and biology at a time when neither field knew how genetic stability survived thermal noise across generations.',
    centralArgument:
      'Living organisms persist by feeding on "negative entropy" (free energy/order) and storing hereditary blueprints in a stable quantum-molecular "aperiodic crystal"—while consciousness raises questions not exhausted by purely mechanical parts.',
    majorThemes: [
      'Why Atoms Are Small vs. Large-Scale Statistical Order',
      'The Aperiodic Crystal (Prefiguring DNA)',
      'Order From Order & Negative Entropy',
      'Epilogue: Determinism, Free Will & Non-Dual Consciousness',
    ],
    keyConclusions: [
      'Biological heredity relies on quantum-stable molecular coding rather than classical statistical averages.',
      'Schrödinger’s Epilogue draws cautiously on Vedānta to frame the unity of conscious experience.',
    ],
    influenceAndLegacy:
      'Credited by Francis Crick and James Watson as a major catalyst for molecular biology.',
    copyrightNotice: 'Academic summary & conceptual diagrams only; links to library records.',
    openLibraryUrl: 'https://openlibrary.org/works/OL1798862W/What_Is_Life',
    chapters: [
      {
        id: 'wil-ch-1',
        chapterNumber: 1,
        title: 'The Aperiodic Crystal & Negative Entropy',
        subtitle: 'Chapters 4–6 & Epilogue',
        readingLevel: 'Intermediate',
        estimatedMinutes: 7,
        coreQuestion: 'How do living cells maintain intricate order in a universe governed by thermodynamic decay?',
        simplifiedSummary:
          'Instead of repeating like salt crystals, genetic molecules store huge information like a miniature code-script ("aperiodic crystal"), while organisms stay alive by importing structured energy.',
        excerptOrContext:
          'Schrödinger contrasts statistical thermodynamics (√N fluctuations) with quantum molecular jumps in chromosomes (delbrück model), then turns in the Epilogue to the puzzle of conscious unity.',
        authorClaimSummary:
          'Scientific Hypothesis (1944): Hereditary persistence requires a covalently bonded "aperiodic solid" encoding an organism’s developmental plan.',
        commentarySummary:
          'Historical Note: Confirmed nine years later (1953) by the discovery of DNA’s double-helix sequence; note that "negative entropy" means free-energy import, not violating the Second Law.',
        keyTakeaways: [
          'Predicted information-bearing molecular structures prior to DNA’s discovery.',
          'Showed living cells obey physics while revealing new organizational principles.',
        ],
        diagram: {
          kind: 'mindmap',
          title: 'Core Ideas in Schrödinger’s What Is Life?',
          caption: 'Click any node to inspect its scientific and philosophical connection.',
          nodes: [
            { id: 'order', label: 'Aperiodic Crystal', role: 'Information Storage', detail: 'Stable quantum bonds preserve hereditary code across generations.' },
            { id: 'neg', label: 'Negative Entropy', role: 'Thermodynamics', detail: 'Metabolism exports entropy by consuming structured free energy.' },
            { id: 'dna', label: '1953 DNA Discovery', role: 'Empirical Confirmation', detail: 'Watson & Crick cited Schrödinger’s molecular code insight.' },
            { id: 'mind', label: 'Consciousness Epilogue', role: 'Philosophical Horizon', detail: 'Reflects on subject-object unity alongside Upaniṣadic insight.' },
          ],
          edges: [
            { from: 'order', to: 'dna', label: 'anticipated' },
            { from: 'neg', to: 'order', label: 'sustains' },
            { from: 'order', to: 'mind', label: 'contrasts with' },
          ],
        },
        slides: [
          {
            id: 'wil-ch1-s1',
            slideNumber: 1,
            kind: 'deep_argument',
            title: 'From Quantum Stability to Molecular Biology',
            subtitle: 'What Is Life? (1944)',
            headline: 'Predicting the Molecular Code Script Before DNA',
            authorClaim:
              'Schrödinger reasoned that classical physics alone cannot explain why a single gene remains stable across centuries despite thermal agitation.',
            explanatoryCommentary:
              'This cross-disciplinary leap demonstrates why reading across physics, biology, and philosophy generates breakthrough questions.',
            bulletPoints: [
              'Periodic crystal = uniform repetition (e.g., quartz).',
              'Aperiodic crystal = information-rich sequence (prefiguring DNA base pairs).',
            ],
            diagram: {
              kind: 'mindmap',
              title: 'Core Ideas in Schrödinger’s What Is Life?',
              caption: 'Click any concept node to inspect details.',
              nodes: [
                { id: 'order', label: 'Aperiodic Crystal', role: 'Information Storage', detail: 'Stable quantum bonds preserve hereditary code across generations.' },
                { id: 'neg', label: 'Negative Entropy', role: 'Thermodynamics', detail: 'Metabolism exports entropy by consuming structured free energy.' },
                { id: 'dna', label: '1953 DNA Discovery', role: 'Empirical Confirmation', detail: 'Watson & Crick cited Schrödinger’s molecular code insight.' },
                { id: 'mind', label: 'Consciousness Epilogue', role: 'Philosophical Horizon', detail: 'Reflects on subject-object unity alongside Upaniṣadic insight.' },
              ],
              edges: [
                { from: 'order', to: 'dna', label: 'anticipated' },
                { from: 'neg', to: 'order', label: 'sustains' },
                { from: 'order', to: 'mind', label: 'contrasts with' },
              ],
            },
            quiz: {
              id: 'wil-ch1-q1',
              prompt: 'What did Schrödinger mean by calling a chromosome an "aperiodic crystal"?',
              options: [
                'A stable molecular structure whose non-repeating arrangement can encode complex hereditary information.',
                'A crystal made purely of water ice.',
                'An immaterial soul outside physics.',
              ],
              correctIndex: 0,
              explanation:
                'Unlike repeating crystals, an aperiodic polymer encodes dense biological instructions while retaining quantum bond stability.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Relativity: The Special and General Theory',
        author: 'Albert Einstein',
        slug: 'relativity-the-special-and-general-theory',
        reason: 'Parallel accessible physics exposition from Einstein.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Erwin Schrödinger', slug: 'erwin-schrodinger', relation: 'author' },
      { title: 'Advaita Vedānta', slug: 'advaita-vedanta', relation: 'epilogue dialogue' },
    ],
    externalResources: [
      {
        id: 'wil-ol',
        category: 'book',
        title: 'What Is Life? — Open Library Record',
        url: 'https://openlibrary.org/works/OL1798862W/What_Is_Life',
        sourceName: 'Open Library',
        description: 'Bibliographic editions and library borrow access.',
        level: 'Intermediate',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'tao-te-ching',
    title: 'Tao Te Ching (Dàodéjīng)',
    originalTitle: '道德經',
    author: 'Attributed to Lǎozǐ (Laozi)',
    authorSlug: 'laozi',
    publicationYear: 'c. 4th century BCE',
    originalLanguage: 'Classical Chinese',
    traditionOrDiscipline: 'Daoism · Philosophy of Nature & Governance',
    readingLevel: 'Beginner',
    historicalContext:
      'Compiled during China’s Warring States period (with earliest bamboo slips from Guodian c. 300 BCE), offering an ecological and non-coercive alternative to rigid Legalism.',
    introduction:
      'Across 81 brief poetic chapters, the Tao Te Ching explores harmony with the Way (Dao) through effortless responsiveness (wu-wei), humility like water, and restraint of artificial excess.',
    whyAuthorWroteIt:
      'Tradition holds it was composed at the western pass to distill how rulers and individuals thrive without violent coercion or boastful pride.',
    centralArgument:
      'Reality flows best when we align with underlying rhythms rather than forcing rigid control; yielding strength—like water wearing down stone—outlasts brittle aggression.',
    majorThemes: [
      'The Unnameable Dao & Paradoxical Language',
      'Wu-Wei (Effortless, Non-Coercive Action)',
      'Water Metaphor & Yielding Strength',
      'Simplicity (Pǔ — the Uncarved Block)',
    ],
    keyConclusions: [
      'Over-governing and artificial excess breed resistance; wise restraint nurtures spontaneous order.',
    ],
    influenceAndLegacy:
      'Core fountainhead of philosophical Daoism, Chan/Zen Buddhism, East Asian landscape painting, and systems ecology.',
    copyrightNotice: 'Classical public-domain source; James Legge / Wikisource translations linked.',
    publicDomainReadUrl: 'https://www.gutenberg.org/ebooks/216',
    publicDomainReadLabel: 'Read Public Domain Translation on Project Gutenberg',
    openLibraryUrl: 'https://openlibrary.org/works/OL15145218W/Tao_Te_Ching',
    chapters: [
      {
        id: 'ttc-ch-1',
        chapterNumber: 1,
        title: 'Chapters 1–8: The Way & Water’s Strength',
        subtitle: 'Dao & Wu-Wei Foundations',
        readingLevel: 'Beginner',
        estimatedMinutes: 6,
        coreQuestion: 'How can weakness or yielding (like water) prove stronger than rigid force?',
        simplifiedSummary:
          'Chapter 1 warns that labels never exhaust living reality, while Chapter 8 compares highest excellence to water—nourishing everything effortlessly and resting in humble low places.',
        excerptOrContext:
          'Opening lines (Dao ke dao, fei chang dao) set epistemic humility: names map conventions, while wu-wei models responsive skill rather than passivity.',
        authorClaimSummary:
          'Textual Teaching: Aligning action with natural grain accomplishes lasting work with minimal friction or strife.',
        commentarySummary:
          'Studio Commentary: Wu-wei does not mean doing nothing; it mirrors skilled flow—like a master swimmer moving with the river’s current.',
        keyTakeaways: [
          'Distinguishes spoken labels from lived reality (Ch. 1).',
          'Water benefits all things without competing (Ch. 8).',
        ],
        diagram: {
          kind: 'mindmap',
          title: 'Core Patterns in Chapters 1–8',
          caption: 'Click any concept node to examine its classical metaphor.',
          nodes: [
            { id: 'dao', label: 'Unnameable Dao (Ch. 1)', role: 'Source', detail: 'Living generative process exceeding fixed definitions.' },
            { id: 'wuwei', label: 'Wu-Wei (Ch. 2–3)', role: 'Action Mode', detail: 'Skillful, unforced responsiveness without egoic strain.' },
            { id: 'water', label: 'Like Water (Ch. 8)', role: 'Metaphor', detail: 'Settles low, nourishes all, overcomes hard stone gently.' },
          ],
          edges: [
            { from: 'dao', to: 'wuwei', label: 'expressed through' },
            { from: 'wuwei', to: 'water', label: 'illustrated by' },
          ],
        },
        slides: [
          {
            id: 'ttc-ch1-s1',
            slideNumber: 1,
            kind: 'main_idea',
            title: 'The Way That Can Be Spoken & Water’s Wisdom',
            subtitle: 'Tao Te Ching · Chapters 1 & 8',
            headline: 'Responsive Flow Over Rigid Force',
            explanatoryCommentary:
              'Notice how paradoxical aphorisms invite direct observation rather than scholastic rigidity.',
            bulletPoints: [
              'Emptiness in a bowl or wheel hub makes it useful (Ch. 11).',
              'Restraint in leadership lets communities flourish naturally.',
            ],
            diagram: {
              kind: 'mindmap',
              title: 'Core Patterns in Chapters 1–8',
              caption: 'Click any node to explore its meaning.',
              nodes: [
                { id: 'dao', label: 'Unnameable Dao (Ch. 1)', role: 'Source', detail: 'Living generative process exceeding fixed definitions.' },
                { id: 'wuwei', label: 'Wu-Wei (Ch. 2–3)', role: 'Action Mode', detail: 'Skillful, unforced responsiveness without egoic strain.' },
                { id: 'water', label: 'Like Water (Ch. 8)', role: 'Metaphor', detail: 'Settles low, nourishes all, overcomes hard stone gently.' },
              ],
              edges: [
                { from: 'dao', to: 'wuwei', label: 'expressed through' },
                { from: 'wuwei', to: 'water', label: 'illustrated by' },
              ],
            },
            quiz: {
              id: 'ttc-ch1-q1',
              prompt: 'What does "wu-wei" represent in the Tao Te Ching?',
              options: [
                'Skillful, non-coercive responsiveness attuned to natural patterns.',
                'Total physical paralysis and refusal to act.',
                'Strict bureaucratic enforcement.',
              ],
              correctIndex: 0,
              explanation:
                'Wu-wei means acting without artificial strain or ego-forcing, often illustrated by water’s effortless flow.',
            },
          },
        ],
      },
    ],
    relatedBooks: [],
    connectedThinkersAndTheories: [
      { title: 'Lǎozǐ (Laozi)', slug: 'laozi', relation: 'attributed author' },
      { title: 'Dōgen', slug: 'dogen', relation: 'East Asian dialogue' },
    ],
    externalResources: [
      {
        id: 'ttc-gutenberg',
        category: 'book',
        title: 'Tao Te Ching — Project Gutenberg (James Legge)',
        url: 'https://www.gutenberg.org/ebooks/216',
        sourceName: 'Project Gutenberg',
        description: 'Classic public-domain English translation.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
  {
    slug: 'isha-upanishad',
    title: 'Īśā Upaniṣad',
    originalTitle: 'ईशावास्योपनिषद्',
    author: 'Vedic / Upaniṣadic Tradition (Śukla Yajurveda)',
    publicationYear: 'c. 6th–4th century BCE',
    originalLanguage: 'Sanskrit',
    traditionOrDiscipline: 'Indian Philosophy · Vedānta',
    readingLevel: 'Beginner',
    historicalContext:
      'Eighteen concise mantras closing the Vājasaneyī Saṁhitā of the White Yajurveda, serving as the opening Upaniṣad of classical canons.',
    introduction:
      'In just eighteen verses, the Īśā Upaniṣad reconciles contemplative unity ( seeing the Self in all beings) with active life (living a full hundred years through unattached work).',
    whyAuthorWroteIt:
      'To heal any false split between spiritual realization and engaged worldly action.',
    centralArgument:
      'When every mutable phenomenon is seen as pervaded by the undivided Reality (Īśā), greed dissolves into stewardship—allowing full engagement in life without delusion or isolation.',
    majorThemes: [
      'Renounce Greed While Enjoying Life (Mantra 1)',
      'Action Without Binding (Mantra 2)',
      'Seeing All Beings in the Self (Mantras 6–7)',
      'Balancing Knowledge and Practical Action (Mantras 9–14)',
    ],
    keyConclusions: [
      'Non-dual awareness dissolves fear and hatred toward others (Mantra 6).',
    ],
    influenceAndLegacy:
      'Revered by Mahatma Gandhi as encapsulating the essence of all Upaniṣads; commented on by Ādi Śaṅkara and Sri Aurobindo.',
    copyrightNotice: 'Classical Sanskrit primary verses; public-domain translations linked.',
    publicDomainReadUrl: 'https://www.sacred-texts.com/hin/sbe01/sbe01172.htm',
    publicDomainReadLabel: 'Read Max Müller Translation (Sacred-Texts)',
    openLibraryUrl: 'https://openlibrary.org/search?q=Isha+Upanishad',
    chapters: [
      {
        id: 'isha-ch-1',
        chapterNumber: 1,
        title: 'Mantras 1–8: Stewardship & Non-Dual Vision',
        subtitle: 'Core Teaching of Unity',
        readingLevel: 'Beginner',
        estimatedMinutes: 6,
        coreQuestion: 'How does seeing unity across all beings change how we treat possessions and people?',
        simplifiedSummary:
          'Mantra 1 opens with a paradox: enjoy life deeply by relinquishing possessive greed ("whose wealth is it?"). Mantra 6 adds that seeing all beings in the Self removes hatred.',
        excerptOrContext:
          'Mantras 1–8 articulate both engaged longevity (100 years of ethical action) and contemplative insight into the paradoxical stillness-and-swiftness of the Ātman.',
        authorClaimSummary:
          'Textual Teaching (Mantras 1 & 6): Possessiveness breeds fear; seeing shared presence in every creature ends contempt and delusion.',
        commentarySummary:
          'Tradition & Commentary: Śaṅkara reads Mantras 1–2 as addressing two distinct stages (renunciation vs. action), whereas modern interpreters like Gandhi saw them as unified ethical stewardship.',
        keyTakeaways: [
          'Tena tyaktena bhuñjīthāḥ: enjoy through non-possessive stewardship.',
          'Compassion flows directly from recognizing shared reality (Mantra 6).',
        ],
        diagram: {
          kind: 'mindmap',
          title: 'Key Pillars of the Īśā Upaniṣad',
          caption: 'Click any mantra pillar to inspect its teaching.',
          nodes: [
            { id: 'm1', label: 'Mantra 1: Stewardship', role: 'Ethics', detail: 'Enjoy life without coveting—recognizing everything belongs to the whole.' },
            { id: 'm2', label: 'Mantra 2: Engaged Life', role: 'Action', detail: 'Live a full hundred years performing work without egoic stain.' },
            { id: 'm6', label: 'Mantra 6: Non-Hatred', role: 'Insight', detail: 'One who sees all beings in the Self shrinks away from none.' },
          ],
          edges: [
            { from: 'm1', to: 'm2', label: 'grounds' },
            { from: 'm6', to: 'm1', label: 'illuminates' },
          ],
        },
        slides: [
          {
            id: 'isha-ch1-s1',
            slideNumber: 1,
            kind: 'main_idea',
            title: 'Mantras 1–7: Unity in the Midst of Action',
            subtitle: 'Īśā Upaniṣad',
            headline: 'Enjoying the World Without Possessive Fear',
            explanatoryCommentary:
              'Unlike ascetic traditions that condemn earthly life, Mantra 2 welcomes a full century of active living—when anchored in clarity.',
            bulletPoints: [
              'Stewardship replaces grasping.',
              'Seeing shared awareness ends hostility.',
            ],
            diagram: {
              kind: 'mindmap',
              title: 'Key Pillars of the Īśā Upaniṣad',
              caption: 'Click any node to read its mantra context.',
              nodes: [
                { id: 'm1', label: 'Mantra 1: Stewardship', role: 'Ethics', detail: 'Enjoy life without coveting—recognizing everything belongs to the whole.' },
                { id: 'm2', label: 'Mantra 2: Engaged Life', role: 'Action', detail: 'Live a full hundred years performing work without egoic stain.' },
                { id: 'm6', label: 'Mantra 6: Non-Hatred', role: 'Insight', detail: 'One who sees all beings in the Self shrinks away from none.' },
              ],
              edges: [
                { from: 'm1', to: 'm2', label: 'grounds' },
                { from: 'm6', to: 'm1', label: 'illuminates' },
              ],
            },
            quiz: {
              id: 'isha-ch1-q1',
              prompt: 'What does Mantra 6 of the Īśā Upaniṣad say happens to one who sees all beings in the Self?',
              options: [
                'They feel no hatred or shrinking contempt toward any being.',
                'They withdraw forever from all moral responsibility.',
                'They assert superiority over other traditions.',
              ],
              correctIndex: 0,
              explanation:
                'Mantra 6 directly links non-dual awareness with the elimination of hostility and alienation.',
            },
          },
        ],
      },
    ],
    relatedBooks: [
      {
        title: 'Bhagavad Gītā',
        author: 'Attributed to Vyāsa (Mahābhārata Tradition)',
        slug: 'bhagavad-gita',
        reason: 'Expands the synthesis of action and non-attachment.',
      },
    ],
    connectedThinkersAndTheories: [
      { title: 'Ādi Śaṅkara', slug: 'adi-shankara', relation: 'classic commentator' },
      { title: 'Advaita Vedānta', slug: 'advaita-vedanta', relation: 'tradition' },
    ],
    externalResources: [
      {
        id: 'isha-sacred',
        category: 'book',
        title: 'Īśā Upaniṣad — Sacred Texts (Max Müller)',
        url: 'https://www.sacred-texts.com/hin/sbe01/sbe01172.htm',
        sourceName: 'Sacred Texts',
        description: 'Public-domain English translation.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
    ],
    visualArchive: [],
    mode: 'curated-studio',
    generatedAt: '2026-10-25T00:00:00.000Z',
  },
];

export function toBookSummaryCard(book: BookOverviewRecord): BookSummaryCard {
  return {
    slug: book.slug,
    title: book.title,
    originalTitle: book.originalTitle,
    author: book.author,
    authorSlug: book.authorSlug,
    publicationYear: book.publicationYear,
    traditionOrDiscipline: book.traditionOrDiscipline,
    readingLevel: book.readingLevel,
    coverUrl: book.coverUrl,
    summary: book.introduction,
    chaptersCount: book.chapters.length,
    sourceLabel: 'Curated Book Studio',
    openLibraryWorkUrl: book.openLibraryUrl,
  };
}
