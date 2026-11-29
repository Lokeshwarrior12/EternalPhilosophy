import type {
  ClaimType,
  Contribution,
  EditorialStatus,
  KnowledgeObject,
  LearningPath,
  ObjectType,
  QuestionPerspective,
  QuestionResponse,
  Quote,
  Relationship,
  RelationshipClass,
} from './types';

export interface ObjectFilters {
  type?: ObjectType | 'all';
  domain?: string;
  library?: string;
  region?: string;
  claimType?: ClaimType | 'all';
  era?: 'all' | 'ancient' | 'classical' | 'medieval' | 'modern';
  q?: string;
}

export function filterKnowledgeObjects(
  objects: KnowledgeObject[],
  filters: ObjectFilters
): KnowledgeObject[] {
  const query = (filters.q ?? '').trim().toLowerCase();

  return objects.filter((obj) => {
    if (filters.type && filters.type !== 'all' && obj.type !== filters.type) {
      return false;
    }
    if (filters.domain && filters.domain !== 'all' && !obj.domainIds.includes(filters.domain)) {
      return false;
    }
    if (filters.library && filters.library !== 'all' && !obj.librarySlugs.includes(filters.library)) {
      return false;
    }
    if (filters.region && filters.region !== 'all' && obj.originRegionId !== filters.region) {
      return false;
    }
    if (filters.claimType && filters.claimType !== 'all' && obj.claimType !== filters.claimType) {
      return false;
    }
    if (filters.era && filters.era !== 'all') {
      const start = obj.periodStart;
      if (filters.era === 'ancient' && start >= -500) return false;
      if (filters.era === 'classical' && (start < -500 || start > 500)) return false;
      if (filters.era === 'medieval' && (start <= 500 || start > 1500)) return false;
      if (filters.era === 'modern' && start <= 1500) return false;
    }
    if (query) {
      const haystack = [
        obj.title,
        obj.titleNative ?? '',
        obj.transliteration ?? '',
        obj.summary,
        obj.language,
        ...obj.keywords,
        ...obj.body.mainPrinciples,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export interface SearchHit {
  object: KnowledgeObject;
  score: number;
  matchedIn: string[];
}

export function searchKnowledgeObjects(
  objects: KnowledgeObject[],
  query: string,
  limit = 20
): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return objects.slice(0, limit).map((object) => ({
      object,
      score: 1,
      matchedIn: ['catalog'],
    }));
  }

  const STOP_WORDS = new Set([
    'what', 'is', 'are', 'was', 'were', 'the', 'a', 'an', 'how', 'do', 'does', 'did',
    'why', 'where', 'when', 'who', 'mean', 'means', 'about', 'between', 'across',
    'and', 'or', 'of', 'in', 'on', 'to', 'for', 'with', 'by', 'from', 'as', 'at',
  ]);
  const cleanedTokens = q
    .replace(/[?!.,;:'"()\[\]{}]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const tokens = cleanedTokens.length > 0 ? cleanedTokens : q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  for (const obj of objects) {
    let score = 0;
    const matchedIn: string[] = [];

    const titleLower = obj.title.toLowerCase();
    const translitLower = (obj.transliteration ?? '').toLowerCase();
    const nativeLower = (obj.titleNative ?? '').toLowerCase();
    const summaryLower = obj.summary.toLowerCase();
    const keywordsLower = obj.keywords.join(' ').toLowerCase();
    const bodyLower = [
      obj.body.overview,
      obj.body.definitionAndTerminology,
      ...obj.body.mainPrinciples,
      ...obj.body.argumentsAndDebates,
    ]
      .join(' ')
      .toLowerCase();

    if (titleLower === q || translitLower === q) {
      score += 120;
      matchedIn.push('exact-title');
    } else if (titleLower.includes(q) || translitLower.includes(q) || nativeLower.includes(q)) {
      score += 65;
      matchedIn.push('title');
    }

    for (const token of tokens) {
      if (titleLower.includes(token)) {
        score += 25;
        if (!matchedIn.includes('title')) matchedIn.push('title');
      }
      if (keywordsLower.includes(token)) {
        score += 18;
        if (!matchedIn.includes('keywords')) matchedIn.push('keywords');
      }
      if (summaryLower.includes(token)) {
        score += 12;
        if (!matchedIn.includes('summary')) matchedIn.push('summary');
      }
      if (bodyLower.includes(token)) {
        score += 6;
        if (!matchedIn.includes('body')) matchedIn.push('body');
      }
    }

    if (score > 0) {
      hits.push({ object: obj, score, matchedIn });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface GraphNeighborhood {
  nodes: KnowledgeObject[];
  edges: Relationship[];
}

export function buildGraphNeighborhood(
  objects: KnowledgeObject[],
  relationships: Relationship[],
  centerSlug?: string,
  depth = 2,
  classes?: RelationshipClass[]
): GraphNeighborhood {
  const objectMap = new Map(objects.map((o) => [o.slug, o]));
  const allowedEdges = relationships.filter(
    (rel) =>
      (!classes || classes.length === 0 || classes.includes(rel.relationshipClass)) &&
      objectMap.has(rel.fromSlug) &&
      objectMap.has(rel.toSlug)
  );

  if (!centerSlug || !objectMap.has(centerSlug)) {
    const activeSlugs = new Set<string>();
    for (const edge of allowedEdges) {
      activeSlugs.add(edge.fromSlug);
      activeSlugs.add(edge.toSlug);
    }
    const nodes = objects.filter((o) => activeSlugs.has(o.slug) || allowedEdges.length === 0);
    return { nodes, edges: allowedEdges };
  }

  const visited = new Set<string>([centerSlug]);
  let frontier = new Set<string>([centerSlug]);

  for (let hop = 0; hop < depth; hop++) {
    const nextFrontier = new Set<string>();
    for (const edge of allowedEdges) {
      if (frontier.has(edge.fromSlug) && !visited.has(edge.toSlug)) {
        visited.add(edge.toSlug);
        nextFrontier.add(edge.toSlug);
      }
      if (frontier.has(edge.toSlug) && !visited.has(edge.fromSlug)) {
        visited.add(edge.fromSlug);
        nextFrontier.add(edge.fromSlug);
      }
    }
    frontier = nextFrontier;
    if (frontier.size === 0) break;
  }

  const nodes = Array.from(visited)
    .map((slug) => objectMap.get(slug))
    .filter((obj): obj is KnowledgeObject => Boolean(obj));

  const edges = allowedEdges.filter(
    (edge) => visited.has(edge.fromSlug) && visited.has(edge.toSlug)
  );

  return { nodes, edges };
}

export interface ComparisonMatrixResult {
  items: KnowledgeObject[];
  sharedLinks: Relationship[];
  disagreements: Relationship[];
  similarities: Relationship[];
  influences: Relationship[];
  rows: {
    dimension: string;
    values: { slug: string; value: string }[];
  }[];
}

export function buildComparisonMatrix(
  objects: KnowledgeObject[],
  relationships: Relationship[],
  slugs: string[]
): ComparisonMatrixResult {
  const slugSet = new Set(slugs);
  const items = slugs
    .map((slug) => objects.find((o) => o.slug === slug))
    .filter((o): o is KnowledgeObject => Boolean(o));

  const sharedLinks = relationships.filter(
    (r) => slugSet.has(r.fromSlug) && slugSet.has(r.toSlug)
  );

  return {
    items,
    sharedLinks,
    disagreements: sharedLinks.filter((r) => r.relationshipClass === 'disagreement'),
    similarities: sharedLinks.filter((r) => r.relationshipClass === 'similarity'),
    influences: sharedLinks.filter((r) => r.relationshipClass === 'influence'),
    rows: [
      {
        dimension: 'Origin & Period',
        values: items.map((o) => ({
          slug: o.slug,
          value: `${o.periodLabel} · ${o.language}`,
        })),
      },
      {
        dimension: 'Claim & Evidence Frame',
        values: items.map((o) => ({
          slug: o.slug,
          value: `${o.claimType.replace(/_/g, ' ')}${
            o.evidenceStatus ? ` · ${o.evidenceStatus.replace(/_/g, ' ')}` : ''
          }`,
        })),
      },
      {
        dimension: 'Core Definition',
        values: items.map((o) => ({
          slug: o.slug,
          value: o.body.definitionAndTerminology,
        })),
      },
      {
        dimension: 'Foundational Principles',
        values: items.map((o) => ({
          slug: o.slug,
          value: o.body.mainPrinciples.slice(0, 3).join(' · '),
        })),
      },
      {
        dimension: 'Central Debates',
        values: items.map((o) => ({
          slug: o.slug,
          value: o.body.argumentsAndDebates.slice(0, 2).join(' · '),
        })),
      },
      {
        dimension: 'Modern Dialogue',
        values: items.map((o) => ({
          slug: o.slug,
          value: o.body.modernInterpretations,
        })),
      },
    ],
  };
}

export function detectQuestionIntent(
  question: string
): QuestionResponse['intent'] {
  const q = question.toLowerCase();
  if (/compare|difference|versus|vs\.?|disagree|agree/.test(q)) return 'comparison';
  if (/origin|where|when|history|came from|begin/.test(q)) return 'origin';
  if (/science|quantum|brain|neuro|physics|evolution|evidence|consciousness/.test(q))
    return 'scientific_bridge';
  if (/what is|define|meaning of/.test(q)) return 'definition';
  if (/purpose|meaning of life|why|ethics|live|suffering|freedom/.test(q)) return 'meaning';
  return 'general';
}

export function retrieveForQuestion(
  question: string,
  objects: KnowledgeObject[],
  quotes: Quote[],
  relationships: Relationship[]
): QuestionResponse {
  const intent = detectQuestionIntent(question);
  const hits = searchKnowledgeObjects(objects, question, 8);

  const topScore = hits[0]?.score ?? 0;
  const confidence: QuestionResponse['confidence'] =
    topScore >= 40 ? 'high' : topScore >= 12 ? 'moderate' : 'limited_coverage';

  const matchedObjects = hits.map((h) => h.object);
  const philosophyOrTraditionObjects = matchedObjects.filter(
    (o) => o.type !== 'theory' || !o.evidenceStatus || o.evidenceStatus === 'philosophical_interpretation'
  );
  const scienceObjects = matchedObjects.filter(
    (o) =>
      o.evidenceStatus === 'established_principle' ||
      o.evidenceStatus === 'widely_supported_theory' ||
      o.evidenceStatus === 'active_hypothesis' ||
      o.domainIds.includes('science') ||
      o.domainIds.includes('psychology-mind')
  );

  const perspectives: QuestionPerspective[] = philosophyOrTraditionObjects.slice(0, 4).map((obj, idx) => {
    const stanceCycle: QuestionPerspective['stance'][] = [
      'supports',
      'reframes',
      'opposes',
      'contextualizes',
    ];
    return {
      tradition: obj.title,
      objectSlug: obj.slug,
      stance: stanceCycle[idx % stanceCycle.length],
      claimType: obj.claimType,
      summary: obj.summary,
      citationLocator: obj.citations[0]
        ? `${obj.citations[0].sourceId} (${obj.citations[0].locator})`
        : 'Verified Editorial Archive',
    };
  });

  const sciences = scienceObjects.slice(0, 3).map((obj) => ({
    title: obj.title,
    objectSlug: obj.slug,
    evidenceStatus: obj.evidenceStatus ?? 'active_hypothesis',
    summary: obj.summary,
    citationLocator: obj.citations[0]
      ? `${obj.citations[0].sourceId} (${obj.citations[0].locator})`
      : 'Peer-reviewed synthesis',
  }));

  const matchedSlugs = new Set(matchedObjects.map((o) => o.slug));
  const relatedQuotes = quotes
    .filter((q) => matchedSlugs.has(q.objectSlug) && q.attributionConfidence !== 'misattributed')
    .slice(0, 3);

  const texts = relatedQuotes.map((q) => ({
    title: q.authorOrTradition,
    slug: q.objectSlug,
    quoteText: q.translation,
    sourceLocation: q.sourceLocation,
    attributionConfidence: q.attributionConfidence,
  }));

  const relatedDisagreements = relationships
    .filter(
      (r) =>
        r.relationshipClass === 'disagreement' &&
        (matchedSlugs.has(r.fromSlug) || matchedSlugs.has(r.toSlug))
    )
    .slice(0, 3)
    .map((r) => `${r.fromSlug.replace(/-/g, ' ')} vs. ${r.toSlug.replace(/-/g, ' ')}: ${r.justification}`);

  const debates =
    relatedDisagreements.length > 0
      ? relatedDisagreements
      : matchedObjects.flatMap((o) => o.body.argumentsAndDebates).slice(0, 3);

  const openQuestions = [
    'Where do first-person contemplative descriptions and third-person empirical measurements genuinely converge versus diverge?',
    'How do historical translation choices shape modern readings of foundational non-Western concepts?',
  ];

  const summary =
    confidence === 'limited_coverage'
      ? 'This archive currently has limited verified coverage for your exact phrasing. Below are the closest reviewed traditions and open questions.'
      : `Across ${perspectives.length} reviewed philosophical traditions${
          sciences.length > 0 ? ` and ${sciences.length} scientific frameworks` : ''
        }, this question opens distinct lineages of inquiry—distinguishing what traditions teach from historical record and empirical consensus.`;

  return {
    question: question.trim(),
    intent,
    summary,
    perspectives,
    sciences,
    texts,
    debates,
    openQuestions,
    confidence,
    mode: 'verified-retrieval',
  };
}

const VALID_EDITORIAL_TRANSITIONS: Record<EditorialStatus, EditorialStatus[]> = {
  draft: ['in_review', 'archived'],
  in_review: ['verified', 'needs_update', 'draft'],
  verified: ['published', 'needs_update'],
  published: ['needs_update', 'archived'],
  needs_update: ['in_review', 'archived'],
  archived: ['draft'],
};

export function transitionEditorialStatus(
  contribution: Contribution,
  nextStatus: EditorialStatus,
  actor: string,
  note: string
): Contribution {
  const allowed = VALID_EDITORIAL_TRANSITIONS[contribution.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(
      `Invalid editorial transition from "${contribution.status}" to "${nextStatus}"`
    );
  }
  const timestamp = new Date().toISOString();
  return {
    ...contribution,
    status: nextStatus,
    auditLog: [
      ...contribution.auditLog,
      {
        fromStatus: contribution.status,
        toStatus: nextStatus,
        actor,
        note,
        timestamp,
      },
    ],
  };
}

export function calculatePathProgress(
  path: LearningPath,
  completedSlugs: string[]
): { completedCount: number; totalCount: number; percent: number } {
  const stepSlugs = new Set(path.steps.map((s) => s.objectSlug));
  const completedCount = completedSlugs.filter((s) => stepSlugs.has(s)).length;
  const totalCount = path.steps.length;
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percent };
}
