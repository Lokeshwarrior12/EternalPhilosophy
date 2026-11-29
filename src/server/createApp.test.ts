import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApiApp } from './createApp.ts';

async function withTestServer(run: (baseUrl: string) => Promise<void>) {
  const { app } = createApiApp();
  const server = await new Promise<import('node:http').Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test('createApiApp serves all core /api/v1 endpoints with expected JSON payloads', async () => {
  await withTestServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as {
      status: string;
      objectsCount: number;
      storageMode: string;
      aiConfigured: boolean;
    };
    assert.equal(health.status, 'ok');
    assert.ok(health.objectsCount > 0);
    assert.ok(['upstash-kv', 'serverless-tmp', 'local-fs'].includes(health.storageMode));
    assert.equal(typeof health.aiConfigured, 'boolean');

    const objectsRes = await fetch(`${baseUrl}/api/v1/objects`);
    assert.equal(objectsRes.status, 200);
    const objects = (await objectsRes.json()) as { items: unknown[]; total: number };
    assert.ok(objects.total > 0);
    assert.ok(objects.items.length > 0);

    const taxRes = await fetch(`${baseUrl}/api/v1/meta/taxonomy`);
    assert.equal(taxRes.status, 200);
    const tax = (await taxRes.json()) as { domains: unknown[]; regions: unknown[]; libraries: unknown[] };
    assert.ok(tax.domains.length > 0);
    assert.ok(tax.regions.length > 0);

    const compareRes = await fetch(`${baseUrl}/api/v1/compare?ids=advaita-vedanta,dvaita-vedanta`);
    assert.equal(compareRes.status, 200);
    const compare = (await compareRes.json()) as { items: unknown[]; rows: unknown[] };
    assert.equal(compare.items.length, 2);
    assert.ok(compare.rows.length > 0);

    const profileRes = await fetch(`${baseUrl}/api/v1/encyclopedia/thinkers/plato`);
    assert.equal(profileRes.status, 200);
    const plato = (await profileRes.json()) as { seed: { slug: string } };
    assert.equal(plato.seed.slug, 'plato');

    const qRes = await fetch(`${baseUrl}/api/v1/questions/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'What is consciousness?' }),
    });
    assert.equal(qRes.status, 200);
    const qBody = (await qRes.json()) as { summary: string; perspectives: unknown[] };
    assert.ok(qBody.summary.length > 0);
    assert.ok(qBody.perspectives.length > 0);

    const integrityRes = await fetch(`${baseUrl}/api/v1/integrity/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'What is consciousness?' }),
    });
    assert.equal(integrityRes.status, 200);
    const integrity = (await integrityRes.json()) as { groundingScorePercent: number; claims: unknown[] };
    assert.ok(integrity.groundingScorePercent > 0);
    assert.ok(integrity.claims.length > 0);

    const valRes = await fetch(`${baseUrl}/api/v1/integrity/validation-report`);
    assert.equal(valRes.status, 200);
    const val = (await valRes.json()) as { summary: { totalEntitiesAudited: number } };
    assert.ok(val.summary.totalEntitiesAudited > 0);

    const royalRes = await fetch(`${baseUrl}/api/v1/royal-court/converse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        archetypeId: 'architect',
        topic: 'Consciousness',
        prompt: 'How do you examine consciousness?',
        mode: 'ask',
        history: [],
      }),
    });
    assert.equal(royalRes.status, 200);
    const royal = (await royalRes.json()) as {
      aiStatus: 'configured' | 'unconfigured';
      messages: { text: string }[];
    };
    assert.ok(['configured', 'unconfigured'].includes(royal.aiStatus));
    assert.ok(royal.messages.length > 0);
  });
});

test('createApiApp returns clean JSON 404 and sanitized 400 errors without HTML or stack traces', async () => {
  await withTestServer(async (baseUrl) => {
    const missingApi = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(missingApi.status, 404);
    assert.match(missingApi.headers.get('content-type') || '', /application\/json/);
    const missingJson = (await missingApi.json()) as { message: string };
    assert.ok(missingJson.message.length > 0);

    const missingThinker = await fetch(`${baseUrl}/api/v1/encyclopedia/thinkers/nonexistent-thinker-xyz`);
    assert.equal(missingThinker.status, 404);
    assert.match(missingThinker.headers.get('content-type') || '', /application\/json/);

    const badJsonRes = await fetch(`${baseUrl}/api/v1/questions/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid json',
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = (await badJsonRes.json()) as { code: string; message: string };
    assert.equal(badJsonBody.code, 'INVALID_JSON');
    assert.equal(badJsonBody.message, 'Invalid JSON request payload.');
  });
});
