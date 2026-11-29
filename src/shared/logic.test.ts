import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildComparisonMatrix,
  buildGraphNeighborhood,
  calculatePathProgress,
  filterKnowledgeObjects,
  retrieveForQuestion,
  searchKnowledgeObjects,
  transitionEditorialStatus,
} from './logic';
import type { Contribution, KnowledgeObject, LearningPath, Quote, Relationship } from './types';

const sampleObjects: KnowledgeObject[] = [
  {
    id: '1',
    slug: 'advaita-vedanta',
    type: 'school',
    title: 'Advaita Vedanta',
    titleNative: 'अद्वैत वेदान्त',
    transliteration: 'Advaita Vedānta',
    summary: 'Non-dualistic school of Indian philosophy identifying Atman with Brahman.',
    body: {
      overview: 'Non-dual Vedanta lineage.',
      definitionAndTerminology: 'Advaita literally means not-two.',
      originAndHistory: 'Systematized by Gaudapada and Adi Shankara.',
      geography: 'Indian subcontinent',
      keyThinkers: ['Adi Shankara'],
      mainPrinciples: ['Brahman alone is ultimately real', 'Atman is non-different from Brahman'],
      argumentsAndDebates: ['Critique of Dvaita dualism regarding individuality'],
      modernInterpretations: 'Discussed in comparative philosophy of consciousness.',
    },
    periodStart: 788,
    periodEnd: 820,
    periodLabel: 'c. 8th century CE',
    originRegionId: 'india',
    language: 'Sanskrit',
    claimType: 'tradition_teaches',
    sourceLevel: 'primary',
    preservation: 'directly_preserved',
    sensitivity: 'open',
    status: 'published',
    lastReviewedAt: '2026-10-15',
    reviewer: 'Dr. A. Sharma',
    domainIds: ['philosophy', 'religion-spirituality'],
    librarySlugs: ['indian-philosophy', 'consciousness'],
    citations: [{ sourceId: 'brahma-sutra-bhashya', locator: '1.1.1', excerpt: 'Brahman is non-dual reality.' }],
    keywords: ['non-duality', 'brahman', 'atman', 'consciousness', 'shankara'],
  },
  {
    id: '2',
    slug: 'dvaita-vedanta',
    type: 'school',
    title: 'Dvaita Vedanta',
    titleNative: 'द्वैत वेदान्त',
    transliteration: 'Dvaita Vedānta',
    summary: 'Realistic dualism distinguishing individual souls (jiva) from Supreme Reality (Ishvara).',
    body: {
      overview: 'Dualist Vedanta tradition.',
      definitionAndTerminology: 'Dvaita means two-ness or ontological distinction.',
      originAndHistory: 'Founded by Madhvacharya in 13th-century Karnataka.',
      geography: 'South India',
      keyThinkers: ['Madhvacharya'],
      mainPrinciples: ['Five eternal distinctions (pancha-bheda)'],
      argumentsAndDebates: ['Rejects Advaita concept of Maya as illusory'],
      modernInterpretations: 'Important for realism and philosophy of devotion.',
    },
    periodStart: 1238,
    periodEnd: 1317,
    periodLabel: '13th–14th century CE',
    originRegionId: 'india',
    language: 'Sanskrit',
    claimType: 'tradition_teaches',
    sourceLevel: 'primary',
    preservation: 'directly_preserved',
    sensitivity: 'open',
    status: 'published',
    lastReviewedAt: '2026-10-15',
    reviewer: 'Dr. A. Sharma',
    domainIds: ['philosophy', 'religion-spirituality'],
    librarySlugs: ['indian-philosophy'],
    citations: [{ sourceId: 'madhva-bhashya', locator: '1.1', excerpt: 'Distinction is foundational.' }],
    keywords: ['dualism', 'madhva', 'jiva', 'bhakti'],
  },
  {
    id: '3',
    slug: 'integrated-information-theory',
    type: 'theory',
    title: 'Integrated Information Theory',
    summary: 'Neuroscientific framework proposing consciousness corresponds to integrated causal power.',
    body: {
      overview: 'Mathematical model of conscious experience.',
      definitionAndTerminology: 'Phi measures irreducible information integration.',
      originAndHistory: 'Developed by Giulio Tononi starting in 2004.',
      geography: 'Europe & North America',
      keyThinkers: ['Giulio Tononi'],
      mainPrinciples: ['Intrinsic existence', 'Integration and exclusion'],
      argumentsAndDebates: ['Testability challenges and panpsychist implications'],
      modernInterpretations: 'Active empirical hypothesis in neuroscience.',
    },
    periodStart: 2004,
    periodEnd: 2026,
    periodLabel: '21st century CE',
    originRegionId: 'europe',
    language: 'English',
    claimType: 'disputed',
    evidenceStatus: 'active_hypothesis',
    sourceLevel: 'scholarly',
    preservation: 'directly_preserved',
    sensitivity: 'open',
    status: 'published',
    lastReviewedAt: '2026-10-20',
    reviewer: 'Dr. M. Rao',
    domainIds: ['science', 'psychology-mind'],
    librarySlugs: ['consciousness', 'neuroscience'],
    citations: [{ sourceId: 'tononi-2016', locator: 'Nat Rev Neurosci', excerpt: 'Consciousness as integrated information.' }],
    keywords: ['consciousness', 'neuroscience', 'phi', 'hard problem'],
  },
];

