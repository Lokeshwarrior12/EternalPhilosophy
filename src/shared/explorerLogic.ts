import type {
  ConceptualDiagramEdge,
  ConceptualDiagramNode,
  ExplainVariant,
  ExplorerDepth,
  ExternalResourceItem,
  GoogleSearchBundle,
  KnowledgeObject,
  Quote,
  Relationship,
  TopicExplorationPayload,
} from './types';
import { searchKnowledgeObjects } from './logic';
import { EXTENDED_THINKER_ARCHIVES } from '../data/thinkerProfiles';

const PRIVATE_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localhost$/i,
  /^0\.0\.0\.0$/,
];

function isPrivateIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;

  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIpv6(host: string): boolean {
  const clean = host.replace(/^\[|\]$/g, '').toLowerCase();
  if (!clean.includes(':')) return false;
  if (clean === '::1' || clean === '::') return true;
  if (clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) {
    return true;
  }
  if (clean.startsWith('::ffff:')) {
    const mapped = clean.slice(7);
    return isPrivateIpv4(mapped);
  }
  return false;
}

export function isSafePublicHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.trim().toLowerCase();
    if (!host) return false;
    if (PRIVATE_HOSTNAME_PATTERNS.some((re) => re.test(host))) return false;
    if (isPrivateIpv4(host)) return false;
    if (isPrivateIpv6(host)) return false;
    return true;
  } catch {
    return false;
  }
}

export function sanitizeUrlOrFallback(rawUrl: string): string | null {
  return isSafePublicHttpUrl(rawUrl) ? rawUrl.trim() : null;
}

export function buildGoogleSearchBundle(topic: string): GoogleSearchBundle {
  const clean = topic.trim() || 'Philosophy';
  const q = encodeURIComponent(clean);
  return {
    primaryQuery: clean,
    primaryUrl: `https://www.google.com/search?q=${q}`,
    variations: [
      {
        label: 'Beginner Explanations',
        query: `${clean} simple explanation overview`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`${clean} simple explanation overview`)}`,
        intent: 'beginner',
      },
      {
        label: 'Advanced Research',
        query: `${clean} Stanford Encyclopedia OR peer reviewed journal`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`${clean} Stanford Encyclopedia OR peer reviewed journal`)}`,
        intent: 'advanced',
      },
      {
        label: 'Historical Background',
        query: `${clean} historical origin development primary sources`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`${clean} historical origin development primary sources`)}`,
        intent: 'history',
      },
      {
        label: 'Scholarly Interpretations',
        query: `${clean} scholarly debate contemporary interpretation`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`${clean} scholarly debate contemporary interpretation`)}`,
        intent: 'scholarly',
      },
    ],
  };
}

export function buildYouTubeSearchFallback(
  topic: string,
  level: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner'
): ExternalResourceItem {
  const clean = topic.trim();
  const suffix =
    level === 'Advanced'
      ? 'university lecture philosophy'
      : level === 'Intermediate'
        ? 'academic lecture explained'
        : 'explained clearly introduction';
  const query = `${clean} ${suffix}`;
  return {
    id: `yt-search-${level.toLowerCase()}`,
    category: 'youtube',
    title: `YouTube Search: ${clean} (${level} Lectures & Explanations)`,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    sourceName: 'YouTube Search',
    channelName: 'University & Educational Channels Query',
    description: `Search curated ${level.toLowerCase()} lectures, documentaries, and visual explainers on "${clean}".`,
    level,
    verificationStatus: 'search_fallback',
    verificationNote: 'Direct search link (only verified live video IDs are displayed as direct video cards).',
  };
}

