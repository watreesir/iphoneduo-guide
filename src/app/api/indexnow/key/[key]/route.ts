import { indexNowKey, isIndexNowKey } from '@/lib/indexnow';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function plain(body: string, status: number, cache: string) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  const expected = indexNowKey();
  if (!expected || !isIndexNowKey(key) || key !== expected)
    return plain('Not found', 404, 'no-store');
  return plain(expected, 200, 'public, max-age=3600');
}
