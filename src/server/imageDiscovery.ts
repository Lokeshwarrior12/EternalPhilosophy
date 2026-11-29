import fs from 'node:fs';
import path from 'node:path';
import type {
  DiscoveredImageItem,
  ImageDiscoveryResult,
  MediaEntityType,
} from '../shared/types.ts';
import {
  classifyImageCategory,
  isAcceptableImageAsset,
  isAcceptableMediaLicense,
  stripHtmlTags,
} from '../shared/bookStudioLogic.ts';
import { isSafePublicHttpUrl } from '../shared/explorerLogic.ts';

const CACHE_DIR = path.resolve(process.cwd(), 'data');
const MEDIA_CACHE_PATH = path.join(CACHE_DIR, 'media-cache.json');
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;
const USER_AGENT = 'EternalPhilosophyArchive/1.0 (https://github.com/eternal-philosophy; scholarly educational platform)';

interface CachedMediaEntry {
  timestamp: number;
  result: ImageDiscoveryResult;
}

const memoryMediaCache = new Map<string, CachedMediaEntry>();

function loadDiskCache() {
  try {
    if (!fs.existsSync(MEDIA_CACHE_PATH)) return;
    const raw = fs.readFileSync(MEDIA_CACHE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, CachedMediaEntry>;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && v.result && typeof v.timestamp === 'number') {
        memoryMediaCache.set(k, v);
      }
    }
  } catch {
    // ignore corrupt disk cache
  }
}

loadDiskCache();

function persistDiskCache() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    const entries = Array.from(memoryMediaCache.entries()).slice(-150);
    const obj: Record<string, CachedMediaEntry> = {};
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    fs.writeFileSync(MEDIA_CACHE_PATH, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // ignore disk cache write failure
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikipediaSummaryImage(
  query: string,
  entityType: MediaEntityType
): Promise<DiscoveredImageItem[]> {
  const wikiTitle = query.trim().replace(/\s+/g, '_');
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiTitle)}`;
  const data = await fetchJsonWithTimeout<{
    title?: string;
    description?: string;
    extract?: string;
    thumbnail?: { source?: string; width?: number; height?: number };
    originalimage?: { source?: string; width?: number; height?: number };
    content_urls?: { desktop?: { page?: string } };
  }>(url, 4000);

  if (!data) return [];
  const fullUrl = data.originalimage?.source || data.thumbnail?.source;
  const thumbUrl = data.thumbnail?.source || fullUrl;
  const pageUrl = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle)}`;
  if (!fullUrl || !thumbUrl || !isAcceptableImageAsset(fullUrl)) return [];

  const title = data.title || query;
  const desc = data.description || data.extract?.slice(0, 160) || `Wikipedia archival lead image for ${title}`;
  return [
    {
      id: `wiki-${wikiTitle.toLowerCase()}`,
      imageUrl: fullUrl,
      thumbUrl,
      sourcePageUrl: isSafePublicHttpUrl(pageUrl) ? pageUrl : 'https://en.wikipedia.org',
      sourceName: 'Wikipedia',
      creator: 'Wikipedia / Wikimedia Contributors',
      title,
      description: desc,
      license: 'Wikimedia Commons / Public Domain or CC License (see source page)',
      attribution: `Retrieved via Wikipedia Summary API — ${title}`,
      category:
        entityType === 'thinker'
          ? 'portrait'
          : entityType === 'book' || entityType === 'text'
            ? 'book_cover'
            : classifyImageCategory(title, desc, entityType),
      width: data.originalimage?.width || data.thumbnail?.width,
      height: data.originalimage?.height || data.thumbnail?.height,
    },
  ];
}

interface CommonsPage {
  pageid?: number;
  title?: string;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    width?: number;
    height?: number;
    mime?: string;
    extmetadata?: Record<string, { value?: string }>;
  }[];
}

