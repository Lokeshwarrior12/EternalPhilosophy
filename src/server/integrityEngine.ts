import { GoogleGenAI, Type } from '@google/genai';
import { KNOWLEDGE_OBJECTS } from '../data/knowledgeObjects.ts';
import { SOURCES } from '../data/taxonomy.ts';
import { VERIFIED_QUOTES } from '../data/textsAndQuotes.ts';
import { buildDeterministicIntegrityAnalysis } from '../shared/universeUpgradeLogic.ts';
import type { IntegrityAnalysisResult } from '../shared/types.ts';

function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export async function analyzeWithIntegrityLab(query: string): Promise<IntegrityAnalysisResult> {
  const base = buildDeterministicIntegrityAnalysis(
    query,
    KNOWLEDGE_OBJECTS,
    SOURCES,
    VERIFIED_QUOTES
  );

  const ai = getGemini();
  if (!ai || base.matchedObjects.length === 0) {
    return base;
  }

  try {
    const context = base.claims
      .map(
        (c) =>
          `- [${c.epistemicLabel}] ${c.statement} (Sources: ${c.supportingSources.map((s) => `${s.title} ${s.locator}`).join('; ')})`
      )
      .join('\n');

    const res = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Question: "${query}"
Verified Evidence Claims:
${context}

Write:
1) baselineSummary: A concise 2-3 sentence typical ungrounded general summary showing how ordinary answers blur fact, theory, and interpretation.
2) groundedSummary: A crisp 2-3 sentence evidence-grounded synthesis strictly limited to the verified claims above, clearly distinguishing facts, scientific theories, philosophical arguments, and open hypotheses.`,
        config: {
          systemInstruction:
            'You are the Knowledge Integrity Lab auditor. Never invent claims or citations beyond the provided context.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              baselineSummary: { type: Type.STRING },
              groundedSummary: { type: Type.STRING },
            },
          },
        },
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 6000)),
    ]);

    const parsed = JSON.parse((res.text ?? '{}').trim()) as {
      baselineSummary?: string;
      groundedSummary?: string;
    };

    return {
      ...base,
      baselineSummary: parsed.baselineSummary || base.baselineSummary,
      groundedSummary: parsed.groundedSummary || base.groundedSummary,
      mode: 'gemini-verified',
    };
  } catch {
    return base;
  }
}
