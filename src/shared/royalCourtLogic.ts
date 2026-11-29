import type {
  BookOverviewRecord,
  ContentClassification,
  ContentValidationReport,
  EditorialReview,
  GlobalThinkerSeed,
  HistoricalAssetRecord,
  KnowledgeObject,
  KnowledgeSourceRef,
  LearningPath,
  PhilosophyAxisQuestion,
  PhilosophyProfileMap,
  PlatformGroundReference,
  Quote,
  Relationship,
  SacredTextCollection,
  SourceRecord,
  TextVerse,
  ThinkerArchetypeId,
  ThinkerArchetypeProfile,
  ThinkerInteractionMode,
  ValidationEntityRecord,
  ValidationIssue,
  ValidationIssueCategory,
  ValidationReviewStatus,
} from './types.ts';

export interface PlatformDatasetsBundle {
  knowledgeObjects: KnowledgeObject[];
  quotes: Quote[];
  relationships: Relationship[];
  sacredTexts: SacredTextCollection[];
  textVerses: TextVerse[];
  learningPaths: LearningPath[];
  sources: SourceRecord[];
  thinkerSeeds: GlobalThinkerSeed[];
  bookCatalog: BookOverviewRecord[];
  historicalAssets: HistoricalAssetRecord[];
  validRegionIds: Set<string>;
  validDomainIds: Set<string>;
}

/**
 * Retrieves grounded real platform entries across Knowledge Objects, Thinker Seeds,
 * Books, and Quotes so every Royal Court interaction can reference actual site pages.
 */
export function retrievePlatformGrounding(
  query: string,
  datasets: Pick<
    PlatformDatasetsBundle,
    'knowledgeObjects' | 'quotes' | 'thinkerSeeds' | 'bookCatalog'
  >,
  preferredSlugs: string[] = [],
  limit = 6
): PlatformGroundReference[] {
  const clean = query.toLowerCase().trim();
  const tokens = clean
    .split(/[^a-z0-9\u0900-\u097F]+/i)
    .filter((t) => t.length >= 3);

  const scored: { score: number; ref: PlatformGroundReference }[] = [];

  for (const obj of datasets.knowledgeObjects) {
    const hay = `${obj.title} ${obj.summary} ${obj.keywords.join(' ')} ${obj.body.overview}`.toLowerCase();
    let score = preferredSlugs.includes(obj.slug) ? 8 : 0;
    if (clean && obj.title.toLowerCase().includes(clean)) score += 12;
    for (const tok of tokens) {
      if (obj.title.toLowerCase().includes(tok)) score += 5;
      else if (hay.includes(tok)) score += 2;
    }
    if (score > 0) {
      scored.push({
        score,
        ref: {
          slug: obj.slug,
          title: obj.title,
          type: obj.type,
          route: `/objects/${obj.slug}`,
          summary: obj.summary,
          citationLocator: obj.citations[0]?.locator,
        },
      });
    }
  }

  for (const seed of datasets.thinkerSeeds) {
    const hay = `${seed.name} ${seed.summary} ${seed.schoolsAndTraditions.join(' ')}`.toLowerCase();
    let score = preferredSlugs.includes(seed.slug) ? 6 : 0;
    if (clean && seed.name.toLowerCase().includes(clean)) score += 10;
    for (const tok of tokens) {
      if (seed.name.toLowerCase().includes(tok)) score += 4;
      else if (hay.includes(tok)) score += 1.5;
    }
    if (score > 1) {
      scored.push({
        score,
        ref: {
          slug: seed.slug,
          title: seed.name,
          type: 'thinker',
          route: `/thinkers/${seed.slug}`,
          summary: seed.summary,
          citationLocator: seed.periodLabel,
        },
      });
    }
  }

  for (const book of datasets.bookCatalog) {
    const bookSummary = book.introduction || book.centralArgument || '';
    const hay = `${book.title} ${book.author} ${bookSummary} ${book.traditionOrDiscipline}`.toLowerCase();
    let score = 0;
    if (clean && book.title.toLowerCase().includes(clean)) score += 9;
    for (const tok of tokens) {
      if (book.title.toLowerCase().includes(tok)) score += 4;
      else if (hay.includes(tok)) score += 1.5;
    }
    if (score > 1) {
      scored.push({
        score,
        ref: {
          slug: book.slug,
          title: `${book.title} (${book.author})`,
          type: 'book',
          route: `/books/${book.slug}?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}`,
          summary: bookSummary,
          citationLocator: book.publicationYear,
        },
      });
    }
  }

  const seenRoutes = new Set<string>();
  return scored
    .sort((a, b) => b.score - a.score)
    .filter((item) => {
      if (seenRoutes.has(item.ref.route)) return false;
      seenRoutes.add(item.ref.route);
      return true;
    })
    .slice(0, limit)
    .map((item) => item.ref);
}

