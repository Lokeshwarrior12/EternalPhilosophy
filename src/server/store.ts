import type {
  BookUserState,
  ContentClassification,
  Contribution,
  CorrectionReport,
  Debate,
  EditorialReview,
  EditorialStatus,
  PalaceThemeId,
  RoyalCourtJournalEntry,
  RoyalCourtUserProfile,
  ThinkerArchetypeId,
  ThinkerSession,
  UserBookmark,
  UserDecision,
  UserNote,
  UserProgress,
  ValidationReviewStatus,
} from '../shared/types.ts';
import { transitionEditorialStatus } from '../shared/logic.ts';
import {
  isServerlessRuntime,
  readSeededJson,
  resolveSeedDataFile,
  resolveWritableCacheFile,
  safeWriteJson,
} from './storagePaths.ts';

export interface RuntimeStoreData {
  bookmarks: UserBookmark[];
  notes: UserNote[];
  progress: UserProgress[];
  contributions: Contribution[];
  corrections: CorrectionReport[];
  contentGaps: { question: string; timestamp: string }[];
  bookStates: Record<string, BookUserState>;
  royalProfile: RoyalCourtUserProfile;
  validationReviews: Record<string, EditorialReview>;
}

const SEED_STORE_PATH = resolveSeedDataFile('runtime-store.json');
const WRITABLE_STORE_PATH = resolveWritableCacheFile('runtime-store.json');
const KV_STORE_KEY = 'eternal-philosophy:runtime-store:v1';

const DEFAULT_ROYAL_PROFILE: RoyalCourtUserProfile = {
  royalTitle: 'Sovereign Seeker',
  sovereignName: 'Monarch of Inquiry',
  preferredPalaceTheme: 'vijayanagara',
  favoriteThinkers: ['architect', 'questioner', 'synthesizer'],
  preferredExplanationCounts: {},
  savedSessions: [],
  journalEntries: [
    {
      id: 'journal-seed-1',
      title: 'On Distinguishing Evidence from Interpretation',
      topic: 'Consciousness & Scientific Method',
      content:
        'Keep The Investigator’s empirical boundaries clear when listening to The Poet’s metaphors.',
      createdAt: '2026-11-28T09:00:00.000Z',
    },
  ],
  debateHistory: [],
  decisions: [],
  exploredQuestions: [],
  philosophyAnswers: {},
  achievements: ['Seat of the Sovereign Claimed'],
  gamesCompletedCount: 0,
};