async function fetchWikimediaCommonsImages(
  searchTerm: string,
  entityType: MediaEntityType,
  limit = 10
): Promise<DiscoveredImageItem[]> {
  const apiUrl =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrnamespace=6&gsrlimit=${limit}&prop=imageinfo` +
    `&iiprop=url|extmetadata|size|mime&iiurlwidth=1200&format=json&origin=*` +
    `&gsrsearch=${encodeURIComponent(searchTerm)}`;

  const data = await fetchJsonWithTimeout<{
    query?: { pages?: Record<string, CommonsPage> };
  }>(apiUrl, 5000);

  const pages = Object.values(data?.query?.pages ?? {});
  const items: DiscoveredImageItem[] = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (!info?.url) continue;
    if (!isAcceptableImageAsset(info.url, info.mime)) continue;
    if (info.width && info.width < 180) continue;

    const meta = info.extmetadata ?? {};
    const rawTitle = stripHtmlTags(meta.ObjectName?.value || page.title || searchTerm).replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '');
    const rawDesc = stripHtmlTags(meta.ImageDescription?.value || '').slice(0, 220);
    const combinedText = `${page.title || ''} ${rawTitle} ${rawDesc}`;
    if (/(pronunciation|spoken article|spoken wikipedia|boxshot|video game|ubisoft|playstation|xbox|nintendo|punk band|album cover|soundtrack|discography)/i.test(combinedText)) {
      continue;
    }
    const creator = stripHtmlTags(meta.Artist?.value || meta.Credit?.value || 'Archival Contributor').slice(0, 120) || 'Archival Contributor';
    const license = stripHtmlTags(meta.LicenseShortName?.value || meta.UsageTerms?.value || 'Public Domain / Open License').slice(0, 80);
    if (!isAcceptableMediaLicense(license)) continue;

    const sourcePage = info.descriptionurl && isSafePublicHttpUrl(info.descriptionurl)
      ? info.descriptionurl
      : `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || '')}`;

    items.push({
      id: `commons-${page.pageid || items.length}`,
      imageUrl: info.url,
      thumbUrl: info.thumburl && isSafePublicHttpUrl(info.thumburl) ? info.thumburl : info.url,
      sourcePageUrl: sourcePage,
      sourceName: 'Wikimedia Commons',
      creator,
      title: rawTitle || searchTerm,
      description: rawDesc || `Historical media item connected to ${searchTerm}.`,
      license,
      attribution: `${creator} · ${license}`,
      category: classifyImageCategory(rawTitle, rawDesc, entityType),
      width: info.width,
      height: info.height,
    });
  }

  return items;
}

async function fetchOpenLibraryBookCovers(
  query: string,
  author?: string
): Promise<DiscoveredImageItem[]> {
  const params = new URLSearchParams({ limit: '6' });
  if (author?.trim()) {
    params.set('title', query.trim());
    params.set('author', author.trim());
  } else {
    params.set('q', query.trim());
  }
  const url = `https://openlibrary.org/search.json?${params.toString()}`;
  const data = await fetchJsonWithTimeout<{
    docs?: {
      key?: string;
      title?: string;
      author_name?: string[];
      first_publish_year?: number;
      cover_i?: number;
    }[];
  }>(url, 4500);

  const items: DiscoveredImageItem[] = [];
  for (const doc of data?.docs ?? []) {
    if (!doc.cover_i) continue;
    const coverUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
    const thumbUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`;
    if (!isAcceptableImageAsset(coverUrl)) continue;
    const pageUrl = doc.key
      ? `https://openlibrary.org${doc.key}`
      : `https://openlibrary.org/search?q=${encodeURIComponent(query)}`;
    const authorLabel = doc.author_name?.[0] || author || 'Published Edition';
    const yearLabel = doc.first_publish_year ? ` (${doc.first_publish_year})` : '';

    items.push({
      id: `ol-cover-${doc.cover_i}`,
      imageUrl: coverUrl,
      thumbUrl,
      sourcePageUrl: pageUrl,
      sourceName: 'Open Library',
      creator: authorLabel,
      title: `${doc.title || query}${yearLabel}`,
      description: `Book cover edition archived via Open Library for ${doc.title || query} by ${authorLabel}.`,
      license: 'Open Library Cover Archive (Bibliographic Display)',
      attribution: `Open Library Cover ID ${doc.cover_i} · ${authorLabel}`,
      category: 'book_cover',
    });
  }
  return items;
}

