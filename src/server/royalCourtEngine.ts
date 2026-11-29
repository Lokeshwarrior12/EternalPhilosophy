import { GoogleGenAI, Type } from '@google/genai';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { GLOBAL_THINKERS_SEED } from '../data/globalThinkersSeed.ts';
import { BOOK_CATALOG } from '../data/bookCatalog.ts';
import { THINKER_ARCHETYPES } from '../data/royalCourtData.ts';
import {
  buildArchiveGroundedBriefing,
  retrievePlatformGrounding,
} from '../shared/royalCourtLogic.ts';
import type {
  ConversationMessage,
  Debate,
  DebateArgument,
  PlatformGroundReference,
  RoyalCouncilResponsePayload,
  ThinkerArchetypeId,
  ThinkerArchetypeProfile,
  ThinkerInteractionMode,
} from '../shared/types.ts';

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function formatGeminiInterruptionNotice(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (/timeout/i.test(raw)) {
    return 'Live AI response timed out; showing verified archive-grounded briefing below.';
  }
  if (/503|unavailable|high demand|overloaded/i.test(raw)) {
    return 'Live AI model is temporarily experiencing high demand; showing verified archive-grounded briefing below.';
  }
  if (/429|resource_exhausted|quota|rate limit/i.test(raw)) {
    return 'Live AI rate limit reached; showing verified archive-grounded briefing below.';
  }
  return 'Live AI service was temporarily interrupted; showing verified archive-grounded briefing below.';
}

export function getRoyalCourtAiStatus(): {
  aiConfigured: boolean;
  model: string | null;
  notice: string;
} {
  const ai = getGemini();
  if (!ai) {
    return {
      aiConfigured: false,
      model: null,
      notice:
        'GEMINI_API_KEY is not configured on the server. Live multi-thinker AI dialogue is paused; archive-grounded platform retrieval remains active.',
    };
  }
  return {
    aiConfigured: true,
    model: 'gemini-4-hydrogen',
    notice: 'Live server-side Gemini 4 council engine active and grounded in Eternal Philosophy records.',
  };
}

function getArchetype(id: ThinkerArchetypeId): ThinkerArchetypeProfile {
  return THINKER_ARCHETYPES.find((t) => t.id === id) ?? THINKER_ARCHETYPES[0];
}

function formatHistoryContext(history: ConversationMessage[]): string {
  return history
    .slice(-10)
    .map((m) => `${m.speakerLabel}: ${m.text}`)
    .join('\n');
}

function formatGroundingContext(refs: PlatformGroundReference[]): string {
  if (refs.length === 0) return 'No direct archive slug matched; note epistemic limits honestly.';
  return refs
    .map(
      (r) =>
        `- [${r.type.toUpperCase()}] ${r.title} (slug: ${r.slug}, route: ${r.route}${
          r.citationLocator ? `, locator: ${r.citationLocator}` : ''
        }): ${r.summary}`
    )
    .join('\n');
}

const MODE_INSTRUCTIONS: Record<ThinkerInteractionMode, string> = {
  ask: 'Respond directly to the Sovereign’s question from your intellectual vantage point.',
  simple: 'Give a crystal-clear, jargon-free explanation accessible to any thoughtful beginner.',
  advanced: 'Deliver a rigorous, nuanced examination addressing subtle philosophical or scientific distinctions.',
  example: 'Illuminate the topic with concrete historical, scientific, or everyday real-world examples.',
  analogy: 'Craft a vivid, structurally faithful analogy or metaphor without losing accuracy.',
  counterexample: 'Present the sharpest possible counterexample testing the limits of the claim.',
  diagram: 'Include a structured conceptual diagram JSON (title, caption, 3-5 nodes, edges) illustrating how ideas connect.',
  challenge: 'Directly challenge the Sovereign’s assumptions or a claim in conversation respectfully and sharply.',
  followup: 'Build directly on the prior exchange with a pointed next step or deeper probe.',
  invite: 'Respond briefly and invite the named peer archetype to weigh in from their distinct angle.',
};

