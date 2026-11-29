import type {
  BookOverviewRecord,
  BookSummaryCard,
  BookUserState,
  BuffetCategoryId,
  ContentClassification,
  ContentValidationReport,
  Contribution,
  ConversationMessage,
  CorrectionReport,
  Debate,
  DebateArgument,
  Domain,
  DynamicThinkerProfile,
  EditorialReview,
  EditorialStatus,
  ExplainVariant,
  ExplorerDepth,
  ExtendedThinkerArchive,
  GlobalThinkerCollection,
  GlobalThinkerSeed,
  HistoricalAssetRecord,
  ImageDiscoveryResult,
  IntegrityAnalysisResult,
  KnowledgeObject,
  LearningPath,
  LibraryEntry,
  MediaEntityType,
  PalaceEnvironment,
  PalaceThemeId,
  PhilosophyRoomCollection,
  PhilosophyRoomTopic,
  PlatformGroundReference,
  QuestionResponse,
  Quote,
  Region,
  Relationship,
  RelationshipClass,
  RoyalCouncilResponsePayload,
  RoyalCourtUserProfile,
  SacredTextCollection,
  SourceRecord,
  TextVerse,
  ThinkerArchetypeId,
  ThinkerArchetypeProfile,
  ThinkerEraBucket,
  ThinkerInteractionMode,
  ThinkerRoleLabel,
  ThinkerSession,
  TopicExplorationPayload,
  UrlReachabilityResult,
  UserBookmark,
  UserDecision,
  UserNote,
  UserProgress,
  ValidationReviewStatus,
} from '../shared/types';
import type { ComparisonMatrixResult, SearchHit } from '../shared/logic';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function sanitizeErrorMessage(status: number, rawMessage?: string): string {
  const trimmed = (rawMessage ?? '').trim();
  const looksLikeHtmlOrTrace =
    !trimmed ||
    trimmed.startsWith('<') ||
    trimmed.includes('<!DOCTYPE') ||
    trimmed.includes('\n    at ');

  if (!looksLikeHtmlOrTrace && trimmed.length <= 240) {
    return trimmed;
  }
  if (status === 404) {
    return 'The requested archive resource or endpoint could not be found.';
  }
  if (status >= 500) {
    return 'The archive service encountered an internal error. Please try again.';
  }
  return `Request failed (${status}). Please try again.`;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the archive service. Please check your connection and try again.',
      0,
      'NETWORK_ERROR'
    );
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  if (!res.ok) {
    let rawMessage: string | undefined;
    let code: string | undefined;
    if (isJson) {
      try {
        const errBody = (await res.json()) as { message?: string; code?: string };
        rawMessage = errBody?.message;
        code = errBody?.code;
      } catch {
        // ignore invalid json body
      }
    } else if (res.status === 404) {
      code = 'ENDPOINT_NOT_FOUND';
      rawMessage = 'Archive API endpoint is unreachable right now. Please try again shortly.';
    }

    throw new ApiError(
      sanitizeErrorMessage(res.status, rawMessage),
      res.status,
      code ?? (res.status === 404 ? 'NOT_FOUND' : 'API_ERROR')
    );
  }

  if (!isJson) {
    throw new ApiError(
      'Archive service returned an unexpected non-JSON response. Please retry.',
      res.status || 502,
      'INVALID_RESPONSE'
    );
  }

  return res.json() as Promise<T>;
}

export interface TaxonomyPayload {
  domains: Domain[];
  libraries: LibraryEntry[];
  regions: Region[];
  sources: SourceRecord[];
}

export interface ProfilePayload {
  object: KnowledgeObject;
  region: Region | null;
  domains: Domain[];
  libraries: LibraryEntry[];
  citations: {
    sourceId: string;
    locator: string;
    excerpt: string;
    note?: string;
    source: SourceRecord | null;
  }[];
  related: { edge: Relationship; object: KnowledgeObject }[];
  quotes: Quote[];
}

export interface ThinkerArchivePayload extends ProfilePayload {
  archive: ExtendedThinkerArchive;
}

export interface RegionWithCount extends Region {
  count: number;
  featuredObjects: KnowledgeObject[];
}

