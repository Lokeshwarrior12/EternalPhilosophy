import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { LEARNING_PATHS, RELATIONSHIPS } from '../data/relationshipsAndPaths.ts';
import { SACRED_TEXT_COLLECTIONS, TEXT_VERSES, VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { DOMAINS, REGIONS, SOURCES } from '../data/taxonomy.ts';
import { GLOBAL_THINKERS_SEED } from '../data/globalThinkersSeed.ts';
import { BOOK_CATALOG } from '../data/bookCatalog.ts';
import { ROYAL_HISTORICAL_ASSETS } from '../data/royalCourtData.ts';
import { runSitewideValidationScan } from '../shared/royalCourtLogic.ts';
import { isSafePublicHttpUrl } from '../shared/explorerLogic.ts';
import { getStore } from './store.ts';
import type {
  ContentValidationReport,
  UrlReachabilityResult,
} from '../shared/types.ts';

export function getSitewideValidationReport(): ContentValidationReport {
  const store = getStore();
  return runSitewideValidationScan(
    {
      knowledgeObjects: KNOWLEDGE_OBJECTS,
      quotes: VERIFIED_QUOTES,
      relationships: RELATIONSHIPS,
      sacredTexts: SACRED_TEXT_COLLECTIONS,
      textVerses: TEXT_VERSES,
      learningPaths: LEARNING_PATHS,
      sources: SOURCES,
      thinkerSeeds: GLOBAL_THINKERS_SEED,
      bookCatalog: BOOK_CATALOG,
      historicalAssets: ROYAL_HISTORICAL_ASSETS,
      validRegionIds: new Set(REGIONS.map((r) => r.id)),
      validDomainIds: new Set(DOMAINS.map((d) => d.id)),
    },
    store.validationReviews
  );
}

export async function checkExternalSourceUrl(rawUrl: string): Promise<UrlReachabilityResult> {
  const checkedAt = new Date().toISOString();
  const warning =
    'URL reachability confirms HTTP link liveness only—not factual accuracy, historical authenticity, or scholarly authority.';

  if (!isSafePublicHttpUrl(rawUrl)) {
    return {
      url: rawUrl,
      reachable: false,
      error: 'Blocked: only public http:// or https:// URLs can be checked (private/localhost addresses disallowed).',
      checkedAt,
      warning,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(rawUrl, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'EternalPhilosophy-ValidationLab/1.0',
      },
    });
    clearTimeout(timer);

    if (res.ok || res.status === 405) {
      // Some hosts reject HEAD with 405; try lightweight GET
      if (res.status === 405) {
        const resGet = await fetch(rawUrl, {
          method: 'GET',
          redirect: 'follow',
          headers: { 'User-Agent': 'EternalPhilosophy-ValidationLab/1.0' },
        });
        return {
          url: rawUrl,
          reachable: resGet.ok,
          statusCode: resGet.status,
          checkedAt,
          warning,
        };
      }
      return {
        url: rawUrl,
        reachable: true,
        statusCode: res.status,
        checkedAt,
        warning,
      };
    }

    return {
      url: rawUrl,
      reachable: false,
      statusCode: res.status,
      error: `HTTP ${res.status}`,
      checkedAt,
      warning,
    };
  } catch (err) {
    return {
      url: rawUrl,
      reachable: false,
      error: err instanceof Error ? err.message : 'Network error',
      checkedAt,
      warning,
    };
  }
}
