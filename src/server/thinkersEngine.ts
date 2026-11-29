import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';
import { GLOBAL_THINKERS_SEED, GLOBAL_THINKER_COLLECTIONS } from '../data/globalThinkersSeed.ts';
import { filterAndPaginateThinkers } from '../shared/universeUpgradeLogic.ts';
import type {
  DynamicThinkerProfile,
  GlobalThinkerSeed,
  ThinkerEraBucket,
  ThinkerRoleLabel,
} from '../shared/types.ts';

const CACHE_FILE = path.resolve(process.cwd(), 'data', 'thinkers-cache.json');
const profileCache = new Map<string, DynamicThinkerProfile>();

function loadCacheFromDisk() {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8')) as Record<string, DynamicThinkerProfile>;
      for (const [k, v] of Object.entries(raw)) {
        profileCache.set(k, v);
      }
    }
  } catch {
    // ignore corrupted cache
  }
}

function saveCacheToDisk() {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    const obj: Record<string, DynamicThinkerProfile> = {};
    for (const [k, v] of profileCache.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // non-fatal
  }
}

loadCacheFromDisk();

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'EternalPhilosophy/1.0 (https://eternalphilosophy.local)' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function listEncyclopediaThinkers(params: {
  q?: string;
  collectionId?: string;
  region?: string;
  era?: ThinkerEraBucket | 'all';
  role?: ThinkerRoleLabel | 'all';
  page?: number;
  limit?: number;
}) {
  const paged = filterAndPaginateThinkers(GLOBAL_THINKERS_SEED, params);

  const collectionCounts: Record<string, number> = {};
  for (const col of GLOBAL_THINKER_COLLECTIONS) {
    collectionCounts[col.id] = 0;
  }
  for (const t of GLOBAL_THINKERS_SEED) {
    for (const cid of t.collections) {
      collectionCounts[cid] = (collectionCounts[cid] ?? 0) + 1;
    }
  }

  const featuredThinkers = GLOBAL_THINKERS_SEED.filter((t) => t.featured).slice(0, 12);

  return {
    ...paged,
    collections: GLOBAL_THINKER_COLLECTIONS.map((c) => ({
      ...c,
      count: collectionCounts[c.id] ?? 0,
    })),
    featuredThinkers,
    totalCatalogCount: GLOBAL_THINKERS_SEED.length,
  };
}

export function findThinkerSeedBySlugOrName(slugOrQuery: string): GlobalThinkerSeed | undefined {
  const normalized = slugOrQuery.trim().toLowerCase();
  return GLOBAL_THINKERS_SEED.find(
    (t) =>
      t.slug === normalized ||
      t.archiveSlug === normalized ||
      t.name.toLowerCase() === normalized
  );
}