const sampleRels: Relationship[] = [
  {
    id: 'r1',
    fromSlug: 'dvaita-vedanta',
    toSlug: 'advaita-vedanta',
    relationType: 'opposes',
    relationshipClass: 'disagreement',
    weight: 0.95,
    justification: 'Madhvacharya systematically critiques Advaita non-dualism in favor of five eternal distinctions.',
    sourceId: 'madhva-bhashya',
  },
  {
    id: 'r2',
    fromSlug: 'advaita-vedanta',
    toSlug: 'integrated-information-theory',
    relationType: 'compares_with',
    relationshipClass: 'similarity',
    weight: 0.65,
    justification: 'Both examine consciousness as fundamental rather than merely derivative.',
    sourceId: 'tononi-2016',
  },
];

const sampleQuotes: Quote[] = [
  {
    id: 'q1',
    objectSlug: 'advaita-vedanta',
    originalText: 'ब्रह्म सत्यं जगन्मिथ्या जीवो ब्रह्मैव नापरः',
    originalLanguage: 'Sanskrit',
    transliteration: 'Brahma satyaṁ jagan-mithyā jīvo brahmaiva nāparaḥ',
    translation: 'Brahman alone is real, the world of appearances is dependent, and the individual self is non-different from Brahman.',
    translator: 'Swami Madhavananda (adapted)',
    authorOrTradition: 'Advaita Vedanta (Vivekachudamani tradition)',
    sourceLocation: 'Brahmajnanavalimala v. 20 (traditional summary verse)',
    attributionConfidence: 'traditional',
    context: 'Concise traditional summation of Advaita metaphysics.',
  },
];

test('filterKnowledgeObjects filters by region, era, and domain', () => {
  const indian = filterKnowledgeObjects(sampleObjects, { region: 'india' });
  assert.equal(indian.length, 2);

  const modernScience = filterKnowledgeObjects(sampleObjects, {
    era: 'modern',
    domain: 'science',
  });
  assert.equal(modernScience.length, 1);
  assert.equal(modernScience[0].slug, 'integrated-information-theory');
});

test('searchKnowledgeObjects ranks exact and title matches highest', () => {
  const hits = searchKnowledgeObjects(sampleObjects, 'Advaita Vedanta');
  assert.equal(hits[0].object.slug, 'advaita-vedanta');
  assert.ok(hits[0].matchedIn.includes('exact-title'));
});

test('buildGraphNeighborhood filters by relationship class', () => {
  const disagreementsOnly = buildGraphNeighborhood(
    sampleObjects,
    sampleRels,
    'advaita-vedanta',
    1,
    ['disagreement']
  );
  assert.equal(disagreementsOnly.edges.length, 1);
  assert.equal(disagreementsOnly.nodes.length, 2);
});

test('buildComparisonMatrix extracts disagreements and comparison rows', () => {
  const matrix = buildComparisonMatrix(sampleObjects, sampleRels, [
    'advaita-vedanta',
    'dvaita-vedanta',
  ]);
  assert.equal(matrix.items.length, 2);
  assert.equal(matrix.disagreements.length, 1);
  assert.ok(matrix.rows.some((r) => r.dimension === 'Foundational Principles'));
});

test('retrieveForQuestion returns cited perspectives and detects low coverage', () => {
  const res = retrieveForQuestion('What is consciousness?', sampleObjects, sampleQuotes, sampleRels);
  assert.equal(res.intent, 'scientific_bridge');
  assert.ok(res.perspectives.length >= 1);
  assert.ok(res.sciences.length >= 1);
  assert.ok(res.texts.length >= 1);

  const unknown = retrieveForQuestion('zxqwy unknown topic 999', sampleObjects, sampleQuotes, sampleRels);
  assert.equal(unknown.confidence, 'limited_coverage');
});

test('transitionEditorialStatus enforces valid workflow state machine', () => {
  const draft: Contribution = {
    id: 'c1',
    title: 'Nyaya Epistemology',
    type: 'school',
    regionId: 'india',
    domainId: 'philosophy',
    summary: 'Four valid means of knowledge.',
    sourceCitation: 'Nyaya Sutras 1.1.3',
    claimType: 'tradition_teaches',
    sensitivity: 'open',
    submittedBy: 'Scholar',
    status: 'draft',
    auditLog: [],
    createdAt: '2026-11-26T00:00:00.000Z',
  };

  const inReview = transitionEditorialStatus(draft, 'in_review', 'Editor', 'Sources checked');
  assert.equal(inReview.status, 'in_review');
  assert.equal(inReview.auditLog.length, 1);

  assert.throws(() => {
    transitionEditorialStatus(draft, 'published', 'Editor', 'Skip review');
  });
});

