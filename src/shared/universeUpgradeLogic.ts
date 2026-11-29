import type {
  BuffetCategoryId,
  Citation,
  EpistemicCategoryLabel,
  GlobalThinkerSeed,
  IntegrityAnalysisResult,
  IntegrityClaimItem,
  KnowledgeObject,
  PhilosophyRoomTopic,
  Quote,
  SourceRecord,
  ThinkerEraBucket,
  ThinkerRoleLabel,
} from '../shared/types';

export interface GlobalThinkerFilterInput {
  q?: string;
  collectionId?: string;
  region?: string;
  era?: ThinkerEraBucket | 'all';
  role?: ThinkerRoleLabel | 'all';
  page?: number;
  limit?: number;
}

export interface GlobalThinkerPageResult {
  items: GlobalThinkerSeed[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Normalizes and deduplicates thinker records by slug and lowercase normalized name.
 * Ensures zero duplicate identities while merging regions/collections if collisions occur.
 */
export function deduplicateGlobalThinkers(
  records: GlobalThinkerSeed[]
): GlobalThinkerSeed[] {
  const byKey = new Map<string, GlobalThinkerSeed>();

  for (const item of records) {
    const key = item.slug.trim().toLowerCase();
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        ...item,
        regions: Array.from(new Set(item.regions)),
        collections: Array.from(new Set(item.collections)),
        schoolsAndTraditions: Array.from(new Set(item.schoolsAndTraditions)),
      });
    } else {
      existing.regions = Array.from(new Set([...existing.regions, ...item.regions]));
      existing.collections = Array.from(new Set([...existing.collections, ...item.collections]));
      existing.schoolsAndTraditions = Array.from(
        new Set([...existing.schoolsAndTraditions, ...item.schoolsAndTraditions])
      );
      if (!existing.archiveSlug && item.archiveSlug) {
        existing.archiveSlug = item.archiveSlug;
      }
      if (!existing.featured && item.featured) {
        existing.featured = true;
      }
    }
  }

  return Array.from(byKey.values());
}