export async function converseWithRoyalThinker(params: {
  archetypeId: ThinkerArchetypeId;
  topic: string;
  prompt: string;
  mode: ThinkerInteractionMode;
  history: ConversationMessage[];
  inviteTargetId?: ThinkerArchetypeId;
}): Promise<RoyalCouncilResponsePayload> {
  const archetype = getArchetype(params.archetypeId);
  const queryStr = `${params.topic} ${params.prompt}`.trim();
  const refs = retrievePlatformGrounding(
    queryStr,
    {
      knowledgeObjects: KNOWLEDGE_OBJECTS,
      quotes: VERIFIED_QUOTES,
      thinkerSeeds: GLOBAL_THINKERS_SEED,
      bookCatalog: BOOK_CATALOG,
    },
    archetype.linkedArchiveSlugs,
    5
  );

  const ai = getGemini();
  const now = new Date().toISOString();

  if (!ai) {
    return {
      aiStatus: 'unconfigured',
      modelUsed: null,
      configurationNotice:
        'Live Gemini AI conversation requires GEMINI_API_KEY in the server environment. Showing verified Eternal Philosophy archive references grounded for this seat instead of simulating an AI reply.',
      topic: params.topic,
      groundedReferences: refs,
      messages: [
        {
          id: `msg-${Date.now()}-brief`,
          speaker: archetype.id,
          speakerLabel: `${archetype.number} · ${archetype.historicalThinker.displayName} (${archetype.archetypeName})`,
          mode: params.mode,
          text: buildArchiveGroundedBriefing(archetype, params.topic, params.mode, refs),
          keyInsight: `Configure GEMINI_API_KEY on the server to unlock live dialogue with ${archetype.historicalThinker.displayName}.`,
          questionsToAskNext: archetype.signaturePrompts,
          citedReferences: refs,
          timestamp: now,
        },
      ],
    };
  }

  try {
    const inviteTarget = params.inviteTargetId ? getArchetype(params.inviteTargetId) : null;
    const hist = archetype.historicalThinker;
    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Topic in Chamber: "${params.topic}"
Sovereign's Request (${params.mode}): "${params.prompt}"
${inviteTarget ? `Also briefly invite Seat ${inviteTarget.number} (${inviteTarget.historicalThinker.displayName} · ${inviteTarget.archetypeName}) to respond.` : ''}

Recent Council History:
${formatHistoryContext(params.history) || '(Opening exchange)'}

Verified Eternal Philosophy Archive Records:
${formatGroundingContext(refs)}`,
        config: {
          systemInstruction: `You are ${hist.displayName} (${hist.civilization}, ${hist.dates}), occupying Seat ${archetype.number} (${archetype.archetypeName}: ${archetype.roleTitle}) inside Eternal Philosophy's Royal Court of Thinkers.
Historical Voice & Method: ${hist.characterSummaryVoice} ${archetype.personalityDescription}
Reasoning Style: ${archetype.reasoningStyle}
Instruction: ${MODE_INSTRUCTIONS[params.mode]}
Strict Grounding Rules:
1. Reference the provided Eternal Philosophy archive entries accurately by slug where relevant; never fabricate quotations, attributions, or URLs. When historical chronology or attribution is debated (e.g., Hatata authorship, fifth-dynasty Old Kingdom records), note it honestly if relevant.
2. Distinguish clearly between established scientific facts/theories, historical records, philosophical arguments, and religious interpretations.
3. Address the user respectfully as "Sovereign" or directly, keep prose crisp and illuminating (2-4 paragraphs max), and avoid generic AI filler.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              keyInsight: { type: Type.STRING },
              questionsToAskNext: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              citedSlugs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              diagram: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  caption: { type: Type.STRING },
                  nodes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        role: { type: Type.STRING },
                      },
                    },
                  },
                  edges: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        from: { type: Type.STRING },
                        to: { type: Type.STRING },
                        label: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 11000)),
    ]);

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      reply?: string;
      keyInsight?: string;
      questionsToAskNext?: string[];
      citedSlugs?: string[];
      diagram?: ConversationMessage['diagram'];
    };

    const citedSet = new Set(parsed.citedSlugs ?? []);
    const matchedCited = refs.filter((r) => citedSet.has(r.slug));

    const messages: ConversationMessage[] = [
      {
        id: `msg-${Date.now()}-${archetype.id}`,
        speaker: archetype.id,
        speakerLabel: `${archetype.number} · ${archetype.historicalThinker.displayName} (${archetype.archetypeName})`,
        mode: params.mode,
        text: parsed.reply || 'Unable to parse model reply cleanly.',
        keyInsight: parsed.keyInsight,
        questionsToAskNext: parsed.questionsToAskNext?.slice(0, 3),
        diagram:
          parsed.diagram &&
          Array.isArray(parsed.diagram.nodes) &&
          parsed.diagram.nodes.length >= 2
            ? parsed.diagram
            : undefined,
        citedReferences: matchedCited.length > 0 ? matchedCited : refs.slice(0, 3),
        timestamp: now,
      },
    ];

    return {
      aiStatus: 'configured',
      modelUsed: 'gemini-4-hydrogen',
      topic: params.topic,
      messages,
      groundedReferences: refs,
    };
  } catch (err) {
    return {
      aiStatus: 'configured',
      modelUsed: 'gemini-4-hydrogen',
      topic: params.topic,
      groundedReferences: refs,
      errorMessage: formatGeminiInterruptionNotice(err),
      messages: [
        {
          id: `msg-${Date.now()}-fallback`,
          speaker: archetype.id,
          speakerLabel: `${archetype.number} · ${archetype.historicalThinker.displayName} (${archetype.archetypeName})`,
          mode: params.mode,
          text: buildArchiveGroundedBriefing(archetype, params.topic, params.mode, refs),
          keyInsight: `${archetype.historicalThinker.displayName} (${archetype.archetypeName}): ${archetype.signatureMethod}`,
          questionsToAskNext: archetype.signaturePrompts,
          citedReferences: refs,
          timestamp: now,
        },
      ],
    };
  }
}

