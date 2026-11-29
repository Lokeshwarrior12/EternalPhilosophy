import {
  CONCEPT_MAP,
  CURATED_COMPARISON_PAIRS,
  DISCIPLINE_MAP,
  FRUIT_MAP,
  PERIOD_MAP,
  PHILOSOPHY_MAP,
  QUESTION_MAP,
  ROOT_MAP,
  SOURCE_MAP,
  TEXT_MAP,
  THINKER_MAP,
  TRADITION_MAP,
  TREE_CONCEPTS,
  TREE_DISCIPLINES,
  TREE_DISCOVERY_PROMPTS,
  TREE_FRUITS,
  TREE_LEARNING_PATHS,
  TREE_PERIODS,
  TREE_PHILOSOPHIES,
  TREE_QUESTIONS,
  TREE_ROOTS,
  TREE_TEXTS,
  TREE_THINKERS,
  TREE_TRADITIONS,
  getNodeLabel,
} from '../data/wisdomTreeData';
import type {
  TreeConcept,
  TreeConnectionBasis,
  TreeEvidenceLabel,
  TreeFilterState,
  TreeHistoricalPeriod,
  TreeLayerKind,
  TreePhilosophy,
  TreeRelationshipType,
  TreeSelection,
  TreeTextRef,
  TreeThinkerRef,
} from './wisdomTreeTypes';

export interface BreadcrumbCrumb {
  label: string;
  selection?: TreeSelection;
}

export interface SearchHit {
  kind: TreeLayerKind | 'thinker' | 'text' | 'period';
  id: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  selection: TreeSelection;
  matchedFields: string[];
  score: number;
}

export interface ResolvedGraphEdge {
  id: string;
  sourceKind: TreeLayerKind;
  sourceId: string;
  targetKind: TreeLayerKind;
  targetId: string;
  targetLabel: string;
  relationshipType: TreeRelationshipType;
  basis: TreeConnectionBasis;
  explanation: string;
  evidenceLabel: TreeEvidenceLabel;
  direction: 'outgoing' | 'incoming' | 'structural';
}

export interface PhilosophyComparisonMatrix {
  philosophyA: TreePhilosophy;
  philosophyB: TreePhilosophy;
  originsA: string;
  originsB: string;
  sharedRoots: string[];
  sharedDisciplines: string[];
  sharedConcepts: TreeConcept[];
  uniqueConceptsA: TreeConcept[];
  uniqueConceptsB: TreeConcept[];
  sharedFruits: string[];
  agreementsAndOverlaps: string[];
  keyDifferences: string[];
  directRelationshipNotes: {
    type: TreeRelationshipType;
    basis: TreeConnectionBasis;
    explanation: string;
    direction: 'A→B' | 'B→A';
  }[];
  thinkersA: TreeThinkerRef[];
  thinkersB: TreeThinkerRef[];
  textsA: TreeTextRef[];
  textsB: TreeTextRef[];
}

export interface HistoricalEraSnapshot {
  period: TreeHistoricalPeriod;
  emergedPhilosophies: TreePhilosophy[];
  continuingTraditions: TreePhilosophy[];
  activeRoots: string[];
}

export interface OriginTraceResult {
  philosophy: TreePhilosophy;
  ancientRoots: { id: string; name: string; periodLabel: string; confidenceNote: string }[];
  traditions: { id: string; name: string; code: string }[];
  periods: TreeHistoricalPeriod[];
  precursors: { id: string; name: string; basis: TreeConnectionBasis; explanation: string }[];
  successors: { id: string; name: string; basis: TreeConnectionBasis; explanation: string }[];
}

export interface DatasetIntegrityReport {
  valid: boolean;
  counts: {
    roots: number;
    questions: number;
    disciplines: number;
    traditions: number;
    philosophies: number;
    concepts: number;
    fruits: number;
    thinkers: number;
    texts: number;
    sources: number;
    periods: number;
    learningPaths: number;
    discoveryPrompts: number;
    curatedPairs: number;
  };
  errors: string[];
  warnings: string[];
}

export const DEFAULT_FILTER_STATE: TreeFilterState = {
  query: '',
  periodId: 'all',
  minDepth: 1,
  minApplicability: 1,
  region: 'all',
  disciplineId: 'all',
  traditionId: 'all',
};

export function hasActiveFilters(filters: TreeFilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.periodId !== 'all' ||
    filters.minDepth > 1 ||
    filters.minApplicability > 1 ||
    filters.region !== 'all' ||
    filters.disciplineId !== 'all' ||
    filters.traditionId !== 'all'
  );
}