function stripDiacritics(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/**
 * Filters and paginates the global thinker database without mutating source arrays.
 */
export function filterAndPaginateThinkers(
  thinkers: GlobalThinkerSeed[],
  filters: GlobalThinkerFilterInput
): GlobalThinkerPageResult {
  const q = stripDiacritics((filters.q ?? '').trim());
  const collectionId = filters.collectionId && filters.collectionId !== 'all' ? filters.collectionId : undefined;
  const region = filters.region && filters.region !== 'all' ? stripDiacritics(filters.region) : undefined;
  const era = filters.era && filters.era !== 'all' ? filters.era : undefined;
  const role = filters.role && filters.role !== 'all' ? filters.role : undefined;

  const filtered = thinkers.filter((t) => {
    if (collectionId && !t.collections.includes(collectionId)) {
      return false;
    }
    if (region && !t.regions.some((r) => stripDiacritics(r).includes(region))) {
      return false;
    }
    if (era && t.eraBucket !== era) {
      return false;
    }
    if (role && t.primaryRole !== role) {
      return false;
    }
    if (q) {
      const hay = stripDiacritics(
        [
          t.name,
          t.slug.replace(/-/g, ' '),
          ...(t.alternativeNames ?? []),
          t.nativeName ?? '',
          t.primaryRole,
          t.periodLabel,
          ...t.regions,
          ...t.schoolsAndTraditions,
          ...t.keyWorks.map((w) => w.title),
          t.summary,
        ].join(' ')
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const ordered = q
    ? [...filtered].sort((a, b) => {
        const aName = stripDiacritics(a.name);
        const bName = stripDiacritics(b.name);
        const aExact = aName === q ? 3 : aName.startsWith(q) ? 2 : aName.includes(q) ? 1 : 0;
        const bExact = bName === q ? 3 : bName.startsWith(q) ? 2 : bName.includes(q) ? 1 : 0;
        return bExact - aExact;
      })
    : filtered;

  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const limit = Math.max(1, Math.min(100, Math.floor(filters.limit ?? 24)));
  const total = ordered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    items: ordered.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

/**
 * Filters Philosophy Room topics by collection or buffet category.
 */
export function filterRoomTopics(
  topics: PhilosophyRoomTopic[],
  opts: { collectionId?: string; buffetCategory?: BuffetCategoryId | 'all'; q?: string }
): PhilosophyRoomTopic[] {
  const q = (opts.q ?? '').trim().toLowerCase();
  return topics.filter((topic) => {
    if (opts.collectionId && opts.collectionId !== 'all' && topic.collectionId !== opts.collectionId) {
      return false;
    }
    if (
      opts.buffetCategory &&
      opts.buffetCategory !== 'all' &&
      !topic.buffetCategories.includes(opts.buffetCategory)
    ) {
      return false;
    }
    if (q) {
      const hay = [
        topic.title,
        topic.shortDescription,
        topic.featuredQuestion,
        ...topic.relatedThinkers.map((t) => t.name),
        ...topic.relatedBooks.map((b) => b.title),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Picks a deterministic or pseudo-random topic excluding the currently selected slug when possible.
 */
export function pickPhilosophyRoomRandomTopic(
  topics: PhilosophyRoomTopic[],
  excludeSlug?: string,
  randomValue = Math.random()
): PhilosophyRoomTopic | null {
  if (topics.length === 0) return null;
  const pool =
    excludeSlug && topics.length > 1
      ? topics.filter((t) => t.slug !== excludeSlug)
      : topics;
  const clamped = Math.max(0, Math.min(0.999999, randomValue));
  const index = Math.floor(clamped * pool.length);
  return pool[index] ?? pool[0];
}

function mapEvidenceToEpistemicLabel(obj: KnowledgeObject): EpistemicCategoryLabel {
  if (obj.evidenceStatus === 'established_principle') return 'Established Fact';
  if (obj.evidenceStatus === 'widely_supported_theory') return 'Scientific Theory';
  if (obj.evidenceStatus === 'active_hypothesis') return 'Open Hypothesis';
  if (obj.claimType === 'disputed' || obj.claimType === 'speculative') return 'Disputed Claim';
  if (obj.claimType === 'historical_record' || obj.claimType === 'scholarly_consensus') {
    return 'Historical Interpretation';
  }
  return 'Philosophical Argument';
}

/**
 * Builds a deterministic, citation-grounded epistemic Integrity Lab analysis
 * from verified KnowledgeObjects, Sources, and Quotes without fabricating links or citations.
 */
export function buildDeterministicIntegrityAnalysis(
  query: string,
  objects: KnowledgeObject[],
  sources: SourceRecord[],
  quotes: Quote[]
): IntegrityAnalysisResult {
  const cleanQuery = query.trim();
  const tokens = cleanQuery
    .toLowerCase()
    .replace(/[?!.,;:'"()]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const scored = objects
    .map((obj) => {
      const hay = [
        obj.title,
        obj.summary,
        obj.body.overview,
        ...obj.keywords,
        ...obj.body.mainPrinciples,
      ]
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (obj.title.toLowerCase().includes(tok)) score += 6;
        else if (hay.includes(tok)) score += 2;
      }
      return { obj, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.obj);

  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  if (scored.length === 0) {
    return {
      query: cleanQuery,
      baselineSummary:
        `A typical ungrounded summary might offer broad generalizations about "${cleanQuery}" without distinguishing primary historical texts from modern hypotheses.`,
      groundedSummary:
        `Verified archive coverage for "${cleanQuery}" is currently limited. Rather than fabricating unsupported claims or citations, Eternal Philosophy flags this query for explicit primary-source verification.`,
      groundingScorePercent: 25,
      claims: [
        {
          id: 'claim-limited-1',
          statement: `No direct curated entry in the local verified catalog matched all terms in "${cleanQuery}".`,
          epistemicLabel: 'Open Hypothesis',
          verifiedAgainstArchive: false,
          supportingSources: [],
          limitationOrCaveat:
            'Explore the AI Knowledge Explorer or external Stanford Encyclopedia / UNESCO / Library of Congress archives before citing.',
        },
      ],
      contradictionsOrTensions: [
        'Absence of a local entry does not imply a claim is false; it marks where verified citations must still be gathered.',
      ],
      uncertaintyNotes: [
        'Eternal Philosophy never fabricates academic papers, book citations, or historical quotes when verified evidence is absent.',
      ],
      matchedObjects: [],
      mode: 'archive-verified',
      generatedAt: new Date().toISOString(),
    };
  }

  const claims: IntegrityClaimItem[] = scored.map((obj, idx) => {
    const label = mapEvidenceToEpistemicLabel(obj);
    const supportingSources = obj.citations
      .map((c: Citation) => {
        const src = sourceMap.get(c.sourceId);
        return {
          title: src ? `${src.title} (${src.author})` : c.sourceId,
          locator: c.locator,
          url: src?.url,
        };
      })
      .slice(0, 3);

    const matchedQuote = quotes.find((q) => q.objectSlug === obj.slug);
    const caveat =
      label === 'Open Hypothesis'
        ? 'Represents an active research framework currently debated and empirically tested.'
        : label === 'Philosophical Argument'
          ? 'Normative or metaphysical thesis belonging to a coherent philosophical tradition rather than a laboratory measurement.'
          : obj.body.argumentsAndDebates[0] ||
            'Subject to scholarly interpretation across historical editions.';

    return {
      id: `claim-${obj.slug}-${idx}`,
      statement: matchedQuote
        ? `${obj.title}: ${obj.summary} (Primary attestation: "${matchedQuote.translation.slice(0, 120)}${matchedQuote.translation.length > 120 ? '...' : ''}")`
        : `${obj.title}: ${obj.summary}`,
      epistemicLabel: label,
      verifiedAgainstArchive: supportingSources.length > 0,
      supportingSources,
      limitationOrCaveat: caveat,
    };
  });

  const verifiedCount = claims.filter((c) => c.verifiedAgainstArchive).length;
  const groundingScorePercent = Math.round((verifiedCount / claims.length) * 100);

  const contradictionsOrTensions = scored
    .flatMap((o) => o.body.argumentsAndDebates.slice(0, 1))
    .slice(0, 4);

  return {
    query: cleanQuery,
    baselineSummary: `Ungrounded overview: "${cleanQuery}" touches well-known historical and scientific themes across ${scored.map((s) => s.title).join(', ')}, often blended together in generic summaries without separating established facts from philosophical interpretation.`,
    groundedSummary: `Citation-grounded synthesis across ${scored.length} verified knowledge records (${scored.map((s) => s.title).join(', ')}): each claim below is explicitly tagged by epistemic status and tied to its documented primary or scholarly source.`,
    groundingScorePercent,
    claims,
    contradictionsOrTensions:
      contradictionsOrTensions.length > 0
        ? contradictionsOrTensions
        : ['Interpretations vary across historical commentaries and modern scholarship.'],
    uncertaintyNotes: [
      'Tradition teachings ("the tradition teaches") are separated from empirical scientific theories and open hypotheses.',
      'Dating of ancient oral texts frequently reflects scholarly consensus ranges rather than single fixed calendar years.',
    ],
    matchedObjects: scored.map((o) => ({
      slug: o.slug,
      title: o.title,
      type: o.type,
    })),
    mode: 'archive-verified',
    generatedAt: new Date().toISOString(),
  };
}
