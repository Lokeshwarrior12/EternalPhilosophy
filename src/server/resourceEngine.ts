import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { RELATIONSHIPS } from '../data/relationshipsAndPaths.ts';
import { searchKnowledgeObjects } from '../shared/logic.ts';
import {
  buildDeterministicTopicExploration,
  buildYouTubeSearchFallback,
  isSafePublicHttpUrl,
} from '../shared/explorerLogic.ts';
import type {
  ExplainVariant,
  ExplorerDepth,
  ExternalResourceItem,
  KnowledgeObject,
  Relationship,
  TopicExplorationPayload,
} from '../shared/types.ts';

const CACHE_DIR = path.resolve(process.cwd(), 'data');
const CACHE_FILE = path.join(CACHE_DIR, 'resource-cache.json');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry {
  expiresAt: number;
  payload: TopicExplorationPayload;
}

const memoryCache = new Map<string, CacheEntry>();
let diskLoaded = false;

function loadDiskCache() {
  if (diskLoaded) return;
  diskLoaded = true;
  try {
    if (!fs.existsSync(CACHE_FILE)) return;
    const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, CacheEntry>;
    const now = Date.now();
    for (const [k, v] of Object.entries(parsed)) {
      if (v && typeof v.expiresAt === 'number' && v.expiresAt > now && v.payload) {
        memoryCache.set(k, v);
      }
    }
  } catch {
    // ignore corrupt cache file
  }
}

function persistDiskCache() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    const now = Date.now();
    const out: Record<string, CacheEntry> = {};
    for (const [k, v] of memoryCache.entries()) {
      if (v.expiresAt > now) {
        out[k] = v;
      }
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(out, null, 2), 'utf-8');
  } catch {
    // ignore disk cache write failure
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeYouTubeWatchUrl(rawUrl: string): string | null {
  if (!isSafePublicHttpUrl(rawUrl)) return null;
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    if (host.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{6,20}$/.test(v)) {
        return `https://www.youtube.com/watch?v=${v}`;
      }
      return null;
    }
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) {
        return `https://www.youtube.com/watch?v=${id}`;
      }
      return null;
    }
    return null;
  } catch {
    return null;
  }
}

async function verifyYouTubeViaOEmbed(
  rawUrl: string,
  level: 'Beginner' | 'Intermediate' | 'Advanced',
  description: string
): Promise<ExternalResourceItem | null> {
  const watchUrl = normalizeYouTubeWatchUrl(rawUrl);
  if (!watchUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(oembedUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; author_name?: string };
    if (!data?.title) return null;
    return {
      id: `yt-verified-${Buffer.from(watchUrl).toString('base64url').slice(0, 14)}`,
      category: 'youtube',
      title: data.title,
      url: watchUrl,
      sourceName: 'YouTube',
      channelName: data.author_name || 'Educational Channel',
      description,
      level,
      verificationStatus: 'verified',
      verificationNote: 'Verified live YouTube video via oEmbed.',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function verifyHttpUrlReachable(rawUrl: string): Promise<'verified' | 'unverified_discovery'> {
  if (!isSafePublicHttpUrl(rawUrl)) return 'unverified_discovery';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2400);
  try {
    const res = await fetch(rawUrl, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'EternalPhilosophyLinkChecker/1.0' },
    });
    if (res.status >= 200 && res.status < 300) return 'verified';
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (loc) {
        const resolved = new URL(loc, rawUrl).toString();
        return isSafePublicHttpUrl(resolved) ? 'verified' : 'unverified_discovery';
      }
    }
    if (res.status === 405 || res.status === 403) {
      // Some encyclopedias disallow HEAD; try lightweight GET
      const resGet = await fetch(rawUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'EternalPhilosophyLinkChecker/1.0' },
      });
      if (resGet.status >= 200 && resGet.status < 300) return 'verified';
    }
    return 'unverified_discovery';
  } catch {
    return 'unverified_discovery';
  } finally {
    clearTimeout(timer);
  }
}