/**
 * Formats an honest archive-grounded dossier when live Gemini API is unavailable,
 * strictly avoiding pretending to be generative AI.
 */
export function buildArchiveGroundedBriefing(
  archetype: ThinkerArchetypeProfile,
  topic: string,
  mode: ThinkerInteractionMode,
  refs: PlatformGroundReference[]
): string {
  const modeLabel: Record<ThinkerInteractionMode, string> = {
    ask: 'Direct Inquiry',
    simple: 'Plain-Language Lens',
    advanced: 'Deep Structural Examination',
    example: 'Concrete Case Study',
    analogy: 'Analogical Frame',
    counterexample: 'Counterexample Test',
    diagram: 'Concept Structure',
    challenge: 'Critical Scrutiny',
    followup: 'Follow-Up Probe',
    invite: 'Cross-Seat Dialogue',
  };

  const leadPrompt = archetype.signaturePrompts[0] || archetype.shortTagline;
  const hist = archetype.historicalThinker;
  const histHeader = hist
    ? `${hist.displayName} (${hist.civilization} · ${hist.dates})`
    : archetype.archetypeName;
  const refSummary =
    refs.length > 0
      ? `Matched verified platform entries: ${refs
          .map((r) => `${r.title} [${r.route}] — ${r.summary}`)
          .join(' | ')}`
      : `No exact slug matched "${topic}" directly; use the analytical prompts of ${histHeader} (${archetype.reasoningStyle}) alongside Eternal Philosophy's Topic Explorer.`;

  return `[Archive-Grounded Brief · Seat ${archetype.number} · ${histHeader} · ${archetype.archetypeName} · ${modeLabel[mode]}]
Tradition & Discipline: ${hist?.eraContext || archetype.roleTitle} · ${archetype.reasoningStyle}
Core Prompt from this Seat: "${leadPrompt}"
${refSummary}`;
}

/**
 * Computes continuous multi-axis personal philosophical map without forcing rigid labels.
 */
