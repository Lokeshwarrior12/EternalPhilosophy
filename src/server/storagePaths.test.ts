import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  isServerlessRuntime,
  readSeededJson,
  resolveSeedDataFile,
  resolveWritableCacheFile,
  safeWriteJson,
} from './storagePaths.ts';

test('isServerlessRuntime detects VERCEL and AWS Lambda environment flags', () => {
  assert.equal(isServerlessRuntime({} as NodeJS.ProcessEnv), false);
  assert.equal(isServerlessRuntime({ VERCEL: '1' } as NodeJS.ProcessEnv), true);
  assert.equal(isServerlessRuntime({ VERCEL_ENV: 'production' } as NodeJS.ProcessEnv), true);
  assert.equal(isServerlessRuntime({ AWS_LAMBDA_FUNCTION_NAME: 'api' } as NodeJS.ProcessEnv), true);
});

test('resolveWritableCacheFile uses /tmp cache directory when serverless or unwritable', () => {
  const serverlessTarget = resolveWritableCacheFile('runtime-store.json', {
    env: { VERCEL: '1' } as NodeJS.ProcessEnv,
    tmpDir: '/tmp',
    isDirWritableFn: () => true,
  });
  assert.equal(serverlessTarget, path.join('/tmp', 'eternal-philosophy-data', 'runtime-store.json'));

  const readOnlyTarget = resolveWritableCacheFile('thinkers-cache.json', {
    env: {} as NodeJS.ProcessEnv,
    tmpDir: '/tmp',
    isDirWritableFn: () => false,
  });
  assert.equal(readOnlyTarget, path.join('/tmp', 'eternal-philosophy-data', 'thinkers-cache.json'));
});

test('resolveWritableCacheFile keeps project data directory when local and writable', () => {
  const localTarget = resolveWritableCacheFile('media-cache.json', {
    env: {} as NodeJS.ProcessEnv,
    isDirWritableFn: () => true,
  });
  assert.equal(localTarget, resolveSeedDataFile('media-cache.json'));
});

test('readSeededJson falls back to bundled seed file when writable cache file is missing', () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-storage-test-'));
  try {
    const seedPath = path.join(tempRoot, 'seed.json');
    const cachePath = path.join(tempRoot, 'writable', 'cache.json');
    fs.writeFileSync(seedPath, JSON.stringify({ seeded: true, count: 42 }), 'utf8');

    const loaded = readSeededJson<{ seeded: boolean; count: number }>(seedPath, cachePath);
    assert.deepEqual(loaded, { seeded: true, count: 42 });

    // Writing to the writable cache path succeeds and takes precedence on subsequent reads
    const ok = safeWriteJson(cachePath, { seeded: false, count: 99 });
    assert.equal(ok, true);
    const updated = readSeededJson<{ seeded: boolean; count: number }>(seedPath, cachePath);
    assert.deepEqual(updated, { seeded: false, count: 99 });
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('safeWriteJson never throws when target path is invalid or read-only', () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-readonly-test-'));
  try {
    // Point a file path through an existing regular file so mkdirSync fails gracefully
    const blockingFile = path.join(tempRoot, 'not-a-directory');
    fs.writeFileSync(blockingFile, 'locked', 'utf8');
    const impossibleTarget = path.join(blockingFile, 'nested.json');

    const ok = safeWriteJson(impossibleTarget, { test: 1 });
    assert.equal(ok, false);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});