function classifyGroundedDomain(
  url: string,
  title: string
): { category: 'webpage' | 'book' | 'academic'; sourceName: string; level: ExternalResourceItem['level'] } {
  const lower = `${url} ${title}`.toLowerCase();
  if (
    lower.includes('scholar.google') ||
    lower.includes('pubmed.ncbi') ||
    lower.includes('arxiv.org') ||
    lower.includes('philpapers.org') ||
    lower.includes('jstor.org') ||
    lower.includes('doi.org') ||
    lower.includes('springer.com') ||
    lower.includes('nature.com') ||
    lower.includes('science.org')
  ) {
    return {
      category: 'academic',
      sourceName: new URL(url).hostname.replace(/^www\./, ''),
      level: 'Research',
    };
  }
  if (
    lower.includes('gutenberg.org') ||
    lower.includes('sacred-texts.com') ||
    lower.includes('archive.org') ||
    lower.includes('nietzschesource.org') ||
    lower.includes('perseus.tufts.edu') ||
    lower.includes('ccel.org')
  ) {
    return {
      category: 'book',
      sourceName: new URL(url).hostname.replace(/^www\./, ''),
      level: 'Intermediate',
    };
  }
  if (lower.includes('plato.stanford.edu')) {
    return { category: 'webpage', sourceName: 'Stanford Encyclopedia of Philosophy', level: 'Advanced' };
  }
  if (lower.includes('iep.utm.edu')) {
    return { category: 'webpage', sourceName: 'Internet Encyclopedia of Philosophy', level: 'Intermediate' };
  }
  if (lower.includes('britannica.com')) {
    return { category: 'webpage', sourceName: 'Encyclopædia Britannica', level: 'Beginner' };
  }
  return {
    category: 'webpage',
    sourceName: new URL(url).hostname.replace(/^www\./, ''),
    level: 'Intermediate',
  };
}

function findMatchedObject(topic: string, slug?: string): {
  matchedObject: KnowledgeObject | null;
  related: { edge: Relationship; object: KnowledgeObject }[];
} {
  let matchedObject: KnowledgeObject | null = null;
  if (slug) {
    matchedObject = KNOWLEDGE_OBJECTS.find((o) => o.slug === slug) ?? null;
  }
  if (!matchedObject && topic.trim()) {
    const hits = searchKnowledgeObjects(KNOWLEDGE_OBJECTS, topic, 1);
    if (hits[0] && hits[0].score >= 60) {
      matchedObject = hits[0].object;
    }
  }
  if (!matchedObject) {
    return { matchedObject: null, related: [] };
  }
  const relatedEdges = RELATIONSHIPS.filter(
    (r) => r.fromSlug === matchedObject.slug || r.toSlug === matchedObject.slug
  );
  const related = relatedEdges
    .map((edge) => {
      const otherSlug = edge.fromSlug === matchedObject.slug ? edge.toSlug : edge.fromSlug;
      const other = KNOWLEDGE_OBJECTS.find((o) => o.slug === otherSlug);
      return other ? { edge, object: other } : null;
    })
    .filter((item): item is { edge: Relationship; object: KnowledgeObject } => Boolean(item));

  return { matchedObject, related };
}