export function computePersonalPhilosophyMap(
  answers: Record<string, number>,
  questions: PhilosophyAxisQuestion[]
): PhilosophyProfileMap {
  const axes = questions.map((q) => {
    const raw = typeof answers[q.id] === 'number' ? answers[q.id] : 0;
    const clamped = Math.max(-100, Math.min(100, Math.round(raw)));
    return {
      axis: q.axis,
      leftLabel: q.leftLabel,
      rightLabel: q.rightLabel,
      score: clamped,
    };
  });

  const empScore = axes.find((a) => a.axis === 'empiricismVsRationalism')?.score ?? 0;
  const indScore = axes.find((a) => a.axis === 'individualVsCommunal')?.score ?? 0;
  const mindScore = axes.find((a) => a.axis === 'materialVsIdealist')?.score ?? 0;
  const tradScore = axes.find((a) => a.axis === 'traditionVsRevision')?.score ?? 0;
  const ethScore = axes.find((a) => a.axis === 'prudenceVsPrinciple')?.score ?? 0;

  const resonantTraditions: { title: string; slug: string; reason: string }[] = [];
  const productiveTensions: { title: string; slug: string; reason: string }[] = [];

  if (empScore <= -15) {
    resonantTraditions.push({
      title: 'Scientific Method & Nyāya Epistemology',
      slug: '/objects/scientific-method',
      reason: 'Prioritizes testable observation and evidentiary verification.',
    });
    productiveTensions.push({
      title: 'Platonic Rationalism',
      slug: '/objects/plato',
      reason: 'Challenges whether sensory observation alone can establish universal necessity.',
    });
  } else if (empScore >= 15) {
    resonantTraditions.push({
      title: 'Advaita Vedānta & Rational Inquiry',
      slug: '/objects/advaita-vedanta',
      reason: 'Values rigorous first-principles inquiry into reality and consciousness.',
    });
    productiveTensions.push({
      title: 'David Hume’s Empiricism',
      slug: '/objects/david-hume',
      reason: 'Tests whether pure reason without empirical check overreaches.',
    });
  } else {
    resonantTraditions.push({
      title: 'Aristotelian Empirical-Rational Balance',
      slug: '/objects/aristotle',
      reason: 'Pairs close sensory observation with logical architecture.',
    });
  }

  if (indScore >= 15) {
    resonantTraditions.push({
      title: 'Confucian Relational Ethics',
      slug: '/objects/confucianism',
      reason: 'Grounds human flourishing in mutual roles, care, and social harmony.',
    });
  } else {
    resonantTraditions.push({
      title: 'Stoic Inner Sovereignty',
      slug: '/objects/stoicism',
      reason: 'Centers moral integrity on individual reason and conscience.',
    });
  }

  if (mindScore >= 15) {
    resonantTraditions.push({
      title: 'Upanishadic Consciousness Inquiry',
      slug: '/objects/upanishads',
      reason: 'Treats awareness as foundational rather than a mere byproduct.',
    });
  } else if (mindScore <= -15) {
    productiveTensions.push({
      title: 'Hard Problem of Consciousness',
      slug: '/objects/consciousness',
      reason: 'Tests how purely physical mechanisms yield subjective experience.',
    });
  }

  if (tradScore >= 15) {
    resonantTraditions.push({
      title: 'Mādhyamaka Critical Dialectic',
      slug: '/objects/madhyamaka',
      reason: 'Refuses unexamined dogma and tests inherited assumptions continuously.',
    });
  }

  if (ethScore >= 15) {
    resonantTraditions.push({
      title: 'Bhagavad Gītā & Kantian Duty',
      slug: '/objects/bhagavad-gita',
      reason: 'Places moral duty and non-instrumental principle above expediency.',
    });
  }

  const descriptiveParts: string[] = [];
  descriptiveParts.push(
    empScore < -15
      ? 'You lean toward empirical testing and observable evidence'
      : empScore > 15
      ? 'You lean toward first-principles reason and structural deduction'
      : 'You balance observation with theoretical first principles'
  );
  descriptiveParts.push(
    indScore > 15
      ? 'anchor ethics in communal interdependence'
      : indScore < -15
      ? 'prioritize individual conscience and autonomy'
      : 'seek equilibrium between personal autonomy and shared duty'
  );
  descriptiveParts.push(
    tradScore > 15
      ? 'and favor critical revision of inherited traditions.'
      : tradScore < -15
      ? 'and value continuity with time-tested wisdom.'
      : 'while testing traditions selectively.'
  );

  return {
    axes,
    reflectiveSummary: `${descriptiveParts.join(', ')} Rather than fitting a rigid ideological label, your answers sit in live conversation with both allies and challengers across the archive.`,
    resonantTraditions: resonantTraditions.slice(0, 4),
    productiveTensions: productiveTensions.slice(0, 3),
  };
}

export function mapObjectToClassification(obj: KnowledgeObject): ContentClassification {
  if (obj.evidenceStatus === 'established_principle') return 'Established scientific knowledge';
  if (obj.evidenceStatus === 'widely_supported_theory') return 'Scientific theory';
  if (obj.evidenceStatus === 'active_hypothesis') return 'Hypothesis';
  if (obj.evidenceStatus === 'historical_model') return 'Historical interpretation';
  if (obj.evidenceStatus === 'speculative') return 'Speculation';
  switch (obj.claimType) {
    case 'historical_record':
      return 'Historical fact';
    case 'scholarly_consensus':
      return 'Scholarly interpretation';
    case 'tradition_teaches':
      return obj.type === 'text' || obj.type === 'tradition' || obj.type === 'practice'
        ? 'Religious belief'
        : 'Philosophical argument';
    case 'disputed':
      return 'Disputed attribution';
    case 'speculative':
      return 'Speculation';
    default:
      return 'Philosophical argument';
  }
}

export function mapEditorialStatusToValidation(status: KnowledgeObject['status']): ValidationReviewStatus {
  switch (status) {
    case 'verified':
    case 'published':
      return 'verified';
    case 'in_review':
      return 'under_review';
    case 'needs_update':
      return 'needs_verification';
    case 'draft':
    default:
      return 'not_reviewed';
  }
}