async function fetchLibraryOfCongressImages(
  query: string,
  entityType: MediaEntityType
): Promise<DiscoveredImageItem[]> {
  const url = `https://www.loc.gov/pictures/search/?fo=json&q=${encodeURIComponent(query)}&c=5`;
  const data = await fetchJsonWithTimeout<{
    results?: {
      pk?: string;
      title?: string;
      creator?: string;
      created_published_date?: string;
      links?: { item?: string };
      image?: { full?: string; thumb?: string };
    }[];
  }>(url, 4000);

  const items: DiscoveredImageItem[] = [];
  for (const entry of data?.results ?? []) {
    const rawFull = entry.image?.full ? (entry.image.full.startsWith('//') ? `https:${entry.image.full}` : entry.image.full) : '';
    const rawThumb = entry.image?.thumb ? (entry.image.thumb.startsWith('//') ? `https:${entry.image.thumb}` : entry.image.thumb) : rawFull;
    const rawPage = entry.links?.item ? (entry.links.item.startsWith('//') ? `https:${entry.links.item}` : entry.links.item) : 'https://www.loc.gov/pictures/';
    if (!rawFull || !isAcceptableImageAsset(rawFull)) continue;

    const creator = stripHtmlTags(entry.creator || 'Library of Congress Collection');
    const title = stripHtmlTags(entry.title || query);
    items.push({
      id: `loc-${entry.pk || items.length}`,
      imageUrl: rawFull,
      thumbUrl: rawThumb && isSafePublicHttpUrl(rawThumb) ? rawThumb : rawFull,
      sourcePageUrl: isSafePublicHttpUrl(rawPage) ? rawPage : 'https://www.loc.gov/pictures/',
      sourceName: 'Library of Congress',
      creator,
      title,
      description: entry.created_published_date
        ? `Archival record (${entry.created_published_date}) from the Library of Congress Prints & Photographs Division.`
        : 'Archival record from the Library of Congress Prints & Photographs Division.',
      license: 'Library of Congress Archival / No Known Restrictions',
      attribution: `${creator} · Library of Congress`,
      category: classifyImageCategory(title, entry.created_published_date || '', entityType),
    });
  }
  return items;
}

async function fetchGoogleProgrammableImages(
  query: string,
  entityType: MediaEntityType
): Promise<DiscoveredImageItem[]> {
  const key = process.env.GOOGLE_CSE_API_KEY?.trim();
  const cx = process.env.GOOGLE_CSE_CX?.trim();
  if (!key || !cx) return [];

  const url =
    `https://www.googleapis.com/customsearch/v1?searchType=image` +
    `&rights=cc_publicdomain,cc_attribute,cc_sharealike&safe=active&num=5` +
    `&key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(query)}`;

  const data = await fetchJsonWithTimeout<{
    items?: {
      title?: string;
      link?: string;
      displayLink?: string;
      snippet?: string;
      image?: {
        thumbnailLink?: string;
        contextLink?: string;
        width?: number;
        height?: number;
      };
    }[];
  }>(url, 4000);

  const items: DiscoveredImageItem[] = [];
  for (const row of data?.items ?? []) {
    if (!row.link || !isAcceptableImageAsset(row.link)) continue;
    const contextUrl = row.image?.contextLink && isSafePublicHttpUrl(row.image.contextLink)
      ? row.image.contextLink
      : row.link;
    items.push({
      id: `gcse-${items.length}-${encodeURIComponent(row.title || '').slice(0, 18)}`,
      imageUrl: row.link,
      thumbUrl:
        row.image?.thumbnailLink && isSafePublicHttpUrl(row.image.thumbnailLink)
          ? row.image.thumbnailLink
          : row.link,
      sourcePageUrl: contextUrl,
      sourceName: 'Google Programmable Search',
      creator: row.displayLink || 'Public Web Archive',
      title: stripHtmlTags(row.title || query),
      description: stripHtmlTags(row.snippet || `Discovered via Google Programmable Search (${row.displayLink || 'public archive'}).`),
      license: 'Creative Commons / Public Domain Filtered Search',
      attribution: `Source: ${row.displayLink || 'Public Archive'}`,
      category: classifyImageCategory(row.title || '', row.snippet || '', entityType),
      width: row.image?.width,
      height: row.image?.height,
    });
  }
  return items;
}

