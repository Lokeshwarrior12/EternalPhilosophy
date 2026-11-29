export type TreeLayerKind =
  | 'root'
  | 'question'
  | 'discipline'
  | 'tradition'
  | 'philosophy'
  | 'concept'
  | 'fruit';

export type TreeConfidenceLevel = 'high' | 'medium' | 'low' | 'uncertain';

export type TreeReviewStatus = 'draft' | 'reviewed' | 'verified';

export type TreeEvidenceLabel =
  | 'Established historical fact'
  | 'Scholarly interpretation'
  | 'Disputed historical claim'
  | 'Philosophical argument'
  | 'Hypothesis'
  | 'Speculation';

export type TreeRelationshipType =
  | 'originated-in'
  | 'developed-from'
  | 'influenced-by'
  | 'influenced'
  | 'disagrees-with'
  | 'shares-concept-with'
  | 'contemporary-with'
  | 'independently-developed'
  | 'later-reinterpretation-of'
  | 'associated-thinker'
  | 'discussed-in-text'
  | 'related-discipline';

export type TreeConnectionBasis =
  | 'documented-historical'
  | 'scholarly-consensus'
  | 'modern-comparative'
  | 'doctrinal-critique';

export interface TreeSourceRef {
  id: string;
  title: string;
  authorOrPublisher: string;
  kind:
    | 'Philosophical Encyclopedia'
    | 'Primary Text Edition'
    | 'University Press'
    | 'Peer-Reviewed Scholarship'
    | 'Museum & Archive';
  year: string;
  url?: string;
}

export interface TreeHistoricalPeriod {
  id: string;
  order: number;
  name: string;
  spanLabel: string;
  startYear: number;
  endYear: number;
  summary: string;
  globalCrossings: string;
}

export interface TreeRootOrigin {
  id: string;
  name: string;
  region: string;
  periodLabel: string;
  startYear?: number;
  confidence: TreeConfidenceLevel;
  confidenceNote: string;
  oralTradition?: boolean;
  earliestEvidence: string;
  summary: string;
  majorQuestions: string[];
  keyFigures: string[];
  primarySources: string[];
  connectedTraditionIds: string[];
  evidenceLabel: TreeEvidenceLabel;
  sourceIds: string[];
  reviewStatus: TreeReviewStatus;
}

export interface TreeFundamentalQuestion {
  id: string;
  number: number;
  question: string;
  summary: string;
  relatedDisciplineIds: string[];
  relatedConceptIds: string[];
  recommendedPhilosophyIds: string[];
}

export interface TreeDisciplineSubtopic {
  name: string;
  summary: string;
}

export interface TreeDiscipline {
  id: string;
  name: string;
  shortTag: string;
  explores: string;
  simpleExplanation: string;
  centralQuestions: string[];
  keyProblems: string[];
  subtopics: TreeDisciplineSubtopic[];
  majorContributors: string[];
  importantTheories: string[];
  relatedPhilosophyIds: string[];
  relatedTextIds: string[];
  connectedDisciplineIds: string[];
  sourceIds: string[];
}

export interface TreeTradition {
  id: string;
  code: string;
  name: string;
  regionLabel: string;
  shortSummary: string;
  historicalContext: string;
  linguisticAndCulturalDistinction: string;
  branchAngleDeg: number;
  branchSide: 'left' | 'center-left' | 'center' | 'center-right' | 'right';
  woodTintHex: string;
  foliageHex: string;
  periodIds: string[];
  rootIds: string[];
  notableThinkerIds: string[];
  notableTextIds: string[];
  sourceIds: string[];
}

export interface TreePhilosophyRelationship {
  targetId: string;
  targetKind: TreeLayerKind;
  type: TreeRelationshipType;
  basis: TreeConnectionBasis;
  explanation: string;
  evidenceLabel: TreeEvidenceLabel;
  evidenceSourceIds: string[];
}