const DEFAULT_STORE: RuntimeStoreData = {
  bookmarks: [
    {
      objectSlug: 'advaita-vedanta',
      title: 'Advaita Vedānta',
      type: 'school',
      savedAt: '2026-10-25T10:00:00.000Z',
    },
    {
      objectSlug: 'bhagavad-gita',
      title: 'Bhagavad Gītā',
      type: 'text',
      savedAt: '2026-10-25T10:05:00.000Z',
    },
  ],
  notes: [
    {
      id: 'note-seed-1',
      objectSlug: 'advaita-vedanta',
      objectTitle: 'Advaita Vedānta',
      content: 'Compare Śaṅkara’s distinction between pāramārthika and vyāvahārika reality with Nāgārjuna’s Two Truths doctrine.',
      updatedAt: '2026-10-25T10:15:00.000Z',
    },
  ],
  progress: [
    {
      pathSlug: 'foundations-indian-darshanas',
      completedSlugs: ['rigveda'],
      updatedAt: '2026-10-25T10:20:00.000Z',
    },
  ],
  contributions: [
    {
      id: 'contrib-1',
      title: 'Mandukya Upanishad & Four States of Consciousness',
      titleNative: 'माण्डूक्योपनिषद्',
      type: 'text',
      regionId: 'india',
      domainId: 'philosophy',
      summary: 'Twelve-verse Upanishad analyzing waking (jāgrat), dreaming (svapna), deep sleep (suṣupti), and non-dual awareness (turīya).',
      sourceCitation: 'Radhakrishnan, The Principal Upanishads (1953), pp. 691–705; Gaudapada Karika.',
      claimType: 'tradition_teaches',
      sensitivity: 'open',
      submittedBy: 'Dr. S. Kulkarni',
      status: 'verified',
      auditLog: [
        {
          fromStatus: 'new',
          toStatus: 'draft',
          actor: 'Dr. S. Kulkarni',
          note: 'Initial scholarly submission with primary Sanskrit citations.',
          timestamp: '2026-10-18T09:00:00.000Z',
        },
        {
          fromStatus: 'draft',
          toStatus: 'in_review',
          actor: 'Editorial Desk',
          note: 'Citation locator and translation license verified.',
          timestamp: '2026-10-19T14:30:00.000Z',
        },
        {
          fromStatus: 'in_review',
          toStatus: 'verified',
          actor: 'Prof. A. Sharma (Reviewer)',
          note: 'Approved for publication following Gaudapada Karika cross-check.',
          timestamp: '2026-10-21T11:15:00.000Z',
        },
      ],
      createdAt: '2026-10-18T09:00:00.000Z',
    },
    {
      id: 'contrib-2',
      title: 'Haudenosaunee Great Law of Peace (Kaianere’kó:wa)',
      titleNative: 'Kaianere’kó:wa',
      type: 'tradition',
      regionId: 'indigenous',
      domainId: 'society-politics',
      summary: 'Constitutional philosophy of confederated civic balance, consensus governance, and seventh-generation ecological foresight.',
      sourceCitation: 'Community-stewarded oral record and Haudenosaunee Confederacy documented archives.',
      claimType: 'tradition_teaches',
      sensitivity: 'community_attributed',
      submittedBy: 'K. Mohawk',
      status: 'in_review',
      auditLog: [
        {
          fromStatus: 'new',
          toStatus: 'draft',
          actor: 'K. Mohawk',
          note: 'Submitted with community attribution flag.',
          timestamp: '2026-10-22T12:00:00.000Z',
        },
        {
          fromStatus: 'draft',
          toStatus: 'in_review',
          actor: 'Editorial Desk',
          note: 'Awaiting community-aware sensitivity sign-off prior to verification.',
          timestamp: '2026-10-23T16:00:00.000Z',
        },
      ],
      createdAt: '2026-10-22T12:00:00.000Z',
    },
  ],
  corrections: [],
  contentGaps: [],
  bookStates: {},
  royalProfile: structuredClone(DEFAULT_ROYAL_PROFILE),
  validationReviews: {},
};

function mergeWithDefaultStore(parsed: Partial<RuntimeStoreData> | null | undefined): RuntimeStoreData {
  if (!parsed || typeof parsed !== 'object') {
    return structuredClone(DEFAULT_STORE);
  }
  return {
    bookmarks: Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks
      : structuredClone(DEFAULT_STORE.bookmarks),
    notes: Array.isArray(parsed.notes)
      ? parsed.notes
      : structuredClone(DEFAULT_STORE.notes),
    progress: Array.isArray(parsed.progress)
      ? parsed.progress
      : structuredClone(DEFAULT_STORE.progress),
    contributions: Array.isArray(parsed.contributions)
      ? parsed.contributions
      : structuredClone(DEFAULT_STORE.contributions),
    corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
    contentGaps: Array.isArray(parsed.contentGaps) ? parsed.contentGaps : [],
    bookStates:
      parsed.bookStates && typeof parsed.bookStates === 'object' ? parsed.bookStates : {},
    royalProfile: {
      ...structuredClone(DEFAULT_ROYAL_PROFILE),
      ...(parsed.royalProfile ?? {}),
    },
    validationReviews:
      parsed.validationReviews && typeof parsed.validationReviews === 'object'
        ? parsed.validationReviews
        : {},
  };
}

function getKvConfig(): { url: string; token: string } | null {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ''
  ).trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export function getStorageMode(): 'upstash-kv' | 'serverless-tmp' | 'local-fs' {
  if (getKvConfig()) return 'upstash-kv';
  if (isServerlessRuntime() || WRITABLE_STORE_PATH !== SEED_STORE_PATH) {
    return 'serverless-tmp';
  }
  return 'local-fs';
}

let storeCache: RuntimeStoreData = mergeWithDefaultStore(
  readSeededJson<Partial<RuntimeStoreData>>(SEED_STORE_PATH, WRITABLE_STORE_PATH)
);
let kvDirty = false;
let lastKvHydrateAt = 0;

