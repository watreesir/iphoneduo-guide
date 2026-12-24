import { isAllowedOrigin, responseHeaders } from '@/lib/experience/cors';
import { readAsset, readClip } from '@/lib/experience/read-website';
export { preflight as OPTIONS } from '@/lib/experience/cors';
export const runtime = 'nodejs';
export const maxDuration = 30;
// Types a screen capture can embed. Anything else stays a blank frame.
const TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
];
export async function POST(request: Request) {
  if (!isAllowedOrigin(request))
    return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  try {
    const body = await request.text();
    if (body.length > 4096) throw new Error('Request too large.');
    const { url: value, clip } = JSON.parse(body);
    if (typeof value !== 'string' || value.length > 2000)
      throw new Error('Enter a file URL.');
    const target = new URL(value);
    const { body: file, type } = clip
      ? await readClip(target, clip === 'whole')
      : await readAsset(target);
    if (!TYPES.includes(type)) throw new Error('This file cannot be shown.');
    return Response.json(
      { dataUrl: `data:${type};base64,${file.toString('base64')}` },
      { headers: responseHeaders(request) }
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : 'Unable to read this file.',
      },
      { status: 400, headers: responseHeaders(request) }
    );
  }
}