export interface TreePhilosophy {
  id: string;
  name: string;
  alternateNames?: string[];
  traditionIds: string[];
  disciplineIds: string[];
  rootIds: string[];
  periodIds: string[];
  region: string;
  languageAndTextsNote: string;
  description: string;
  centralQuestion: string;
  centralArgument: string;
  distinctiveness: string;
  emergence: {
    startYear?: number;
    endYear?: number;
    periodLabel: string;
    ageSummary: string;
    confidence: TreeConfidenceLevel;
    notes: string;
  };
  historicalContext: string;
  historicalTimelineNotes: {
    earliestEvidence: string;
    majorDevelopments: string;
    importantDebates: string;
    laterInterpretations: string;
  };
  keyPrinciples: string[];
  assumptions: string[];
  conceptIds: string[];
  thinkerIds: string[];
  textIds: string[];
  fruitIds: string[];
  relationships: TreePhilosophyRelationship[];
  assessments: {
    intellectualDepth: {
      score: 1 | 2 | 3 | 4 | 5;
      explanation: string;
    };
    practicalApplicability: {
      score: 1 | 2 | 3 | 4 | 5;
      explanation: string;
    };
  };
  applications: string[];
  limitations: string[];
  misunderstandings: string[];
  evidenceLabel: TreeEvidenceLabel;
  sourceIds: string[];
  reviewStatus: TreeReviewStatus;
  reviewNote?: string;
}

export type TreeConceptCategory =
  | 'Metaphysical'
  | 'Ethical'
  | 'Knowledge'
  | 'Existential'
  | 'Political & Social';

export interface TreeConceptContextNote {
  traditionOrSchool: string;
  philosophyId?: string;
  nuance: string;
}

export interface TreeConcept {
  id: string;
  name: string;
  category: TreeConceptCategory;
  definition: string;
  historicalDevelopment: string;
  traditionIds: string[];
  philosophyIds: string[];
  traditionNuances: TreeConceptContextNote[];
  thinkerIds: string[];
  textIds: string[];
  relatedConceptIds: string[];
  opposingConceptIds: string[];
  evidenceLabel: TreeEvidenceLabel;
  sourceIds: string[];
}

export interface TreePracticalFruit {
  id: string;
  name: string;
  potentialLessons: string;
  hedgedOverview: string;
  similaritiesAndDifferences: string;
  contributingPhilosophyIds: string[];
  relatedConceptIds: string[];
  colorHex: string;
  cautionNote: string;
}

export interface TreeThinkerRef {
  id: string;
  name: string;
  dates: string;
  region: string;
  traditionIds: string[];
  philosophyIds: string[];
  summary: string;
  thinkerSlug?: string;
  objectSlug?: string;
  royalCourtArchetypeId?:
    | 'architect'
    | 'poet'
    | 'questioner'
    | 'storyteller'
    | 'investigator'
    | 'systems'
    | 'challenger'
    | 'synthesizer';
}

export interface TreeTextRef {
  id: string;
  title: string;
  authorOrAttribution: string;
  approximateDate: string;
  sourceLanguage: string;
  translatorOrEdition: string;
  provenance: string;
  traditionIds: string[];
  philosophyIds: string[];
  textSlug?: string;
  bookSlug?: string;
  externalArchiveNote?: string;
}

export interface TreeLearningPathStep {
  stepNumber: number;
  title: string;
  targetKind: TreeLayerKind;
  targetId: string;
  thinkerNames: string[];
  textTitles: string[];
  reflectionPrompt: string;
}

export interface TreeLearningPath {
  id: string;
  title: string;
  subtitle: string;
  level: 'Introductory' | 'Intermediate' | 'Cross-Tradition';
  estimatedTime: string;
  existingPathSlug?: string;
  steps: TreeLearningPathStep[];
}

export interface TreeDiscoveryPrompt {
  id: string;
  statement: string;
  summary: string;
  recommendations: {
    philosophyId: string;
    whyRelevant: string;
    keyConceptId?: string;
  }[];
}

export interface TreeSelection {
  kind: TreeLayerKind;
  id: string;
}

export interface TreeFilterState {
  query: string;
  periodId: string;
  minDepth: number;
  minApplicability: number;
  region: string;
  disciplineId: string;
  traditionId: string;
}
