import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePersonalPhilosophyMap,
  retrievePlatformGrounding,
  runSitewideValidationScan,
} from './royalCourtLogic.ts';
import { PHILOSOPHY_AXIS_QUESTIONS, ROYAL_HISTORICAL_ASSETS } from '../data/royalCourtData.ts';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { LEARNING_PATHS, RELATIONSHIPS } from '../data/relationshipsAndPaths.ts';
import { SACRED_TEXT_COLLECTIONS, TEXT_VERSES, VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { DOMAINS, REGIONS, SOURCES } from '../data/taxonomy.ts';
import { GLOBAL_THINKERS_SEED } from '../data/globalThinkersSeed.ts';
import { BOOK_CATALOG } from '../data/bookCatalog.ts';

test('retrievePlatformGrounding finds relevant real platform slugs and routes', () => {
  const refs = retrievePlatformGrounding(
    'consciousness and meditation',
    {
      knowledgeObjects: KNOWLEDGE_OBJECTS,
      quotes: VERIFIED_QUOTES,
      thinkerSeeds: GLOBAL_THINKERS_SEED,
      bookCatalog: BOOK_CATALOG,
    },
    [],
    5
  );
  assert.ok(refs.length > 0, 'Expected at least one grounded platform entry');
  assert.ok(refs.every((r) => r.route.startsWith('/')));
});

test('computePersonalPhilosophyMap produces continuous axes and resonant traditions', () => {
  const profile = computePersonalPhilosophyMap(
    {
      'axis-epistemology': -65,
      'axis-society': 40,
      'axis-mind': 55,
      'axis-tradition': 30,
      'axis-ethics': 50,
    },
    PHILOSOPHY_AXIS_QUESTIONS
  );
  assert.equal(profile.axes.length, 5);
  assert.ok(profile.reflectiveSummary.length > 20);
  assert.ok(profile.resonantTraditions.length >= 2);
});

test('runSitewideValidationScan audits live platform datasets with zero critical internal breakages', () => {
  const report = runSitewideValidationScan({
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
  });

  assert.ok(report.summary.totalEntitiesAudited > 200);
  assert.equal(report.summary.criticalIssues, 0, 'Expected zero critical broken references in curated datasets');
  assert.ok(report.classificationBreakdown.length >= 3);
});

test('runSitewideValidationScan detects broken citations, invalid dates, and merges persisted EditorialReviews', () => {
  const brokenObj = {
    ...KNOWLEDGE_OBJECTS[0],
    slug: 'broken-test-obj',
    title: 'Broken Test Object',
    periodStart: 500,
    periodEnd: 100,
    originRegionId: 'non-existent-region',
    citations: [],
  };

  const report = runSitewideValidationScan(
    {
      knowledgeObjects: [brokenObj],
      quotes: [],
      relationships: [],
      sacredTexts: [],
      textVerses: [],
      learningPaths: [],
      sources: SOURCES,
      thinkerSeeds: [],
      bookCatalog: [],
      historicalAssets: [],
      validRegionIds: new Set(REGIONS.map((r) => r.id)),
      validDomainIds: new Set(DOMAINS.map((d) => d.id)),
    },
    {
      'obj:broken-test-obj': {
        entityKey: 'obj:broken-test-obj',
        status: 'disputed',
        classification: 'Disputed attribution',
        reviewer: 'Editorial Lead',
        notes: 'Date inversion flagged for historical review.',
        updatedAt: '2026-11-28',
        auditTrail: [],
      },
    }
  );

  assert.ok(report.summary.criticalIssues >= 3);
  assert.equal(report.entities[0].reviewStatus, 'disputed');
  assert.equal(report.entities[0].classification, 'Disputed attribution');
});