const CANONICAL_SEP_MAP: Record<string, { url: string; title: string }> = {
  'advaita-vedanta': {
    url: 'https://plato.stanford.edu/entries/shankara/',
    title: 'Shankara & Advaita Vedanta — Stanford Encyclopedia of Philosophy',
  },
  'adi-shankara': {
    url: 'https://plato.stanford.edu/entries/shankara/',
    title: 'Shankara — Stanford Encyclopedia of Philosophy',
  },
  'friedrich-nietzsche': {
    url: 'https://plato.stanford.edu/entries/nietzsche/',
    title: 'Friedrich Nietzsche — Stanford Encyclopedia of Philosophy',
  },
  consciousness: {
    url: 'https://plato.stanford.edu/entries/consciousness/',
    title: 'Consciousness — Stanford Encyclopedia of Philosophy',
  },
  panpsychism: {
    url: 'https://plato.stanford.edu/entries/panpsychism/',
    title: 'Panpsychism — Stanford Encyclopedia of Philosophy',
  },
  'immanuel-kant': {
    url: 'https://plato.stanford.edu/entries/kant/',
    title: 'Immanuel Kant — Stanford Encyclopedia of Philosophy',
  },
  socrates: {
    url: 'https://plato.stanford.edu/entries/socrates/',
    title: 'Socrates — Stanford Encyclopedia of Philosophy',
  },
  aristotle: {
    url: 'https://plato.stanford.edu/entries/aristotle/',
    title: 'Aristotle — Stanford Encyclopedia of Philosophy',
  },
  plato: {
    url: 'https://plato.stanford.edu/entries/plato/',
    title: 'Plato — Stanford Encyclopedia of Philosophy',
  },
  'baruch-spinoza': {
    url: 'https://plato.stanford.edu/entries/spinoza/',
    title: 'Baruch Spinoza — Stanford Encyclopedia of Philosophy',
  },
  'arthur-schopenhauer': {
    url: 'https://plato.stanford.edu/entries/schopenhauer/',
    title: 'Arthur Schopenhauer — Stanford Encyclopedia of Philosophy',
  },
  'soren-kierkegaard': {
    url: 'https://plato.stanford.edu/entries/kierkegaard/',
    title: 'Søren Kierkegaard — Stanford Encyclopedia of Philosophy',
  },
  'martin-heidegger': {
    url: 'https://plato.stanford.edu/entries/heidegger/',
    title: 'Martin Heidegger — Stanford Encyclopedia of Philosophy',
  },
  'michel-foucault': {
    url: 'https://plato.stanford.edu/entries/foucault/',
    title: 'Michel Foucault — Stanford Encyclopedia of Philosophy',
  },
  confucius: {
    url: 'https://plato.stanford.edu/entries/confucius/',
    title: 'Confucius — Stanford Encyclopedia of Philosophy',
  },
  laozi: {
    url: 'https://plato.stanford.edu/entries/laozi/',
    title: 'Laozi — Stanford Encyclopedia of Philosophy',
  },
  dogen: {
    url: 'https://plato.stanford.edu/entries/dogen/',
    title: 'Eihei Dōgen — Stanford Encyclopedia of Philosophy',
  },
  ramanuja: {
    url: 'https://plato.stanford.edu/entries/ramanuja/',
    title: 'Rāmānuja — Stanford Encyclopedia of Philosophy',
  },
  madhvacharya: {
    url: 'https://plato.stanford.edu/entries/madhva/',
    title: 'Madhva — Stanford Encyclopedia of Philosophy',
  },
  'al-ghazali': {
    url: 'https://plato.stanford.edu/entries/al-ghazali/',
    title: 'Al-Ghazali — Stanford Encyclopedia of Philosophy',
  },
  'ibn-rushd': {
    url: 'https://plato.stanford.edu/entries/ibn-rushd/',
    title: 'Ibn Rushd (Averroes) — Stanford Encyclopedia of Philosophy',
  },
  nagarjuna: {
    url: 'https://plato.stanford.edu/entries/nagarjuna/',
    title: 'Nāgārjuna — Stanford Encyclopedia of Philosophy',
  },
  stoicism: {
    url: 'https://plato.stanford.edu/entries/stoicism/',
    title: 'Stoicism — Stanford Encyclopedia of Philosophy',
  },
};

