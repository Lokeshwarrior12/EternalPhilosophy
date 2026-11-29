import type { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

function redactSecrets(message: string): string {
  const secrets = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_CSE_API_KEY,
    process.env.KV_REST_API_TOKEN,
    process.env.UPSTASH_REDIS_REST_TOKEN,
  ].filter((value): value is string => Boolean(value));

  let safe = message;
  for (const secret of secrets) {
    safe = safe.split(secret).join('[REDACTED]');
  }
  return safe
    .replace(/([?&](?:key|api_key|token)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9._~+\/-]+/gi, '$1[REDACTED]')
    .slice(0, 500);
}

export function logGeminiFailure(context: string, error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? 'Unknown Gemini error');
  const safe = redactSecrets(raw);
  console.error(`[Gemini] ${context}: ${safe}`);
  return safe;
}

export async function testGeminiConnection(ai: GoogleGenAI): Promise<{
  status: 'passed' | 'failed';
  reason?: string;
}> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: 'Reply with OK.',
        config: {
          maxOutputTokens: 4,
          thinkingConfig: { thinkingLevel: 'low' },
        },
      }),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Gemini health check timed out')), 5000);
      }),
    ]);
    return { status: 'passed' };
  } catch (error) {
    return { status: 'failed', reason: logGeminiFailure('health check', error) };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