/**
 * Runs a real, deterministic sitewide audit across actual Eternal Philosophy datasets,
 * reporting missing metadata, broken internal links, invalid dates, duplicates,
 * citation gaps, attribution checks, and classification consistency.
 */
export function runSitewideValidationScan(
  datasets: PlatformDatasetsBundle,
  storedReviews: Record<string, EditorialReview> = {}
): ContentValidationReport {
  const issues: ValidationIssue[] = [];
  const entities: ValidationEntityRecord[] = [];
  const sourceById = new Map(datasets.sources.map((s) => [s.id, s]));
  const objBySlug = new Map(datasets.knowledgeObjects.map((o) => [o.slug, o]));

  const pushIssue = (issue: ValidationIssue) => {
    issues.push(issue);
  };

  // Helper to attach default/stored editorial review
  const buildEntityRecord = (
    entityKey: string,
    entityType: ValidationIssue['entityType'],
    title: string,
    route: string,
    defaultClassification: ContentClassification,
    defaultStatus: ValidationReviewStatus,
    sources: KnowledgeSourceRef[],
    lastReviewedAt?: string,
    reviewer?: string
  ): ValidationEntityRecord => {
    const entityIssues = issues.filter((i) => i.entityKey === entityKey);
    const hasCritical = entityIssues.some((i) => i.severity === 'critical');
    const hasWarning = entityIssues.some((i) => i.severity === 'warning');
    const derivedStatus: ValidationReviewStatus = hasCritical
      ? 'needs_verification'
      : hasWarning && defaultStatus === 'verified'
      ? 'partially_verified'
      : defaultStatus;

    const existing = storedReviews[entityKey];
    const effectiveReview: EditorialReview = existing ?? {
      entityKey,
      status: derivedStatus,
      classification: defaultClassification,
      reviewer: reviewer || 'Automated Baseline Audit',
      notes:
        entityIssues.length === 0
          ? 'Passed baseline metadata and citation integrity checks.'
          : `${entityIssues.length} automated validation note(s) flagged for human editorial review.`,
      updatedAt: lastReviewedAt || new Date().toISOString().slice(0, 10),
      auditTrail: [],
    };

    return {
      entityKey,
      entityType,
      title,
      route,
      classification: effectiveReview.classification,
      reviewStatus: effectiveReview.status,
      issueCount: entityIssues.length,
      criticalCount: entityIssues.filter((i) => i.severity === 'critical').length,
      warningCount: entityIssues.filter((i) => i.severity === 'warning').length,
      sourcesCount: sources.length,
      sources,
      lastReviewedAt: existing?.updatedAt || lastReviewedAt,
      reviewer: existing?.reviewer || reviewer,
      editorialReview: effectiveReview,
      issues: entityIssues,
    };
  };

  // 1. Audit KNOWLEDGE_OBJECTS (also detect duplicates)
  const seenObjTitles = new Map<string, string>();
  for (const obj of datasets.knowledgeObjects) {
    const key = `obj:${obj.slug}`;
    const route = `/objects/${obj.slug}`;
    const normTitle = obj.title.toLowerCase().trim();
    if (seenObjTitles.has(normTitle)) {
      pushIssue({
        id: `iss-${key}-dup`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'duplicate_record',
        severity: 'warning',
        description: `Duplicate knowledge object title detected ("${obj.title}" duplicates slug "${seenObjTitles.get(normTitle)}").`,
        recommendation: 'Consolidate duplicate entries or disambiguate period/tradition in title.',
      });
    } else {
      seenObjTitles.set(normTitle, obj.slug);
    }

    if (!obj.summary?.trim() || !obj.language?.trim() || !obj.periodLabel?.trim()) {
      pushIssue({
        id: `iss-${key}-meta`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'missing_metadata',
        severity: 'critical',
        description: 'Missing required summary, original language, or historical period label.',
        recommendation: 'Populate summary, language, and periodLabel before marking verified.',
      });
    }

    if (obj.periodStart > obj.periodEnd || Number.isNaN(obj.periodStart) || Number.isNaN(obj.periodEnd)) {
      pushIssue({
        id: `iss-${key}-date`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'invalid_date',
        severity: 'critical',
        description: `Invalid historical date span (${obj.periodStart} to ${obj.periodEnd}).`,
        recommendation: 'Verify chronological start/end years (BCE negative, CE positive).',
      });
    }

    if (!datasets.validRegionIds.has(obj.originRegionId)) {
      pushIssue({
        id: `iss-${key}-region`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'broken_relationship',
        severity: 'critical',
        description: `References unknown originRegionId "${obj.originRegionId}".`,
        recommendation: 'Map entry to a valid region in taxonomy.ts.',
      });
    }

    for (const dId of obj.domainIds) {
      if (!datasets.validDomainIds.has(dId)) {
        pushIssue({
          id: `iss-${key}-domain-${dId}`,
          entityKey: key,
          entityType: 'knowledge_object',
          entityTitle: obj.title,
          route,
          category: 'broken_relationship',
          severity: 'warning',
          description: `References unknown domainId "${dId}".`,
          recommendation: 'Ensure every domainId matches DOMAINS taxonomy.',
        });
      }
    }

    if (!obj.citations || obj.citations.length === 0) {
      pushIssue({
        id: `iss-${key}-cit`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'missing_citation',
        severity: 'critical',
        description: 'Entry has zero primary or scholarly citations.',
        recommendation: 'Attach at least one verifiable primary or peer-reviewed citation with locator.',
      });
    } else {
      for (const c of obj.citations) {
        if (!sourceById.has(c.sourceId)) {
          pushIssue({
            id: `iss-${key}-src-${c.sourceId}`,
            entityKey: key,
            entityType: 'knowledge_object',
            entityTitle: obj.title,
            route,
            category: 'broken_relationship',
            severity: 'critical',
            description: `Citation points to missing SourceRecord "${c.sourceId}".`,
            recommendation: 'Add source metadata to SOURCES or fix citation.sourceId.',
          });
        }
      }
    }

    if (
      !obj.body.overview?.trim() ||
      !obj.body.originAndHistory?.trim() ||
      obj.body.mainPrinciples.length === 0
    ) {
      pushIssue({
        id: `iss-${key}-empty`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'empty_section',
        severity: 'warning',
        description: 'One or more required analytical sections (overview, history, or core principles) are empty.',
        recommendation: 'Complete all ProfileBody fields to maintain archival parity.',
      });
    }

    if (obj.claimType === 'disputed' || obj.preservation !== 'directly_preserved') {
      pushIssue({
        id: `iss-${key}-cls`,
        entityKey: key,
        entityType: 'knowledge_object',
        entityTitle: obj.title,
        route,
        category: 'classification_review',
        severity: 'info',
        description: `Marked as "${obj.claimType}" (${obj.preservation.replace('_', ' ')}). Keep uncertainty badge visible.`,
        recommendation: 'Ensure interpretive/fragmentary provenance notice stays displayed to readers.',
      });
    }

    const mappedSources: KnowledgeSourceRef[] = (obj.citations || [])
      .map((c) => sourceById.get(c.sourceId))
      .filter((s): s is SourceRecord => Boolean(s))
      .map((s) => ({
        id: s.id,
        title: s.title,
        author: s.author,
        level: s.level,
        year: s.year,
        license: s.license,
        url: s.url,
      }));

    entities.push(
      buildEntityRecord(
        key,
        'knowledge_object',
        obj.title,
        route,
        mapObjectToClassification(obj),
        mapEditorialStatusToValidation(obj.status),
        mappedSources,
        obj.lastReviewedAt,
        obj.reviewer
      )
    );
  }

  // 2. Audit VERIFIED_QUOTES
  for (const q of datasets.quotes) {
    const key = `quote:${q.id}`;
    const route = objBySlug.has(q.objectSlug) ? `/objects/${q.objectSlug}` : '/explore';
    if (!objBySlug.has(q.objectSlug)) {
      pushIssue({
        id: `iss-${key}-target`,
        entityKey: key,
        entityType: 'quote',
        entityTitle: `Quote: ${q.authorOrTradition}`,
        route,
        category: 'broken_relationship',
        severity: 'warning',
        description: `Quote points to missing objectSlug "${q.objectSlug}".`,
        recommendation: 'Create matching KnowledgeObject or correct objectSlug.',
      });
    }
    if (!q.authorOrTradition?.trim() || !q.sourceLocation?.trim() || !q.translator?.trim()) {
      pushIssue({
        id: `iss-${key}-attr`,
        entityKey: key,
        entityType: 'quote',
        entityTitle: `Quote (${q.id})`,
        route,
        category: 'missing_author_attribution',
        severity: 'critical',
        description: 'Quote lacks explicit author, translator, or exact source locator.',
        recommendation: 'Record exact chapter/verse/page locator and translator credit.',
      });
    }
    if (q.attributionConfidence === 'disputed' || q.attributionConfidence === 'misattributed') {
      pushIssue({
        id: `iss-${key}-disp`,
        entityKey: key,
        entityType: 'quote',
        entityTitle: `Quote: ${q.authorOrTradition} (${q.sourceLocation})`,
        route,
        category: 'classification_review',
        severity: 'warning',
        description: `Attribution status is "${q.attributionConfidence}" — requires caution notice.`,
        recommendation: 'Keep disputed/traditional attribution disclaimer visible wherever cited.',
      });
    }

    entities.push(
      buildEntityRecord(
        key,
        'quote',
        `Quote · ${q.authorOrTradition} (${q.sourceLocation})`,
        route,
        q.attributionConfidence === 'disputed' || q.attributionConfidence === 'misattributed'
          ? 'Disputed attribution'
          : 'Historical fact',
        q.attributionConfidence === 'verified' ? 'verified' : 'partially_verified',
        [
          {
            id: `src-${q.id}`,
            title: q.sourceLocation,
            author: `${q.authorOrTradition} (tr. ${q.translator})`,
            level: 'primary',
            year: 'Historical',
            license: 'Scholarly Quote Reference',
          },
        ]
      )
    );
  }

  // 3. Audit RELATIONSHIPS
  for (const rel of datasets.relationships) {
    const key = `rel:${rel.id}`;
    const fromExists = objBySlug.has(rel.fromSlug);
    const toExists = objBySlug.has(rel.toSlug);
    const route = fromExists ? `/objects/${rel.fromSlug}` : '/graph';
    if (!fromExists || !toExists) {
      pushIssue({
        id: `iss-${key}-link`,
        entityKey: key,
        entityType: 'relationship',
        entityTitle: `${rel.fromSlug} → ${rel.toSlug}`,
        route,
        category: 'broken_relationship',
        severity: 'critical',
        description: `Graph edge references missing slug (${!fromExists ? rel.fromSlug : rel.toSlug}).`,
        recommendation: 'Repair slug reference in relationshipsAndPaths.ts.',
      });
    }
    if (!sourceById.has(rel.sourceId)) {
      pushIssue({
        id: `iss-${key}-cit`,
        entityKey: key,
        entityType: 'relationship',
        entityTitle: `${rel.fromSlug} → ${rel.toSlug}`,
        route,
        category: 'missing_citation',
        severity: 'critical',
        description: `Relationship edge missing valid sourceId "${rel.sourceId}".`,
        recommendation: 'Bind edge justification to a valid SourceRecord.',
      });
    }

    const src = sourceById.get(rel.sourceId);
    entities.push(
      buildEntityRecord(
        key,
        'relationship',
        `Edge: ${rel.fromSlug} [${rel.relationType}] ${rel.toSlug}`,
        route,
        'Scholarly interpretation',
        fromExists && toExists && src ? 'verified' : 'needs_verification',
        src
          ? [
              {
                id: src.id,
                title: src.title,
                author: src.author,
                level: src.level,
                year: src.year,
                license: src.license,
                url: src.url,
              },
            ]
          : []
      )
    );
  }

  // 4. Audit SACRED_TEXT_COLLECTIONS
  for (const txt of datasets.sacredTexts) {
    const key = `text:${txt.slug}`;
    const route = `/texts/${txt.slug}`;
    const src = sourceById.get(txt.sourceId);
    const verseCount = datasets.textVerses.filter((v) => v.textSlug === txt.slug).length;
    if (!src) {
      pushIssue({
        id: `iss-${key}-cit`,
        entityKey: key,
        entityType: 'sacred_text',
        entityTitle: txt.title,
        route,
        category: 'missing_citation',
        severity: 'critical',
        description: `Sacred text collection references missing sourceId "${txt.sourceId}".`,
        recommendation: 'Add edition/translator record to taxonomy SOURCES.',
      });
    }
    if (verseCount === 0) {
      pushIssue({
        id: `iss-${key}-empty`,
        entityKey: key,
        entityType: 'sacred_text',
        entityTitle: txt.title,
        route,
        category: 'empty_section',
        severity: 'info',
        description: 'Collection metadata exists but has zero digitized verses loaded yet.',
        recommendation: 'Digitize verified public-domain verses with translator attribution.',
      });
    }
    entities.push(
      buildEntityRecord(
        key,
        'sacred_text',
        txt.title,
        route,
        'Religious belief',
        src ? 'verified' : 'needs_verification',
        src
          ? [
              {
                id: src.id,
                title: src.title,
                author: src.author,
                level: src.level,
                year: src.year,
                license: src.license,
                url: src.url,
              },
            ]
          : []
      )
    );
  }

  // 5. Audit LEARNING_PATHS
  for (const pathItem of datasets.learningPaths) {
    const key = `path:${pathItem.slug}`;
    const route = '/paths';
    for (const step of pathItem.steps) {
      if (!objBySlug.has(step.objectSlug)) {
        pushIssue({
          id: `iss-${key}-step-${step.objectSlug}`,
          entityKey: key,
          entityType: 'learning_path',
          entityTitle: pathItem.title,
          route,
          category: 'broken_relationship',
          severity: 'critical',
          description: `Learning step "${step.title}" links to missing objectSlug "${step.objectSlug}".`,
          recommendation: 'Update step.objectSlug or add missing KnowledgeObject.',
        });
      }
    }
    entities.push(
      buildEntityRecord(
        key,
        'learning_path',
        `Path: ${pathItem.title}`,
        route,
        'Scholarly interpretation',
        'verified',
        []
      )
    );
  }

  // 6. Audit GLOBAL_THINKERS_SEED (flag uncertain attributions & duplicate slugs)
  const seenThinkerSlugs = new Set<string>();
  for (const seed of datasets.thinkerSeeds) {
    const key = `thinker:${seed.slug}`;
    const route = `/thinkers/${seed.slug}`;
    if (seenThinkerSlugs.has(seed.slug)) {
      pushIssue({
        id: `iss-${key}-dup`,
        entityKey: key,
        entityType: 'thinker_seed',
        entityTitle: seed.name,
        route,
        category: 'duplicate_record',
        severity: 'critical',
        description: `Duplicate thinker slug "${seed.slug}" detected in catalog.`,
        recommendation: 'Deduplicate or assign distinct canonical slug.',
      });
    } else {
      seenThinkerSlugs.add(seed.slug);
    }
    if (!seed.periodLabel?.trim() || !seed.summary?.trim()) {
      pushIssue({
        id: `iss-${key}-meta`,
        entityKey: key,
        entityType: 'thinker_seed',
        entityTitle: seed.name,
        route,
        category: 'missing_metadata',
        severity: 'warning',
        description: 'Thinker seed missing historical period label or biography summary.',
        recommendation: 'Provide verified periodization and biographical note.',
      });
    }
    if (seed.uncertainAttributionNote) {
      pushIssue({
        id: `iss-${key}-attr`,
        entityKey: key,
        entityType: 'thinker_seed',
        entityTitle: seed.name,
        route,
        category: 'classification_review',
        severity: 'info',
        description: seed.uncertainAttributionNote,
        recommendation: 'Keep uncertain attribution note visible on thinker page.',
      });
    }
    entities.push(
      buildEntityRecord(
        key,
        'thinker_seed',
        seed.name,
        route,
        seed.uncertainAttributionNote ? 'Disputed attribution' : 'Historical interpretation',
        seed.uncertainAttributionNote
          ? 'partially_verified'
          : seed.archiveSlug
          ? 'verified'
          : 'partially_verified',
        seed.archiveSlug && objBySlug.has(seed.archiveSlug)
          ? (objBySlug.get(seed.archiveSlug)?.citations ?? [])
              .map((c) => sourceById.get(c.sourceId))
              .filter((s): s is SourceRecord => Boolean(s))
              .map((s) => ({
                id: s.id,
                title: s.title,
                author: s.author,
                level: s.level,
                year: s.year,
                license: s.license,
                url: s.url,
              }))
          : []
      )
    );
  }

  // 7. Audit BOOK_CATALOG
  for (const book of datasets.bookCatalog) {
    const key = `book:${book.slug}`;
    const route = `/books/${book.slug}?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}`;
    if (!book.author?.trim() || !book.publicationYear?.trim()) {
      pushIssue({
        id: `iss-${key}-attr`,
        entityKey: key,
        entityType: 'book',
        entityTitle: book.title,
        route,
        category: 'missing_author_attribution',
        severity: 'critical',
        description: 'Book entry lacks author or publication period.',
        recommendation: 'Add verified author name and edition year.',
      });
    }
    entities.push(
      buildEntityRecord(
        key,
        'book',
        `Book: ${book.title}`,
        route,
        'Scholarly interpretation',
        'verified',
        [
          {
            id: `book-src-${book.slug}`,
            title: book.title,
            author: book.author,
            level: 'primary',
            year: book.publicationYear,
            license: book.copyrightNotice || 'Curated Book Studio',
            url: book.openLibraryUrl || book.publicDomainReadUrl,
          },
        ]
      )
    );
  }

  // 8. Audit HISTORICAL_ASSETS (Image/Monument attribution compliance)
  for (const asset of datasets.historicalAssets) {
    const key = `asset:${asset.id}`;
    const route = '/philosophy-room';
    if (!asset.creator?.trim() || !asset.license?.trim() || !asset.attribution?.trim()) {
      pushIssue({
        id: `iss-${key}-img-attr`,
        entityKey: key,
        entityType: 'historical_asset',
        entityTitle: asset.title,
        route,
        category: 'missing_image_attribution',
        severity: 'critical',
        description: 'Historical asset record missing creator, license, or attribution string.',
        recommendation: 'Complete creator, source, license, and attribution metadata.',
      });
    }
    entities.push(
      buildEntityRecord(
        key,
        'historical_asset',
        `Asset: ${asset.title}`,
        route,
        'Historical fact',
        'verified',
        [
          {
            id: asset.id,
            title: `${asset.title} (${asset.source})`,
            author: asset.creator,
            level: 'reference',
            year: asset.period,
            license: asset.license,
            url: asset.referenceUrl,
          },
        ]
      )
    );
  }

  // Summaries
  const statusCounts = {
    verifiedCount: 0,
    needsVerificationCount: 0,
    underReviewCount: 0,
    partiallyVerifiedCount: 0,
    disputedCount: 0,
    notReviewedCount: 0,
    rejectedCount: 0,
  };

  const classificationMap = new Map<ContentClassification, number>();
  for (const e of entities) {
    classificationMap.set(e.classification, (classificationMap.get(e.classification) ?? 0) + 1);
    switch (e.reviewStatus) {
      case 'verified':
        statusCounts.verifiedCount++;
        break;
      case 'needs_verification':
        statusCounts.needsVerificationCount++;
        break;
      case 'under_review':
        statusCounts.underReviewCount++;
        break;
      case 'partially_verified':
        statusCounts.partiallyVerifiedCount++;
        break;
      case 'disputed':
        statusCounts.disputedCount++;
        break;
      case 'rejected':
        statusCounts.rejectedCount++;
        break;
      case 'not_reviewed':
      default:
        statusCounts.notReviewedCount++;
        break;
    }
  }

  const categoryMap = new Map<ValidationIssueCategory, number>();
  for (const iss of issues) {
    categoryMap.set(iss.category, (categoryMap.get(iss.category) ?? 0) + 1);
  }

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalEntitiesAudited: entities.length,
      ...statusCounts,
      totalIssues: issues.length,
      criticalIssues: issues.filter((i) => i.severity === 'critical').length,
      warningIssues: issues.filter((i) => i.severity === 'warning').length,
      infoIssues: issues.filter((i) => i.severity === 'info').length,
    },
    categoryBreakdown: Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    classificationBreakdown: Array.from(classificationMap.entries())
      .map(([classification, count]) => ({ classification, count }))
      .sort((a, b) => b.count - a.count),
    issues,
    entities,
  };
}

export function isValidArchetypeId(id: string): id is ThinkerArchetypeId {
  return [
    'architect',
    'poet',
    'questioner',
    'storyteller',
    'investigator',
    'systems',
    'challenger',
    'synthesizer',
  ].includes(id);
}
