export type ObjectType =
  | 'tradition'
  | 'school'
  | 'thinker'
  | 'text'
  | 'concept'
  | 'theory'
  | 'practice';

export type ClaimType =
  | 'tradition_teaches'
  | 'historical_record'
  | 'scholarly_consensus'
  | 'disputed'
  | 'speculative';

export type EvidenceStatus =
  | 'established_principle'
  | 'widely_supported_theory'
  | 'active_hypothesis'
  | 'historical_model'
  | 'philosophical_interpretation'
  | 'speculative';

export type SourceLevel =
  | 'primary'
  | 'scholarly'
  | 'reference'
  | 'educational'
  | 'community';

export type PreservationStatus =
  | 'directly_preserved'
  | 'fragmentary'
  | 'reconstructed';

export type RelationshipClass =
  | 'influence'
  | 'similarity'
  | 'disagreement';

export type AttributionConfidence =
  | 'verified'
  | 'traditional'
  | 'disputed'
  | 'misattributed';

export type SensitivityLevel =
  | 'open'
  | 'community_attributed'
  | 'restricted_sacred';

export type EditorialStatus =
  | 'draft'
  | 'in_review'
  | 'verified'
  | 'published'
  | 'needs_update'
  | 'archived';

export interface Domain {
  id: string;
  slug: string;
  name: string;
  description: string;
  accentHex: string;
  orbitRadius: number;
  orbitTilt: number;
}

export interface LibraryEntry {
  number: string;
  slug: string;
  name: string;
  domainId: string;
}

export interface Region {
  id: string;
  slug: string;
  name: string;
  continent: string;
  lat: number;
  lng: number;
  description: string;
}

export interface SourceRecord {
  id: string;
  title: string;
  author: string;
  level: SourceLevel;
  edition?: string;
  translator?: string;
  publisher?: string;
  year: string;
  license: string;
  url?: string;
}

export interface Citation {
  sourceId: string;
  locator: string;
  excerpt: string;
  note?: string;
}

export interface ProfileBody {
  overview: string;
  definitionAndTerminology: string;
  originAndHistory: string;
  geography: string;
  keyThinkers: string[];
  mainPrinciples: string[];
  argumentsAndDebates: string[];
  modernInterpretations: string;
  alternativeInterpretations?: string;
  medicalNotice?: string;
}

export interface KnowledgeObject {
  id: string;
  slug: string;
  type: ObjectType;
  title: string;
  titleNative?: string;
  transliteration?: string;
  summary: string;
  body: ProfileBody;
  periodStart: number;
  periodEnd: number;
  periodLabel: string;
  originRegionId: string;
  language: string;
  translationInfo?: string;
  claimType: ClaimType;
  evidenceStatus?: EvidenceStatus;
  sourceLevel: SourceLevel;
  preservation: PreservationStatus;
  sensitivity: SensitivityLevel;
  communityAttributionNote?: string;
  status: EditorialStatus;
  lastReviewedAt: string;
  reviewer: string;
  domainIds: string[];
  librarySlugs: string[];
  citations: Citation[];
  keywords: string[];
}

export interface Relationship {
  id: string;
  fromSlug: string;
  toSlug: string;
  relationType:
    | 'belongs_to'
    | 'written_by'
    | 'interprets'
    | 'commentary_on'
    | 'influenced_by'
    | 'responds_to'
    | 'opposes'
    | 'discusses'
    | 'compares_with'
    | 'derived_from';
  relationshipClass: RelationshipClass;
  weight: number;
  justification: string;
  sourceId: string;
}

export interface VerseCommentary {
  school: string;
  author: string;
  body: string;
  sourceId: string;
}

export interface TextVerse {
  id: string;
  textSlug: string;
  chapter: number;
  verseNo: number;
  scriptText: string;
  transliteration: string;
  language: string;
  translation: string;
  translator: string;
  license: string;
  commentaries: VerseCommentary[];
}

