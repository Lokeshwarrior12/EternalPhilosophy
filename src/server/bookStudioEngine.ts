import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';
import { BOOK_CATALOG, toBookSummaryCard } from '../data/bookCatalog.ts';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import {
  buildDeterministicBookStudio,
  normalizeBookSlug,
  stripHtmlTags,
} from '../shared/bookStudioLogic.ts';
import type { BookOverviewRecord, BookSummaryCard } from '../shared/types.ts';
import { discoverVisualArchive } from './imageDiscovery.ts';

const CACHE_DIR = path.resolve(process.cwd(), 'data');
const BOOK_CACHE_PATH = path.join(CACHE_DIR, 'book-cache.json');
const USER_AGENT = 'EternalPhilosophyArchive/1.0 (https://github.com/eternal-philosophy; scholarly book studio)';

const bookCache = new Map<string, BookOverviewRecord>();

function loadBookCache() {
  try {
    if (!fs.existsSync(BOOK_CACHE_PATH)) return;
    const raw = fs.readFileSync(BOOK_CACHE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, BookOverviewRecord>;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && v.slug && Array.isArray(v.chapters)) {
        bookCache.set(k, v);
      }
    }
  } catch {
    // ignore corrupt disk cache
  }
}

loadBookCache();

function persistBookCache() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    const entries = Array.from(bookCache.entries()).slice(-80);
    const out: Record<string, BookOverviewRecord> = {};
    for (const [k, v] of entries) {
      out[k] = v;
    }
    fs.writeFileSync(BOOK_CACHE_PATH, JSON.stringify(out, null, 2), 'utf-8');
  } catch {
    // ignore write errors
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

function findAuthorSlug(authorName?: string): string | undefined {
  if (!authorName) return undefined;
  const clean = authorName.toLowerCase();
  const found = KNOWLEDGE_OBJECTS.find(
    (o) =>
      o.type === 'thinker' &&
      (o.title.toLowerCase().includes(clean) ||
        clean.includes(o.title.toLowerCase()) ||
        clean.includes(o.slug.replace(/-/g, ' ')))
  );
  return found?.slug;
}

interface OpenLibraryBookMatch {
  title: string;
  author?: string;
  publicationYear?: string;
  coverUrl?: string;
  openLibraryUrl?: string;
  subjects?: string[];
  description?: string;
}

async function fetchOpenLibrarySearch(query: string, limit = 8): Promise<OpenLibraryBookMatch[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}`,
      {
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT },
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      docs?: {
        key?: string;
        title?: string;
        author_name?: string[];
        first_publish_year?: number;
        cover_i?: number;
        subject?: string[];
        first_sentence?: string[];
      }[];
    };
    return (data.docs ?? [])
      .filter((d) => Boolean(d.title))
      .map((d) => ({
        title: d.title as string,
        author: d.author_name?.[0],
        publicationYear: d.first_publish_year ? String(d.first_publish_year) : undefined,
        coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : undefined,
        openLibraryUrl: d.key ? `https://openlibrary.org${d.key}` : undefined,
        subjects: d.subject?.slice(0, 5),
        description: d.first_sentence?.[0],
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function searchAndListBooks(query?: string): Promise<{
  curated: BookSummaryCard[];
  discovered: BookSummaryCard[];
}> {
  const q = query?.trim().toLowerCase() || '';

  // Enrich curated books quickly if cover cached in media archive
  const curatedFiltered = BOOK_CATALOG.filter((b) => {
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.traditionOrDiscipline.toLowerCase().includes(q) ||
      b.majorThemes.some((t) => t.toLowerCase().includes(q))
    );
  });

  const curatedCards: BookSummaryCard[] = await Promise.all(
    curatedFiltered.map(async (b) => {
      const card = toBookSummaryCard(b);
      if (!card.coverUrl) {
        const media = await discoverVisualArchive({
          query: b.title,
          entityType: 'book',
          author: b.author,
        }).catch(() => null);
        if (media?.primaryBookCoverUrl || media?.items[0]?.thumbUrl) {
          card.coverUrl = media.primaryBookCoverUrl || media.items[0]?.thumbUrl;
        }
      }
      return card;
    })
  );

  let discovered: BookSummaryCard[] = [];
  if (q.length >= 2) {
    const olMatches = await fetchOpenLibrarySearch(query!.trim(), 8);
    const curatedSlugs = new Set(BOOK_CATALOG.map((b) => b.slug));
    discovered = olMatches.reduce<BookSummaryCard[]>((acc, m) => {
      const slug = normalizeBookSlug(m.title);
      if (!curatedSlugs.has(slug)) {
        acc.push({
          slug,
          title: m.title,
          author: m.author || 'Archival Author',
          authorSlug: findAuthorSlug(m.author),
          publicationYear: m.publicationYear || 'Archival Edition',
          traditionOrDiscipline: m.subjects?.slice(0, 2).join(' · ') || 'World Literature & Inquiry',
          readingLevel: 'Intermediate',
          coverUrl: m.coverUrl,
          summary: m.description
            ? stripHtmlTags(m.description)
            : `Open Library record for ${m.title}${m.author ? ` by ${m.author}` : ''}. Open to launch an interactive Book Learning Studio.`,
          chaptersCount: 3,
          sourceLabel: 'Open Library Edition',
          openLibraryWorkUrl: m.openLibraryUrl,
        });
      }
      return acc;
    }, []);
  }

  return { curated: curatedCards, discovered };
}

