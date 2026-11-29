import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVercelApiUrl } from './vercelRequest.ts';

test('normalizeVercelApiUrl preserves direct /api/v1/* URLs', () => {
  assert.equal(normalizeVercelApiUrl('/api/v1/health'), '/api/v1/health');
  assert.equal(
    normalizeVercelApiUrl('/api/v1/objects?domain=philosophy&q=atman'),
    '/api/v1/objects?domain=philosophy&q=atman'
  );
});

test('normalizeVercelApiUrl reconstructs /api/v1/* from Vercel __path rewrite parameter', () => {
  assert.equal(
    normalizeVercelApiUrl('/api/index?__path=v1/health', { __path: 'v1/health' }),
    '/api/v1/health'
  );
  assert.equal(
    normalizeVercelApiUrl('/api/index?__path=v1/compare&ids=plato,aristotle', {
      __path: 'v1/compare',
      ids: 'plato,aristotle',
    }),
    '/api/v1/compare?ids=plato%2Caristotle'
  );
});

test('normalizeVercelApiUrl handles array __path segments and avoids double /api prefixes', () => {
  assert.equal(
    normalizeVercelApiUrl('/api/index', { __path: ['v1', 'encyclopedia', 'thinkers', 'plato'] }),
    '/api/v1/encyclopedia/thinkers/plato'
  );
  assert.equal(
    normalizeVercelApiUrl('/api/index?__path=api/v1/quotes&confidence=verified', {
      __path: 'api/v1/quotes',
      confidence: 'verified',
    }),
    '/api/v1/quotes?confidence=verified'
  );
  assert.equal(normalizeVercelApiUrl('/api?__path=/', { __path: '/' }), '/api');
});