export interface SacredTextCollection {
  slug: string;
  title: string;
  titleNative: string;
  transliteration: string;
  category: 'Shruti' | 'Itihasa' | 'Purana' | 'Smriti' | 'Shastra & Sutra' | 'Agama & Tantra' | 'Global Scripture';
  tradition: string;
  language: string;
  periodLabel: string;
  summary: string;
  sensitivity: SensitivityLevel;
  sourceId: string;
}

export interface Quote {
  id: string;
  objectSlug: string;
  originalText: string;
  originalLanguage: string;
  transliteration?: string;
  translation: string;
  translator: string;
  authorOrTradition: string;
  sourceLocation: string;
  attributionConfidence: AttributionConfidence;
  context: string;
}

export interface PathStep {
  order: number;
  objectSlug: string;
  title: string;
  estimatedMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  takeaway: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningPath {
  slug: string;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  totalMinutes: number;
  steps: PathStep[];
  quiz: QuizQuestion[];
}

export interface QuestionPerspective {
  tradition: string;
  objectSlug: string;
  stance: 'supports' | 'opposes' | 'reframes' | 'contextualizes';
  claimType: ClaimType;
  summary: string;
  citationLocator: string;
}

export interface QuestionResponse {
  question: string;
  intent: 'definition' | 'comparison' | 'origin' | 'meaning' | 'scientific_bridge' | 'general';
  summary: string;
  perspectives: QuestionPerspective[];
  sciences: {
    title: string;
    objectSlug: string;
    evidenceStatus: EvidenceStatus;
    summary: string;
    citationLocator: string;
  }[];
  texts: {
    title: string;
    slug: string;
    quoteText: string;
    sourceLocation: string;
    attributionConfidence: AttributionConfidence;
  }[];
  debates: string[];
  openQuestions: string[];
  confidence: 'high' | 'moderate' | 'limited_coverage';
  mode: 'gemini-rag' | 'verified-retrieval';
}

export interface UserBookmark {
  objectSlug: string;
  title: string;
  type: ObjectType;
  savedAt: string;
}

export interface UserNote {
  id: string;
  objectSlug: string;
  objectTitle: string;
  content: string;
  updatedAt: string;
}

export interface UserProgress {
  pathSlug: string;
  completedSlugs: string[];
  quizScore?: number;
  updatedAt: string;
}

export interface Contribution {
  id: string;
  title: string;
  titleNative?: string;
  type: ObjectType;
  regionId: string;
  domainId: string;
  summary: string;
  sourceCitation: string;
  claimType: ClaimType;
  sensitivity: SensitivityLevel;
  submittedBy: string;
  status: EditorialStatus;
  auditLog: {
    fromStatus: EditorialStatus | 'new';
    toStatus: EditorialStatus;
    actor: string;
    note: string;
    timestamp: string;
  }[];
  createdAt: string;
}

export interface CorrectionReport {
  id: string;
  objectSlug: string;
  issueType: 'citation' | 'translation' | 'attribution' | 'sensitivity' | 'factual';
  description: string;
  suggestedSource?: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
}

export type ExplorerDepth = 'beginner' | 'intermediate' | 'advanced' | 'research';

export type ExplainVariant =
  | 'default'
  | 'simpler'
  | 'examples'
  | 'comparisons'
  | 'diagram'
  | 'deeper';

export type ResourceVerificationStatus =
  | 'verified'
  | 'reference_verified'
  | 'search_fallback'
  | 'unverified_discovery';

export interface ExternalResourceItem {
  id: string;
  category: 'youtube' | 'webpage' | 'book' | 'academic';
  title: string;
  url: string;
  sourceName: string;
  channelName?: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Research';
  publicationDate?: string;
  authorOrEditor?: string;
  whyWorthReading?: string;
  verificationStatus: ResourceVerificationStatus;
  verificationNote?: string;
  isPrimarySource?: boolean;
}

export interface GoogleSearchBundle {
  primaryUrl: string;
  primaryQuery: string;
  variations: {
    label: string;
    query: string;
    url: string;
    intent: 'beginner' | 'advanced' | 'history' | 'scholarly';
  }[];
}

export interface ConceptualDiagramNode {
  id: string;
  label: string;
  role: string;
}

export interface ConceptualDiagramEdge {
  from: string;
  to: string;
  label: string;
}

export interface TopicExplorationPayload {
  topic: string;
  slug?: string;
  objectType: string;
  depth: ExplorerDepth;
  variant: ExplainVariant;
  adaptiveSections: {
    introduction: string;
    simpleExplanation: string;
    detailedExplanation: string;
    originAndHistory: string;
    keyThinkers: { name: string; role: string; slug?: string }[];
    corePrinciples: string[];
    realWorldExamples: string[];
    relatedTheories: {
      title: string;
      relation: 'similar' | 'opposing' | 'complementary' | 'foundational';
      summary: string;
      slug?: string;
    }[];
    whyItMatters: string;
    furtherExploration: { title: string; reason: string; slug?: string }[];
  };
  conceptualDiagram?: {
    title: string;
    caption: string;
    nodes: ConceptualDiagramNode[];
    edges: ConceptualDiagramEdge[];
  };
  epistemicNote: string;
  scholarlyDisagreements?: string[];
  googleSearch: GoogleSearchBundle;
  youtubeResources: ExternalResourceItem[];
  webResources: ExternalResourceItem[];
  bookResources: ExternalResourceItem[];
  academicResources: ExternalResourceItem[];
  connectedTopics: {
    title: string;
    slug?: string;
    relation: 'similar' | 'opposes' | 'influences' | 'complements';
  }[];
  mode: 'gemini-grounded' | 'verified-archive';
  cacheHit: boolean;
  generatedAt: string;
}

export type ThinkerWorkCategory =
  | 'major_book'
  | 'minor_work'
  | 'essay_article'
  | 'research_paper'
  | 'letter'
  | 'speech_lecture'
  | 'poem_literary'
  | 'manuscript_fragment'
  | 'commentary_translation'
  | 'posthumous_work';

export interface ThinkerWorkItem {
  id: string;
  category: ThinkerWorkCategory;
  title: string;
  originalTitle?: string;
  dateLabel: string;
  originalLanguage: string;
  description: string;
  mainIdeas: string[];
  whyItMatters: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  authorshipStatus: 'original' | 'attributed' | 'compilation' | 'translation' | 'disputed';
  readingUrl?: string;
  readingSourceLabel?: string;
}

export interface ThinkerTheoryItem {
  id: string;
  name: string;
  summary: string;
  origin: string;
  importance: string;
  supportingViews: string;
  opposingViews: string;
  relatedThinkers: string[];
  epistemicStatus:
    | 'established_theory'
    | 'philosophical_position'
    | 'historical_interpretation'
    | 'disputed_claim';
}

export interface ThinkerTimelineEvent {
  id: string;
  yearLabel: string;
  phase:
    | 'birth_early'
    | 'education'
    | 'encounter'
    | 'development'
    | 'publication'
    | 'discovery'
    | 'controversy'
    | 'later_life'
    | 'legacy';
  title: string;
  description: string;
  linkedWork?: string;
}

export interface ExtendedThinkerArchive {
  slug: string;
  fullName: string;
  alternativeNames: string[];
  birthDeathLabel: string;
  birthplace: string;
  nationalityOrCulture: string;
  era: string;
  education: string;
  familyAndEarlyLife: string;
  majorLifeEvents: string[];
  mentorsAndInfluences: { name: string; slug?: string; note: string }[];
  influencedPeople: { name: string; slug?: string; note: string }[];
  historicalContext: string;
  centralPhilosophy: string;
  schoolsAndIdeologies: string[];
  coreBeliefs: string[];
  existenceView: string;
  realityAndConsciousnessView: string;
  knowledgeAndMoralityView: string;
  religiousSpiritualView: string;
  politicalSocialView: string;
  distinctiveness: string;
  simplePhilosophyExplanation: string;
  advancedPhilosophyExplanation: string;
  works: ThinkerWorkItem[];
  theories: ThinkerTheoryItem[];
  timeline: ThinkerTimelineEvent[];
  similarThinkers: { name: string; slug?: string }[];
  opposingThinkers: { name: string; slug?: string }[];
  societalImpact: {
    science: string;
    religion: string;
    politics: string;
    literature: string;
  };
  impactOnKnowledge: string;
  influenceOnLaterGenerations: string;
  majorCriticisms: string[];
  controversies: string[];
  modernScholarlyInterpretation: string;
  stillRelevantToday: string;
  historicallyLimited: string;
  verifiedPrimaryLinks: ExternalResourceItem[];
  archiveNotice?: string;
}

export type DiscoveredImageCategory =
  | 'portrait'
  | 'manuscript'
  | 'book_cover'
  | 'place'
  | 'diagram_artwork'
  | 'artifact';

export type MediaEntityType =
  | 'thinker'
  | 'book'
  | 'concept'
  | 'school'
  | 'tradition'
  | 'theory'
  | 'text'
  | 'practice'
  | 'topic';

export interface DiscoveredImageItem {
  id: string;
  imageUrl: string;
  thumbUrl: string;
  sourcePageUrl: string;
  sourceName: 'Wikimedia Commons' | 'Wikipedia' | 'Open Library' | 'Library of Congress' | 'Google Programmable Search';
  creator: string;
  title: string;
  description: string;
  license: string;
  attribution: string;
  category: DiscoveredImageCategory;
  width?: number;
  height?: number;
}

export interface ImageDiscoveryResult {
  query: string;
  entityType: MediaEntityType;
  items: DiscoveredImageItem[];
  primaryPortraitUrl?: string;
  primaryBookCoverUrl?: string;
  sourcesChecked: string[];
  fallbackNotice?: string;
  cacheHit: boolean;
  generatedAt: string;
}

export type BookDiagramKind =
  | 'mindmap'
  | 'flowchart'
  | 'timeline'
  | 'comparison'
  | 'concept_cycle';

export interface BookDiagramNode {
  id: string;
  label: string;
  role: string;
  detail: string;
  xPercent?: number;
  yPercent?: number;
}

export interface BookDiagramEdge {
  from: string;
  to: string;
  label: string;
}

export interface BookDiagramData {
  kind: BookDiagramKind;
  title: string;
  caption: string;
  nodes: BookDiagramNode[];
  edges: BookDiagramEdge[];
}

export type BookSlideKind =
  | 'opening'
  | 'core_question'
  | 'main_idea'
  | 'deep_argument'
  | 'visual_diagram'
  | 'real_world'
  | 'concepts'
  | 'related'
  | 'critical'
  | 'takeaways'
  | 'knowledge_check'
  | 'further_exploration';

export interface BookVocabularyTerm {
  term: string;
  definition: string;
  contextInBook: string;
}

export interface BookQuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BookChapterSlide {
  id: string;
  slideNumber: number;
  kind: BookSlideKind;
  title: string;
  subtitle?: string;
  headline: string;
  authorClaim?: string;
  explanatoryCommentary: string;
  bulletPoints: string[];
  visualCallout?: string;
  verifiedQuote?: {
    text: string;
    citation: string;
    attributionConfidence: AttributionConfidence;
  };
  diagram?: BookDiagramData;
  terms?: BookVocabularyTerm[];
  quiz?: BookQuizItem;
}

export interface BookChapterStudio {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle?: string;
  readingLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  coreQuestion: string;
  simplifiedSummary: string;
  excerptOrContext: string;
  authorClaimSummary: string;
  commentarySummary: string;
  keyTakeaways: string[];
  diagram: BookDiagramData;
  slides: BookChapterSlide[];
}

export interface BookSummaryCard {
  slug: string;
  title: string;
  originalTitle?: string;
  author: string;
  authorSlug?: string;
  publicationYear: string;
  traditionOrDiscipline: string;
  readingLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  coverUrl?: string;
  summary: string;
  chaptersCount: number;
  sourceLabel: 'Curated Book Studio' | 'Open Library Edition' | 'Generated Study Deck';
  openLibraryWorkUrl?: string;
}

export interface BookOverviewRecord {
  slug: string;
  title: string;
  originalTitle?: string;
  author: string;
  authorSlug?: string;
  authorPortraitUrl?: string;
  coverUrl?: string;
  coverAttribution?: string;
  coverSourceUrl?: string;
  publicationYear: string;
  originalLanguage: string;
  traditionOrDiscipline: string;
  readingLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  historicalContext: string;
  introduction: string;
  whyAuthorWroteIt: string;
  centralArgument: string;
  majorThemes: string[];
  keyConclusions: string[];
  influenceAndLegacy: string;
  copyrightNotice: string;
  publicDomainReadUrl?: string;
  publicDomainReadLabel?: string;
  openLibraryUrl?: string;
  chapters: BookChapterStudio[];
  relatedBooks: { title: string; author: string; slug: string; reason: string }[];
  connectedThinkersAndTheories: { title: string; slug?: string; relation: string }[];
  externalResources: ExternalResourceItem[];
  visualArchive: DiscoveredImageItem[];
  mode: 'curated-studio' | 'gemini-studio' | 'openlibrary-synthesis';
  generatedAt: string;
}

export interface BookUserState {
  bookSlug: string;
  title: string;
  author: string;
  bookmarked: boolean;
  notes: string;
  lastChapterIndex: number;
  lastSlideIndex: number;
  completedQuizIds: string[];
  updatedAt: string;
}

export type BuffetCategoryId =
  | 'popular-ideas'
  | 'ancient-wisdom'
  | 'unanswered-questions'
  | 'mind-and-reality'
  | 'eastern-and-western'
  | 'philosophical-debates';

export interface PhilosophyRoomCollection {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  accentHex: string;
  motifGlyph: string;
  description: string;
}

export interface PhilosophyRoomTopic {
  slug: string;
  title: string;
  collectionId: string;
  buffetCategories: BuffetCategoryId[];
  motifSymbol: string;
  accentHex: string;
  shortDescription: string;
  relatedThinkers: { name: string; slug: string }[];
  relatedBooks: { title: string; author: string; bookSlug: string }[];
  connectedConceptsCount: number;
  featuredQuestion: string;
  exploreSlug?: string;
}

export type ThinkerEraBucket =
  | 'ancient'
  | 'classical'
  | 'medieval'
  | 'modern'
  | 'contemporary';

export type ThinkerRoleLabel =
  | 'Philosopher'
  | 'Spiritual Teacher'
  | 'Scientist'
  | 'Mathematician & Logician'
  | 'Psychologist & Mind Researcher'
  | 'Political & Economic Thinker'
  | 'Feminist & Social Theorist'
  | 'Literary & Cultural Thinker'
  | 'Elder & Oral Intellectual';

export interface GlobalThinkerCollection {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  regionGroup: string;
}

export interface GlobalThinkerSeed {
  id: string;
  slug: string;
  name: string;
  alternativeNames?: string[];
  nativeName?: string;
  periodLabel: string;
  birthYearApprox?: number;
  eraBucket: ThinkerEraBucket;
  primaryRole: ThinkerRoleLabel;
  regions: string[];
  collections: string[];
  schoolsAndTraditions: string[];
  keyWorks: { title: string; bookSlug?: string }[];
  summary: string;
  connections: { name: string; slug: string; relation: string }[];
  uncertainAttributionNote?: string;
  featured?: boolean;
  archiveSlug?: string;
}

export interface DynamicThinkerProfile {
  seed: GlobalThinkerSeed;
  wikipediaSummary?: string;
  wikipediaUrl?: string;
  thumbnailUrl?: string;
  openLibraryWorks: { title: string; year?: string; url?: string }[];
  synthesizedSections: {
    overview: string;
    biography: string;
    historicalContext: string;
    philosophyAndIdeology: string;
    coreConcepts: string[];
    legacyAndRelevance: string;
    debatesAndCriticisms: string[];
  };
  sources: { title: string; url: string; kind: string }[];
  mode: 'curated-archive' | 'wikipedia-grounded' | 'gemini-synthesized' | 'seed-record';
}

export type EpistemicCategoryLabel =
  | 'Established Fact'
  | 'Scientific Theory'
  | 'Historical Interpretation'
  | 'Philosophical Argument'
  | 'Open Hypothesis'
  | 'Disputed Claim';

export interface IntegrityClaimItem {
  id: string;
  statement: string;
  epistemicLabel: EpistemicCategoryLabel;
  verifiedAgainstArchive: boolean;
  supportingSources: { title: string; locator: string; url?: string }[];
  limitationOrCaveat: string;
}

export interface IntegrityAnalysisResult {
  query: string;
  baselineSummary: string;
  groundedSummary: string;
  groundingScorePercent: number;
  claims: IntegrityClaimItem[];
  contradictionsOrTensions: string[];
  uncertaintyNotes: string[];
  matchedObjects: { slug: string; title: string; type: ObjectType }[];
  mode: 'gemini-verified' | 'archive-verified';
  generatedAt: string;
}

/* ============================================================================
 * THE ROYAL COURT OF THINKERS & VALIDATION LAB TYPES
 * ========================================================================== */

export type PalaceThemeId =
  | 'vijayanagara'
  | 'greece'
  | 'rome'
  | 'persia'
  | 'renaissance';

export interface PalaceEnvironment {
  id: PalaceThemeId;
  name: string;
  civilizationLabel: string;
  eraLabel: string;
  seatSummary: string;
  architecturalNotes: string;
  authenticityNote: string;
  inspirations: string[];
  palette: {
    stoneHex: string;
    veinHex: string;
    floorHex: string;
    carpetHex: string;
    brassHex: string;
    skyHex: string;
    ambientLightHex: string;
    keyLightHex: string;
    accentHex: string;
  };
}

export type ThinkerArchetypeId =
  | 'architect'
  | 'poet'
  | 'questioner'
  | 'storyteller'
  | 'investigator'
  | 'systems'
  | 'challenger'
  | 'synthesizer';

export type ThinkerInteractionMode =
  | 'ask'
  | 'simple'
  | 'advanced'
  | 'example'
  | 'analogy'
  | 'counterexample'
  | 'diagram'
  | 'challenge'
  | 'followup'
  | 'invite';

export type ConfidenceLevel = 'High' | 'Moderate' | 'Interpretive Reconstruction';

export interface HistoricalDesignDecision {
  aspect: 'Face & Likeness' | 'Costume Construction' | 'Hair & Grooming' | 'Objects & Desk';
  decision: string;
  basis: string;
  confidence: ConfidenceLevel;
  limitation: string;
}

export interface HistoricalCharacterVisualSheet {
  characterId: ThinkerArchetypeId;
  civilizationNumber: string;
  civilization: string;
  displayName: string;
  nativeName: string;
  dates: string;
  eraContext: string;
  historicalRole: string;
  facialProfile: string;
  groomingAndHair: string;
  costumeConstruction: string;
  seatedPostureAndGesture: string;
  dedicatedEnvironmentItems: string[];
  materials: string[];
  colorPalette: { name: string; hex: string }[];
  museumAndScholarlySources: string[];
  facialReferenceLimitation: string;
  designDecisions: HistoricalDesignDecision[];
  characterSummaryVoice: string;
  referencePortraitPath: string;
}

export interface ThinkerArchetypeProfile {
  id: ThinkerArchetypeId;
  number: string;
  archetypeName: string;
  roleTitle: string;
  shortTagline: string;
  personalityDescription: string;
  reasoningStyle: string;
  signatureMethod: string;
  strengths: string[];
  limitations: string[];
  signaturePrompts: string[];
  seatPositionIndex: number;
  accentHex: string;
  seatPropLabel: string;
  voicePitch: number;
  voiceRate: number;
  linkedArchiveSlugs: string[];
  historicalThinker: HistoricalCharacterVisualSheet;
}

export interface PlatformGroundReference {
  slug: string;
  title: string;
  type: string;
  route: string;
  summary: string;
  citationLocator?: string;
}

export interface ConversationMessage {
  id: string;
  speaker: 'user' | ThinkerArchetypeId | 'system';
  speakerLabel: string;
  mode?: ThinkerInteractionMode;
  text: string;
  keyInsight?: string;
  questionsToAskNext?: string[];
  diagram?: ConceptualDiagramData;
  citedReferences?: PlatformGroundReference[];
  timestamp: string;
}

export interface ConceptualDiagramData {
  title: string;
  caption: string;
  nodes: ConceptualDiagramNode[];
  edges: ConceptualDiagramEdge[];
}

export interface ThinkerSession {
  id: string;
  title: string;
  topic: string;
  palaceTheme: PalaceThemeId;
  participantIds: ThinkerArchetypeId[];
  messages: ConversationMessage[];
  aiStatus: 'configured' | 'unconfigured';
  createdAt: string;
  updatedAt: string;
}

export interface DebateArgument {
  id: string;
  round: number;
  speaker: ThinkerArchetypeId | 'user';
  speakerLabel: string;
  stance: 'thesis' | 'counter' | 'rebuttal' | 'user_interrupt' | 'user_verdict';
  claim: string;
  reasoning: string;
  citedReferences: PlatformGroundReference[];
  timestamp: string;
}

export interface Debate {
  id: string;
  topic: string;
  thinkerAId: ThinkerArchetypeId;
  thinkerBId: ThinkerArchetypeId;
  arguments: DebateArgument[];
  userRating?: {
    clarityWinner?: ThinkerArchetypeId | 'tie';
    strongestPointNote: string;
    recordedAt: string;
  };
  createdAt: string;
}

export interface ThoughtExperimentScenario {
  id: string;
  title: string;
  category: 'Philosophical Thought Experiment' | 'Empirical Science Concept';
  domainLabel: string;
  setup: string;
  dilemmaQuestion: string;
  choices: {
    id: string;
    label: string;
    traditionEcho: string;
    consequences: string;
    hiddenAssumptions: string[];
  }[];
  scienceDistinctionNote: string;
  relatedSlug?: string;
}

export interface FlawChallengeItem {
  id: string;
  title: string;
  domain: string;
  statement: string;
  flawOptions: string[];
  correctIndex: number;
  flawType: string;
  explanation: string;
}

export interface PhilosophyAxisQuestion {
  id: string;
  prompt: string;
  axis:
    | 'empiricismVsRationalism'
    | 'individualVsCommunal'
    | 'materialVsIdealist'
    | 'traditionVsRevision'
    | 'prudenceVsPrinciple';
  leftLabel: string;
  rightLabel: string;
  challengerCounter: string;
}

export interface PhilosophyProfileMap {
  axes: {
    axis: string;
    leftLabel: string;
    rightLabel: string;
    score: number; // -100 to +100
  }[];
  reflectiveSummary: string;
  resonantTraditions: { title: string; slug: string; reason: string }[];
  productiveTensions: { title: string; slug: string; reason: string }[];
}

export interface UserDecision {
  id: string;
  gameType:
    | 'great_debate'
    | 'defend_belief'
    | 'eight_ways'
    | 'who_argues'
    | 'thought_experiment'
    | 'find_flaw'
    | 'build_philosophy'
    | 'final_judgment';
  prompt: string;
  decisionSummary: string;
  recordedAt: string;
}

export interface RoyalCourtJournalEntry {
  id: string;
  title: string;
  topic: string;
  content: string;
  createdAt: string;
}

export interface RoyalCourtUserProfile {
  royalTitle: string;
  sovereignName: string;
  preferredPalaceTheme: PalaceThemeId;
  favoriteThinkers: ThinkerArchetypeId[];
  preferredExplanationCounts: Partial<Record<ThinkerArchetypeId, number>>;
  savedSessions: ThinkerSession[];
  journalEntries: RoyalCourtJournalEntry[];
  debateHistory: Debate[];
  decisions: UserDecision[];
  exploredQuestions: string[];
  philosophyAnswers: Record<string, number>;
  achievements: string[];
  gamesCompletedCount: number;
}

export interface HistoricalAssetRecord {
  id: string;
  title: string;
  creator: string;
  source:
    | 'Wikimedia Commons'
    | 'UNESCO World Heritage Centre'
    | 'Archaeological Survey of India'
    | 'The Metropolitan Museum of Art'
    | 'Victoria and Albert Museum'
    | 'Library of Congress'
    | 'British Library'
    | 'Europeana';
  license: string;
  attribution: string;
  period: string;
  location: string;
  description: string;
  palaceThemeId: PalaceThemeId;
  referenceUrl: string;
}

export interface RoyalCouncilResponsePayload {
  aiStatus: 'configured' | 'unconfigured';
  modelUsed: string | null;
  configurationNotice?: string;
  topic: string;
  messages: ConversationMessage[];
  groundedReferences: PlatformGroundReference[];
  errorMessage?: string;
}

export type ContentClassification =
  | 'Established scientific knowledge'
  | 'Scientific theory'
  | 'Historical fact'
  | 'Historical interpretation'
  | 'Philosophical argument'
  | 'Religious belief'
  | 'Scholarly interpretation'
  | 'Hypothesis'
  | 'Speculation'
  | 'Disputed attribution';

export type ValidationReviewStatus =
  | 'not_reviewed'
  | 'needs_verification'
  | 'under_review'
  | 'verified'
  | 'partially_verified'
  | 'disputed'
  | 'rejected';

export type ValidationIssueSeverity = 'critical' | 'warning' | 'info';

export type ValidationIssueCategory =
  | 'missing_metadata'
  | 'duplicate_record'
  | 'missing_citation'
  | 'missing_author_attribution'
  | 'invalid_date'
  | 'broken_relationship'
  | 'empty_section'
  | 'missing_image_attribution'
  | 'classification_review';

export interface KnowledgeSourceRef {
  id: string;
  title: string;
  author: string;
  level: SourceLevel;
  year: string;
  license: string;
  url?: string;
}

export interface EditorialAuditEntry {
  fromStatus: ValidationReviewStatus;
  toStatus: ValidationReviewStatus;
  actor: string;
  note: string;
  classification?: ContentClassification;
  timestamp: string;
}

export interface EditorialReview {
  entityKey: string;
  status: ValidationReviewStatus;
  classification: ContentClassification;
  reviewer: string;
  notes: string;
  updatedAt: string;
  auditTrail: EditorialAuditEntry[];
}

export interface ValidationIssue {
  id: string;
  entityKey: string;
  entityType:
    | 'knowledge_object'
    | 'quote'
    | 'relationship'
    | 'sacred_text'
    | 'learning_path'
    | 'thinker_seed'
    | 'book'
    | 'historical_asset';
  entityTitle: string;
  route: string;
  category: ValidationIssueCategory;
  severity: ValidationIssueSeverity;
  description: string;
  recommendation: string;
}

export interface ValidationEntityRecord {
  entityKey: string;
  entityType: ValidationIssue['entityType'];
  title: string;
  route: string;
  classification: ContentClassification;
  reviewStatus: ValidationReviewStatus;
  issueCount: number;
  criticalCount: number;
  warningCount: number;
  sourcesCount: number;
  sources: KnowledgeSourceRef[];
  lastReviewedAt?: string;
  reviewer?: string;
  editorialReview: EditorialReview;
  issues: ValidationIssue[];
}

export interface ContentValidationReport {
  generatedAt: string;
  summary: {
    totalEntitiesAudited: number;
    verifiedCount: number;
    needsVerificationCount: number;
    underReviewCount: number;
    partiallyVerifiedCount: number;
    disputedCount: number;
    notReviewedCount: number;
    rejectedCount: number;
    totalIssues: number;
    criticalIssues: number;
    warningIssues: number;
    infoIssues: number;
  };
  categoryBreakdown: { category: ValidationIssueCategory; count: number }[];
  classificationBreakdown: { classification: ContentClassification; count: number }[];
  issues: ValidationIssue[];
  entities: ValidationEntityRecord[];
}

export interface UrlReachabilityResult {
  url: string;
  reachable: boolean;
  statusCode?: number;
  error?: string;
  checkedAt: string;
  warning: string;
}