async function enrichBookWithVisualMedia(book: BookOverviewRecord): Promise<BookOverviewRecord> {
  const [bookMedia, authorMedia] = await Promise.all([
    discoverVisualArchive({
      query: book.title,
      entityType: 'book',
      author: book.author,
    }).catch(() => null),
    book.author && !book.author.startsWith('Attributed') && !book.author.startsWith('Vedic')
      ? discoverVisualArchive({
          query: book.author,
          entityType: 'thinker',
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const coverCandidate =
    bookMedia?.items.find((i) => i.category === 'book_cover') || bookMedia?.items[0];
  const mergedArchive = [
    ...(bookMedia?.items ?? []),
    ...(authorMedia?.items.slice(0, 6) ?? []),
  ];
  const seen = new Set<string>();
  const uniqueArchive = mergedArchive.filter((i) => {
    if (seen.has(i.imageUrl)) return false;
    seen.add(i.imageUrl);
    return true;
  });

  return {
    ...book,
    coverUrl: book.coverUrl || coverCandidate?.imageUrl,
    coverAttribution: book.coverAttribution || coverCandidate?.attribution,
    coverSourceUrl: book.coverSourceUrl || coverCandidate?.sourcePageUrl,
    authorPortraitUrl: book.authorPortraitUrl || authorMedia?.primaryPortraitUrl,
    visualArchive: uniqueArchive.slice(0, 14),
  };
}

export async function getOrBuildBookStudio(params: {
  slug: string;
  title?: string;
  author?: string;
}): Promise<BookOverviewRecord> {
  const cleanSlug = normalizeBookSlug(params.slug || params.title || 'philosophical-work');

  // 1. Check curated catalog first
  const curated = BOOK_CATALOG.find(
    (b) =>
      b.slug === cleanSlug ||
      (params.title && normalizeBookSlug(b.title) === normalizeBookSlug(params.title))
  );
  if (curated) {
    return enrichBookWithVisualMedia(curated);
  }

  // 2. Check cached studio
  const cached = bookCache.get(cleanSlug);
  if (cached) {
    return enrichBookWithVisualMedia(cached);
  }

  // 3. Search Open Library & Knowledge Objects for metadata
  const readableTitle =
    params.title?.trim() ||
    cleanSlug
      .split('-')
      .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
      .join(' ');
  const queryStr = params.author?.trim() ? `${readableTitle} ${params.author.trim()}` : readableTitle;
  const olMatches = await fetchOpenLibrarySearch(queryStr, 3);
  const topMatch = olMatches[0];

  const resolvedTitle = params.title?.trim() || topMatch?.title || readableTitle;
  const resolvedAuthor = params.author?.trim() || topMatch?.author || 'Historical Author & Tradition';
  const resolvedAuthorSlug = findAuthorSlug(resolvedAuthor);

  // Build deterministic baseline studio first
  const baseStudio = buildDeterministicBookStudio({
    slug: cleanSlug,
    title: resolvedTitle,
    author: resolvedAuthor,
    authorSlug: resolvedAuthorSlug,
    publicationYear: topMatch?.publicationYear || 'Historical Edition',
    description: topMatch?.description,
    subjects: topMatch?.subjects,
    coverUrl: topMatch?.coverUrl,
    openLibraryUrl: topMatch?.openLibraryUrl,
  });

  // 4. Optional Gemini structured enrichment when API key is configured
  const ai = getGeminiClient();
  if (ai) {
    try {
      const geminiPromise = ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate an intellectually rigorous Book Overview and 3-Chapter Interactive Presentation Studio for:
Title: "${resolvedTitle}"
Author: "${resolvedAuthor}"
Publication context: "${baseStudio.publicationYear}"

STRICT RULES:
- Never fabricate direct quotations. Paraphrase arguments accurately.
- Clearly distinguish Author's Position vs. Scholarly/Studio Commentary.
- Do not reproduce copyrighted chapters; provide concise summaries, conceptual diagrams, and thought-provoking quiz checks.`,
        config: {
          systemInstruction:
            'You are a university humanities & science curriculum designer for Eternal Philosophy. Return clean JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              introduction: { type: Type.STRING },
              whyAuthorWroteIt: { type: Type.STRING },
              centralArgument: { type: Type.STRING },
              historicalContext: { type: Type.STRING },
              majorThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyConclusions: { type: Type.ARRAY, items: { type: Type.STRING } },
              influenceAndLegacy: { type: Type.STRING },
              chapters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    coreQuestion: { type: Type.STRING },
                    simplifiedSummary: { type: Type.STRING },
                    authorClaimSummary: { type: Type.STRING },
                    commentarySummary: { type: Type.STRING },
                    keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
                    quizPrompt: { type: Type.STRING },
                    quizOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    quizCorrectIndex: { type: Type.INTEGER },
                    quizExplanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('GEMINI_BOOK_TIMEOUT')), 7500);
      });

      const response = await Promise.race([geminiPromise, timeoutPromise]);
      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        introduction?: string;
        whyAuthorWroteIt?: string;
        centralArgument?: string;
        historicalContext?: string;
        majorThemes?: string[];
        keyConclusions?: string[];
        influenceAndLegacy?: string;
        chapters?: {
          title?: string;
          coreQuestion?: string;
          simplifiedSummary?: string;
          authorClaimSummary?: string;
          commentarySummary?: string;
          keyTakeaways?: string[];
          quizPrompt?: string;
          quizOptions?: string[];
          quizCorrectIndex?: number;
          quizExplanation?: string;
        }[];
      };

      if (parsed.introduction && parsed.centralArgument) {
        baseStudio.introduction = parsed.introduction;
        baseStudio.whyAuthorWroteIt = parsed.whyAuthorWroteIt || baseStudio.whyAuthorWroteIt;
        baseStudio.centralArgument = parsed.centralArgument;
        baseStudio.historicalContext = parsed.historicalContext || baseStudio.historicalContext;
        if (parsed.majorThemes?.length) baseStudio.majorThemes = parsed.majorThemes.slice(0, 6);
        if (parsed.keyConclusions?.length) baseStudio.keyConclusions = parsed.keyConclusions.slice(0, 5);
        baseStudio.influenceAndLegacy = parsed.influenceAndLegacy || baseStudio.influenceAndLegacy;
        baseStudio.mode = 'gemini-studio';

        if (parsed.chapters && parsed.chapters.length > 0) {
          parsed.chapters.slice(0, 3).forEach((ch, idx) => {
            const target = baseStudio.chapters[idx];
            if (!target) return;
            if (ch.title) target.title = ch.title;
            if (ch.coreQuestion) target.coreQuestion = ch.coreQuestion;
            if (ch.simplifiedSummary) target.simplifiedSummary = ch.simplifiedSummary;
            if (ch.authorClaimSummary) target.authorClaimSummary = ch.authorClaimSummary;
            if (ch.commentarySummary) target.commentarySummary = ch.commentarySummary;
            if (ch.keyTakeaways?.length) target.keyTakeaways = ch.keyTakeaways.slice(0, 4);

            if (target.slides[0] && ch.coreQuestion && ch.simplifiedSummary) {
              target.slides[0].title = ch.title || target.slides[0].title;
              target.slides[0].headline = ch.coreQuestion;
              target.slides[0].explanatoryCommentary = ch.simplifiedSummary;
            }
            if (target.slides[1] && ch.authorClaimSummary && ch.commentarySummary) {
              target.slides[1].authorClaim = ch.authorClaimSummary;
              target.slides[1].explanatoryCommentary = ch.commentarySummary;
              if (ch.keyTakeaways?.length) target.slides[1].bulletPoints = ch.keyTakeaways.slice(0, 4);
            }
            if (
              target.slides[3] &&
              ch.quizPrompt &&
              ch.quizOptions &&
              ch.quizOptions.length >= 2
            ) {
              target.slides[3].quiz = {
                id: `${cleanSlug}-ai-ch${idx + 1}-q1`,
                prompt: ch.quizPrompt,
                options: ch.quizOptions.slice(0, 4),
                correctIndex:
                  typeof ch.quizCorrectIndex === 'number' &&
                  ch.quizCorrectIndex >= 0 &&
                  ch.quizCorrectIndex < ch.quizOptions.length
                    ? ch.quizCorrectIndex
                    : 0,
                explanation: ch.quizExplanation || ch.commentarySummary || 'Review the primary claim above.',
              };
            }
          });
        }
      }
    } catch {
      // Fall back cleanly to deterministic Open Library / archival synthesis
    }
  }

  bookCache.set(cleanSlug, baseStudio);
  persistBookCache();
  return enrichBookWithVisualMedia(baseStudio);
}