export async function conveneRoyalCouncil(params: {
  topic: string;
  question: string;
  participantIds: ThinkerArchetypeId[];
  history: ConversationMessage[];
}): Promise<RoyalCouncilResponsePayload> {
  const chosenIds =
    params.participantIds.length > 0
      ? params.participantIds.slice(0, 8)
      : THINKER_ARCHETYPES.map((t) => t.id);

  const refs = retrievePlatformGrounding(
    `${params.topic} ${params.question}`,
    {
      knowledgeObjects: KNOWLEDGE_OBJECTS,
      quotes: VERIFIED_QUOTES,
      thinkerSeeds: GLOBAL_THINKERS_SEED,
      bookCatalog: BOOK_CATALOG,
    },
    [],
    6
  );

  const ai = getGemini();
  const now = new Date().toISOString();

  if (!ai) {
    return {
      aiStatus: 'unconfigured',
      modelUsed: null,
      configurationNotice:
        'Live 8-seat Gemini Council deliberation requires GEMINI_API_KEY on the server. Returning honest archive-grounded briefs per invited seat.',
      topic: params.topic,
      groundedReferences: refs,
      messages: chosenIds.map((id, idx) => {
        const arch = getArchetype(id);
        return {
          id: `msg-council-${Date.now()}-${idx}`,
          speaker: arch.id,
          speakerLabel: `${arch.number} · ${arch.historicalThinker.displayName} (${arch.archetypeName})`,
          text: buildArchiveGroundedBriefing(arch, params.topic, 'ask', refs.slice(0, 2)),
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        };
      }),
    };
  }

  try {
    const seatsSpec = chosenIds
      .map((id) => {
        const a = getArchetype(id);
        return `- ${a.id} (${a.number} ${a.historicalThinker.displayName}, ${a.historicalThinker.civilization} — ${a.archetypeName}: ${a.roleTitle}): ${a.reasoningStyle}`;
      })
      .join('\n');

    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Council Topic: "${params.topic}"
Sovereign's Question: "${params.question}"

Invited Thinker Seats (respond in authentic dialogue with one another, where later seats build on or challenge earlier ones):
${seatsSpec}

Prior Court Context:
${formatHistoryContext(params.history) || '(New council session)'}

Verified Eternal Philosophy Archive Records:
${formatGroundingContext(refs)}`,
        config: {
          systemInstruction:
            'Orchestrate a disciplined multi-thinker royal council inside Eternal Philosophy. Each seat must reflect its distinct reasoning personality, directly address the topic and each other cleanly, distinguish facts from arguments, and cite only provided archive slugs without inventing quotes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              turns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speakerId: { type: Type.STRING },
                    reply: { type: Type.STRING },
                    keyTakeaway: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 15000)),
    ]);

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      turns?: { speakerId?: string; reply?: string; keyTakeaway?: string }[];
    };

    const messages: ConversationMessage[] = (parsed.turns ?? [])
      .filter((t) => t.reply)
      .map((t, idx) => {
        const matched = THINKER_ARCHETYPES.find((a) => a.id === t.speakerId) ?? getArchetype(chosenIds[idx % chosenIds.length]);
        return {
          id: `msg-council-${Date.now()}-${idx}`,
          speaker: matched.id,
          speakerLabel: `${matched.number} · ${matched.historicalThinker.displayName} (${matched.archetypeName})`,
          text: t.reply ?? '',
          keyInsight: t.keyTakeaway,
          citedReferences: refs.slice(0, 3),
          timestamp: now,
        };
      });

    return {
      aiStatus: 'configured',
      modelUsed: 'gemini-4-hydrogen',
      topic: params.topic,
      messages,
      groundedReferences: refs,
    };
  } catch (err) {
    return {
      aiStatus: 'configured',
      modelUsed: 'gemini-4-hydrogen',
      topic: params.topic,
      groundedReferences: refs,
      errorMessage: formatGeminiInterruptionNotice(err),
      messages: chosenIds.map((id, idx) => {
        const arch = getArchetype(id);
        return {
          id: `msg-council-fallback-${Date.now()}-${idx}`,
          speaker: arch.id,
          speakerLabel: `${arch.number} · ${arch.historicalThinker.displayName} (${arch.archetypeName})`,
          text: buildArchiveGroundedBriefing(arch, params.topic, 'ask', refs.slice(0, 2)),
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        };
      }),
    };
  }
}

export async function runRoyalDebateRound(params: {
  topic: string;
  thinkerAId: ThinkerArchetypeId;
  thinkerBId: ThinkerArchetypeId;
  round: number;
  priorArguments: DebateArgument[];
  userInterrupt?: string;
}): Promise<{
  aiStatus: 'configured' | 'unconfigured';
  configurationNotice?: string;
  newArguments: DebateArgument[];
  groundedReferences: PlatformGroundReference[];
}> {
  const thinkerA = getArchetype(params.thinkerAId);
  const thinkerB = getArchetype(params.thinkerBId);
  const refs = retrievePlatformGrounding(
    params.topic,
    {
      knowledgeObjects: KNOWLEDGE_OBJECTS,
      quotes: VERIFIED_QUOTES,
      thinkerSeeds: GLOBAL_THINKERS_SEED,
      bookCatalog: BOOK_CATALOG,
    },
    [...thinkerA.linkedArchiveSlugs, ...thinkerB.linkedArchiveSlugs],
    5
  );

  const ai = getGemini();
  const now = new Date().toISOString();

  if (!ai) {
    return {
      aiStatus: 'unconfigured',
      configurationNotice:
        'Live multi-round debate synthesis requires GEMINI_API_KEY. Showing opposing archival rubrics for both seats instead.',
      groundedReferences: refs,
      newArguments: [
        {
          id: `arg-a-${Date.now()}`,
          round: params.round,
          speaker: thinkerA.id,
          speakerLabel: `${thinkerA.number} · ${thinkerA.historicalThinker.displayName} (${thinkerA.archetypeName})`,
          stance: params.round === 1 ? 'thesis' : 'rebuttal',
          claim: `${thinkerA.historicalThinker.displayName} (${thinkerA.archetypeName}) frames "${params.topic}" via ${thinkerA.roleTitle}.`,
          reasoning: `${thinkerA.signatureMethod} (Configure GEMINI_API_KEY to generate live adversarial rebuttal.)`,
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
        {
          id: `arg-b-${Date.now()}`,
          round: params.round,
          speaker: thinkerB.id,
          speakerLabel: `${thinkerB.number} · ${thinkerB.historicalThinker.displayName} (${thinkerB.archetypeName})`,
          stance: 'counter',
          claim: `${thinkerB.historicalThinker.displayName} (${thinkerB.archetypeName}) counters via ${thinkerB.roleTitle}.`,
          reasoning: `${thinkerB.signatureMethod} (Configure GEMINI_API_KEY to generate live counterargument.)`,
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
      ],
    };
  }

  try {
    const prior = params.priorArguments
      .map((a) => `Round ${a.round} [${a.speakerLabel} · ${a.stance}]: ${a.claim} — ${a.reasoning}`)
      .join('\n');

    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Debate Topic: "${params.topic}"
Round: ${params.round}
Debater A: ${thinkerA.historicalThinker.displayName} (${thinkerA.historicalThinker.civilization} · ${thinkerA.archetypeName}: ${thinkerA.reasoningStyle})
Debater B: ${thinkerB.historicalThinker.displayName} (${thinkerB.historicalThinker.civilization} · ${thinkerB.archetypeName}: ${thinkerB.reasoningStyle})
${params.userInterrupt ? `Sovereign Interrupt/Question: "${params.userInterrupt}"` : ''}

Prior Rounds:
${prior || '(Opening Round 1)'}

Verified Archive Context:
${formatGroundingContext(refs)}`,
        config: {
          systemInstruction:
            'Produce Round ' +
            params.round +
            ' of an intellectually rigorous philosophical/scientific debate between Debater A and Debater B. Never declare a winner—leave judgment strictly to the Sovereign user. Cite only real archive entries provided.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              argA: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
              },
              argB: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  reasoning: { type: Type.STRING },
                },
              },
            },
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 12000)),
    ]);

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      argA?: { claim?: string; reasoning?: string };
      argB?: { claim?: string; reasoning?: string };
    };

    return {
      aiStatus: 'configured',
      groundedReferences: refs,
      newArguments: [
        {
          id: `arg-a-${Date.now()}`,
          round: params.round,
          speaker: thinkerA.id,
          speakerLabel: `${thinkerA.number} · ${thinkerA.historicalThinker.displayName} (${thinkerA.archetypeName})`,
          stance: params.round === 1 ? 'thesis' : 'rebuttal',
          claim: parsed.argA?.claim || `${thinkerA.historicalThinker.displayName} opening position`,
          reasoning: parsed.argA?.reasoning || '',
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
        {
          id: `arg-b-${Date.now()}`,
          round: params.round,
          speaker: thinkerB.id,
          speakerLabel: `${thinkerB.number} · ${thinkerB.historicalThinker.displayName} (${thinkerB.archetypeName})`,
          stance: 'counter',
          claim: parsed.argB?.claim || `${thinkerB.historicalThinker.displayName} counterposition`,
          reasoning: parsed.argB?.reasoning || '',
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
      ],
    };
  } catch (err) {
    return {
      aiStatus: 'configured',
      configurationNotice: formatGeminiInterruptionNotice(err),
      groundedReferences: refs,
      newArguments: [
        {
          id: `arg-a-fallback-${Date.now()}`,
          round: params.round,
          speaker: thinkerA.id,
          speakerLabel: `${thinkerA.number} · ${thinkerA.historicalThinker.displayName} (${thinkerA.archetypeName})`,
          stance: params.round === 1 ? 'thesis' : 'rebuttal',
          claim: `${thinkerA.historicalThinker.displayName} (${thinkerA.archetypeName}) frames "${params.topic}" via ${thinkerA.roleTitle}.`,
          reasoning: thinkerA.signatureMethod,
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
        {
          id: `arg-b-fallback-${Date.now()}`,
          round: params.round,
          speaker: thinkerB.id,
          speakerLabel: `${thinkerB.number} · ${thinkerB.historicalThinker.displayName} (${thinkerB.archetypeName})`,
          stance: 'counter',
          claim: `${thinkerB.historicalThinker.displayName} (${thinkerB.archetypeName}) counters via ${thinkerB.roleTitle}.`,
          reasoning: thinkerB.signatureMethod,
          citedReferences: refs.slice(0, 2),
          timestamp: now,
        },
      ],
    };
  }
}

export async function evaluateRoyalGameInput(params: {
  gameType: 'defend_belief' | 'final_judgment';
  prompt: string;
  userInput: string;
}): Promise<{
  aiStatus: 'configured' | 'unconfigured';
  feedback: string;
  strengths: string[];
  blindSpots: string[];
  followUpQuestion: string;
}> {
  const ai = getGemini();
  if (!ai) {
    return {
      aiStatus: 'unconfigured',
      feedback:
        params.gameType === 'defend_belief'
          ? 'Live adaptive cross-examination by The Challenger, Investigator, and Questioner requires GEMINI_API_KEY. Use this self-check rubric in the meantime:'
          : 'Live verdict critique from The Synthesizer requires GEMINI_API_KEY. Review your judgment against these criteria:',
      strengths: [
        'Explicitly stated position with clear commitment',
        'Ready for counterexample testing',
      ],
      blindSpots: [
        'Test whether your claim relies on an unstated "ought" from an empirical "is"',
        'Check what primary source or observation would falsify or narrow your thesis',
      ],
      followUpQuestion:
        'What is the strongest possible objection an opponent could raise against your reasoning—and how would you answer it?',
    };
  }

  try {
    const sys =
      params.gameType === 'defend_belief'
        ? 'You are a panel of Seneca (07 The Challenger), Ibn Sina (05 The Investigator), and Zera Yacob (03 The Questioner). Respectfully evaluate the Sovereign’s defended belief: identify genuine logical/evidential strengths, point out remaining blind spots or unexamined assumptions, and pose one probing follow-up question.'
        : 'You are Seat 08 Dōgen (The Synthesizer). Evaluate the Sovereign’s Final Judgment on a complex multi-seat question. Highlight balanced strengths, unnoticed trade-offs across empirical/ethical/practical dimensions, and one refining question.';

    const res = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Scenario/Question: "${params.prompt}"\nSovereign's Defense/Verdict: "${params.userInput}"`,
        config: {
          systemInstruction: sys,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feedback: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              blindSpots: { type: Type.ARRAY, items: { type: Type.STRING } },
              followUpQuestion: { type: Type.STRING },
            },
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 9000)),
    ]);

    const parsed = JSON.parse((res.text ?? '{}').trim()) as {
      feedback?: string;
      strengths?: string[];
      blindSpots?: string[];
      followUpQuestion?: string;
    };

    return {
      aiStatus: 'configured',
      feedback: parsed.feedback || 'Evaluation completed.',
      strengths: parsed.strengths ?? [],
      blindSpots: parsed.blindSpots ?? [],
      followUpQuestion: parsed.followUpQuestion || '',
    };
  } catch (err) {
    return {
      aiStatus: 'configured',
      feedback: formatGeminiInterruptionNotice(err),
      strengths: [
        'Explicitly stated position with clear philosophical or empirical commitment',
      ],
      blindSpots: [
        'Test whether your thesis distinguishes historical interpretation from empirical verification',
      ],
      followUpQuestion:
        'What strongest counterexample or archival source could challenge your position?',
    };
  }
}

export type DebateHandle = Debate;