export function isKvDirty(): boolean {
  return kvDirty && Boolean(getKvConfig());
}

export async function hydrateStore(): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  const now = Date.now();
  if (now - lastKvHydrateAt < 4000) return;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_STORE_KEY)}`, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${kv.token}`,
      },
    });
    clearTimeout(timer);

    lastKvHydrateAt = Date.now();
    if (!res.ok) return;

    const payload = (await res.json()) as { result?: string | Partial<RuntimeStoreData> | null };
    if (!payload?.result) return;

    const parsed =
      typeof payload.result === 'string'
        ? (JSON.parse(payload.result) as Partial<RuntimeStoreData>)
        : payload.result;
    storeCache = mergeWithDefaultStore(parsed);
    safeWriteJson(WRITABLE_STORE_PATH, storeCache);
  } catch {
    // Non-fatal: continue with bundled seed / /tmp runtime store
  }
}

export async function flushStore(): Promise<void> {
  if (!kvDirty) return;
  const kv = getKvConfig();
  if (!kv) {
    kvDirty = false;
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(kv.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', KV_STORE_KEY, JSON.stringify(storeCache)]),
    });
    clearTimeout(timer);
    if (res.ok) {
      kvDirty = false;
    }
  } catch {
    // Non-fatal in case of transient KV outage; /tmp still holds current state
  }
}

function saveStore() {
  safeWriteJson(WRITABLE_STORE_PATH, storeCache);
  if (getKvConfig()) {
    kvDirty = true;
  }
}

export function getStore(): RuntimeStoreData {
  return storeCache;
}

export function toggleBookmark(item: Omit<UserBookmark, 'savedAt'>): {
  saved: boolean;
  bookmarks: UserBookmark[];
} {
  const existingIdx = storeCache.bookmarks.findIndex((b) => b.objectSlug === item.objectSlug);
  let saved: boolean;
  if (existingIdx >= 0) {
    storeCache.bookmarks.splice(existingIdx, 1);
    saved = false;
  } else {
    storeCache.bookmarks.unshift({
      ...item,
      savedAt: new Date().toISOString(),
    });
    saved = true;
  }
  saveStore();
  return { saved, bookmarks: storeCache.bookmarks };
}

export function upsertNote(objectSlug: string, objectTitle: string, content: string): UserNote[] {
  const existing = storeCache.notes.find((n) => n.objectSlug === objectSlug);
  const now = new Date().toISOString();
  if (existing) {
    existing.content = content;
    existing.updatedAt = now;
  } else {
    storeCache.notes.unshift({
      id: `note-${Date.now()}`,
      objectSlug,
      objectTitle,
      content,
      updatedAt: now,
    });
  }
  saveStore();
  return storeCache.notes;
}

export function deleteNote(id: string): UserNote[] {
  storeCache.notes = storeCache.notes.filter((n) => n.id !== id);
  saveStore();
  return storeCache.notes;
}

export function updateLearningProgress(
  pathSlug: string,
  completedSlug?: string,
  quizScore?: number
): UserProgress {
  let entry = storeCache.progress.find((p) => p.pathSlug === pathSlug);
  const now = new Date().toISOString();
  if (!entry) {
    entry = {
      pathSlug,
      completedSlugs: [],
      updatedAt: now,
    };
    storeCache.progress.push(entry);
  }
  if (completedSlug && !entry.completedSlugs.includes(completedSlug)) {
    entry.completedSlugs.push(completedSlug);
  }
  if (typeof quizScore === 'number') {
    entry.quizScore = quizScore;
  }
  entry.updatedAt = now;
  saveStore();
  return entry;
}

export function createContribution(
  input: Omit<Contribution, 'id' | 'status' | 'auditLog' | 'createdAt'>
): Contribution {
  const now = new Date().toISOString();
  const created: Contribution = {
    ...input,
    id: `contrib-${Date.now()}`,
    status: 'in_review',
    auditLog: [
      {
        fromStatus: 'new',
        toStatus: 'draft',
        actor: input.submittedBy,
        note: 'Submitted via Community Publishing workflow.',
        timestamp: now,
      },
      {
        fromStatus: 'draft',
        toStatus: 'in_review',
        actor: 'Automated Source Gate',
        note: 'Queued for editorial citation and sensitivity review.',
        timestamp: now,
      },
    ],
    createdAt: now,
  };
  storeCache.contributions.unshift(created);
  saveStore();
  return created;
}

