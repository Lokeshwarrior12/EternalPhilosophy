import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { DOMAINS, MASTER_LIBRARIES, REGIONS, SOURCES } from '../data/taxonomy.ts';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { SACRED_TEXT_COLLECTIONS, TEXT_VERSES, VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { LEARNING_PATHS, RELATIONSHIPS } from '../data/relationshipsAndPaths.ts';
import {
  buildComparisonMatrix,
  buildGraphNeighborhood,
  filterKnowledgeObjects,
  retrieveForQuestion,
  searchKnowledgeObjects,
} from '../shared/logic.ts';
import {
  advanceContributionStatus,
  createContribution,
  createCorrectionReport,
  deleteNote,
  flushStore,
  getStorageMode,
  getStore,
  hydrateStore,
  isKvDirty,
  logContentGap,
  saveRoyalDebate,
  saveRoyalSession,
  toggleBookmark,
  updateLearningProgress,
  updateRoyalProfile,
  upsertBookState,
  upsertNote,
  upsertValidationReview,
} from './store.ts';
import { buildThinkerArchive } from '../data/thinkerProfiles.ts';
import { exploreTopicWithEngine } from './resourceEngine.ts';
import { discoverVisualArchive } from './imageDiscovery.ts';
import { getOrBuildBookStudio, searchAndListBooks } from './bookStudioEngine.ts';
import { getDynamicThinkerProfile, listEncyclopediaThinkers } from './thinkersEngine.ts';
import { analyzeWithIntegrityLab } from './integrityEngine.ts';
import {
  conveneRoyalCouncil,
  converseWithRoyalThinker,
  evaluateRoyalGameInput,
  getRoyalCourtAiStatus,
  runRoyalDebateRound,
} from './royalCourtEngine.ts';
import {
  checkExternalSourceUrl,
  getSitewideValidationReport,
} from './validationLabEngine.ts';
import {
  BUFFET_CATEGORIES,
  PHILOSOPHY_ROOM_COLLECTIONS,
  PHILOSOPHY_ROOM_TOPICS,
} from '../data/philosophyRoomCatalog.ts';
import {
  PALACE_ENVIRONMENTS,
  ROYAL_HISTORICAL_ASSETS,
  THINKER_ARCHETYPES,
} from '../data/royalCourtData.ts';
import { filterRoomTopics } from '../shared/universeUpgradeLogic.ts';
import { isValidArchetypeId } from '../shared/royalCourtLogic.ts';
import type {
  BuffetCategoryId,
  ClaimType,
  ContentClassification,
  ConversationMessage,
  Debate,
  DebateArgument,
  EditorialStatus,
  ExplainVariant,
  ExplorerDepth,
  MediaEntityType,
  ObjectType,
  PalaceThemeId,
  RelationshipClass,
  ThinkerArchetypeId,
  ThinkerEraBucket,
  ThinkerInteractionMode,
  ThinkerRoleLabel,
  ThinkerSession,
  ValidationReviewStatus,
} from '../shared/types.ts';

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const api = express.Router();

  // Hydrate optional external store (KV/Upstash) and flush dirty mutations before response completes
  api.use(
    asyncHandler(async (req, res, next) => {
      await hydrateStore();

      if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
        const origJson = res.json.bind(res);
        res.json = ((body: unknown) => {
          if (!isKvDirty()) {
            return origJson(body);
          }
          void flushStore()
            .catch(() => {
              // fallback already handled in flushStore
            })
            .finally(() => {
              if (!res.headersSent) {
                origJson(body);
              }
            });
          return res;
        }) as Response['json'];
      }

      next();
    })
  );

  // Health
  api.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      objectsCount: KNOWLEDGE_OBJECTS.length,
      relationshipsCount: RELATIONSHIPS.length,
      librariesCount: MASTER_LIBRARIES.length,
      storageMode: getStorageMode(),
      aiConfigured: getRoyalCourtAiStatus().aiConfigured,
    });
  });

  // Taxonomy & Sources
  api.get('/meta/taxonomy', (_req, res) => {
    res.json({
      domains: DOMAINS,
      libraries: MASTER_LIBRARIES,
      regions: REGIONS,
      sources: SOURCES,
    });
  });

  // Filtered list of knowledge objects
  api.get('/objects', (req, res) => {
    const { type, domain, library, region, claimType, era, q } = req.query as Record<
      string,
      string | undefined
    >;
    const filtered = filterKnowledgeObjects(KNOWLEDGE_OBJECTS, {
      type: (type as ObjectType | 'all') || 'all',
      domain,
      library,
      region,
      claimType: (claimType as ClaimType | 'all') || 'all',
      era: (era as 'all' | 'ancient' | 'classical' | 'medieval' | 'modern') || 'all',
      q,
    });
    res.json({ items: filtered, total: filtered.length });
  });

  // Full profile by slug
  api.get('/objects/:slug', (req, res) => {
    const obj = KNOWLEDGE_OBJECTS.find((o) => o.slug === req.params.slug);
    if (!obj) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Knowledge object not found.' });
      return;
    }
    const relatedEdges = RELATIONSHIPS.filter(
      (r) => r.fromSlug === obj.slug || r.toSlug === obj.slug
    );
    const relatedObjects = relatedEdges
      .map((edge) => {
        const otherSlug = edge.fromSlug === obj.slug ? edge.toSlug : edge.fromSlug;
        const other = KNOWLEDGE_OBJECTS.find((o) => o.slug === otherSlug);
        return other ? { edge, object: other } : null;
      })
      .filter(Boolean);

    const quotes = VERIFIED_QUOTES.filter((q) => q.objectSlug === obj.slug);
    const citationsWithSources = obj.citations.map((c) => ({
      ...c,
      source: SOURCES.find((s) => s.id === c.sourceId) ?? null,
    }));

    res.json({
      object: obj,
      region: REGIONS.find((r) => r.id === obj.originRegionId) ?? null,
      domains: DOMAINS.filter((d) => obj.domainIds.includes(d.id)),
      libraries: MASTER_LIBRARIES.filter((l) => obj.librarySlugs.includes(l.slug)),
      citations: citationsWithSources,
      related: relatedObjects,
      quotes,
    });
  });

  // Complete Thinker Archive by slug
  api.get('/thinkers/:slug/archive', (req, res) => {
    const obj = KNOWLEDGE_OBJECTS.find((o) => o.slug === req.params.slug);
    if (!obj) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Thinker archive not found.' });
      return;
    }
    const relatedEdges = RELATIONSHIPS.filter(
      (r) => r.fromSlug === obj.slug || r.toSlug === obj.slug
    );
    const relatedObjects = relatedEdges
      .map((edge) => {
        const otherSlug = edge.fromSlug === obj.slug ? edge.toSlug : edge.fromSlug;
        const other = KNOWLEDGE_OBJECTS.find((o) => o.slug === otherSlug);
        return other ? { edge, object: other } : null;
      })
      .filter(
        (item): item is { edge: (typeof RELATIONSHIPS)[number]; object: (typeof KNOWLEDGE_OBJECTS)[number] } =>
          Boolean(item)
      );

    const quotes = VERIFIED_QUOTES.filter((q) => q.objectSlug === obj.slug);
    const citationsWithSources = obj.citations.map((c) => ({
      ...c,
      source: SOURCES.find((s) => s.id === c.sourceId) ?? null,
    }));

    const archive = buildThinkerArchive(obj, relatedObjects, quotes);
    res.json({
      object: obj,
      region: REGIONS.find((r) => r.id === obj.originRegionId) ?? null,
      domains: DOMAINS.filter((d) => obj.domainIds.includes(d.id)),
      libraries: MASTER_LIBRARIES.filter((l) => obj.librarySlugs.includes(l.slug)),
      citations: citationsWithSources,
      related: relatedObjects,
      quotes,
      archive,
    });
  });

  // 250+ Global Thinkers & Philosophers Encyclopedia
  api.get('/encyclopedia/thinkers', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const collectionId = typeof req.query.collection === 'string' ? req.query.collection : undefined;
    const region = typeof req.query.region === 'string' ? req.query.region : undefined;
    const era = typeof req.query.era === 'string' ? (req.query.era as ThinkerEraBucket | 'all') : 'all';
    const role = typeof req.query.role === 'string' ? (req.query.role as ThinkerRoleLabel | 'all') : 'all';
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 24;

    const payload = listEncyclopediaThinkers({
      q,
      collectionId,
      region,
      era,
      role,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 24,
    });
    res.json(payload);
  });

  api.get(
    '/encyclopedia/thinkers/:slug',
    asyncHandler(async (req, res) => {
      try {
        const profile = await getDynamicThinkerProfile(req.params.slug);
        if (!profile) {
          res
            .status(404)
            .json({ code: 'NOT_FOUND', message: 'Thinker not found in global encyclopedia.' });
          return;
        }
        res.json(profile);
      } catch {
        res
          .status(500)
          .json({ code: 'THINKER_PROFILE_ERROR', message: 'Unable to load thinker profile.' });
      }
    })
  );

  // Philosophy Room Collections & Buffet Topics
  api.get('/room/topics', (req, res) => {
    const collectionId = typeof req.query.collection === 'string' ? req.query.collection : 'all';
    const buffetCategory =
      typeof req.query.buffet === 'string' ? (req.query.buffet as BuffetCategoryId | 'all') : 'all';
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const topics = filterRoomTopics(PHILOSOPHY_ROOM_TOPICS, {
      collectionId,
      buffetCategory,
      q,
    });
    res.json({
      collections: PHILOSOPHY_ROOM_COLLECTIONS,
      buffetCategories: BUFFET_CATEGORIES,
      topics,
    });
  });

  // Knowledge Integrity Lab Epistemic Verification + Validation Dashboard
  api.post(
    '/integrity/analyze',
    asyncHandler(async (req, res) => {
      const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      if (!query || query.length < 3) {
        res.status(400).json({
          code: 'INVALID_QUERY',
          message: 'Please provide a question or claim (at least 3 characters) to verify.',
        });
        return;
      }
      try {
        const result = await analyzeWithIntegrityLab(query);
        res.json(result);
      } catch {
        res.status(500).json({
          code: 'INTEGRITY_ERROR',
          message: 'Unable to complete Knowledge Integrity analysis right now.',
        });
      }
    })
  );

  api.get('/integrity/validation-report', (_req, res) => {
    try {
      const report = getSitewideValidationReport();
      res.json(report);
    } catch {
      res.status(500).json({
        code: 'VALIDATION_REPORT_ERROR',
        message: 'Unable to generate sitewide validation report.',
      });
    }
  });

  api.post('/integrity/reviews', (req, res) => {
    const { entityKey, status, classification, actor, note, currentStatus } = req.body ?? {};
    if (!entityKey || !status || !classification) {
      res.status(400).json({
        code: 'INVALID_REVIEW_INPUT',
        message: 'entityKey, status, and classification are required.',
      });
      return;
    }
    const review = upsertValidationReview({
      entityKey: String(entityKey),
      status: status as ValidationReviewStatus,
      classification: classification as ContentClassification,
      actor: typeof actor === 'string' ? actor : 'Editorial Reviewer',
      note: typeof note === 'string' ? note : 'Reviewed in Validation Lab.',
      currentStatus: currentStatus as ValidationReviewStatus | undefined,
    });
    res.json({ review });
  });

  api.post(
    '/integrity/check-url',
    asyncHandler(async (req, res) => {
      const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      if (!url) {
        res.status(400).json({ code: 'INVALID_URL', message: 'A valid URL string is required.' });
        return;
      }
      const result = await checkExternalSourceUrl(url);
      res.json(result);
    })
  );

  // THE ROYAL COURT OF THINKERS — State, Profile, AI Council & Debates
  api.get('/royal-court/state', (_req, res) => {
    const store = getStore();
    res.json({
      aiStatus: getRoyalCourtAiStatus(),
      royalProfile: store.royalProfile,
      palaces: PALACE_ENVIRONMENTS,
      archetypes: THINKER_ARCHETYPES,
      historicalAssets: ROYAL_HISTORICAL_ASSETS,
    });
  });

  api.post('/royal-court/profile', (req, res) => {
    const body = req.body ?? {};
    const royalProfile = updateRoyalProfile({
      royalTitle: typeof body.royalTitle === 'string' ? body.royalTitle : undefined,
      sovereignName: typeof body.sovereignName === 'string' ? body.sovereignName : undefined,
      preferredPalaceTheme:
        typeof body.preferredPalaceTheme === 'string'
          ? (body.preferredPalaceTheme as PalaceThemeId)
          : undefined,
      toggleFavoriteThinker:
        typeof body.toggleFavoriteThinker === 'string' && isValidArchetypeId(body.toggleFavoriteThinker)
          ? body.toggleFavoriteThinker
          : undefined,
      incrementPreferredThinker:
        typeof body.incrementPreferredThinker === 'string' &&
        isValidArchetypeId(body.incrementPreferredThinker)
          ? body.incrementPreferredThinker
          : undefined,
      addJournalEntry:
        body.addJournalEntry && typeof body.addJournalEntry.content === 'string'
          ? {
              title: String(body.addJournalEntry.title ?? ''),
              topic: String(body.addJournalEntry.topic ?? ''),
              content: String(body.addJournalEntry.content),
            }
          : undefined,
      deleteJournalId: typeof body.deleteJournalId === 'string' ? body.deleteJournalId : undefined,
      addExploredQuestion:
        typeof body.addExploredQuestion === 'string' ? body.addExploredQuestion : undefined,
      philosophyAnswers:
        body.philosophyAnswers && typeof body.philosophyAnswers === 'object'
          ? (body.philosophyAnswers as Record<string, number>)
          : undefined,
      recordDecision:
        body.recordDecision && typeof body.recordDecision.decisionSummary === 'string'
          ? body.recordDecision
          : undefined,
      unlockAchievement:
        typeof body.unlockAchievement === 'string' ? body.unlockAchievement : undefined,
      incrementGamesCompleted: Boolean(body.incrementGamesCompleted),
    });
    res.json({ royalProfile });
  });

  api.post('/royal-court/sessions', (req, res) => {
    const session = req.body?.session as ThinkerSession | undefined;
    if (!session || !session.id || !session.topic) {
      res.status(400).json({ code: 'INVALID_SESSION', message: 'Valid session object required.' });
      return;
    }
    const royalProfile = saveRoyalSession(session);
    res.json({ royalProfile });
  });

  api.post('/royal-court/debates/save', (req, res) => {
    const debate = req.body?.debate as Debate | undefined;
    if (!debate || !debate.id || !debate.topic) {
      res.status(400).json({ code: 'INVALID_DEBATE', message: 'Valid debate record required.' });
      return;
    }
    const royalProfile = saveRoyalDebate(debate);
    res.json({ royalProfile });
  });

  api.post(
    '/royal-court/converse',
    asyncHandler(async (req, res) => {
      const { archetypeId, topic, prompt, mode, history, inviteTargetId } = req.body ?? {};
      if (!archetypeId || !isValidArchetypeId(String(archetypeId))) {
        res
          .status(400)
          .json({ code: 'INVALID_ARCHETYPE', message: 'Valid thinker archetypeId is required.' });
        return;
      }
      const cleanPrompt = typeof prompt === 'string' ? prompt.trim() : '';
      const cleanTopic =
        typeof topic === 'string' ? topic.trim() : cleanPrompt || 'Nature of Reality';
      if (!cleanPrompt && !cleanTopic) {
        res.status(400).json({ code: 'INVALID_INPUT', message: 'Topic or question is required.' });
        return;
      }
      if (cleanPrompt) {
        updateRoyalProfile({ addExploredQuestion: cleanPrompt });
      }
      const result = await converseWithRoyalThinker({
        archetypeId: archetypeId as ThinkerArchetypeId,
        topic: cleanTopic,
        prompt: cleanPrompt || `Examine "${cleanTopic}"`,
        mode: (typeof mode === 'string' ? mode : 'ask') as ThinkerInteractionMode,
        history: Array.isArray(history) ? (history as ConversationMessage[]) : [],
        inviteTargetId:
          typeof inviteTargetId === 'string' && isValidArchetypeId(inviteTargetId)
            ? inviteTargetId
            : undefined,
      });
      res.json(result);
    })
  );

  api.post(
    '/royal-court/council',
    asyncHandler(async (req, res) => {
      const { topic, question, participantIds, history } = req.body ?? {};
      const cleanQuestion = typeof question === 'string' ? question.trim() : '';
      const cleanTopic = typeof topic === 'string' ? topic.trim() : cleanQuestion;
      if (!cleanTopic) {
        res
          .status(400)
          .json({ code: 'INVALID_INPUT', message: 'Council topic or question is required.' });
        return;
      }
      updateRoyalProfile({ addExploredQuestion: cleanQuestion || cleanTopic });
      const ids = Array.isArray(participantIds)
        ? participantIds.filter(
            (id): id is ThinkerArchetypeId => typeof id === 'string' && isValidArchetypeId(id)
          )
        : [];
      const result = await conveneRoyalCouncil({
        topic: cleanTopic,
        question: cleanQuestion || cleanTopic,
        participantIds: ids,
        history: Array.isArray(history) ? (history as ConversationMessage[]) : [],
      });
      res.json(result);
    })
  );

  api.post(
    '/royal-court/debate',
    asyncHandler(async (req, res) => {
      const { topic, thinkerAId, thinkerBId, round, priorArguments, userInterrupt } = req.body ?? {};
      if (
        !topic ||
        !isValidArchetypeId(String(thinkerAId)) ||
        !isValidArchetypeId(String(thinkerBId))
      ) {
        res.status(400).json({
          code: 'INVALID_DEBATE_INPUT',
          message: 'Topic and two valid thinker seats required.',
        });
        return;
      }
      const result = await runRoyalDebateRound({
        topic: String(topic).trim(),
        thinkerAId: thinkerAId as ThinkerArchetypeId,
        thinkerBId: thinkerBId as ThinkerArchetypeId,
        round: typeof round === 'number' && round > 0 ? round : 1,
        priorArguments: Array.isArray(priorArguments) ? (priorArguments as DebateArgument[]) : [],
        userInterrupt: typeof userInterrupt === 'string' ? userInterrupt.trim() : undefined,
      });
      res.json(result);
    })
  );

  api.post(
    '/royal-court/game-evaluate',
    asyncHandler(async (req, res) => {
      const { gameType, prompt, userInput } = req.body ?? {};
      if (!userInput || !String(userInput).trim()) {
        res.status(400).json({
          code: 'INVALID_INPUT',
          message: 'Please provide your written defense or verdict.',
        });
        return;
      }
      const result = await evaluateRoyalGameInput({
        gameType: gameType === 'final_judgment' ? 'final_judgment' : 'defend_belief',
        prompt: String(prompt ?? ''),
        userInput: String(userInput).trim(),
      });
      res.json(result);
    })
  );

  // AI-Powered Knowledge Explorer & Verified Internet Resource Engine
  api.post(
    '/explorer/topic',
    asyncHandler(async (req, res) => {
      const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
      const rawSlug = typeof req.body?.slug === 'string' ? req.body.slug.trim() : undefined;
      const rawDepth = typeof req.body?.depth === 'string' ? req.body.depth.trim() : 'intermediate';
      const rawVariant = typeof req.body?.variant === 'string' ? req.body.variant.trim() : 'default';

      if ((!rawTopic || rawTopic.length < 2) && !rawSlug) {
        res.status(400).json({
          code: 'INVALID_TOPIC',
          message: 'Please provide a topic name (at least 2 characters) or object slug.',
        });
        return;
      }
      if (rawTopic.length > 180) {
        res.status(400).json({
          code: 'TOPIC_TOO_LONG',
          message: 'Topic query must be 180 characters or fewer.',
        });
        return;
      }

      const allowedDepths = new Set<ExplorerDepth>([
        'beginner',
        'intermediate',
        'advanced',
        'research',
      ]);
      const allowedVariants = new Set<ExplainVariant>([
        'default',
        'simpler',
        'examples',
        'comparisons',
        'diagram',
        'deeper',
      ]);

      const depth: ExplorerDepth = allowedDepths.has(rawDepth as ExplorerDepth)
        ? (rawDepth as ExplorerDepth)
        : 'intermediate';
      const variant: ExplainVariant = allowedVariants.has(rawVariant as ExplainVariant)
        ? (rawVariant as ExplainVariant)
        : 'default';

      try {
        const payload = await exploreTopicWithEngine({
          topic: rawTopic,
          slug: rawSlug,
          depth,
          variant,
        });
        res.json(payload);
      } catch {
        res.status(500).json({
          code: 'EXPLORER_ERROR',
          message: 'Unable to explore topic right now. Please try again.',
        });
      }
    })
  );

  // Automatic Real Image Discovery (Wikimedia Commons, Wikipedia, Open Library, LOC, optional Google CSE)
  api.get(
    '/media/discover',
    asyncHandler(async (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const rawType = typeof req.query.type === 'string' ? req.query.type.trim() : 'topic';
      const author = typeof req.query.author === 'string' ? req.query.author.trim() : undefined;

      if (!q || q.length < 2) {
        res.status(400).json({
          code: 'INVALID_QUERY',
          message: 'Provide at least 2 characters for visual archive discovery.',
        });
        return;
      }

      const allowedTypes = new Set<MediaEntityType>([
        'thinker',
        'book',
        'concept',
        'school',
        'tradition',
        'theory',
        'text',
        'practice',
        'topic',
      ]);
      const entityType: MediaEntityType = allowedTypes.has(rawType as MediaEntityType)
        ? (rawType as MediaEntityType)
        : 'topic';

      try {
        const archive = await discoverVisualArchive({ query: q, entityType, author });
        res.json(archive);
      } catch {
        res.status(500).json({
          code: 'MEDIA_DISCOVERY_ERROR',
          message: 'Unable to retrieve visual archive right now.',
        });
      }
    })
  );

  // Visual Book Learning Studio — Catalog & Open Library Discovery
  api.get(
    '/books',
    asyncHandler(async (req, res) => {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;
      try {
        const result = await searchAndListBooks(q);
        res.json(result);
      } catch {
        res.status(500).json({
          code: 'BOOK_SEARCH_ERROR',
          message: 'Unable to load books catalog right now.',
        });
      }
    })
  );

  api.get(
    '/books/:slug',
    asyncHandler(async (req, res) => {
      const slug = req.params.slug;
      const title = typeof req.query.title === 'string' ? req.query.title.trim() : undefined;
      const author = typeof req.query.author === 'string' ? req.query.author.trim() : undefined;
      try {
        const book = await getOrBuildBookStudio({ slug, title, author });
        res.json({ book });
      } catch {
        res.status(500).json({
          code: 'BOOK_STUDIO_ERROR',
          message: 'Unable to build interactive book studio right now.',
        });
      }
    })
  );

  // Graph neighborhood for an object
  api.get('/objects/:slug/graph', (req, res) => {
    const depth = Math.min(3, Math.max(1, Number(req.query.depth || 2)));
    const typesParam = (req.query.types as string | undefined) ?? '';
    const classes = typesParam
      ? (typesParam.split(',').filter(Boolean) as RelationshipClass[])
      : undefined;
    const neighborhood = buildGraphNeighborhood(
      KNOWLEDGE_OBJECTS,
      RELATIONSHIPS,
      req.params.slug,
      depth,
      classes
    );
    res.json(neighborhood);
  });

  // Full Knowledge Graph
  api.get('/graph', (req, res) => {
    const typesParam = (req.query.types as string | undefined) ?? '';
    const classes = typesParam
      ? (typesParam.split(',').filter(Boolean) as RelationshipClass[])
      : undefined;
    const center = (req.query.center as string | undefined) || undefined;
    const depth = Number(req.query.depth || 2);
    const graph = buildGraphNeighborhood(KNOWLEDGE_OBJECTS, RELATIONSHIPS, center, depth, classes);
    res.json(graph);
  });

  // Sacred Texts & Verses
  api.get('/texts', (_req, res) => {
    res.json({ collections: SACRED_TEXT_COLLECTIONS, sources: SOURCES });
  });

  api.get('/texts/:slug/verses', (req, res) => {
    const collection = SACRED_TEXT_COLLECTIONS.find((t) => t.slug === req.params.slug);
    if (!collection) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Sacred text collection not found.' });
      return;
    }
    const chapterParam = req.query.chapter ? Number(req.query.chapter) : undefined;
    const verses = TEXT_VERSES.filter(
      (v) =>
        v.textSlug === collection.slug &&
        (chapterParam === undefined || v.chapter === chapterParam)
    );
    res.json({
      collection,
      verses,
      source: SOURCES.find((s) => s.id === collection.sourceId) ?? null,
    });
  });

  // Quotes Archive
  api.get('/quotes', (req, res) => {
    const confidence = req.query.confidence as string | undefined;
    const q = (req.query.q as string | undefined)?.toLowerCase().trim();
    const quotes = VERIFIED_QUOTES.filter((quote) => {
      if (confidence && confidence !== 'all' && quote.attributionConfidence !== confidence) {
        return false;
      }
      if (q) {
        const hay = `${quote.translation} ${quote.originalText} ${quote.authorOrTradition} ${quote.sourceLocation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json({ quotes });
  });

  // Search & Autocomplete
  api.get('/search', (req, res) => {
    const q = (req.query.q as string | undefined) ?? '';
    const hits = searchKnowledgeObjects(KNOWLEDGE_OBJECTS, q, 25);
    res.json({ query: q, results: hits });
  });

  api.get('/search/suggest', (req, res) => {
    const q = (req.query.q as string | undefined) ?? '';
    const hits = searchKnowledgeObjects(KNOWLEDGE_OBJECTS, q, 7);
    res.json({
      suggestions: hits.map((h) => ({
        slug: h.object.slug,
        title: h.object.title,
        titleNative: h.object.titleNative,
        type: h.object.type,
        periodLabel: h.object.periodLabel,
      })),
    });
  });

  // Question Explorer (RAG over verified objects & quotes; never fabricates quotes)
  api.post(
    '/questions/ask',
    asyncHandler(async (req, res) => {
      const question = String(req.body?.question ?? '').trim();
      if (!question || question.length < 3) {
        res.status(400).json({
          code: 'INVALID_QUESTION',
          message: 'Please enter a philosophical or scientific question (at least 3 characters).',
        });
        return;
      }

      const baseResult = retrieveForQuestion(
        question,
        KNOWLEDGE_OBJECTS,
        VERIFIED_QUOTES,
        RELATIONSHIPS
      );
      if (baseResult.confidence === 'limited_coverage') {
        logContentGap(question);
      }

      const ai = getGeminiClient();
      if (!ai || baseResult.confidence === 'limited_coverage') {
        res.json(baseResult);
        return;
      }

      try {
        const retrievedContext = baseResult.perspectives
          .map(
            (p) =>
              `- Tradition/Object: ${p.tradition} (${p.objectSlug}) | Claim: ${p.claimType} | Citation: ${p.citationLocator} | Summary: ${p.summary}`
          )
          .join('\n');
        const scienceContext = baseResult.sciences
          .map(
            (s) =>
              `- Science/Theory: ${s.title} (${s.objectSlug}) | Evidence: ${s.evidenceStatus} | Citation: ${s.citationLocator} | Summary: ${s.summary}`
          )
          .join('\n');

        const geminiPromise = ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `User question: "${question}"

Verified Knowledge Objects retrieved from Eternal Philosophy archive:
${retrievedContext}

Verified Scientific/Theory Frameworks retrieved:
${scienceContext}

Synthesize a clear, balanced, non-Western-default response grounded ONLY in the verified objects above. Distinguish tradition claims ("the tradition teaches") from historical records and scientific hypotheses. Do NOT invent quotes or citations.`,
          config: {
            systemInstruction:
              'You are the scholarly synthesis engine for Eternal Philosophy. Only summarize retrieved verified context. Never fabricate quotes, sources, or claims.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                debates: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                openQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
            },
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 7000);
        });

        const response = await Promise.race([geminiPromise, timeoutPromise]);

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          summary?: string;
          debates?: string[];
          openQuestions?: string[];
        };

        res.json({
          ...baseResult,
          summary: parsed.summary || baseResult.summary,
          debates:
            parsed.debates && parsed.debates.length > 0 ? parsed.debates : baseResult.debates,
          openQuestions:
            parsed.openQuestions && parsed.openQuestions.length > 0
              ? parsed.openQuestions
              : baseResult.openQuestions,
          mode: 'gemini-rag',
        });
      } catch {
        res.json(baseResult);
      }
    })
  );

  // Compare Ideas
  api.get('/compare', (req, res) => {
    const idsParam = (req.query.ids as string | undefined) ?? 'advaita-vedanta,dvaita-vedanta';
    const slugs = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const matrix = buildComparisonMatrix(KNOWLEDGE_OBJECTS, RELATIONSHIPS, slugs);
    res.json(matrix);
  });

  // Timeline
  api.get('/timeline', (req, res) => {
    const from = req.query.from !== undefined ? Number(req.query.from) : -2000;
    const to = req.query.to !== undefined ? Number(req.query.to) : 2026;
    const domain = req.query.domain as string | undefined;

    const entries = KNOWLEDGE_OBJECTS.filter((o) => {
      if (o.periodStart < from || o.periodStart > to) return false;
      if (domain && domain !== 'all' && !o.domainIds.includes(domain)) return false;
      return true;
    }).sort((a, b) => a.periodStart - b.periodStart);

    res.json({ entries });
  });

  // Regional Atlas
  api.get('/atlas/regions', (_req, res) => {
    const regionsWithCounts = REGIONS.map((region) => {
      const items = KNOWLEDGE_OBJECTS.filter((o) => o.originRegionId === region.id);
      return {
        ...region,
        count: items.length,
        featuredObjects: items.slice(0, 6),
      };
    });
    res.json({ regions: regionsWithCounts });
  });

  // Learning Paths
  api.get('/paths', (_req, res) => {
    res.json({ paths: LEARNING_PATHS });
  });

  api.get('/paths/:slug', (req, res) => {
    const found = LEARNING_PATHS.find((p) => p.slug === req.params.slug);
    if (!found) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Learning path not found.' });
      return;
    }
    res.json({ path: found });
  });

  // User Data (Bookmarks, Notes, Progress, Book Studio Resume State)
  api.get('/me', (_req, res) => {
    const store = getStore();
    res.json({
      bookmarks: store.bookmarks,
      notes: store.notes,
      progress: store.progress,
      bookStates: store.bookStates ?? {},
    });
  });

  api.post('/me/books/:slug', (req, res) => {
    const bookSlug = req.params.slug;
    if (!bookSlug || bookSlug.length < 2) {
      res.status(400).json({ code: 'INVALID_BOOK_SLUG', message: 'Valid book slug required.' });
      return;
    }
    const {
      title,
      author,
      bookmarked,
      notes,
      lastChapterIndex,
      lastSlideIndex,
      completedQuizIds,
    } = req.body ?? {};
    const state = upsertBookState(bookSlug, {
      title: typeof title === 'string' ? title : undefined,
      author: typeof author === 'string' ? author : undefined,
      bookmarked: typeof bookmarked === 'boolean' ? bookmarked : undefined,
      notes: typeof notes === 'string' ? notes : undefined,
      lastChapterIndex: typeof lastChapterIndex === 'number' ? lastChapterIndex : undefined,
      lastSlideIndex: typeof lastSlideIndex === 'number' ? lastSlideIndex : undefined,
      completedQuizIds: Array.isArray(completedQuizIds)
        ? completedQuizIds.filter((id): id is string => typeof id === 'string')
        : undefined,
    });
    res.json({ state });
  });

  api.post('/me/bookmarks', (req, res) => {
    const { objectSlug, title, type } = req.body ?? {};
    if (!objectSlug || !title || !type) {
      res
        .status(400)
        .json({ code: 'INVALID_INPUT', message: 'objectSlug, title, and type are required.' });
      return;
    }
    const result = toggleBookmark({ objectSlug, title, type });
    res.json(result);
  });

  api.post('/me/notes', (req, res) => {
    const { objectSlug, objectTitle, content } = req.body ?? {};
    if (!objectSlug || !objectTitle || typeof content !== 'string' || !content.trim()) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        message: 'objectSlug, objectTitle, and non-empty note content are required.',
      });
      return;
    }
    const notes = upsertNote(objectSlug, objectTitle, content.trim());
    res.json({ notes });
  });

  api.delete('/me/notes/:id', (req, res) => {
    const notes = deleteNote(req.params.id);
    res.json({ notes });
  });

  api.post('/me/progress', (req, res) => {
    const { pathSlug, completedSlug, quizScore } = req.body ?? {};
    if (!pathSlug) {
      res.status(400).json({ code: 'INVALID_INPUT', message: 'pathSlug is required.' });
      return;
    }
    const updated = updateLearningProgress(pathSlug, completedSlug, quizScore);
    res.json({ progress: updated });
  });

  // Community Publishing & Editorial Workflow
  api.get('/contributions', (_req, res) => {
    const store = getStore();
    res.json({
      contributions: store.contributions,
      corrections: store.corrections,
    });
  });

  api.post('/contributions', (req, res) => {
    const {
      title,
      titleNative,
      type,
      regionId,
      domainId,
      summary,
      sourceCitation,
      claimType,
      sensitivity,
      submittedBy,
    } = req.body ?? {};
    if (!title?.trim() || !summary?.trim() || !sourceCitation?.trim() || !submittedBy?.trim()) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message:
          'Title, summary, primary/scholarly source citation, and contributor name are all required.',
      });
      return;
    }
    const created = createContribution({
      title: title.trim(),
      titleNative: titleNative?.trim() || undefined,
      type: type || 'concept',
      regionId: regionId || 'india',
      domainId: domainId || 'philosophy',
      summary: summary.trim(),
      sourceCitation: sourceCitation.trim(),
      claimType: claimType || 'tradition_teaches',
      sensitivity: sensitivity || 'open',
      submittedBy: submittedBy.trim(),
    });
    res.status(201).json({ contribution: created });
  });

  api.patch('/contributions/:id/status', (req, res) => {
    const { nextStatus, actor, note } = req.body ?? {};
    if (!nextStatus || !actor?.trim()) {
      res.status(400).json({ code: 'INVALID_INPUT', message: 'nextStatus and actor are required.' });
      return;
    }
    try {
      const updated = advanceContributionStatus(
        req.params.id,
        nextStatus as EditorialStatus,
        actor.trim(),
        String(note || 'Editorial review transition')
      );
      res.json({ contribution: updated });
    } catch (err) {
      res.status(400).json({
        code: 'INVALID_TRANSITION',
        message: err instanceof Error ? err.message : 'Unable to transition status.',
      });
    }
  });

  // Error / Citation Correction Reports
  api.post('/feedback/correction', (req, res) => {
    const { objectSlug, issueType, description, suggestedSource } = req.body ?? {};
    if (!objectSlug || !description?.trim()) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: 'objectSlug and correction description are required.',
      });
      return;
    }
    const report = createCorrectionReport({
      objectSlug,
      issueType: issueType || 'citation',
      description: description.trim(),
      suggestedSource: suggestedSource?.trim() || undefined,
    });
    res.status(201).json({ report });
  });

  // Unknown API route fallback
  api.use((_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'API endpoint not found.' });
  });

  app.use('/api/v1', api);

  // Sanitized JSON error handler (never expose raw stack traces or file paths)
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[API Error] ${req.method} ${req.path}: ${msg}`);
    if (res.headersSent) return;
    if (
      err &&
      typeof err === 'object' &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed'
    ) {
      res.status(400).json({ code: 'INVALID_JSON', message: 'Invalid JSON request payload.' });
      return;
    }
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred. Please try again.',
    });
  });

  return { app, api };
}