export function getBreadcrumbForSelection(selection: TreeSelection | null): BreadcrumbCrumb[] {
  const base: BreadcrumbCrumb[] = [{ label: 'Human Wisdom' }];
  if (!selection) return base;

  if (selection.kind === 'root') {
    const r = ROOT_MAP.get(selection.id);
    if (r) {
      base.push({ label: 'Roots · Ancient Origins' });
      base.push({ label: r.name, selection });
    }
    return base;
  }

  if (selection.kind === 'question') {
    const q = QUESTION_MAP.get(selection.id);
    if (q) {
      base.push({ label: 'Fundamental Questions' });
      base.push({ label: q.question, selection });
    }
    return base;
  }

  if (selection.kind === 'discipline') {
    const d = DISCIPLINE_MAP.get(selection.id);
    if (d) {
      base.push({ label: 'Trunk · Core Disciplines' });
      base.push({ label: d.name, selection });
    }
    return base;
  }

  if (selection.kind === 'tradition') {
    const t = TRADITION_MAP.get(selection.id);
    if (t) {
      base.push({ label: t.name, selection });
    }
    return base;
  }

  if (selection.kind === 'philosophy') {
    const p = PHILOSOPHY_MAP.get(selection.id);
    if (p) {
      const primaryTrad = TRADITION_MAP.get(p.traditionIds[0]);
      if (primaryTrad) {
        base.push({
          label: primaryTrad.name,
          selection: { kind: 'tradition', id: primaryTrad.id },
        });
      }
      base.push({ label: p.name, selection });
    }
    return base;
  }

  if (selection.kind === 'concept') {
    const c = CONCEPT_MAP.get(selection.id);
    if (c) {
      const primaryPhil = PHILOSOPHY_MAP.get(c.philosophyIds[0]);
      const primaryTrad =
        (primaryPhil && TRADITION_MAP.get(primaryPhil.traditionIds[0])) ||
        TRADITION_MAP.get(c.traditionIds[0]);
      if (primaryTrad) {
        base.push({
          label: primaryTrad.name,
          selection: { kind: 'tradition', id: primaryTrad.id },
        });
      }
      if (primaryPhil) {
        base.push({
          label: primaryPhil.name,
          selection: { kind: 'philosophy', id: primaryPhil.id },
        });
      }
      base.push({ label: `Flower · ${c.name}`, selection });
    }
    return base;
  }

  if (selection.kind === 'fruit') {
    const f = FRUIT_MAP.get(selection.id);
    if (f) {
      base.push({ label: 'Fruits · Applied Wisdom' });
      base.push({ label: f.name, selection });
    }
    return base;
  }

  return base;
}

export function formatBreadcrumbString(selection: TreeSelection | null): string {
  return getBreadcrumbForSelection(selection)
    .map((c) => c.label)
    .join(' → ');
}

