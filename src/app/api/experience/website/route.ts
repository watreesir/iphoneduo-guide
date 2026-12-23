import { isAllowedOrigin, responseHeaders } from '@/lib/experience/cors';
import { previewHtml } from '@/lib/experience/website-html';
import { readWebsite } from '@/lib/experience/read-website';
export { preflight as OPTIONS } from '@/lib/experience/cors';
export const runtime = 'nodejs';
export const maxDuration = 30;
function plain(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') || 0) > 4096)
    return Response.json({ error: 'Request too large.' }, { status: 413 });
  if (!isAllowedOrigin(request))
    return Response.json({ error: 'Invalid origin.' }, { status: 403 });
  try {
    const reader = request.body?.getReader();
    const parts: Uint8Array[] = [];
    let length = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.length;
        if (length > 4096) {
          await reader.cancel();
          throw new Error('Request too large.');
        }
        parts.push(value);
      }
    }
    const body = Buffer.concat(parts).toString('utf8');
    if (body.length > 4096) throw new Error('Request too large.');
    const { url: value } = JSON.parse(body);
    if (typeof value !== 'string' || value.length > 2000)
      throw new Error('Enter a website URL.');
    const url = new URL(value);
    const raw = await readWebsite(url);
    const html = previewHtml(raw, url);
    const textSource = raw.replace(
      /<(script|style|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1>/gi,
      ''
    );
    const title = plain(
      textSource.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || url.hostname
    ).slice(0, 100);
    if (/security checkpoint|just a moment|access denied/i.test(title))
      throw new Error(
        'The website requires browser verification. Upload screenshots instead.'
      );
    const sections = [
      ...textSource.matchAll(
        /<h[12]\b[^>]*>([\s\S]*?)<\/h[12]>([\s\S]*?)(?=<h[12]\b|$)/gi
      ),
    ]
      .map((match) => ({
        title: plain(match[1]).slice(0, 100),
        text: plain(match[2]).slice(0, 240),
      }))
      .filter((s) => s.title)
      .slice(0, 5);
    if (!sections.length && !plain(textSource).slice(0, 20))
      throw new Error(
        'No readable sections found. Upload screenshots of this page.'
      );
    return Response.json(
      { title, hostname: url.hostname, sections, html },
      { headers: responseHeaders(request) }
    );
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unable to read this webpage.',
      },
      { status: 400, headers: responseHeaders(request) }
    );
  }
}