export function buildAuthoritativeResourceSeeds(
  topic: string,
  slug?: string,
  objectType?: string
): ExternalResourceItem[] {
  const clean = topic.trim() || 'Philosophy';
  const q = encodeURIComponent(clean);
  const items: ExternalResourceItem[] = [];

  // Curated thinker primary links when available
  if (slug && EXTENDED_THINKER_ARCHIVES[slug]) {
    items.push(...EXTENDED_THINKER_ARCHIVES[slug].verifiedPrimaryLinks);
  }

  // Canonical SEP direct entry if known
  if (slug && CANONICAL_SEP_MAP[slug]) {
    const sep = CANONICAL_SEP_MAP[slug];
    if (!items.some((i) => i.url === sep.url)) {
      items.push({
        id: `seed-sep-${slug}`,
        category: 'webpage',
        title: sep.title,
        url: sep.url,
        sourceName: 'Stanford Encyclopedia of Philosophy',
        description: `Peer-reviewed academic reference article on ${clean}.`,
        level: 'Advanced',
        verificationStatus: 'reference_verified',
      });
    }
  }

  // Search-backed reputable webpages
  items.push(
    {
      id: 'seed-sep-search',
      category: 'webpage',
      title: `Stanford Encyclopedia of Philosophy: "${clean}"`,
      url: `https://plato.stanford.edu/search/searcher.py?query=${q}`,
      sourceName: 'Stanford Encyclopedia of Philosophy',
      description: 'Search peer-reviewed philosophy encyclopedia articles and cross-references.',
      level: 'Advanced',
      verificationStatus: 'search_fallback',
    },
    {
      id: 'seed-iep-search',
      category: 'webpage',
      title: `Internet Encyclopedia of Philosophy: "${clean}"`,
      url: `https://iep.utm.edu/?s=${q}`,
      sourceName: 'Internet Encyclopedia of Philosophy',
      description: 'Accessible yet scholarly peer-reviewed introductions.',
      level: 'Intermediate',
      verificationStatus: 'search_fallback',
    },
    {
      id: 'seed-britannica-search',
      category: 'webpage',
      title: `Encyclopædia Britannica: "${clean}"`,
      url: `https://www.britannica.com/search?query=${q}`,
      sourceName: 'Encyclopædia Britannica',
      description: 'Clear historical and introductory encyclopedia background.',
      level: 'Beginner',
      verificationStatus: 'search_fallback',
    }
  );

  // Books & Primary Sources search links
  items.push(
    {
      id: 'seed-gutenberg-books',
      category: 'book',
      title: `Project Gutenberg Public-Domain Works: "${clean}"`,
      url: `https://www.gutenberg.org/ebooks/search/?query=${q}`,
      sourceName: 'Project Gutenberg',
      description: 'Legitimate free public-domain primary texts and classic translations.',
      whyWorthReading: 'Allows direct reading of foundational primary texts without abridgement.',
      level: 'Intermediate',
      isPrimarySource: true,
      verificationStatus: 'search_fallback',
    },
    {
      id: 'seed-archive-books',
      category: 'book',
      title: `Internet Archive Open Library Texts: "${clean}"`,
      url: `https://archive.org/search?query=${q}&and[]=mediatype%3A%22texts%22`,
      sourceName: 'Internet Archive',
      description: 'Historical editions, scholarly monographs, and multilingual translations.',
      whyWorthReading: 'Rich archival coverage of comparative commentaries and historical editions.',
      level: 'Advanced',
      verificationStatus: 'search_fallback',
    }
  );

  // Academic & Research papers
  items.push({
    id: 'seed-google-scholar',
    category: 'academic',
    title: `Google Scholar Peer-Reviewed Papers: "${clean}"`,
    url: `https://scholar.google.com/scholar?q=${q}`,
    sourceName: 'Google Scholar',
    description: 'Academic journal articles, citations, and systematic reviews.',
    level: 'Research',
    verificationStatus: 'search_fallback',
  });

  const lower = `${clean} ${objectType ?? ''}`.toLowerCase();
  if (/conscious|brain|neuro|quantum|physics|bio|psych|mind|cog|theory|science|math/.test(lower)) {
    items.push(
      {
        id: 'seed-pubmed',
        category: 'academic',
        title: `PubMed Biomedical & Neuroscience Literature: "${clean}"`,
        url: `https://pubmed.ncbi.nlm.nih.gov/?term=${q}`,
        sourceName: 'PubMed (NIH / NLM)',
        description: 'Peer-reviewed empirical studies in neuroscience, psychology, and medicine.',
        level: 'Research',
        verificationStatus: 'search_fallback',
      },
      {
        id: 'seed-arxiv',
        category: 'academic',
        title: `arXiv Preprints (Physics, Math, Quantitative Mind): "${clean}"`,
        url: `https://arxiv.org/search/?query=${q}&searchtype=all`,
        sourceName: 'arXiv (Cornell University)',
        description: 'Open-access scientific preprints and mathematical formulations.',
        level: 'Research',
        verificationStatus: 'search_fallback',
      }
    );
  } else {
    items.push({
      id: 'seed-philpapers',
      category: 'academic',
      title: `PhilPapers Philosophy Research Index: "${clean}"`,
      url: `https://philpapers.org/s/${q}`,
      sourceName: 'PhilPapers',
      description: 'Comprehensive bibliographic archive of philosophical papers and monographs.',
      level: 'Research',
      verificationStatus: 'search_fallback',
    });
  }

  return items;
}