export async function getDynamicThinkerProfile(slug: string): Promise<DynamicThinkerProfile | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (profileCache.has(cleanSlug)) {
    return profileCache.get(cleanSlug)!;
  }

  const seed = findThinkerSeedBySlugOrName(cleanSlug);
  if (!seed) return null;

  const cleanWikiTitle = seed.name.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const wikiData = await fetchJsonWithTimeout<{
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
    thumbnail?: { source?: string };
  }>(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanWikiTitle.replace(/\s+/g, '_'))}`);

  const olData = await fetchJsonWithTimeout<{
    docs?: { title?: string; first_publish_year?: number; key?: string }[];
  }>(`https://openlibrary.org/search.json?author=${encodeURIComponent(cleanWikiTitle)}&limit=5`);

  const openLibraryWorks =
    olData?.docs
      ?.filter((d) => d.title)
      .map((d) => ({
        title: d.title!,
        year: d.first_publish_year ? String(d.first_publish_year) : undefined,
        url: d.key ? `https://openlibrary.org${d.key}` : undefined,
      })) ?? [];

  const baseSources: { title: string; url: string; kind: string }[] = [];
  if (wikiData?.content_urls?.desktop?.page) {
    baseSources.push({
      title: `Wikipedia Reference Summary — ${seed.name}`,
      url: wikiData.content_urls.desktop.page,
      kind: 'Reference Encyclopedia',
    });
  }
  baseSources.push({
    title: `Stanford Encyclopedia Search — ${cleanWikiTitle}`,
    url: `https://plato.stanford.edu/search/searcher.py?query=${encodeURIComponent(cleanWikiTitle)}`,
    kind: 'Academic Encyclopedia',
  });
  baseSources.push({
    title: `Library of Congress — ${cleanWikiTitle}`,
    url: `https://www.loc.gov/search/?q=${encodeURIComponent(cleanWikiTitle)}`,
    kind: 'National Archive',
  });

  const defaultSections = {
    overview: wikiData?.extract || seed.summary,
    biography: `${seed.name} (${seed.periodLabel}) is classified under ${seed.primaryRole} across ${seed.regions.join(', ')}. ${seed.summary}`,
    historicalContext: `Associated with ${seed.schoolsAndTraditions.join(', ')}, active during ${seed.periodLabel} across ${seed.regions.join(' and ')}.`,
    philosophyAndIdeology: `${seed.summary} Key contributions center on ${seed.schoolsAndTraditions.join(', ')}.`,
    coreConcepts: seed.schoolsAndTraditions,
    legacyAndRelevance: `Remembered across ${seed.regions.join(', ')} for works including ${seed.keyWorks.map((w) => w.title).join(', ')} and cross-regional intellectual dialogues.`,
    debatesAndCriticisms: [
      seed.uncertainAttributionNote ||
        `Scholars debate how ${seed.name}’s core concepts translate across historical periods and languages.`,
    ],
  };

  let mode: DynamicThinkerProfile['mode'] = wikiData?.extract ? 'wikipedia-grounded' : 'seed-record';
  let synthesizedSections = defaultSections;

  const ai = getGemini();
  if (ai) {
    try {
      const prompt = `Provide an accurate, scholarly editorial profile for ${seed.name} (${seed.periodLabel}, role: ${seed.primaryRole}, regions: ${seed.regions.join(', ')}, schools: ${seed.schoolsAndTraditions.join(', ')}).
Verified reference excerpt: ${wikiData?.extract || seed.summary}
Rules: Distinguish historical facts from philosophical interpretations. Never invent quotes, dates, or works. If a detail is uncertain, say so clearly.`;

      const result = await Promise.race([
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a careful historian of philosophy and science. Return structured scholarly JSON without fabricating citations.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                biography: { type: Type.STRING },
                historicalContext: { type: Type.STRING },
                philosophyAndIdeology: { type: Type.STRING },
                coreConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                legacyAndRelevance: { type: Type.STRING },
                debatesAndCriticisms: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 6500)),
      ]);
      const parsed = JSON.parse((result.text ?? '{}').trim()) as Partial<typeof defaultSections>;
      if (parsed.overview && parsed.philosophyAndIdeology) {
        synthesizedSections = {
          overview: parsed.overview,
          biography: parsed.biography || defaultSections.biography,
          historicalContext: parsed.historicalContext || defaultSections.historicalContext,
          philosophyAndIdeology: parsed.philosophyAndIdeology,
          coreConcepts:
            parsed.coreConcepts && parsed.coreConcepts.length > 0
              ? parsed.coreConcepts
              : defaultSections.coreConcepts,
          legacyAndRelevance: parsed.legacyAndRelevance || defaultSections.legacyAndRelevance,
          debatesAndCriticisms:
            parsed.debatesAndCriticisms && parsed.debatesAndCriticisms.length > 0
              ? parsed.debatesAndCriticisms
              : defaultSections.debatesAndCriticisms,
        };
        mode = 'gemini-synthesized';
      }
    } catch {
      // keep wikipedia-grounded or seed-record fallback
    }
  }

  const profile: DynamicThinkerProfile = {
    seed,
    wikipediaSummary: wikiData?.extract,
    wikipediaUrl: wikiData?.content_urls?.desktop?.page,
    thumbnailUrl: wikiData?.thumbnail?.source,
    openLibraryWorks,
    synthesizedSections,
    sources: baseSources,
    mode,
  };

  profileCache.set(cleanSlug, profile);
  saveCacheToDisk();
  return profile;
}
