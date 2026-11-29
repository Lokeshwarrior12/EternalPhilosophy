import {
  CURATED_COMPARISON_PAIRS,
  TREE_DISCIPLINES,
  TREE_DISCOVERY_PROMPTS,
  TREE_FRUITS,
  TREE_LEARNING_PATHS,
  TREE_PERIODS,
  TREE_QUESTIONS,
  TREE_ROOTS,
  TREE_SOURCES,
  TREE_TRADITIONS,
} from './wisdomTreeCatalogueA';
import {
  TREE_CONCEPTS,
  TREE_TEXTS,
  TREE_THINKERS,
} from './wisdomTreeConceptsAndTexts';
import { TREE_PHILOSOPHIES_A } from './wisdomTreePhilosophiesA';
import { TREE_PHILOSOPHIES_B } from './wisdomTreePhilosophiesB';
import type {
  TreeConcept,
  TreeDiscipline,
  TreeFundamentalQuestion,
  TreeHistoricalPeriod,
  TreeLayerKind,
  TreePracticalFruit,
  TreePhilosophy,
  TreeRootOrigin,
  TreeSourceRef,
  TreeTextRef,
  TreeThinkerRef,
  TreeTradition,
} from '../shared/wisdomTreeTypes';

export const TREE_PHILOSOPHIES: TreePhilosophy[] = [
  ...TREE_PHILOSOPHIES_A,
  ...TREE_PHILOSOPHIES_B,
];

export {
  CURATED_COMPARISON_PAIRS,
  TREE_CONCEPTS,
  TREE_DISCIPLINES,
  TREE_DISCOVERY_PROMPTS,
  TREE_FRUITS,
  TREE_LEARNING_PATHS,
  TREE_PERIODS,
  TREE_QUESTIONS,
  TREE_ROOTS,
  TREE_SOURCES,
  TREE_TEXTS,
  TREE_THINKERS,
  TREE_TRADITIONS,
};

export const WISDOM_TREE_DATA = {
  sources: TREE_SOURCES,
  periods: TREE_PERIODS,
  roots: TREE_ROOTS,
  questions: TREE_QUESTIONS,
  disciplines: TREE_DISCIPLINES,
  traditions: TREE_TRADITIONS,
  philosophies: TREE_PHILOSOPHIES,
  concepts: TREE_CONCEPTS,
  fruits: TREE_FRUITS,
  thinkers: TREE_THINKERS,
  texts: TREE_TEXTS,
  learningPaths: TREE_LEARNING_PATHS,
  discoveryPrompts: TREE_DISCOVERY_PROMPTS,
  curatedComparisonPairs: CURATED_COMPARISON_PAIRS,
};

export const SOURCE_MAP = new Map<string, TreeSourceRef>(TREE_SOURCES.map((s) => [s.id, s]));
export const PERIOD_MAP = new Map<string, TreeHistoricalPeriod>(TREE_PERIODS.map((p) => [p.id, p]));
export const ROOT_MAP = new Map<string, TreeRootOrigin>(TREE_ROOTS.map((r) => [r.id, r]));
export const QUESTION_MAP = new Map<string, TreeFundamentalQuestion>(TREE_QUESTIONS.map((q) => [q.id, q]));
export const DISCIPLINE_MAP = new Map<string, TreeDiscipline>(TREE_DISCIPLINES.map((d) => [d.id, d]));
export const TRADITION_MAP = new Map<string, TreeTradition>(TREE_TRADITIONS.map((t) => [t.id, t]));
export const PHILOSOPHY_MAP = new Map<string, TreePhilosophy>(TREE_PHILOSOPHIES.map((p) => [p.id, p]));
export const CONCEPT_MAP = new Map<string, TreeConcept>(TREE_CONCEPTS.map((c) => [c.id, c]));
export const FRUIT_MAP = new Map<string, TreePracticalFruit>(TREE_FRUITS.map((f) => [f.id, f]));
export const THINKER_MAP = new Map<string, TreeThinkerRef>(TREE_THINKERS.map((t) => [t.id, t]));
export const TEXT_MAP = new Map<string, TreeTextRef>(TREE_TEXTS.map((t) => [t.id, t]));

export function getSourceById(id: string): TreeSourceRef | undefined {
  return SOURCE_MAP.get(id);
}

export function getPeriodById(id: string): TreeHistoricalPeriod | undefined {
  return PERIOD_MAP.get(id);
}

export function getRootById(id: string): TreeRootOrigin | undefined {
  return ROOT_MAP.get(id);
}

export function getQuestionById(id: string): TreeFundamentalQuestion | undefined {
  return QUESTION_MAP.get(id);
}

export function getDisciplineById(id: string): TreeDiscipline | undefined {
  return DISCIPLINE_MAP.get(id);
}

export function getTraditionById(id: string): TreeTradition | undefined {
  return TRADITION_MAP.get(id);
}

export function getPhilosophyById(id: string): TreePhilosophy | undefined {
  return PHILOSOPHY_MAP.get(id);
}

export function getConceptById(id: string): TreeConcept | undefined {
  return CONCEPT_MAP.get(id);
}

export function getFruitById(id: string): TreePracticalFruit | undefined {
  return FRUIT_MAP.get(id);
}

export function getThinkerById(id: string): TreeThinkerRef | undefined {
  return THINKER_MAP.get(id);
}

export function getTextById(id: string): TreeTextRef | undefined {
  return TEXT_MAP.get(id);
}

export function getNodeLabel(kind: TreeLayerKind, id: string): string {
  switch (kind) {
    case 'root':
      return getRootById(id)?.name ?? id;
    case 'question':
      return getQuestionById(id)?.question ?? id;
    case 'discipline':
      return getDisciplineById(id)?.name ?? id;
    case 'tradition':
      return getTraditionById(id)?.name ?? id;
    case 'philosophy':
      return getPhilosophyById(id)?.name ?? id;
    case 'concept':
      return getConceptById(id)?.name ?? id;
    case 'fruit':
      return getFruitById(id)?.name ?? id;
  }
}

export function getUniqueRegions(): string[] {
  const regions = new Set<string>();
  for (const t of TREE_TRADITIONS) {
    regions.add(t.name);
  }
  return Array.from(regions);
}