export async function discoverVisualArchive(params: {
  query: string;
  entityType?: MediaEntityType;
  author?: string;
}): Promise<ImageDiscoveryResult> {
  const cleanQuery = params.query.trim();
  const entityType: MediaEntityType = params.entityType || 'topic';
  const author = params.author?.trim() || '';
  const cacheKey = `${entityType}::${cleanQuery.toLowerCase()}::${author.toLowerCase()}`;

  const cached = memoryMediaCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { ...cached.result, cacheHit: true };
  }

  const sourcesChecked = ['Wikipedia', 'Wikimedia Commons'];
  const commonsPrimaryQuery =
    (entityType === 'book' || entityType === 'text') && author
      ? `${cleanQuery} ${author}`
      : cleanQuery;
  const promises: Promise<DiscoveredImageItem[]>[] = [
    fetchWikipediaSummaryImage(cleanQuery, entityType),
    fetchWikimediaCommonsImages(commonsPrimaryQuery, entityType, 9),
  ];

  if (entityType === 'thinker') {
    promises.push(fetchWikimediaCommonsImages(`${cleanQuery} manuscript OR bust OR birthplace`, 'thinker', 5));
    sourcesChecked.push('Library of Congress');
    promises.push(fetchLibraryOfCongressImages(cleanQuery, 'thinker'));
  } else if (entityType === 'book' || entityType === 'text') {
    sourcesChecked.push('Open Library');
    promises.push(fetchOpenLibraryBookCovers(cleanQuery, author));
    if (author) {
      promises.push(fetchWikimediaCommonsImages(`${cleanQuery} ${author} edition`, 'book', 5));
    }
  } else {
    sourcesChecked.push('Open Library');
    promises.push(fetchOpenLibraryBookCovers(cleanQuery));
  }

  if (process.env.GOOGLE_CSE_API_KEY?.trim() && process.env.GOOGLE_CSE_CX?.trim()) {
    sourcesChecked.push('Google Programmable Search');
    promises.push(fetchGoogleProgrammableImages(commonsPrimaryQuery, entityType));
  }

  const settled = await Promise.all(promises);
  const combined = settled.flat();

  // Deduplicate by normalized URL and title
  const seenUrls = new Set<string>();
  const deduped: DiscoveredImageItem[] = [];
  for (const item of combined) {
    const key = item.imageUrl.split('?')[0].toLowerCase();
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);
    deduped.push(item);
  }

  const portrait = deduped.find((i) => i.category === 'portrait') || deduped[0];
  const bookCover = deduped.find((i) => i.category === 'book_cover');

  const result: ImageDiscoveryResult = {
    query: cleanQuery,
    entityType,
    items: deduped.slice(0, 18),
    primaryPortraitUrl: entityType === 'thinker' ? portrait?.thumbUrl || portrait?.imageUrl : undefined,
    primaryBookCoverUrl: bookCover?.imageUrl,
    sourcesChecked,
    fallbackNotice:
      deduped.length === 0
        ? 'No displayable public-domain or open-licensed photographs were returned for this query. Consult the verified library links directly.'
        : undefined,
    cacheHit: false,
    generatedAt: new Date().toISOString(),
  };

  memoryMediaCache.set(cacheKey, { timestamp: Date.now(), result });
  persistDiskCache();
  return result;
}