export function filterPhilosophies(filters: TreeFilterState): TreePhilosophy[] {
  const q = filters.query.trim().toLowerCase();

  return TREE_PHILOSOPHIES.filter((p) => {
    if (filters.periodId !== 'all' && !p.periodIds.includes(filters.periodId)) {
      return false;
    }
    if (p.assessments.intellectualDepth.score < filters.minDepth) {
      return false;
    }
    if (p.assessments.practicalApplicability.score < filters.minApplicability) {
      return false;
    }
    if (filters.traditionId !== 'all' && !p.traditionIds.includes(filters.traditionId)) {
      return false;
    }
    if (filters.disciplineId !== 'all' && !p.disciplineIds.includes(filters.disciplineId)) {
      return false;
    }
    if (filters.region !== 'all') {
      const tradNames = p.traditionIds.map((tid) => TRADITION_MAP.get(tid)?.name ?? '');
      const matchesRegion =
        p.region.toLowerCase().includes(filters.region.toLowerCase()) ||
        tradNames.some((n) => n.toLowerCase() === filters.region.toLowerCase());
      if (!matchesRegion) return false;
    }
    if (q) {
      const conceptNames = p.conceptIds.map((cid) => CONCEPT_MAP.get(cid)?.name ?? '').join(' ');
      const thinkerNames = p.thinkerIds.map((thid) => THINKER_MAP.get(thid)?.name ?? '').join(' ');
      const textNames = p.textIds.map((txid) => TEXT_MAP.get(txid)?.title ?? '').join(' ');
      const haystack = [
        p.name,
        ...(p.alternateNames ?? []),
        p.description,
        p.centralQuestion,
        p.centralArgument,
        p.region,
        p.languageAndTextsNote,
        ...p.keyPrinciples,
        conceptNames,
        thinkerNames,
        textNames,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function searchWisdomTree(
  rawQuery: string,
  filters: TreeFilterState = DEFAULT_FILTER_STATE
): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const filteredPhilIds = new Set(
    filterPhilosophies({ ...filters, query: '' }).map((p) => p.id)
  );
  const hits: SearchHit[] = [];

  const scoreText = (primary: string, secondary: string): number => {
    const pLow = primary.toLowerCase();
    const sLow = secondary.toLowerCase();
    if (pLow === q) return 100;
    if (pLow.startsWith(q)) return 85;
    if (pLow.includes(q)) return 70;
    if (sLow.includes(q)) return 40;
    return 0;
  };

  for (const phil of TREE_PHILOSOPHIES) {
    if (!filteredPhilIds.has(phil.id)) continue;
    const secondary = [
      ...(phil.alternateNames ?? []),
      phil.description,
      phil.centralQuestion,
      phil.region,
      ...phil.keyPrinciples,
    ].join(' ');
    const sc = scoreText(phil.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'philosophy',
        id: phil.id,
        title: phil.name,
        subtitle: phil.emergence.periodLabel,
        breadcrumb: formatBreadcrumbString({ kind: 'philosophy', id: phil.id }),
        selection: { kind: 'philosophy', id: phil.id },
        matchedFields: [phil.name.toLowerCase().includes(q) ? 'Name' : 'Principles / Description'],
        score: sc + 5,
      });
    }
  }

  for (const concept of TREE_CONCEPTS) {
    const secondary = [
      concept.definition,
      concept.historicalDevelopment,
      ...concept.traditionNuances.map((n) => n.nuance),
    ].join(' ');
    const sc = scoreText(concept.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'concept',
        id: concept.id,
        title: concept.name,
        subtitle: `${concept.category} Concept Flower`,
        breadcrumb: formatBreadcrumbString({ kind: 'concept', id: concept.id }),
        selection: { kind: 'concept', id: concept.id },
        matchedFields: [concept.name.toLowerCase().includes(q) ? 'Concept' : 'Tradition Nuance'],
        score: sc + 3,
      });
    }
  }

  for (const root of TREE_ROOTS) {
    const secondary = [root.region, root.summary, ...root.keyFigures, ...root.primarySources].join(' ');
    const sc = scoreText(root.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'root',
        id: root.id,
        title: root.name,
        subtitle: root.periodLabel,
        breadcrumb: formatBreadcrumbString({ kind: 'root', id: root.id }),
        selection: { kind: 'root', id: root.id },
        matchedFields: ['Root Origin'],
        score: sc,
      });
    }
  }

  for (const qItem of TREE_QUESTIONS) {
    const secondary = qItem.summary;
    const sc = scoreText(qItem.question, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'question',
        id: qItem.id,
        title: qItem.question,
        subtitle: `Fundamental Question #${qItem.number}`,
        breadcrumb: formatBreadcrumbString({ kind: 'question', id: qItem.id }),
        selection: { kind: 'question', id: qItem.id },
        matchedFields: ['Fundamental Question'],
        score: sc,
      });
    }
  }

  for (const disc of TREE_DISCIPLINES) {
    const secondary = [
      disc.explores,
      disc.simpleExplanation,
      ...disc.subtopics.map((s) => `${s.name} ${s.summary}`),
    ].join(' ');
    const sc = scoreText(disc.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'discipline',
        id: disc.id,
        title: disc.name,
        subtitle: disc.explores,
        breadcrumb: formatBreadcrumbString({ kind: 'discipline', id: disc.id }),
        selection: { kind: 'discipline', id: disc.id },
        matchedFields: ['Trunk Discipline'],
        score: sc,
      });
    }
  }

  for (const trad of TREE_TRADITIONS) {
    const secondary = [trad.regionLabel, trad.shortSummary, trad.linguisticAndCulturalDistinction].join(' ');
    const sc = scoreText(trad.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'tradition',
        id: trad.id,
        title: trad.name,
        subtitle: `${trad.code} · ${trad.regionLabel}`,
        breadcrumb: formatBreadcrumbString({ kind: 'tradition', id: trad.id }),
        selection: { kind: 'tradition', id: trad.id },
        matchedFields: ['Tradition Branch'],
        score: sc + 2,
      });
    }
  }

  for (const fruit of TREE_FRUITS) {
    const secondary = [fruit.potentialLessons, fruit.hedgedOverview, fruit.similaritiesAndDifferences].join(' ');
    const sc = scoreText(fruit.name, secondary);
    if (sc > 0) {
      hits.push({
        kind: 'fruit',
        id: fruit.id,
        title: fruit.name,
        subtitle: fruit.potentialLessons,
        breadcrumb: formatBreadcrumbString({ kind: 'fruit', id: fruit.id }),
        selection: { kind: 'fruit', id: fruit.id },
        matchedFields: ['Practical Fruit'],
        score: sc,
      });
    }
  }

  for (const thinker of TREE_THINKERS) {
    const secondary = [thinker.dates, thinker.region, thinker.summary].join(' ');
    const sc = scoreText(thinker.name, secondary);
    if (sc > 0 && thinker.philosophyIds[0]) {
      const philId = thinker.philosophyIds[0];
      hits.push({
        kind: 'thinker',
        id: thinker.id,
        title: thinker.name,
        subtitle: `${thinker.dates} · ${thinker.region}`,
        breadcrumb: `${formatBreadcrumbString({ kind: 'philosophy', id: philId })} · Thinker`,
        selection: { kind: 'philosophy', id: philId },
        matchedFields: ['Thinker'],
        score: sc + 1,
      });
    }
  }

  for (const txt of TREE_TEXTS) {
    const secondary = [txt.authorOrAttribution, txt.sourceLanguage, txt.translatorOrEdition].join(' ');
    const sc = scoreText(txt.title, secondary);
    if (sc > 0 && txt.philosophyIds[0]) {
      const philId = txt.philosophyIds[0];
      hits.push({
        kind: 'text',
        id: txt.id,
        title: txt.title,
        subtitle: `${txt.authorOrAttribution} (${txt.sourceLanguage})`,
        breadcrumb: `${formatBreadcrumbString({ kind: 'philosophy', id: philId })} · Primary Text`,
        selection: { kind: 'philosophy', id: philId },
        matchedFields: ['Primary Text'],
        score: sc,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

export function getConnectionsForNode(selection: TreeSelection | null): ResolvedGraphEdge[] {
  if (!selection) return [];
  const edges: ResolvedGraphEdge[] = [];
  const seen = new Set<string>();

  const pushEdge = (edge: ResolvedGraphEdge) => {
    const dedup = `${edge.sourceKind}:${edge.sourceId}->${edge.targetKind}:${edge.targetId}:${edge.relationshipType}`;
    if (seen.has(dedup)) return;
    seen.add(dedup);
    edges.push(edge);
  };

  if (selection.kind === 'philosophy') {
    const p = PHILOSOPHY_MAP.get(selection.id);
    if (!p) return [];

    // Direct explicit relationships
    for (const rel of p.relationships) {
      pushEdge({
        id: `rel-${p.id}-${rel.targetId}-${rel.type}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: rel.targetKind,
        targetId: rel.targetId,
        targetLabel: getNodeLabel(rel.targetKind, rel.targetId),
        relationshipType: rel.type,
        basis: rel.basis,
        explanation: rel.explanation,
        evidenceLabel: rel.evidenceLabel,
        direction: 'outgoing',
      });
    }

    // Reverse relationships from other philosophies targeting this philosophy
    for (const other of TREE_PHILOSOPHIES) {
      if (other.id === p.id) continue;
      for (const rel of other.relationships) {
        if (rel.targetKind === 'philosophy' && rel.targetId === p.id) {
          pushEdge({
            id: `rev-${other.id}-${p.id}-${rel.type}`,
            sourceKind: 'philosophy',
            sourceId: p.id,
            targetKind: 'philosophy',
            targetId: other.id,
            targetLabel: other.name,
            relationshipType: rel.type,
            basis: rel.basis,
            explanation: `${other.name} (${rel.type.replace(/-/g, ' ')}): ${rel.explanation}`,
            evidenceLabel: rel.evidenceLabel,
            direction: 'incoming',
          });
        }
      }
    }

    // Structural connections across layers
    for (const rid of p.rootIds) {
      pushEdge({
        id: `str-root-${rid}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: 'root',
        targetId: rid,
        targetLabel: getNodeLabel('root', rid),
        relationshipType: 'originated-in',
        basis: 'documented-historical',
        explanation: 'Root matrix feeding the historical emergence of this tradition.',
        evidenceLabel: p.evidenceLabel,
        direction: 'structural',
      });
    }
    for (const tid of p.traditionIds) {
      pushEdge({
        id: `str-trad-${tid}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: 'tradition',
        targetId: tid,
        targetLabel: getNodeLabel('tradition', tid),
        relationshipType: 'developed-from',
        basis: 'scholarly-consensus',
        explanation: 'Cultural-philosophical branch hosting this school.',
        evidenceLabel: 'Established historical fact',
        direction: 'structural',
      });
    }
    for (const did of p.disciplineIds) {
      pushEdge({
        id: `str-disc-${did}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: 'discipline',
        targetId: did,
        targetLabel: getNodeLabel('discipline', did),
        relationshipType: 'related-discipline',
        basis: 'scholarly-consensus',
        explanation: 'Core trunk inquiry explored deeply by this school.',
        evidenceLabel: 'Scholarly interpretation',
        direction: 'structural',
      });
    }
    for (const cid of p.conceptIds) {
      pushEdge({
        id: `str-con-${cid}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: 'concept',
        targetId: cid,
        targetLabel: getNodeLabel('concept', cid),
        relationshipType: 'shares-concept-with',
        basis: 'scholarly-consensus',
        explanation: 'Key philosophical concept blossoming from this school.',
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
    for (const fid of p.fruitIds) {
      pushEdge({
        id: `str-fruit-${fid}`,
        sourceKind: 'philosophy',
        sourceId: p.id,
        targetKind: 'fruit',
        targetId: fid,
        targetLabel: getNodeLabel('fruit', fid),
        relationshipType: 'shares-concept-with',
        basis: 'modern-comparative',
        explanation: 'Practical reflective fruit cultivated through studying this school.',
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
    return edges;
  }

  if (selection.kind === 'root') {
    const r = ROOT_MAP.get(selection.id);
    if (!r) return [];
    for (const tid of r.connectedTraditionIds) {
      pushEdge({
        id: `r-t-${tid}`,
        sourceKind: 'root',
        sourceId: r.id,
        targetKind: 'tradition',
        targetId: tid,
        targetLabel: getNodeLabel('tradition', tid),
        relationshipType: 'influenced',
        basis: 'documented-historical',
        explanation: `Early ${r.name} currents fed into ${getNodeLabel('tradition', tid)}.`,
        evidenceLabel: r.evidenceLabel,
        direction: 'outgoing',
      });
    }
    for (const p of TREE_PHILOSOPHIES.filter((ph) => ph.rootIds.includes(r.id))) {
      pushEdge({
        id: `r-p-${p.id}`,
        sourceKind: 'root',
        sourceId: r.id,
        targetKind: 'philosophy',
        targetId: p.id,
        targetLabel: p.name,
        relationshipType: 'originated-in',
        basis: 'documented-historical',
        explanation: `${p.name} draws from ${r.name}.`,
        evidenceLabel: r.evidenceLabel,
        direction: 'outgoing',
      });
    }
  }

  if (selection.kind === 'question') {
    const q = QUESTION_MAP.get(selection.id);
    if (!q) return [];
    for (const pid of q.recommendedPhilosophyIds) {
      pushEdge({
        id: `q-p-${pid}`,
        sourceKind: 'question',
        sourceId: q.id,
        targetKind: 'philosophy',
        targetId: pid,
        targetLabel: getNodeLabel('philosophy', pid),
        relationshipType: 'shares-concept-with',
        basis: 'modern-comparative',
        explanation: `Directly addresses: ${q.question}`,
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
    for (const did of q.relatedDisciplineIds) {
      pushEdge({
        id: `q-d-${did}`,
        sourceKind: 'question',
        sourceId: q.id,
        targetKind: 'discipline',
        targetId: did,
        targetLabel: getNodeLabel('discipline', did),
        relationshipType: 'related-discipline',
        basis: 'scholarly-consensus',
        explanation: `Core discipline studying "${q.question}"`,
        evidenceLabel: 'Scholarly interpretation',
        direction: 'structural',
      });
    }
  }

  if (selection.kind === 'discipline') {
    const d = DISCIPLINE_MAP.get(selection.id);
    if (!d) return [];
    for (const p of TREE_PHILOSOPHIES.filter((ph) => ph.disciplineIds.includes(d.id))) {
      pushEdge({
        id: `d-p-${p.id}`,
        sourceKind: 'discipline',
        sourceId: d.id,
        targetKind: 'philosophy',
        targetId: p.id,
        targetLabel: p.name,
        relationshipType: 'related-discipline',
        basis: 'scholarly-consensus',
        explanation: `Major school contributing to ${d.name}.`,
        evidenceLabel: p.evidenceLabel,
        direction: 'structural',
      });
    }
    for (const did of d.connectedDisciplineIds) {
      pushEdge({
        id: `d-d-${did}`,
        sourceKind: 'discipline',
        sourceId: d.id,
        targetKind: 'discipline',
        targetId: did,
        targetLabel: getNodeLabel('discipline', did),
        relationshipType: 'shares-concept-with',
        basis: 'scholarly-consensus',
        explanation: `${d.name} overlaps structurally with ${getNodeLabel('discipline', did)}.`,
        evidenceLabel: 'Scholarly interpretation',
        direction: 'structural',
      });
    }
  }

  if (selection.kind === 'tradition') {
    const t = TRADITION_MAP.get(selection.id);
    if (!t) return [];
    for (const rid of t.rootIds) {
      pushEdge({
        id: `t-r-${rid}`,
        sourceKind: 'tradition',
        sourceId: t.id,
        targetKind: 'root',
        targetId: rid,
        targetLabel: getNodeLabel('root', rid),
        relationshipType: 'originated-in',
        basis: 'documented-historical',
        explanation: `Rooted in ${getNodeLabel('root', rid)}.`,
        evidenceLabel: 'Scholarly interpretation',
        direction: 'structural',
      });
    }
    for (const p of TREE_PHILOSOPHIES.filter((ph) => ph.traditionIds.includes(t.id))) {
      pushEdge({
        id: `t-p-${p.id}`,
        sourceKind: 'tradition',
        sourceId: t.id,
        targetKind: 'philosophy',
        targetId: p.id,
        targetLabel: p.name,
        relationshipType: 'developed-from',
        basis: 'scholarly-consensus',
        explanation: `School branching within ${t.name}.`,
        evidenceLabel: p.evidenceLabel,
        direction: 'structural',
      });
    }
  }

  if (selection.kind === 'concept') {
    const c = CONCEPT_MAP.get(selection.id);
    if (!c) return [];
    for (const pid of c.philosophyIds) {
      pushEdge({
        id: `c-p-${pid}`,
        sourceKind: 'concept',
        sourceId: c.id,
        targetKind: 'philosophy',
        targetId: pid,
        targetLabel: getNodeLabel('philosophy', pid),
        relationshipType: 'shares-concept-with',
        basis: 'scholarly-consensus',
        explanation: `${getNodeLabel('philosophy', pid)} develops ${c.name} systematically.`,
        evidenceLabel: c.evidenceLabel,
        direction: 'structural',
      });
    }
    for (const ocid of c.opposingConceptIds) {
      pushEdge({
        id: `c-opp-${ocid}`,
        sourceKind: 'concept',
        sourceId: c.id,
        targetKind: 'concept',
        targetId: ocid,
        targetLabel: getNodeLabel('concept', ocid),
        relationshipType: 'disagrees-with',
        basis: 'doctrinal-critique',
        explanation: `Conceptual tension or contrast with ${getNodeLabel('concept', ocid)}.`,
        evidenceLabel: 'Philosophical argument',
        direction: 'outgoing',
      });
    }
    for (const rcid of c.relatedConceptIds) {
      pushEdge({
        id: `c-rel-${rcid}`,
        sourceKind: 'concept',
        sourceId: c.id,
        targetKind: 'concept',
        targetId: rcid,
        targetLabel: getNodeLabel('concept', rcid),
        relationshipType: 'shares-concept-with',
        basis: 'modern-comparative',
        explanation: `Frequently analyzed alongside ${getNodeLabel('concept', rcid)}.`,
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
  }

  if (selection.kind === 'fruit') {
    const f = FRUIT_MAP.get(selection.id);
    if (!f) return [];
    for (const pid of f.contributingPhilosophyIds) {
      pushEdge({
        id: `f-p-${pid}`,
        sourceKind: 'fruit',
        sourceId: f.id,
        targetKind: 'philosophy',
        targetId: pid,
        targetLabel: getNodeLabel('philosophy', pid),
        relationshipType: 'shares-concept-with',
        basis: 'modern-comparative',
        explanation: `${getNodeLabel('philosophy', pid)} offers practices relevant to ${f.name}.`,
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
    for (const cid of f.relatedConceptIds) {
      pushEdge({
        id: `f-c-${cid}`,
        sourceKind: 'fruit',
        sourceId: f.id,
        targetKind: 'concept',
        targetId: cid,
        targetLabel: getNodeLabel('concept', cid),
        relationshipType: 'shares-concept-with',
        basis: 'modern-comparative',
        explanation: `Underpinning concept for ${f.name}.`,
        evidenceLabel: 'Philosophical argument',
        direction: 'structural',
      });
    }
  }

  return edges;
}

export function getConnectedNodeKeySet(selection: TreeSelection | null): Set<string> {
  const keys = new Set<string>();
  if (!selection) return keys;
  keys.add(`${selection.kind}:${selection.id}`);
  for (const edge of getConnectionsForNode(selection)) {
    keys.add(`${edge.targetKind}:${edge.targetId}`);
  }
  return keys;
}

export function buildComparisonMatrix(
  idA: string,
  idB: string
): PhilosophyComparisonMatrix | null {
  const a = PHILOSOPHY_MAP.get(idA);
  const b = PHILOSOPHY_MAP.get(idB);
  if (!a || !b) return null;

  const rootSetB = new Set(b.rootIds);
  const sharedRoots = a.rootIds
    .filter((r) => rootSetB.has(r))
    .map((r) => getNodeLabel('root', r));

  const discSetB = new Set(b.disciplineIds);
  const sharedDisciplines = a.disciplineIds
    .filter((d) => discSetB.has(d))
    .map((d) => getNodeLabel('discipline', d));

  const conceptSetA = new Set(a.conceptIds);
  const conceptSetB = new Set(b.conceptIds);

  const sharedConcepts = a.conceptIds
    .filter((cid) => conceptSetB.has(cid))
    .map((cid) => CONCEPT_MAP.get(cid))
    .filter((c): c is TreeConcept => Boolean(c));

  const uniqueConceptsA = a.conceptIds
    .filter((cid) => !conceptSetB.has(cid))
    .map((cid) => CONCEPT_MAP.get(cid))
    .filter((c): c is TreeConcept => Boolean(c));

  const uniqueConceptsB = b.conceptIds
    .filter((cid) => !conceptSetA.has(cid))
    .map((cid) => CONCEPT_MAP.get(cid))
    .filter((c): c is TreeConcept => Boolean(c));

  const fruitSetB = new Set(b.fruitIds);
  const sharedFruits = a.fruitIds
    .filter((f) => fruitSetB.has(f))
    .map((f) => getNodeLabel('fruit', f));

  const directRelationshipNotes: PhilosophyComparisonMatrix['directRelationshipNotes'] = [];
  for (const rel of a.relationships) {
    if (rel.targetKind === 'philosophy' && rel.targetId === b.id) {
      directRelationshipNotes.push({
        type: rel.type,
        basis: rel.basis,
        explanation: rel.explanation,
        direction: 'A→B',
      });
    }
  }
  for (const rel of b.relationships) {
    if (rel.targetKind === 'philosophy' && rel.targetId === a.id) {
      directRelationshipNotes.push({
        type: rel.type,
        basis: rel.basis,
        explanation: rel.explanation,
        direction: 'B→A',
      });
    }
  }

  const agreementsAndOverlaps: string[] = [];
  if (sharedConcepts.length > 0) {
    agreementsAndOverlaps.push(
      `Both engage overlapping themes including ${sharedConcepts.map((c) => c.name).join(', ')}.`
    );
  }
  if (sharedDisciplines.length > 0) {
    agreementsAndOverlaps.push(
      `Shared trunk inquiry in ${sharedDisciplines.join(', ')}.`
    );
  }
  if (sharedFruits.length > 0) {
    agreementsAndOverlaps.push(
      `Both offer reflective tools relevant to ${sharedFruits.join(', ')}.`
    );
  }
  if (agreementsAndOverlaps.length === 0) {
    agreementsAndOverlaps.push(
      'Even across distinct origins and vocabularies, both ask foundational questions about human flourishing, clarity, or reality.'
    );
  }

  const keyDifferences: string[] = [
    `${a.name} asks: "${a.centralQuestion}" Whereas ${b.name} asks: "${b.centralQuestion}"`,
    `${a.name}: ${a.distinctiveness}`,
    `${b.name}: ${b.distinctiveness}`,
  ];
  if (a.traditionIds[0] !== b.traditionIds[0]) {
    keyDifferences.push(
      `Distinct cultural-linguistic matrices: ${a.languageAndTextsNote} vs. ${b.languageAndTextsNote}.`
    );
  }

  return {
    philosophyA: a,
    philosophyB: b,
    originsA: `${a.emergence.periodLabel} · ${a.region}`,
    originsB: `${b.emergence.periodLabel} · ${b.region}`,
    sharedRoots,
    sharedDisciplines,
    sharedConcepts,
    uniqueConceptsA,
    uniqueConceptsB,
    sharedFruits,
    agreementsAndOverlaps,
    keyDifferences,
    directRelationshipNotes,
    thinkersA: a.thinkerIds.map((id) => THINKER_MAP.get(id)).filter((t): t is TreeThinkerRef => Boolean(t)),
    thinkersB: b.thinkerIds.map((id) => THINKER_MAP.get(id)).filter((t): t is TreeThinkerRef => Boolean(t)),
    textsA: a.textIds.map((id) => TEXT_MAP.get(id)).filter((t): t is TreeTextRef => Boolean(t)),
    textsB: b.textIds.map((id) => TEXT_MAP.get(id)).filter((t): t is TreeTextRef => Boolean(t)),
  };
}

export function getHistoricalEraSnapshot(periodId: string): HistoricalEraSnapshot | null {
  const period = PERIOD_MAP.get(periodId);
  if (!period) return null;

  const emerged: TreePhilosophy[] = [];
  const continuing: TreePhilosophy[] = [];

  for (const phil of TREE_PHILOSOPHIES) {
    const startYear = phil.emergence.startYear;
    const explicitlyInPeriod = phil.periodIds.includes(period.id);

    const emergedHere =
      (typeof startYear === 'number' &&
        startYear >= period.startYear &&
        startYear <= period.endYear) ||
      (phil.periodIds[0] === period.id &&
        (typeof startYear !== 'number' || startYear <= period.endYear));

    if (emergedHere) {
      emerged.push(phil);
    } else if (
      explicitlyInPeriod ||
      (typeof startYear === 'number' && startYear < period.startYear)
    ) {
      // Earlier traditions do not vanish—they remain continuing living streams
      continuing.push(phil);
    }
  }

  const activeRoots = TREE_ROOTS.filter(
    (r) => typeof r.startYear === 'number' && r.startYear <= period.endYear
  ).map((r) => r.name);

  return {
    period,
    emergedPhilosophies: emerged,
    continuingTraditions: continuing,
    activeRoots,
  };
}

export function tracePhilosophyOrigins(philosophyId: string): OriginTraceResult | null {
  const phil = PHILOSOPHY_MAP.get(philosophyId);
  if (!phil) return null;

  const ancientRoots = phil.rootIds
    .map((id) => ROOT_MAP.get(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map((r) => ({
      id: r.id,
      name: r.name,
      periodLabel: r.periodLabel,
      confidenceNote: r.confidenceNote,
    }));

  const traditions = phil.traditionIds
    .map((id) => TRADITION_MAP.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => ({ id: t.id, name: t.name, code: t.code }));

  const periods = phil.periodIds
    .map((id) => PERIOD_MAP.get(id))
    .filter((p): p is TreeHistoricalPeriod => Boolean(p))
    .sort((a, b) => a.order - b.order);

  const precursors: OriginTraceResult['precursors'] = [];
  const successors: OriginTraceResult['successors'] = [];

  for (const rel of phil.relationships) {
    if (rel.targetKind !== 'philosophy') continue;
    const target = PHILOSOPHY_MAP.get(rel.targetId);
    if (!target) continue;
    if (rel.type === 'developed-from' || rel.type === 'influenced-by') {
      precursors.push({
        id: target.id,
        name: target.name,
        basis: rel.basis,
        explanation: rel.explanation,
      });
    } else if (rel.type === 'influenced' || rel.type === 'later-reinterpretation-of') {
      successors.push({
        id: target.id,
        name: target.name,
        basis: rel.basis,
        explanation: rel.explanation,
      });
    }
  }

  return {
    philosophy: phil,
    ancientRoots,
    traditions,
    periods,
    precursors,
    successors,
  };
}

export function auditWisdomTreeIntegrity(): DatasetIntegrityReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const root of TREE_ROOTS) {
    for (const tid of root.connectedTraditionIds) {
      if (!TRADITION_MAP.has(tid)) errors.push(`Root ${root.id} references missing tradition ${tid}`);
    }
    for (const sid of root.sourceIds) {
      if (!SOURCE_MAP.has(sid)) errors.push(`Root ${root.id} references missing source ${sid}`);
    }
    if ((root.confidence === 'uncertain' || root.confidence === 'low') && !root.confidenceNote) {
      errors.push(`Root ${root.id} has low/uncertain dating without confidenceNote`);
    }
  }

  for (const q of TREE_QUESTIONS) {
    for (const did of q.relatedDisciplineIds) {
      if (!DISCIPLINE_MAP.has(did)) errors.push(`Question ${q.id} references missing discipline ${did}`);
    }
    for (const cid of q.relatedConceptIds) {
      if (!CONCEPT_MAP.has(cid)) errors.push(`Question ${q.id} references missing concept ${cid}`);
    }
    for (const pid of q.recommendedPhilosophyIds) {
      if (!PHILOSOPHY_MAP.has(pid)) errors.push(`Question ${q.id} references missing philosophy ${pid}`);
    }
  }

  for (const disc of TREE_DISCIPLINES) {
    for (const pid of disc.relatedPhilosophyIds) {
      if (!PHILOSOPHY_MAP.has(pid)) errors.push(`Discipline ${disc.id} references missing philosophy ${pid}`);
    }
    for (const tid of disc.relatedTextIds) {
      if (!TEXT_MAP.has(tid)) errors.push(`Discipline ${disc.id} references missing text ${tid}`);
    }
    for (const cid of disc.connectedDisciplineIds) {
      if (!DISCIPLINE_MAP.has(cid)) errors.push(`Discipline ${disc.id} references missing discipline ${cid}`);
    }
  }

  for (const phil of TREE_PHILOSOPHIES) {
    for (const tid of phil.traditionIds) {
      if (!TRADITION_MAP.has(tid)) errors.push(`Philosophy ${phil.id} references missing tradition ${tid}`);
    }
    for (const did of phil.disciplineIds) {
      if (!DISCIPLINE_MAP.has(did)) errors.push(`Philosophy ${phil.id} references missing discipline ${did}`);
    }
    for (const rid of phil.rootIds) {
      if (!ROOT_MAP.has(rid)) errors.push(`Philosophy ${phil.id} references missing root ${rid}`);
    }
    for (const pid of phil.periodIds) {
      if (!PERIOD_MAP.has(pid)) errors.push(`Philosophy ${phil.id} references missing period ${pid}`);
    }
    for (const cid of phil.conceptIds) {
      if (!CONCEPT_MAP.has(cid)) errors.push(`Philosophy ${phil.id} references missing concept ${cid}`);
    }
    for (const thid of phil.thinkerIds) {
      if (!THINKER_MAP.has(thid)) errors.push(`Philosophy ${phil.id} references missing thinker ${thid}`);
    }
    for (const txid of phil.textIds) {
      if (!TEXT_MAP.has(txid)) errors.push(`Philosophy ${phil.id} references missing text ${txid}`);
    }
    for (const fid of phil.fruitIds) {
      if (!FRUIT_MAP.has(fid)) errors.push(`Philosophy ${phil.id} references missing fruit ${fid}`);
    }
    for (const sid of phil.sourceIds) {
      if (!SOURCE_MAP.has(sid)) errors.push(`Philosophy ${phil.id} references missing source ${sid}`);
    }
    for (const rel of phil.relationships) {
      const targetExists =
        (rel.targetKind === 'philosophy' && PHILOSOPHY_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'root' && ROOT_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'tradition' && TRADITION_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'discipline' && DISCIPLINE_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'concept' && CONCEPT_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'fruit' && FRUIT_MAP.has(rel.targetId)) ||
        (rel.targetKind === 'question' && QUESTION_MAP.has(rel.targetId));
      if (!targetExists) {
        errors.push(`Philosophy ${phil.id} relationship references missing ${rel.targetKind}:${rel.targetId}`);
      }
    }
    if (!phil.assessments.intellectualDepth.explanation || !phil.assessments.practicalApplicability.explanation) {
      errors.push(`Philosophy ${phil.id} missing assessment explanation`);
    }
  }

  for (const c of TREE_CONCEPTS) {
    for (const tid of c.traditionIds) {
      if (!TRADITION_MAP.has(tid)) errors.push(`Concept ${c.id} references missing tradition ${tid}`);
    }
    for (const pid of c.philosophyIds) {
      if (!PHILOSOPHY_MAP.has(pid)) errors.push(`Concept ${c.id} references missing philosophy ${pid}`);
    }
    for (const ocid of c.opposingConceptIds) {
      if (!CONCEPT_MAP.has(ocid)) errors.push(`Concept ${c.id} references missing opposing concept ${ocid}`);
    }
  }

  for (const f of TREE_FRUITS) {
    for (const pid of f.contributingPhilosophyIds) {
      if (!PHILOSOPHY_MAP.has(pid)) errors.push(`Fruit ${f.id} references missing philosophy ${pid}`);
    }
    for (const cid of f.relatedConceptIds) {
      if (!CONCEPT_MAP.has(cid)) errors.push(`Fruit ${f.id} references missing concept ${cid}`);
    }
    const lower = f.hedgedOverview.toLowerCase();
    if (lower.includes('guarantees happiness') || lower.includes('guarantees peace')) {
      errors.push(`Fruit ${f.id} makes an exaggerated guarantee`);
    }
  }

  for (const lp of TREE_LEARNING_PATHS) {
    for (const step of lp.steps) {
      const ok =
        (step.targetKind === 'philosophy' && PHILOSOPHY_MAP.has(step.targetId)) ||
        (step.targetKind === 'root' && ROOT_MAP.has(step.targetId)) ||
        (step.targetKind === 'tradition' && TRADITION_MAP.has(step.targetId)) ||
        (step.targetKind === 'discipline' && DISCIPLINE_MAP.has(step.targetId)) ||
        (step.targetKind === 'concept' && CONCEPT_MAP.has(step.targetId)) ||
        (step.targetKind === 'fruit' && FRUIT_MAP.has(step.targetId)) ||
        (step.targetKind === 'question' && QUESTION_MAP.has(step.targetId));
      if (!ok) {
        errors.push(`Learning Path ${lp.id} step ${step.stepNumber} references missing ${step.targetKind}:${step.targetId}`);
      }
    }
  }

  for (const pr of TREE_DISCOVERY_PROMPTS) {
    for (const rec of pr.recommendations) {
      if (!PHILOSOPHY_MAP.has(rec.philosophyId)) {
        errors.push(`Prompt ${pr.id} references missing philosophy ${rec.philosophyId}`);
      }
      if (rec.keyConceptId && !CONCEPT_MAP.has(rec.keyConceptId)) {
        errors.push(`Prompt ${pr.id} references missing concept ${rec.keyConceptId}`);
      }
    }
  }

  for (const pair of CURATED_COMPARISON_PAIRS) {
    if (!PHILOSOPHY_MAP.has(pair.aId) || !PHILOSOPHY_MAP.has(pair.bId)) {
      errors.push(`Curated comparison ${pair.id} references missing philosophy`);
    }
  }

  if (TREE_PHILOSOPHIES.length < 75) {
    warnings.push(`Expected 75+ philosophies, found ${TREE_PHILOSOPHIES.length}`);
  }

  return {
    valid: errors.length === 0,
    counts: {
      roots: TREE_ROOTS.length,
      questions: TREE_QUESTIONS.length,
      disciplines: TREE_DISCIPLINES.length,
      traditions: TREE_TRADITIONS.length,
      philosophies: TREE_PHILOSOPHIES.length,
      concepts: TREE_CONCEPTS.length,
      fruits: TREE_FRUITS.length,
      thinkers: TREE_THINKERS.length,
      texts: TREE_TEXTS.length,
      sources: SOURCE_MAP.size,
      periods: TREE_PERIODS.length,
      learningPaths: TREE_LEARNING_PATHS.length,
      discoveryPrompts: TREE_DISCOVERY_PROMPTS.length,
      curatedPairs: CURATED_COMPARISON_PAIRS.length,
    },
    errors,
    warnings,
  };
}