export async function exploreTopicWithEngine(params: {
  topic: string;
  slug?: string;
  depth?: ExplorerDepth;
  variant?: ExplainVariant;
}): Promise<TopicExplorationPayload> {
  loadDiskCache();

  const depth: ExplorerDepth = params.depth || 'intermediate';
  const variant: ExplainVariant = params.variant || 'default';
  const rawTopic = params.topic.trim() || params.slug || 'Consciousness';

  const { matchedObject, related } = findMatchedObject(rawTopic, params.slug);
  const canonicalTopic = matchedObject?.title ?? rawTopic;
  const cacheKey = `${matchedObject?.slug ?? 'custom'}|${canonicalTopic.toLowerCase()}|${depth}|${variant}`;

  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      ...cached.payload,
      cacheHit: true,
    };
  }

  const quotes = matchedObject
    ? VERIFIED_QUOTES.filter((q) => q.objectSlug === matchedObject.slug)
    : [];

  const baseline = buildDeterministicTopicExploration({
    topic: canonicalTopic,
    depth,
    variant,
    matchedObject,
    related,
    quotes,
    allObjects: KNOWLEDGE_OBJECTS,
    relationships: RELATIONSHIPS,
  });

  const ai = getGeminiClient();
  if (!ai) {
    memoryCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload: baseline,
    });
    persistDiskCache();
    return baseline;
  }

  try {
    const contextSnippet = matchedObject
      ? `Matched Archive Entry: ${matchedObject.title} (${matchedObject.type}, ${matchedObject.periodLabel}, ${matchedObject.language}).
Summary: ${matchedObject.summary}
Overview: ${matchedObject.body.overview}
Principles: ${matchedObject.body.mainPrinciples.join(' | ')}
Debates: ${matchedObject.body.argumentsAndDebates.join(' | ')}
Claim status: ${matchedObject.claimType} (${matchedObject.evidenceStatus ?? 'philosophical/historical'})`
      : `Topic requested by user: "${canonicalTopic}" (general philosophical, scientific, historical, religious, or mathematical inquiry).`;

    const explanationCall = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `${contextSnippet}

Generate a clear, accurate, non-Western-default structured explanation tailored to:
- Depth: "${depth}" (beginner = approachable zero-jargon clarity; intermediate = clear concepts & historical nuance; advanced = rigorous terminology & counter-arguments; research = scholarly historiographical/methodological precision)
- Variant mode: "${variant}" (default = balanced 10-part structure; simpler = everyday metaphors & clear plain English; examples = concrete real-world cases; comparisons = explicit contrast across traditions; diagram = concise nodes & directional relationships; deeper = nuanced debates & critical caveats).

Rules:
- Adapt framing to the subject type (philosophical school vs. thinker vs. scientific theory vs. historical/math concept).
- Separate established historical facts or empirical evidence from tradition teachings and philosophical interpretations.
- Never fabricate citations, quotes, or book publication years you are uncertain about.`,
      config: {
        systemInstruction:
          'You are the scholarly synthesis engine for Eternal Philosophy. Produce accurate, intellectually honest, culturally balanced explanations without inventing citations.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objectType: { type: Type.STRING },
            introduction: { type: Type.STRING },
            simpleExplanation: { type: Type.STRING },
            detailedExplanation: { type: Type.STRING },
            originAndHistory: { type: Type.STRING },
            keyThinkers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
              },
            },
            corePrinciples: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            realWorldExamples: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            relatedTheories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  relation: { type: Type.STRING },
                  summary: { type: Type.STRING },
                },
              },
            },
            whyItMatters: { type: Type.STRING },
            furtherExploration: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
            epistemicNote: { type: Type.STRING },
            scholarlyDisagreements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            diagramTitle: { type: Type.STRING },
            diagramCaption: { type: Type.STRING },
            diagramNodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
              },
            },
            diagramEdges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  from: { type: Type.STRING },
                  to: { type: Type.STRING },
                  label: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const groundingCall = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Find the highest-quality educational internet resources for "${canonicalTopic}":
