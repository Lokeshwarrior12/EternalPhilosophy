import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FILTER_STATE,
  auditWisdomTreeIntegrity,
  buildComparisonMatrix,
  filterPhilosophies,
  formatBreadcrumbString,
  getConnectionsForNode,
  getHistoricalEraSnapshot,
  searchWisdomTree,
  tracePhilosophyOrigins,
} from './wisdomTreeLogic';

test('Wisdom Tree dataset passes 100% referential integrity audit across all layers', () => {
  const report = auditWisdomTreeIntegrity();
  assert.deepEqual(report.errors, [], `Integrity errors found:\n${report.errors.join('\n')}`);
  assert.equal(report.valid, true);
  assert.equal(report.counts.roots, 10);
  assert.equal(report.counts.questions, 12);
  assert.equal(report.counts.disciplines, 10);
  assert.equal(report.counts.traditions, 9);
  assert.ok(report.counts.philosophies >= 90, `Expected 90+ schools, got ${report.counts.philosophies}`);
  assert.ok(report.counts.concepts >= 29, `Expected >=29 concepts, got ${report.counts.concepts}`);
  assert.equal(report.counts.fruits, 11);
  assert.equal(report.counts.periods, 11);
  assert.equal(report.counts.learningPaths, 9);
  assert.equal(report.counts.discoveryPrompts, 8);
});

test('searchWisdomTree finds consciousness across schools, concepts, and thinkers with exact breadcrumbs', () => {
  const hits = searchWisdomTree('consciousness');
  assert.ok(hits.length >= 4);
  const conceptHit = hits.find((h) => h.kind === 'concept' && h.id === 'concept-consciousness');
  assert.ok(conceptHit);
  assert.ok(conceptHit.breadcrumb.includes('Human Wisdom'));
  assert.ok(conceptHit.breadcrumb.includes('Consciousness'));
});

test('formatBreadcrumbString produces deep multi-tier path for Advaita Vedanta', () => {
  const crumb = formatBreadcrumbString({ kind: 'philosophy', id: 'phil-advaita' });
  assert.equal(crumb, 'Human Wisdom → Indian Philosophy → Advaita Vedānta');
});

test('filterPhilosophies handles independent depth, applicability, period, and tradition dimensions', () => {
  const deepOnly = filterPhilosophies({
    ...DEFAULT_FILTER_STATE,
    minDepth: 5,
    traditionId: 'trad-indian',
  });
  assert.ok(deepOnly.some((p) => p.id === 'phil-advaita'));
  assert.ok(deepOnly.every((p) => p.assessments.intellectualDepth.score === 5));

  const africanAncient = filterPhilosophies({
    ...DEFAULT_FILTER_STATE,
    traditionId: 'trad-african',
    periodId: 'period-early-modern',
  });
  assert.ok(africanAncient.some((p) => p.id === 'phil-zera-yacob'));
});

test('getConnectionsForNode separates documented historical links from modern comparative comparisons', () => {
  const edges = getConnectionsForNode({ kind: 'philosophy', id: 'phil-stoicism' });
  assert.ok(edges.some((e) => e.targetId === 'phil-early-buddhism' && e.basis === 'modern-comparative'));
  assert.ok(edges.some((e) => e.basis === 'documented-historical'));
});

test('buildComparisonMatrix compares Stoicism and Early Buddhist Philosophy without reducing to single winners', () => {
  const matrix = buildComparisonMatrix('phil-stoicism', 'phil-early-buddhism');
  assert.ok(matrix);
  assert.equal(matrix.philosophyA.id, 'phil-stoicism');
  assert.equal(matrix.philosophyB.id, 'phil-early-buddhism');
  assert.ok(matrix.directRelationshipNotes.length >= 1);
  assert.ok(matrix.keyDifferences.length >= 3);
});

test('getHistoricalEraSnapshot keeps prior traditions continuously present alongside newly emerging schools', () => {
  const medieval = getHistoricalEraSnapshot('period-medieval');
  assert.ok(medieval);
  assert.ok(medieval.emergedPhilosophies.some((p) => p.id === 'phil-advaita' || p.id === 'phil-avicennian'));
  assert.ok(medieval.continuingTraditions.some((p) => p.id === 'phil-stoicism' || p.id === 'phil-confucianism'));
});

test('tracePhilosophyOrigins reconstructs roots, traditions, periods, and successors cleanly', () => {
  const trace = tracePhilosophyOrigins('phil-zera-yacob');
  assert.ok(trace);
  assert.ok(trace.ancientRoots.length >= 1);
  assert.ok(trace.traditions.some((t) => t.id === 'trad-african'));
  assert.ok(trace.periods.some((p) => p.id === 'period-early-modern'));
});