test('calculatePathProgress computes accurate percentage', () => {
  const path: LearningPath = {
    slug: 'p1',
    title: 'Test Path',
    subtitle: 'Sub',
    level: 'Beginner',
    totalMinutes: 20,
    steps: [
      { order: 1, objectSlug: 'advaita-vedanta', title: 'Step 1', estimatedMinutes: 10, difficulty: 'Beginner', takeaway: 'T1' },
      { order: 2, objectSlug: 'dvaita-vedanta', title: 'Step 2', estimatedMinutes: 10, difficulty: 'Beginner', takeaway: 'T2' },
    ],
    quiz: [],
  };

  const p = calculatePathProgress(path, ['advaita-vedanta']);
  assert.equal(p.completedCount, 1);
  assert.equal(p.totalCount, 2);
  assert.equal(p.percent, 50);
});

import {
  buildDeterministicTopicExploration,
  buildGoogleSearchBundle,
  isSafePublicHttpUrl,
} from './explorerLogic';
import { buildThinkerArchive, EXTENDED_THINKER_ARCHIVES } from '../data/thinkerProfiles';

test('isSafePublicHttpUrl permits public http/https and blocks localhost/private CIDRs/non-http', () => {
  assert.equal(isSafePublicHttpUrl('https://plato.stanford.edu/entries/nietzsche/'), true);
  assert.equal(isSafePublicHttpUrl('http://www.nietzschesource.org/'), true);
  assert.equal(isSafePublicHttpUrl('http://localhost:3000/api'), false);
  assert.equal(isSafePublicHttpUrl('http://127.0.0.1:8080'), false);
  assert.equal(isSafePublicHttpUrl('http://10.0.0.1/secret'), false);
  assert.equal(isSafePublicHttpUrl('http://192.168.1.10/admin'), false);
  assert.equal(isSafePublicHttpUrl('http://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafePublicHttpUrl('http://[::1]/'), false);
  assert.equal(isSafePublicHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafePublicHttpUrl('file:///etc/passwd'), false);
});

test('buildGoogleSearchBundle builds exact topic URL and 4 intent variations', () => {
  const bundle = buildGoogleSearchBundle('Advaita Vedanta');
  assert.equal(bundle.primaryUrl, 'https://www.google.com/search?q=Advaita%20Vedanta');
  assert.equal(bundle.variations.length, 4);
  assert.ok(bundle.variations.some((v) => v.intent === 'beginner'));
  assert.ok(bundle.variations.some((v) => v.intent === 'scholarly'));
});

test('buildDeterministicTopicExploration adapts to depths and produces diagram nodes/edges', () => {
  const depths = ['beginner', 'intermediate', 'advanced', 'research'] as const;
  for (const depth of depths) {
    const res = buildDeterministicTopicExploration({
      topic: 'Consciousness',
      depth,
      variant: depth === 'beginner' ? 'diagram' : 'default',
      matchedObject: sampleObjects[0],
      related: [],
      allObjects: sampleObjects,
      relationships: sampleRels,
    });
    assert.equal(res.depth, depth);
    assert.ok(res.adaptiveSections.introduction.length > 10);
    assert.ok(res.adaptiveSections.simpleExplanation.length > 10);
    assert.ok(res.adaptiveSections.corePrinciples.length >= 1);
    assert.ok(res.googleSearch.variations.length === 4);
    assert.ok(res.youtubeResources.every((y) => y.verificationStatus === 'search_fallback'));
    assert.ok(res.conceptualDiagram && res.conceptualDiagram.nodes.length >= 4);
  }
});

test('EXTENDED_THINKER_ARCHIVES separates Nietzsche original works from posthumous compilations', () => {
  const nietzsche = EXTENDED_THINKER_ARCHIVES['friedrich-nietzsche'];
  assert.ok(nietzsche);
  assert.ok(nietzsche.works.some((w) => w.category === 'major_book' && w.authorshipStatus === 'original'));
  const wtp = nietzsche.works.find((w) => w.title.includes('Will to Power'));
  assert.ok(wtp);
  assert.equal(wtp?.category, 'posthumous_work');
  assert.equal(wtp?.authorshipStatus, 'compilation');

  const fallback = buildThinkerArchive(sampleObjects[0], [], sampleQuotes);
  assert.equal(fallback.slug, 'advaita-vedanta');
  assert.ok(fallback.theories.length >= 1);
});