export function buildDeterministicTopicExploration(params: {
  topic: string;
  depth: ExplorerDepth;
  variant: ExplainVariant;
  matchedObject?: KnowledgeObject | null;
  related?: { edge: Relationship; object: KnowledgeObject }[];
  quotes?: Quote[];
  allObjects?: KnowledgeObject[];
  relationships?: Relationship[];
}): TopicExplorationPayload {
  const {
    topic,
    depth,
    variant,
    matchedObject,
    related = [],
    allObjects = [],
  } = params;

  const cleanTopic = matchedObject?.title ?? (topic.trim() || 'Philosophy & Inquiry');
  const objectType = matchedObject?.type ?? 'concept';

  const similarObjects = matchedObject
    ? related
        .filter((r) => r.edge.relationshipClass !== 'disagreement')
        .map((r) => ({
          title: r.object.title,
          relation: (r.edge.relationshipClass === 'influence' ? 'foundational' : 'complementary') as
            | 'similar'
            | 'opposing'
            | 'complementary'
            | 'foundational',
          summary: r.edge.justification,
          slug: r.object.slug,
        }))
    : searchKnowledgeObjects(allObjects, cleanTopic, 4).map((h) => ({
        title: h.object.title,
        relation: 'complementary' as const,
        summary: h.object.summary,
        slug: h.object.slug,
      }));

  const opposingObjects = matchedObject
    ? related
        .filter((r) => r.edge.relationshipClass === 'disagreement')
        .map((r) => ({
          title: r.object.title,
          relation: 'opposing' as const,
          summary: r.edge.justification,
          slug: r.object.slug,
        }))
    : [];

  const combinedRelated = [...opposingObjects, ...similarObjects].slice(0, 6);

  // Depth- and variant-sensitive framing
  const baseIntro = matchedObject
    ? `${matchedObject.title}${matchedObject.transliteration ? ` (${matchedObject.transliteration})` : ''} is a ${matchedObject.type} originating in ${matchedObject.body.geography} (${matchedObject.periodLabel}). ${matchedObject.summary}`
    : `${cleanTopic} is a major subject of human inquiry spanning philosophical analysis, historical context, and interdisciplinary research.`;

  const firstPrincipleClean = (matchedObject?.body.mainPrinciples[0] ?? matchedObject?.summary ?? '').trim().replace(/\.+$/, '');
  const simpleBase = matchedObject
    ? `At its core, ${matchedObject.title} asks how reality, mind, or human values fit together: ${firstPrincipleClean}. Rather than remaining abstract theory, it offers a lens for examining lived experience and critical thought.`
    : `Think of ${cleanTopic} as a structured way of making sense of complex patterns in experience, thought, or nature—breaking a big mystery into clearer questions you can test and compare.`;

  const detailedBase = matchedObject
    ? `${matchedObject.body.overview} ${matchedObject.body.definitionAndTerminology} ${
        depth === 'research' || depth === 'advanced'
          ? `Scholarly framing notes that this entry carries "${matchedObject.claimType.replace(/_/g, ' ')}" status (${matchedObject.sourceLevel} sources, ${matchedObject.preservation.replace(/_/g, ' ')}). ${matchedObject.body.modernInterpretations}`
          : ''
      }`
    : `Exploring ${cleanTopic} at the ${depth} level involves distinguishing foundational definitions from historical developments and contemporary debates. Scholars examine both its internal logical structure and its empirical or ethical consequences.`;

  const variantPrefix: Record<ExplainVariant, string> = {
    default: '',
    simpler: 'Plain-language synthesis: ',
    examples: 'Applied & everyday focus: ',
    comparisons: 'Comparative lens across traditions: ',
    diagram: 'Structural concept-map view: ',
    deeper: 'Critical & historiographical analysis: ',
  };

  const realWorldExamples = matchedObject
    ? [
        `Everyday reflection: Applying ${matchedObject.title}'s key principle—"${matchedObject.body.mainPrinciples[0] ?? matchedObject.summary}"—when evaluating assumptions in daily decisions.`,
        `Cross-disciplinary bridge: ${matchedObject.body.modernInterpretations}`,
      ]
    : [
        `Everyday decision-making: Examining how hidden assumptions shape perception and judgment in ${cleanTopic}.`,
        `Interdisciplinary dialogue: Comparing classical philosophical insight with contemporary cognitive, scientific, or civic inquiry.`,
      ];

  const keyThinkers = matchedObject
    ? matchedObject.body.keyThinkers.map((name) => {
        const hit = allObjects.find(
          (o) => o.type === 'thinker' && o.title.toLowerCase().includes(name.toLowerCase().split(' ')[0])
        );
        return {
          name,
          role: `${matchedObject.periodLabel} · ${matchedObject.language}`,
          slug: hit?.slug,
        };
      })
    : searchKnowledgeObjects(
        allObjects.filter((o) => o.type === 'thinker'),
        cleanTopic,
        3
      ).map((h) => ({
        name: h.object.title,
        role: h.object.periodLabel,
        slug: h.object.slug,
      }));

  const corePrinciples = matchedObject
    ? matchedObject.body.mainPrinciples
    : [
        `Foundational framing of ${cleanTopic} within its historical and conceptual context.`,
        'Distinction between primary definitions, interpretive schools, and empirical evidence.',
        'Critical examination of counter-arguments and open questions.',
      ];

  const diagramNodes: ConceptualDiagramNode[] = [
    { id: 'center', label: cleanTopic, role: objectType },
    {
      id: 'origin',
      label: matchedObject ? matchedObject.periodLabel : 'Historical Roots',
      role: 'origin',
    },
    {
      id: 'principle',
      label: (corePrinciples[0] ?? 'Core Principle').slice(0, 42),
      role: 'principle',
    },
    {
      id: 'debate',
      label: matchedObject?.body.argumentsAndDebates[0]?.slice(0, 42) ?? 'Key Debate',
      role: 'tension',
    },
    {
      id: 'bridge',
      label: combinedRelated[0]?.title ?? 'Modern Inquiry',
      role: 'connection',
    },
  ];

  const diagramEdges: ConceptualDiagramEdge[] = [
    { from: 'origin', to: 'center', label: 'shaped' },
    { from: 'center', to: 'principle', label: 'proposes' },
    { from: 'center', to: 'debate', label: 'contested on' },
    { from: 'center', to: 'bridge', label: 'connects with' },
  ];

  const seeds = buildAuthoritativeResourceSeeds(cleanTopic, matchedObject?.slug, objectType);

  const connectedTopics = combinedRelated.slice(0, 6).map((item) => ({
    title: item.title,
    slug: item.slug,
    relation: (item.relation === 'opposing'
      ? 'opposes'
      : item.relation === 'foundational'
        ? 'influences'
        : 'complements') as 'similar' | 'opposes' | 'influences' | 'complements',
  }));

  const furtherExploration = [
    ...connectedTopics.slice(0, 3).map((c) => ({
      title: c.title,
      reason: `Explore how ${c.title} ${c.relation} ${cleanTopic}.`,
      slug: c.slug,
    })),
    {
      title: `Primary texts & verified quotes on ${cleanTopic}`,
      reason: 'Read original-language passages alongside scholarly translations.',
    },
  ];

  const epistemicNote = matchedObject
    ? `Epistemic framing: Classified as "${matchedObject.claimType.replace(/_/g, ' ')}"${
        matchedObject.evidenceStatus
          ? ` (${matchedObject.evidenceStatus.replace(/_/g, ' ')})`
          : ''
      } based on ${matchedObject.sourceLevel} sources (${matchedObject.preservation.replace(/_/g, ' ')}). Tradition teachings, historical records, and scientific hypotheses are separated rather than conflated.`
    : `Epistemic framing: Distinguishes established historical facts and scientific consensus from philosophical interpretations and open hypotheses.`;

  return {
    topic: cleanTopic,
    slug: matchedObject?.slug,
    objectType,
    depth,
    variant,
    adaptiveSections: {
      introduction: `${variantPrefix[variant]}${baseIntro}`,
      simpleExplanation: simpleBase,
      detailedExplanation: detailedBase,
      originAndHistory: matchedObject
        ? `${matchedObject.body.originAndHistory} Active across ${matchedObject.body.geography}.`
        : `Historical development of ${cleanTopic} spans multiple intellectual eras and textual traditions.`,
      keyThinkers,
      corePrinciples,
      realWorldExamples,
      relatedTheories: combinedRelated,
      whyItMatters: matchedObject
        ? matchedObject.body.modernInterpretations
        : `Understanding ${cleanTopic} illuminates enduring debates across philosophy, science, ethics, and human culture.`,
      furtherExploration,
    },
    conceptualDiagram:
      variant === 'diagram' || depth !== 'beginner'
        ? {
            title: `${cleanTopic}: Conceptual Architecture`,
            caption: 'Structural overview linking historical origin, core claim, critical debate, and connected traditions.',
            nodes: diagramNodes,
            edges: diagramEdges,
          }
        : undefined,
    epistemicNote,
    scholarlyDisagreements: matchedObject?.body.argumentsAndDebates ?? [
      'Scholars debate primary textual interpretations and modern cross-disciplinary applications.',
    ],
    googleSearch: buildGoogleSearchBundle(cleanTopic),
    youtubeResources: [
      buildYouTubeSearchFallback(cleanTopic, 'Beginner'),
      buildYouTubeSearchFallback(cleanTopic, 'Advanced'),
    ],
    webResources: seeds.filter((s) => s.category === 'webpage'),
    bookResources: seeds.filter((s) => s.category === 'book'),
    academicResources: seeds.filter((s) => s.category === 'academic'),
    connectedTopics,
    mode: 'verified-archive',
    cacheHit: false,
    generatedAt: new Date().toISOString(),
  };
}
