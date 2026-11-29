import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from '../src/server/createApp.ts';
import { normalizeVercelApiUrl } from '../src/server/vercelRequest.ts';

const { app } = createApiApp();

type VercelRequest = IncomingMessage & {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

export default function handler(req: VercelRequest, res: ServerResponse) {
  req.url = normalizeVercelApiUrl(req.url, req.query);
  return app(req as unknown as Parameters<typeof app>[0], res as unknown as Parameters<typeof app>[1]);
}