export function advanceContributionStatus(
  id: string,
  nextStatus: EditorialStatus,
  actor: string,
  note: string
): Contribution {
  const idx = storeCache.contributions.findIndex((c) => c.id === id);
  if (idx < 0) {
    throw new Error('Contribution not found');
  }
  const updated = transitionEditorialStatus(storeCache.contributions[idx], nextStatus, actor, note);
  storeCache.contributions[idx] = updated;
  saveStore();
  return updated;
}

export function createCorrectionReport(
  input: Omit<CorrectionReport, 'id' | 'status' | 'createdAt'>
): CorrectionReport {
  const report: CorrectionReport = {
    ...input,
    id: `corr-${Date.now()}`,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  storeCache.corrections.unshift(report);
  saveStore();
  return report;
}

export function logContentGap(question: string) {
  storeCache.contentGaps.unshift({
    question,
    timestamp: new Date().toISOString(),
  });
  storeCache.contentGaps = storeCache.contentGaps.slice(0, 100);
  saveStore();
}

export function upsertBookState(
  bookSlug: string,
  patch: Partial<Omit<BookUserState, 'bookSlug' | 'updatedAt'>>
): BookUserState {
  const prev = storeCache.bookStates[bookSlug] ?? {
    bookSlug,
    title: patch.title || bookSlug,
    author: patch.author || '',
    bookmarked: false,
    notes: '',
    lastChapterIndex: 0,
    lastSlideIndex: 0,
    completedQuizIds: [],
    updatedAt: new Date().toISOString(),
  };

  const mergedCompleted = Array.isArray(patch.completedQuizIds)
    ? Array.from(new Set([...prev.completedQuizIds, ...patch.completedQuizIds]))
    : prev.completedQuizIds;

  const updated: BookUserState = {
    bookSlug,
    title: patch.title ?? prev.title,
    author: patch.author ?? prev.author,
    bookmarked: typeof patch.bookmarked === 'boolean' ? patch.bookmarked : prev.bookmarked,
    notes: typeof patch.notes === 'string' ? patch.notes : prev.notes,
    lastChapterIndex:
      typeof patch.lastChapterIndex === 'number' && patch.lastChapterIndex >= 0
        ? patch.lastChapterIndex
        : prev.lastChapterIndex,
    lastSlideIndex:
      typeof patch.lastSlideIndex === 'number' && patch.lastSlideIndex >= 0
        ? patch.lastSlideIndex
        : prev.lastSlideIndex,
    completedQuizIds: mergedCompleted,
    updatedAt: new Date().toISOString(),
  };

  storeCache.bookStates[bookSlug] = updated;
  saveStore();
  return updated;
}

export function updateRoyalProfile(patch: {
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
}): RoyalCourtUserProfile {
  const rp = storeCache.royalProfile;
  if (typeof patch.royalTitle === 'string' && patch.royalTitle.trim()) {
    rp.royalTitle = patch.royalTitle.trim().slice(0, 60);
  }
  if (typeof patch.sovereignName === 'string' && patch.sovereignName.trim()) {
    rp.sovereignName = patch.sovereignName.trim().slice(0, 60);
  }
  if (patch.preferredPalaceTheme) {
    rp.preferredPalaceTheme = patch.preferredPalaceTheme;
  }
  if (patch.toggleFavoriteThinker) {
    const id = patch.toggleFavoriteThinker;
    rp.favoriteThinkers = rp.favoriteThinkers.includes(id)
      ? rp.favoriteThinkers.filter((x) => x !== id)
      : [...rp.favoriteThinkers, id];
  }
  if (patch.incrementPreferredThinker) {
    const id = patch.incrementPreferredThinker;
    rp.preferredExplanationCounts[id] = (rp.preferredExplanationCounts[id] ?? 0) + 1;
  }
  if (patch.addJournalEntry && patch.addJournalEntry.content.trim()) {
    const entry: RoyalCourtJournalEntry = {
      id: `journal-${Date.now()}`,
      title: patch.addJournalEntry.title.trim() || 'Court Reflection',
      topic: patch.addJournalEntry.topic.trim() || 'General Inquiry',
      content: patch.addJournalEntry.content.trim(),
      createdAt: new Date().toISOString(),
    };
    rp.journalEntries = [entry, ...rp.journalEntries].slice(0, 50);
    if (!rp.achievements.includes('Keeper of the Royal Journal')) {
      rp.achievements.push('Keeper of the Royal Journal');
    }
  }
  if (patch.deleteJournalId) {
    rp.journalEntries = rp.journalEntries.filter((j) => j.id !== patch.deleteJournalId);
  }
  if (patch.addExploredQuestion?.trim()) {
    const q = patch.addExploredQuestion.trim();
    if (!rp.exploredQuestions.includes(q)) {
      rp.exploredQuestions = [q, ...rp.exploredQuestions].slice(0, 40);
    }
  }
  if (patch.philosophyAnswers) {
    rp.philosophyAnswers = { ...rp.philosophyAnswers, ...patch.philosophyAnswers };
    if (!rp.achievements.includes('Cartographer of Personal Principles')) {
      rp.achievements.push('Cartographer of Personal Principles');
    }
  }
  if (patch.recordDecision) {
    rp.decisions = [
      {
        ...patch.recordDecision,
        id: `dec-${Date.now()}`,
        recordedAt: new Date().toISOString(),
      },
      ...rp.decisions,
    ].slice(0, 80);
  }
  if (patch.unlockAchievement && !rp.achievements.includes(patch.unlockAchievement)) {
    rp.achievements.push(patch.unlockAchievement);
  }
  if (patch.incrementGamesCompleted) {
    rp.gamesCompletedCount += 1;
    if (rp.gamesCompletedCount >= 3 && !rp.achievements.includes('Dialectical Challenger')) {
      rp.achievements.push('Dialectical Challenger');
    }
  }
  saveStore();
  return rp;
}

export function saveRoyalSession(session: ThinkerSession): RoyalCourtUserProfile {
  const rp = storeCache.royalProfile;
  const idx = rp.savedSessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    rp.savedSessions[idx] = session;
  } else {
    rp.savedSessions = [session, ...rp.savedSessions].slice(0, 30);
  }
  if (!rp.achievements.includes('Convener of the Eight Seats')) {
    rp.achievements.push('Convener of the Eight Seats');
  }
  saveStore();
  return rp;
}

