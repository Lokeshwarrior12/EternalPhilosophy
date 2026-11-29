import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicIntegrityAnalysis,
  deduplicateGlobalThinkers,
  filterAndPaginateThinkers,
  filterRoomTopics,
  pickPhilosophyRoomRandomTopic,
} from './universeUpgradeLogic';
import { PHILOSOPHY_ROOM_TOPICS } from '../data/philosophyRoomCatalog';
import { GLOBAL_THINKERS_SEED, GLOBAL_THINKER_COLLECTIONS } from '../data/globalThinkersSeed';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects';
import { SOURCES } from '../data/taxonomy';
import { VERIFIED_QUOTES } from '../data/textsAndQuotes';

test('global thinkers seed catalog has 250+ unique deduplicated thinkers across 25 collections', () => {
  assert.equal(GLOBAL_THINKER_COLLECTIONS.length, 25);
  assert.ok(
    GLOBAL_THINKERS_SEED.length >= 250,
    `Expected at least 250 thinkers, got ${GLOBAL_THINKERS_SEED.length}`
  );

  const slugSet = new Set(GLOBAL_THINKERS_SEED.map((t) => t.slug));
  assert.equal(slugSet.size, GLOBAL_THINKERS_SEED.length, 'Every thinker slug must be unique');
});

test('deduplicateGlobalThinkers merges overlapping regions and collections cleanly', () => {
  const merged = deduplicateGlobalThinkers([
    {
      id: 't1',
      slug: 'baruch-spinoza',
      name: 'Baruch Spinoza',
      periodLabel: '1632–1677 CE',
      eraBucket: 'modern',
      primaryRole: 'Philosopher',
      regions: ['European Philosophy'],
      collections: ['european-thinkers'],
      schoolsAndTraditions: ['Rationalism'],
      keyWorks: [{ title: 'Ethics' }],
      summary: 'Substance monist.',
      connections: [],
    },
    {
      id: 't2',
      slug: 'baruch-spinoza',
      name: 'Baruch Spinoza',
      periodLabel: '1632–1677 CE',
      eraBucket: 'modern',
      primaryRole: 'Philosopher',
      regions: ['Jewish Tradition'],
      collections: ['west-asian-middle-eastern'],
      schoolsAndTraditions: ['Jewish Philosophy'],
      keyWorks: [{ title: 'Ethics' }],
      summary: 'Substance monist.',
      connections: [],
      archiveSlug: 'baruch-spinoza',
    },
  ]);

  assert.equal(merged.length, 1);
  assert.deepEqual(merged[0].regions, ['European Philosophy', 'Jewish Tradition']);
  assert.deepEqual(merged[0].collections, ['european-thinkers', 'west-asian-middle-eastern']);
  assert.equal(merged[0].archiveSlug, 'baruch-spinoza');
});

test('filterAndPaginateThinkers supports search, role, era, and pagination', () => {
  const page1 = filterAndPaginateThinkers(GLOBAL_THINKERS_SEED, {
    role: 'Scientist',
    page: 1,
    limit: 10,
  });
  assert.ok(page1.total >= 15);
  assert.ok(page1.items.every((t) => t.primaryRole === 'Scientist'));

  const qHit = filterAndPaginateThinkers(GLOBAL_THINKERS_SEED, { q: 'Yajnavalkya' });
  assert.ok(qHit.total >= 1);
  assert.equal(qHit.items[0].slug, 'yajnavalkya');
});

test('Philosophy Room filtering and random topic picker avoid repeating active topic', () => {
  const mindTopics = filterRoomTopics(PHILOSOPHY_ROOM_TOPICS, {
    buffetCategory: 'mind-and-reality',
  });
  assert.ok(mindTopics.length >= 4);

  const picked = pickPhilosophyRoomRandomTopic(PHILOSOPHY_ROOM_TOPICS, 'consciousness', 0);
  assert.ok(picked !== null);
  assert.notEqual(picked?.slug, 'consciousness');
});

test('Integrity Lab builds grounded claims with epistemic categories and source citations', () => {
  const res = buildDeterministicIntegrityAnalysis(
    'What is consciousness and Advaita Vedanta?',
    KNOWLEDGE_OBJECTS,
    SOURCES,
    VERIFIED_QUOTES
  );
  assert.ok(res.claims.length >= 2);
  assert.ok(res.groundingScorePercent >= 80);
  assert.ok(res.claims.some((c) => c.supportingSources.length > 0));

  const limited = buildDeterministicIntegrityAnalysis(
    'zxqv non-existent obscure phrase 99123',
    KNOWLEDGE_OBJECTS,
    SOURCES,
    VERIFIED_QUOTES
  );
  assert.equal(limited.matchedObjects.length, 0);
  assert.equal(limited.groundingScorePercent, 25);
});
