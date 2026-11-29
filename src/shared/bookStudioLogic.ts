import type {
  BookChapterSlide,
  BookChapterStudio,
  BookOverviewRecord,
  BookQuizItem,
  DiscoveredImageCategory,
  MediaEntityType,
} from './types';
import { isSafePublicHttpUrl } from './explorerLogic';

export function normalizeBookSlug(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function stripHtmlTags(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classifyImageCategory(
  title: string,
  description: string,
  entityType: MediaEntityType
): DiscoveredImageCategory {
  const text = `${title} ${description}`.toLowerCase();
  if (/(manuscript|codex|folio|handwrit|unterschrift|signature|autograph|letter|papyrus|scroll|page \d|notebook|edition page)/i.test(text)) {
    return 'manuscript';
  }
  if (/(book cover|title page|frontispiece|first edition|cover of|edition of|bookplate)/i.test(text)) {
    return 'book_cover';
  }
  if (/(diagram|fresco|painting|mandala|illustration|etching|engraving|woodcut|chart|map)/i.test(text)) {
    return 'diagram_artwork';
  }
  if (/(statue|bust|sculpture|monument|temple|library|museum|house|university|observatory|birthplace|grave|tomb|athens|sils|benares|varanasi)/i.test(text)) {
    return 'place';
  }
  if (entityType === 'book' || entityType === 'text') {
    return 'book_cover';
  }
  if (entityType === 'thinker' || /(portrait|photograph of|bust of|engraving of)/i.test(text)) {
    return 'portrait';
  }
  return 'artifact';
}

export function isAcceptableMediaLicense(license: string): boolean {
  if (!license) return true;
  const lower = license.toLowerCase();
  if (/all rights reserved|fair use only|strictly copyrighted/i.test(lower)) {
    return false;
  }
  return true;
}

export function isAcceptableImageAsset(url: string, mime?: string): boolean {
  if (!isSafePublicHttpUrl(url)) return false;
  const lowerUrl = url.toLowerCase();
  if (/\.(svg|ico|cur|ogg|oga|ogv|mp3|wav|flac|opus|webm|mp4|mov|pdf|djvu|tif|tiff)(\?|$)/i.test(lowerUrl)) {
    return false;
  }
  if (/(commons-logo|wiki-logo|wikimedia-button|icon|placeholder|sprite|flag_of_|pronunciation|spoken.?wikipedia)/i.test(lowerUrl)) {
    return false;
  }
  if (mime) {
    const cleanMime = mime.toLowerCase().trim();
    if (!/^image\/(jpeg|jpg|png|webp|gif|avif)$/i.test(cleanMime)) {
      return false;
    }
  }
  return true;
}

export function computeQuizSummary(
  quizzes: BookQuizItem[],
  answers: Record<string, number>
): { answered: number; correct: number; total: number } {
  let answered = 0;
  let correct = 0;
  for (const q of quizzes) {
    if (typeof answers[q.id] === 'number') {
      answered += 1;
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
  }
  return { answered, correct, total: quizzes.length };
}

export function adaptSlideNarrativeForLevel(
  slide: BookChapterSlide,
  level: 'Beginner' | 'Intermediate' | 'Advanced'
): { headline: string; body: string; points: string[] } {
  if (level === 'Beginner') {
    return {
      headline: slide.headline,
      body:
        slide.visualCallout && slide.visualCallout.length > 20
          ? `${slide.visualCallout} ${slide.explanatoryCommentary}`
          : slide.explanatoryCommentary,
      points: slide.bulletPoints.slice(0, 3),
    };
  }
  if (level === 'Advanced') {
    const claimPrefix = slide.authorClaim ? `Primary Claim: ${slide.authorClaim} ` : '';
    return {
      headline: slide.headline,
      body: `${claimPrefix}${slide.explanatoryCommentary}`,
      points: slide.bulletPoints,
    };
  }
  return {
    headline: slide.headline,
    body: slide.explanatoryCommentary,
    points: slide.bulletPoints,
  };
}

export function buildDeterministicBookStudio(input: {
  slug?: string;
  title: string;
  author?: string;
  authorSlug?: string;
  publicationYear?: string;
  description?: string;
  subjects?: string[];
  coverUrl?: string;
  openLibraryUrl?: string;
  publicDomainReadUrl?: string;
}): BookOverviewRecord {
  const cleanTitle = input.title.trim() || 'Classical Philosophical Treatise';
  const slug = input.slug?.trim() || normalizeBookSlug(cleanTitle);
  const author = input.author?.trim() || 'Attributed Author & Tradition';
  const pubYear = input.publicationYear?.trim() || 'Historical Edition';
  const subjects =
    input.subjects && input.subjects.length > 0
      ? input.subjects.slice(0, 5)
      : ['Philosophy', 'Ethics', 'Human Inquiry'];
  const discipline = subjects.slice(0, 2).join(' · ');

  const summaryBase =
    input.description && input.description.trim().length > 24
      ? stripHtmlTags(input.description).slice(0, 420)
      : `${cleanTitle} by ${author} (${pubYear}) examines foundational questions across ${discipline.toLowerCase()}, structuring its inquiry through progressive arguments, conceptual distinctions, and enduring critical debates.`;

  const chapterSpecs = [
    {
      num: 1,
      title: `Opening Inquiry & Central Problem of ${cleanTitle}`,
      question: `What foundational question or crisis motivated ${author} to compose ${cleanTitle}?`,
      simple: `This opening chapter establishes why inherited assumptions are insufficient and frames the core problem ${cleanTitle} sets out to answer.`,
      excerpt: `In the opening movement of ${cleanTitle} (${pubYear}), ${author} defines the scope of investigation, situating the work within ${discipline}. Readers are invited to examine the premises taken for granted by contemporaries before following the constructive argument.`,
      claim: `Author's Position: ${author} argues that clarity begins by interrogating unexamined premises rather than accepting received convention at face value.`,
      commentary: `Studio Commentary: Approaching the work through its core problem helps distinguish historical polemics from lasting analytical methods.`,
      takeaways: [
        `Identifies the central intellectual tension addressed in ${cleanTitle}.`,
        `Distinguishes surface conventions from underlying principles.`,
        `Sets the vocabulary used throughout subsequent chapters.`,
      ],
      diagram: {
        kind: 'mindmap' as const,
        title: `Conceptual Architecture of ${cleanTitle}`,
        caption: 'Click any node to inspect how core themes radiate from the central thesis.',
        nodes: [
          { id: 'thesis', label: cleanTitle.slice(0, 24), role: 'Central Work', detail: summaryBase },
          { id: 'problem', label: 'Core Question', role: 'Starting Point', detail: `Defines the unresolved problem confronting ${author}.` },
          { id: 'method', label: 'Method of Inquiry', role: 'Reasoning Mode', detail: `Analyzes definitions, distinctions, and lived counterexamples.` },
          { id: 'critique', label: 'Critical Challenge', role: 'Debate', detail: `Questions inherited dogma across ${discipline}.` },
          { id: 'synthesis', label: 'Practical Horizon', role: 'Outcome', detail: `Translates abstract argument into ethical or epistemic orientation.` },
        ],
        edges: [
          { from: 'thesis', to: 'problem', label: 'addresses' },
          { from: 'thesis', to: 'method', label: 'applies' },
          { from: 'thesis', to: 'critique', label: 'challenges' },
          { from: 'thesis', to: 'synthesis', label: 'aims toward' },
        ],
      },
      quiz: {
        id: `${slug}-ch1-q1`,
        prompt: `What is the primary scholarly approach recommended when reading Chapter 1 of ${cleanTitle}?`,
        options: [
          'Separate the author’s central question and explicit claims from historical commentary.',
          'Assume every technical term carries identical modern usage without context.',
          'Skip foundational definitions and read only the concluding epilogue.',
        ],
        correctIndex: 0,
        explanation: `Separating ${author}'s primary claims from later editorial interpretation preserves historical accuracy while clarifying the argument.`,
      },
    },
    {
      num: 2,
      title: 'Core Framework, Distinctions & Reasoning',
      question: `How does ${cleanTitle} build its positive account step by step?`,
      simple: `Here the book moves from questioning to construction—introducing key conceptual pairs, logical steps, and illustrative comparisons.`,
      excerpt: `In the middle movements of ${cleanTitle}, ${author} introduces the structural distinctions that carry the argument forward, weighing competing interpretations and testing them against everyday human experience.`,
      claim: `Author's Position: ${author} contends that apparent contradictions resolve once underlying distinctions and causes are properly ordered.`,
      commentary: `Studio Commentary: Mapping the argument as a step-by-step sequence clarifies how each premise supports the later conclusions.`,
      takeaways: [
        `Builds causal and logical links from first distinctions to broader theory.`,
        `Anticipates objections by refining key definitions.`,
        `Grounds abstract theory in recognizable human dilemmas.`,
      ],
      diagram: {
        kind: 'flowchart' as const,
        title: 'Progression of Argument',
        caption: 'Follow how premises lead to synthesis across the central chapters.',
        nodes: [
          { id: 'step1', label: '1. Observation', role: 'Premise', detail: 'Notice tensions in everyday belief and practice.' },
          { id: 'step2', label: '2. Analysis', role: 'Distinction', detail: `Separate essential principles from accidental custom in ${subjects[0]}.` },
          { id: 'step3', label: '3. Counter-Test', role: 'Refutation', detail: 'Test rival theories for logical or experiential gaps.' },
          { id: 'step4', label: '4. Resolution', role: 'Synthesis', detail: `Formulate the enduring insight of ${cleanTitle}.` },
        ],
        edges: [
          { from: 'step1', to: 'step2', label: 'leads to' },
          { from: 'step2', to: 'step3', label: 'tested by' },
          { from: 'step3', to: 'step4', label: 'establishes' },
        ],
      },
      quiz: {
        id: `${slug}-ch2-q1`,
        prompt: `Why are conceptual distinctions critical in the middle chapters of ${cleanTitle}?`,
        options: [
          'They prevent ambiguities and bridge premises to testable conclusions.',
          'They replace all historical evidence with mathematical formulas.',
          'They eliminate every possible scholarly disagreement permanently.',
        ],
        correctIndex: 0,
        explanation: 'Clear conceptual distinctions allow readers to trace how premises earn conclusions and where rival schools diverge.',
      },
    },
    {
      num: 3,
      title: 'Critical Objections, Legacy & Contemporary Relevance',
      question: `What criticisms has ${cleanTitle} faced, and why does it remain studied today?`,
      simple: `Even landmark works face sharp counterarguments. Examining later critiques reveals both the limits of the author's era and the ideas that endured.`,
      excerpt: `Closing reflections on ${cleanTitle} examine how later thinkers extended, revised, or challenged ${author}'s framework, keeping its core questions alive in contemporary scholarship.`,
      claim: `Author's Legacy: While later traditions debate specific premises, ${cleanTitle} permanently reshaped how ${discipline} frames the problem.`,
      commentary: `Studio Commentary: Honest study weighs both enduring insight and historical blind spots rather than reading any classic uncritically.`,
      takeaways: [
        `Balances appreciative summary with major philosophical/scientific critiques.`,
        `Traces cross-cultural parallels and opposing schools.`,
        `Connects historical arguments to modern ethical and intellectual life.`,
      ],
      diagram: {
        kind: 'comparison' as const,
        title: 'Enduring Insights vs. Critical Debates',
        caption: 'Compare what the work established against where later critics pushed back.',
        nodes: [
          { id: 'endure', label: 'Enduring Contribution', role: 'Influence', detail: `Reframed core questions in ${discipline} for later generations.` },
          { id: 'crit', label: 'Later Criticisms', role: 'Objection', detail: 'Challenged assumptions tied to its historical era or metaphysics.' },
          { id: 'today', label: 'Modern Dialogue', role: 'Contemporary', detail: 'Continues informing ethics, epistemology, and interdisciplinary research.' },
        ],
        edges: [
          { from: 'endure', to: 'crit', label: 'debated by' },
          { from: 'crit', to: 'today', label: 'refined into' },
          { from: 'endure', to: 'today', label: 'inspires' },
        ],
      },
      quiz: {
        id: `${slug}-ch3-q1`,
        prompt: 'What marks a rigorous reading of historical philosophy or science?',
        options: [
          'Weighing both the work’s enduring contributions and later scholarly criticisms.',
          'Accepting every claim from the text as immune from revision.',
          'Dismissing historical texts completely because they predate modern terminology.',
        ],
        correctIndex: 0,
        explanation: 'Evaluating enduring contributions alongside valid criticisms situates the book fairly in intellectual history.',
      },
    },
  ];

  const chapters: BookChapterStudio[] = chapterSpecs.map((spec) => {
    const slides: BookChapterSlide[] = [
      {
        id: `${slug}-ch${spec.num}-s1`,
        slideNumber: 1,
        kind: 'opening',
        title: `Chapter ${spec.num}: ${spec.title}`,
        subtitle: `${cleanTitle} · ${author}`,
        headline: spec.question,
        explanatoryCommentary: spec.simple,
        bulletPoints: [
          `Focus: ${spec.title}`,
          `Tradition / Field: ${discipline}`,
          `Estimated study time: 6 minutes`,
        ],
        visualCallout: `Core Anchor: ${spec.question}`,
      },
      {
        id: `${slug}-ch${spec.num}-s2`,
        slideNumber: 2,
        kind: 'deep_argument',
        title: 'Author’s Claim vs. Studio Commentary',
        subtitle: 'Epistemic Clarity',
        headline: 'Separating Primary Claims From Interpretation',
        authorClaim: spec.claim,
        explanatoryCommentary: spec.commentary,
        bulletPoints: spec.takeaways,
      },
      {
        id: `${slug}-ch${spec.num}-s3`,
        slideNumber: 3,
        kind: 'visual_diagram',
        title: spec.diagram.title,
        subtitle: 'Interactive Concept Map',
        headline: 'Explore Key Structural Relationships',
        explanatoryCommentary: spec.diagram.caption,
        bulletPoints: spec.diagram.nodes.map((n) => `${n.label}: ${n.detail}`),
        diagram: spec.diagram,
      },
      {
        id: `${slug}-ch${spec.num}-s4`,
        slideNumber: 4,
        kind: 'knowledge_check',
        title: 'Chapter Synthesis & Knowledge Check',
        subtitle: 'Active Recall',
        headline: 'Test Your Understanding Before Advancing',
        explanatoryCommentary:
          'Check your grasp of the chapter’s distinction between primary textual argument and critical interpretation.',
        bulletPoints: spec.takeaways,
        quiz: spec.quiz,
      },
    ];

    return {
      id: `${slug}-ch-${spec.num}`,
      chapterNumber: spec.num,
      title: spec.title,
      readingLevel: 'Intermediate',
      estimatedMinutes: 6,
      coreQuestion: spec.question,
      simplifiedSummary: spec.simple,
      excerptOrContext: spec.excerpt,
      authorClaimSummary: spec.claim,
      commentarySummary: spec.commentary,
      keyTakeaways: spec.takeaways,
      diagram: spec.diagram,
      slides,
    };
  });

  const qEnc = encodeURIComponent(`${cleanTitle} ${author}`);

  return {
    slug,
    title: cleanTitle,
    author,
    authorSlug: input.authorSlug,
    coverUrl: input.coverUrl && isSafePublicHttpUrl(input.coverUrl) ? input.coverUrl : undefined,
    publicationYear: pubYear,
    originalLanguage: 'Historical / Translated Edition',
    traditionOrDiscipline: discipline,
    readingLevel: 'Intermediate',
    historicalContext: `${cleanTitle} emerged in ${pubYear}, shaped by ongoing debates across ${discipline}.`,
    introduction: summaryBase,
    whyAuthorWroteIt: `${author} wrote ${cleanTitle} to examine fundamental assumptions in ${subjects[0]} and offer a structured account accessible to serious readers.`,
    centralArgument: summaryBase,
    majorThemes: subjects,
    keyConclusions: [
      `Establishes a systematic framework connecting ${subjects[0]} with lived inquiry.`,
      'Clarifies recurring conceptual ambiguities in historical debate.',
      'Leaves open questions that later commentators continue to refine.',
    ],
    influenceAndLegacy: `Recognized across ${discipline}, ${cleanTitle} continues to serve as a touchstone in university seminars and comparative study.`,
    copyrightNotice:
      'Summary & study guide mode: presents analytical synthesis, conceptual diagrams, and verified public-domain/Open Library links without reproducing copyrighted book chapters.',
    publicDomainReadUrl: input.publicDomainReadUrl,
    openLibraryUrl: input.openLibraryUrl,
    chapters,
    relatedBooks: [],
    connectedThinkersAndTheories: [
      { title: author, slug: input.authorSlug, relation: 'author' },
      ...subjects.slice(0, 3).map((s) => ({ title: s, relation: 'theme' })),
    ],
    externalResources: [
      {
        id: `${slug}-ext-ol`,
        category: 'book',
        title: `${cleanTitle} — Open Library Edition Record`,
        url: input.openLibraryUrl || `https://openlibrary.org/search?q=${qEnc}`,
        sourceName: 'Open Library',
        description: 'Bibliographic record, editions, and borrowable/public-domain archive access.',
        level: 'Beginner',
        verificationStatus: 'reference_verified',
        isPrimarySource: true,
      },
      {
        id: `${slug}-ext-yt`,
        category: 'youtube',
        title: `${cleanTitle} — Lectures & Explanatory Discussions`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${cleanTitle} ${author} lecture explained`)}`,
        sourceName: 'YouTube Search',
        description: 'University lectures and chapter walkthroughs for visual and auditory study.',
        level: 'Beginner',
        verificationStatus: 'search_fallback',
      },
      {
        id: `${slug}-ext-scholar`,
        category: 'academic',
        title: `Scholarly Articles & Reviews on ${cleanTitle}`,
        url: `https://scholar.google.com/scholar?q=${qEnc}`,
        sourceName: 'Google Scholar',
        description: 'Peer-reviewed commentary, critical essays, and historical analysis.',
        level: 'Research',
        verificationStatus: 'search_fallback',
      },
    ],
    visualArchive: [],
    mode: 'openlibrary-synthesis',
    generatedAt: new Date().toISOString(),
  };
}