export interface MePayload {
  bookmarks: UserBookmark[];
  notes: UserNote[];
  progress: UserProgress[];
  bookStates: Record<string, BookUserState>;
}

export const api = {
  getTaxonomy: () => requestJson<TaxonomyPayload>('/api/v1/meta/taxonomy'),

  getObjects: (params?: Record<string, string | undefined>) => {
    const search = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v && v !== 'all') search.set(k, v);
      }
    }
    const qs = search.toString();
    return requestJson<{ items: KnowledgeObject[]; total: number }>(
      `/api/v1/objects${qs ? `?${qs}` : ''}`
    );
  },

  getObjectBySlug: (slug: string) =>
    requestJson<ProfilePayload>(`/api/v1/objects/${encodeURIComponent(slug)}`),

  getThinkerArchive: (slug: string) =>
    requestJson<ThinkerArchivePayload>(`/api/v1/thinkers/${encodeURIComponent(slug)}/archive`),

  getEncyclopediaThinkers: (params?: {
    q?: string;
    collection?: string;
    region?: string;
    era?: ThinkerEraBucket | 'all';
    role?: ThinkerRoleLabel | 'all';
    page?: number;
    limit?: number;
  }) => {
    const search = new URLSearchParams();
    if (params?.q) search.set('q', params.q);
    if (params?.collection && params.collection !== 'all') search.set('collection', params.collection);
    if (params?.region && params.region !== 'all') search.set('region', params.region);
    if (params?.era && params.era !== 'all') search.set('era', params.era);
    if (params?.role && params.role !== 'all') search.set('role', params.role);
    if (params?.page) search.set('page', String(params.page));
    if (params?.limit) search.set('limit', String(params.limit));
    const qs = search.toString();
    return requestJson<{
      items: GlobalThinkerSeed[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      collections: (GlobalThinkerCollection & { count: number })[];
      featuredThinkers: GlobalThinkerSeed[];
      totalCatalogCount: number;
    }>(`/api/v1/encyclopedia/thinkers${qs ? `?${qs}` : ''}`);
  },

  getDynamicThinkerProfile: (slug: string) =>
    requestJson<DynamicThinkerProfile>(
      `/api/v1/encyclopedia/thinkers/${encodeURIComponent(slug)}`
    ),

  getRoomTopics: (params?: {
    collection?: string;
    buffet?: BuffetCategoryId | 'all';
    q?: string;
  }) => {
    const search = new URLSearchParams();
    if (params?.collection && params.collection !== 'all') search.set('collection', params.collection);
    if (params?.buffet && params.buffet !== 'all') search.set('buffet', params.buffet);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return requestJson<{
      collections: PhilosophyRoomCollection[];
      buffetCategories: { id: BuffetCategoryId; label: string; subtitle: string }[];
      topics: PhilosophyRoomTopic[];
    }>(`/api/v1/room/topics${qs ? `?${qs}` : ''}`);
  },

  analyzeIntegrity: (query: string) =>
    requestJson<IntegrityAnalysisResult>('/api/v1/integrity/analyze', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),

  getValidationReport: () =>
    requestJson<ContentValidationReport>('/api/v1/integrity/validation-report'),

  saveValidationReview: (payload: {
    entityKey: string;
    status: ValidationReviewStatus;
    classification: ContentClassification;
    actor: string;
    note: string;
    currentStatus?: ValidationReviewStatus;
  }) =>
    requestJson<{ review: EditorialReview }>('/api/v1/integrity/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  checkExternalUrl: (url: string) =>
    requestJson<UrlReachabilityResult>('/api/v1/integrity/check-url', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),

  getRoyalCourtState: () =>
    requestJson<{
      aiStatus: { aiConfigured: boolean; model: string | null; notice: string };
      royalProfile: RoyalCourtUserProfile;
      palaces: PalaceEnvironment[];
      archetypes: ThinkerArchetypeProfile[];
      historicalAssets: HistoricalAssetRecord[];
    }>('/api/v1/royal-court/state'),

  updateRoyalProfile: (payload: {
    royalTitle?: string;
    sovereignName?: string;
    preferredPalaceTheme?: PalaceThemeId;
    toggleFavoriteThinker?: ThinkerArchetypeId;
    incrementPreferredThinker?: ThinkerArchetypeId;
    addJournalEntry?: { title: string; topic: string; content: string };
    deleteJournalId?: string;
    addExploredQuestion?: string;
    philosophyAnswers?: Record<string, number>;
    recordDecision?: Omit<UserDecision, 'id' | 'recordedAt'>;
    unlockAchievement?: string;
    incrementGamesCompleted?: boolean;
  }) =>
    requestJson<{ royalProfile: RoyalCourtUserProfile }>('/api/v1/royal-court/profile', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveRoyalSession: (session: ThinkerSession) =>
    requestJson<{ royalProfile: RoyalCourtUserProfile }>('/api/v1/royal-court/sessions', {
      method: 'POST',
      body: JSON.stringify({ session }),
    }),

  saveRoyalDebate: (debate: Debate) =>
    requestJson<{ royalProfile: RoyalCourtUserProfile }>('/api/v1/royal-court/debates/save', {
      method: 'POST',
      body: JSON.stringify({ debate }),
    }),

  converseWithThinker: (payload: {
    archetypeId: ThinkerArchetypeId;
    topic: string;
    prompt: string;
    mode: ThinkerInteractionMode;
    history: ConversationMessage[];
    inviteTargetId?: ThinkerArchetypeId;
  }) =>
    requestJson<RoyalCouncilResponsePayload>('/api/v1/royal-court/converse', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  conveneCouncil: (payload: {
    topic: string;
    question: string;
    participantIds: ThinkerArchetypeId[];
    history: ConversationMessage[];
  }) =>
    requestJson<RoyalCouncilResponsePayload>('/api/v1/royal-court/council', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  runDebateRound: (payload: {
    topic: string;
    thinkerAId: ThinkerArchetypeId;
    thinkerBId: ThinkerArchetypeId;
    round: number;
    priorArguments: DebateArgument[];
    userInterrupt?: string;
  }) =>
    requestJson<{
      aiStatus: 'configured' | 'unconfigured';
      configurationNotice?: string;
      newArguments: DebateArgument[];
      groundedReferences: PlatformGroundReference[];
    }>('/api/v1/royal-court/debate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  evaluateRoyalGame: (payload: {
    gameType: 'defend_belief' | 'final_judgment';
    prompt: string;
    userInput: string;
  }) =>
    requestJson<{
      aiStatus: 'configured' | 'unconfigured';
      feedback: string;
      strengths: string[];
      blindSpots: string[];
      followUpQuestion: string;
    }>('/api/v1/royal-court/game-evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exploreTopic: (payload: {
    topic: string;
    slug?: string;
    depth?: ExplorerDepth;
    variant?: ExplainVariant;
  }) =>
    requestJson<TopicExplorationPayload>('/api/v1/explorer/topic', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  discoverMedia: (params: { query: string; entityType?: MediaEntityType; author?: string }) => {
    const search = new URLSearchParams({
      q: params.query,
      type: params.entityType || 'topic',
    });
    if (params.author) search.set('author', params.author);
    return requestJson<ImageDiscoveryResult>(`/api/v1/media/discover?${search.toString()}`);
  },

  getBooks: (query?: string) =>
    requestJson<{ curated: BookSummaryCard[]; discovered: BookSummaryCard[] }>(
      `/api/v1/books${query ? `?q=${encodeURIComponent(query)}` : ''}`
    ),

  getBookStudio: (slug: string, opts?: { title?: string; author?: string }) => {
    const search = new URLSearchParams();
    if (opts?.title) search.set('title', opts.title);
    if (opts?.author) search.set('author', opts.author);
    const qs = search.toString();
    return requestJson<{ book: BookOverviewRecord }>(
      `/api/v1/books/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`
    );
  },

  saveBookState: (
    slug: string,
    patch: Partial<Omit<BookUserState, 'bookSlug' | 'updatedAt'>>
  ) =>
    requestJson<{ state: BookUserState }>(`/api/v1/me/books/${encodeURIComponent(slug)}`, {
      method: 'POST',
      body: JSON.stringify(patch),
    }),

  getGraph: (params?: { center?: string; depth?: number; classes?: RelationshipClass[] }) => {
    const search = new URLSearchParams();
    if (params?.center) search.set('center', params.center);
    if (params?.depth) search.set('depth', String(params.depth));
    if (params?.classes && params.classes.length > 0) {
      search.set('types', params.classes.join(','));
    }
    const qs = search.toString();
    return requestJson<{ nodes: KnowledgeObject[]; edges: Relationship[] }>(
      `/api/v1/graph${qs ? `?${qs}` : ''}`
    );
  },

  getTexts: () =>
    requestJson<{ collections: SacredTextCollection[]; sources: SourceRecord[] }>('/api/v1/texts'),

  getTextVerses: (slug: string, chapter?: number) =>
    requestJson<{
      collection: SacredTextCollection;
      verses: TextVerse[];
      source: SourceRecord | null;
    }>(
      `/api/v1/texts/${encodeURIComponent(slug)}/verses${
        chapter !== undefined ? `?chapter=${chapter}` : ''
      }`
    ),

  getQuotes: (confidence?: string, q?: string) => {
    const search = new URLSearchParams();
    if (confidence && confidence !== 'all') search.set('confidence', confidence);
    if (q) search.set('q', q);
    const qs = search.toString();
    return requestJson<{ quotes: Quote[] }>(`/api/v1/quotes${qs ? `?${qs}` : ''}`);
  },

  search: (q: string) =>
    requestJson<{ query: string; results: SearchHit[] }>(
      `/api/v1/search?q=${encodeURIComponent(q)}`
    ),

  suggest: (q: string) =>
    requestJson<{
      suggestions: {
        slug: string;
        title: string;
        titleNative?: string;
        type: string;
        periodLabel: string;
      }[];
    }>(`/api/v1/search/suggest?q=${encodeURIComponent(q)}`),

  askQuestion: (question: string) =>
    requestJson<QuestionResponse>('/api/v1/questions/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),

  compare: (slugs: string[]) =>
    requestJson<ComparisonMatrixResult>(
      `/api/v1/compare?ids=${encodeURIComponent(slugs.join(','))}`
    ),

  getTimeline: (domain?: string) =>
    requestJson<{ entries: KnowledgeObject[] }>(
      `/api/v1/timeline${domain && domain !== 'all' ? `?domain=${encodeURIComponent(domain)}` : ''}`
    ),

  getAtlasRegions: () => requestJson<{ regions: RegionWithCount[] }>('/api/v1/atlas/regions'),

  getPaths: () => requestJson<{ paths: LearningPath[] }>('/api/v1/paths'),

  getMe: () => requestJson<MePayload>('/api/v1/me'),

  toggleBookmark: (payload: { objectSlug: string; title: string; type: string }) =>
    requestJson<{ saved: boolean; bookmarks: UserBookmark[] }>('/api/v1/me/bookmarks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveNote: (payload: { objectSlug: string; objectTitle: string; content: string }) =>
    requestJson<{ notes: UserNote[] }>('/api/v1/me/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteNote: (id: string) =>
    requestJson<{ notes: UserNote[] }>(`/api/v1/me/notes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  saveProgress: (payload: { pathSlug: string; completedSlug?: string; quizScore?: number }) =>
    requestJson<{ progress: UserProgress }>('/api/v1/me/progress', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getContributions: () =>
    requestJson<{ contributions: Contribution[]; corrections: CorrectionReport[] }>(
      '/api/v1/contributions'
    ),

  submitContribution: (payload: {
    title: string;
    titleNative?: string;
    type: string;
    regionId: string;
    domainId: string;
    summary: string;
    sourceCitation: string;
    claimType: string;
    sensitivity: string;
    submittedBy: string;
  }) =>
    requestJson<{ contribution: Contribution }>('/api/v1/contributions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  advanceContribution: (id: string, nextStatus: EditorialStatus, actor: string, note: string) =>
    requestJson<{ contribution: Contribution }>(
      `/api/v1/contributions/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ nextStatus, actor, note }),
      }
    ),

  submitCorrection: (payload: {
    objectSlug: string;
    issueType: string;
    description: string;
    suggestedSource?: string;
  }) =>
    requestJson<{ report: CorrectionReport }>('/api/v1/feedback/correction', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