1. Stanford Encyclopedia of Philosophy, Internet Encyclopedia of Philosophy, Britannica, Oxford Reference, or university webpages.
2. Reputable YouTube university lectures or educational explainers (youtube.com/watch?v=...).
3. Primary source texts / classic books (Project Gutenberg, Internet Archive, Sacred-Texts, publisher editions).
4. Peer-reviewed academic papers (PubMed, arXiv, Google Scholar, PhilPapers, university repositories).
Summarize why each discovered resource is valuable for a learner.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('EXPLORER_GEMINI_TIMEOUT')), 8500)
    );

    const [expRes, groundRes] = await Promise.race([
      Promise.all([explanationCall, groundingCall]),
      timeoutPromise,
    ]);

    const parsed = JSON.parse((expRes.text ?? '{}').trim()) as {
      objectType?: string;
      introduction?: string;
      simpleExplanation?: string;
      detailedExplanation?: string;
      originAndHistory?: string;
      keyThinkers?: { name: string; role: string }[];
      corePrinciples?: string[];
      realWorldExamples?: string[];
      relatedTheories?: { title: string; relation: string; summary: string }[];
      whyItMatters?: string;
      furtherExploration?: { title: string; reason: string }[];
      epistemicNote?: string;
      scholarlyDisagreements?: string[];
      diagramTitle?: string;
      diagramCaption?: string;
      diagramNodes?: { id: string; label: string; role: string }[];
      diagramEdges?: { from: string; to: string; label: string }[];
    };

    // Extract grounded web chunks from Search Grounding
    const chunks =
      groundRes.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const groundedLinks: { uri: string; title: string }[] = [];
    const seenUris = new Set<string>();
    for (const chunk of chunks) {
      const uri = chunk.web?.uri;
      const title = chunk.web?.title || uri || 'Grounded Resource';
      if (uri && isSafePublicHttpUrl(uri) && !seenUris.has(uri)) {
        seenUris.add(uri);
        groundedLinks.push({ uri, title });
      }
    }

    const ytPromises: Promise<ExternalResourceItem | null>[] = [];
    const otherCheckPromises: Promise<ExternalResourceItem>[] = [];

    for (const link of groundedLinks.slice(0, 12)) {
      const lowerUrl = link.uri.toLowerCase();
      if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
        ytPromises.push(
          verifyYouTubeViaOEmbed(
            link.uri,
            depth === 'beginner' ? 'Beginner' : depth === 'intermediate' ? 'Intermediate' : 'Advanced',
            `Grounded educational video resource discovered for ${canonicalTopic}.`
          )
        );
      } else {
        const cls = classifyGroundedDomain(link.uri, link.title);
        otherCheckPromises.push(
          verifyHttpUrlReachable(link.uri).then((status) => ({
            id: `grounded-${Buffer.from(link.uri).toString('base64url').slice(0, 14)}`,
            category: cls.category,
            title: link.title,
            url: link.uri,
            sourceName: cls.sourceName,
            description: `Discovered via Google Search grounding for ${canonicalTopic}.`,
            level: cls.level,
            verificationStatus: status,
            verificationNote:
              status === 'verified'
                ? 'Live URL reachable at verification time.'
                : 'Search-grounded link (could not confirm HTTP HEAD status).',
          }))
        );
      }
    }

    const [verifiedYtRaw, checkedOthers] = await Promise.all([
      Promise.all(ytPromises),
      Promise.all(otherCheckPromises),
    ]);

    const verifiedYt = verifiedYtRaw.filter((x): x is ExternalResourceItem => Boolean(x));
    const youtubeResources =
      verifiedYt.length > 0
        ? [...verifiedYt, buildYouTubeSearchFallback(canonicalTopic, 'Advanced')]
        : baseline.youtubeResources;

    const webFromGround = checkedOthers.filter((i) => i.category === 'webpage');
    const booksFromGround = checkedOthers.filter((i) => i.category === 'book');
    const academicFromGround = checkedOthers.filter((i) => i.category === 'academic');

    // Merge grounded items ahead of canonical reference & search fallbacks, deduplicating by URL
    const mergeUnique = (primary: ExternalResourceItem[], fallback: ExternalResourceItem[]) => {
      const map = new Map<string, ExternalResourceItem>();
      for (const item of [...primary, ...fallback]) {
        if (!map.has(item.url)) map.set(item.url, item);
      }
      return Array.from(map.values()).slice(0, 6);
    };

    const mappedThinkers = (parsed.keyThinkers ?? []).map((kt) => {
      const hit = KNOWLEDGE_OBJECTS.find(
        (o) =>
          o.type === 'thinker' &&
          o.title.toLowerCase().includes(kt.name.toLowerCase().split(' ')[0])
      );
      return { name: kt.name, role: kt.role, slug: hit?.slug };
    });

    const mappedRelated = (parsed.relatedTheories ?? []).map((rt) => {
      const hit = KNOWLEDGE_OBJECTS.find((o) =>
        o.title.toLowerCase().includes(rt.title.toLowerCase())
      );
      const relNorm = rt.relation?.toLowerCase();
      const relation: 'similar' | 'opposing' | 'complementary' | 'foundational' =
        relNorm === 'opposing' || relNorm === 'similar' || relNorm === 'foundational'
          ? relNorm
          : 'complementary';
      return {
        title: rt.title,
        relation,
        summary: rt.summary,
        slug: hit?.slug,
      };
    });

    const mappedFurther = (parsed.furtherExploration ?? []).map((fe) => {
      const hit = KNOWLEDGE_OBJECTS.find((o) =>
        o.title.toLowerCase().includes(fe.title.toLowerCase())
      );
      return { title: fe.title, reason: fe.reason, slug: hit?.slug };
    });

    const payload: TopicExplorationPayload = {
      ...baseline,
      objectType: parsed.objectType || baseline.objectType,
      adaptiveSections: {
        introduction: parsed.introduction || baseline.adaptiveSections.introduction,
        simpleExplanation: parsed.simpleExplanation || baseline.adaptiveSections.simpleExplanation,
        detailedExplanation:
          parsed.detailedExplanation || baseline.adaptiveSections.detailedExplanation,
        originAndHistory: parsed.originAndHistory || baseline.adaptiveSections.originAndHistory,
        keyThinkers:
          mappedThinkers.length > 0 ? mappedThinkers : baseline.adaptiveSections.keyThinkers,
        corePrinciples:
          parsed.corePrinciples && parsed.corePrinciples.length > 0
            ? parsed.corePrinciples
            : baseline.adaptiveSections.corePrinciples,
        realWorldExamples:
          parsed.realWorldExamples && parsed.realWorldExamples.length > 0
            ? parsed.realWorldExamples
            : baseline.adaptiveSections.realWorldExamples,
        relatedTheories:
          mappedRelated.length > 0 ? mappedRelated : baseline.adaptiveSections.relatedTheories,
        whyItMatters: parsed.whyItMatters || baseline.adaptiveSections.whyItMatters,
        furtherExploration:
          mappedFurther.length > 0
            ? mappedFurther
            : baseline.adaptiveSections.furtherExploration,
      },
      conceptualDiagram:
        parsed.diagramNodes && parsed.diagramNodes.length >= 3 && parsed.diagramEdges
          ? {
              title: parsed.diagramTitle || `${canonicalTopic}: Conceptual Structure`,
              caption:
                parsed.diagramCaption ||
                'Interactive conceptual breakdown connecting roots, core ideas, and counterpoints.',
              nodes: parsed.diagramNodes,
              edges: parsed.diagramEdges,
            }
          : baseline.conceptualDiagram,
      epistemicNote: parsed.epistemicNote || baseline.epistemicNote,
      scholarlyDisagreements:
        parsed.scholarlyDisagreements && parsed.scholarlyDisagreements.length > 0
          ? parsed.scholarlyDisagreements
          : baseline.scholarlyDisagreements,
      youtubeResources,
      webResources: mergeUnique(webFromGround, baseline.webResources),
      bookResources: mergeUnique(booksFromGround, baseline.bookResources),
      academicResources: mergeUnique(academicFromGround, baseline.academicResources),
      mode: 'gemini-grounded',
      cacheHit: false,
      generatedAt: new Date().toISOString(),
    };

    memoryCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });
    persistDiskCache();
    return payload;
  } catch {
    memoryCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload: baseline,
    });
    persistDiskCache();
    return baseline;
  }
}
