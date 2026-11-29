export function normalizeVercelApiUrl(
  rawUrl: string | undefined,
  query?: Record<string, string | string[] | undefined>
): string {
  const inputUrl = rawUrl || '/api';
  const parsed = new URL(inputUrl, 'http://localhost');

  let pathParam = parsed.searchParams.get('__path');
  if (!pathParam && query && query.__path !== undefined) {
    pathParam = Array.isArray(query.__path) ? query.__path.join('/') : query.__path;
  }

  if (pathParam !== null) {
    const stripped = pathParam.replace(/^\/+/, '');
    const normalizedPath = stripped.startsWith('api/')
      ? `/${stripped}`
      : stripped === 'api'
      ? '/api'
      : stripped
      ? `/api/${stripped}`
      : '/api';

    const outParams = new URLSearchParams(parsed.searchParams);
    outParams.delete('__path');

    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (k === '__path' || v === undefined) continue;
        if (!outParams.has(k)) {
          if (Array.isArray(v)) {
            for (const item of v) outParams.append(k, item);
          } else {
            outParams.set(k, v);
          }
        }
      }
    }

    const qs = outParams.toString();
    return qs ? `${normalizedPath}?${qs}` : normalizedPath;
  }

  let pathname = parsed.pathname || '/api';
  if (!pathname.startsWith('/api')) {
    pathname = `/api${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  }
  const qs = parsed.searchParams.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