export function saveRoyalDebate(debate: Debate): RoyalCourtUserProfile {
  const rp = storeCache.royalProfile;
  const idx = rp.debateHistory.findIndex((d) => d.id === debate.id);
  if (idx >= 0) {
    rp.debateHistory[idx] = debate;
  } else {
    rp.debateHistory = [debate, ...rp.debateHistory].slice(0, 25);
  }
  if (!rp.achievements.includes('Presiding Judge of the Chamber')) {
    rp.achievements.push('Presiding Judge of the Chamber');
  }
  saveStore();
  return rp;
}

export function upsertValidationReview(input: {
  entityKey: string;
  status: ValidationReviewStatus;
  classification: ContentClassification;
  actor: string;
  note: string;
  currentStatus?: ValidationReviewStatus;
}): EditorialReview {
  const existing = storeCache.validationReviews[input.entityKey];
  const fromStatus: ValidationReviewStatus =
    existing?.status ?? input.currentStatus ?? 'not_reviewed';
  const now = new Date().toISOString();

  const updated: EditorialReview = {
    entityKey: input.entityKey,
    status: input.status,
    classification: input.classification,
    reviewer: input.actor.trim() || 'Editorial Reviewer',
    notes: input.note.trim() || 'Updated via Knowledge Integrity & Validation Lab.',
    updatedAt: now,
    auditTrail: [
      {
        fromStatus,
        toStatus: input.status,
        actor: input.actor.trim() || 'Editorial Reviewer',
        note: input.note.trim() || 'Editorial status update',
        classification: input.classification,
        timestamp: now,
      },
      ...(existing?.auditTrail ?? []),
    ].slice(0, 30),
  };

  storeCache.validationReviews[input.entityKey] = updated;
  saveStore();
  return updated;
}


