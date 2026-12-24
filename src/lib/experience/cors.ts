import { siteUrl } from '@/lib/guide/site';

// The public site may be served by another host than this API.
const allowed = new Set([siteUrl]);

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return (
    !origin || origin === new URL(request.url).origin || allowed.has(origin)
  );
}

export function responseHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin');
  return {
    'Cache-Control': 'no-store',
    Vary: 'Origin',
    ...(origin && allowed.has(origin)
      ? { 'Access-Control-Allow-Origin': origin }
      : {}),
  };
}

export function preflight(request: Request) {
  return new Response(null, {
    status: isAllowedOrigin(request) ? 204 : 403,
    headers: {
      ...responseHeaders(request),
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}
