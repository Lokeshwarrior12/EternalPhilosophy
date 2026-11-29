import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface StoragePathOptions {
  cwd?: string;
  tmpDir?: string;
  env?: Record<string, string | undefined>;
  isDirWritableFn?: (dir: string) => boolean;
}

export function isServerlessRuntime(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(
    env.VERCEL ||
      env.VERCEL_ENV ||
      env.AWS_LAMBDA_FUNCTION_NAME ||
      env.NOW_REGION ||
      env.LAMBDA_TASK_ROOT
  );
}

export function defaultIsDirWritable(dir: string): boolean {
  try {
    if (!fs.existsSync(dir)) {
      const parent = path.dirname(dir);
      fs.accessSync(parent, fs.constants.W_OK);
      return true;
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export function resolveSeedDataFile(
  filename: string,
  cwd: string = process.cwd()
): string {
  const candidates = [
    path.resolve(cwd, 'data', filename),
    path.resolve(cwd, '..', 'data', filename),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

export function resolveWritableCacheFile(
  filename: string,
  options: StoragePathOptions = {}
): string {
  const cwd = options.cwd ?? process.cwd();
  const tmpDir = options.tmpDir ?? os.tmpdir();
  const env = options.env ?? process.env;
  const checkWritable = options.isDirWritableFn ?? defaultIsDirWritable;

  const localDataDir = path.resolve(cwd, 'data');
  if (!isServerlessRuntime(env) && checkWritable(localDataDir)) {
    return path.join(localDataDir, filename);
  }

  return path.join(tmpDir, 'eternal-philosophy-data', filename);
}

export function readSeededJson<T>(
  seedPath: string,
  writablePath: string
): T | null {
  const pathsToTry =
    writablePath === seedPath ? [seedPath] : [writablePath, seedPath];

  for (const candidate of pathsToTry) {
    try {
      if (!fs.existsSync(candidate)) continue;
      const raw = fs.readFileSync(candidate, 'utf-8');
      return JSON.parse(raw) as T;
    } catch {
      // try next path or return null
    }
  }
  return null;
}

export function safeWriteJson(targetPath: string, data: unknown): boolean {
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch {
    return false;
  }
}
