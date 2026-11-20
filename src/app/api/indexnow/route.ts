import sitemap from '@/app/sitemap';
import {
  authorizeIndexNow,
  indexNowKey,
  indexNowPayload,
  parseIndexNowBody,
  postIndexNow,
  selectIndexNowUrls,
} from '@/lib/indexnow';
import { siteUrl } from '@/lib/guide/site';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!indexNowKey() || !process.env.INDEXNOW_SECRET)
    return Response.json(
      { error: 'IndexNow is not configured.' },
      { status: 503 }
    );
  if (!authorizeIndexNow(request.headers.get('authorization')))
    return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const body = parseIndexNowBody(await request.text());
  if (body === 'invalid')
    return Response.json(
      { error: 'Expected a JSON object with an optional urls array.' },
      { status: 400 }
    );

  const selection = selectIndexNowUrls(
    sitemap().map((entry) => entry.url),
    body === 'empty' ? undefined : body.urls
  );
  if (selection.rejected.length > 0)
    return Response.json(
      {
        error: 'Every URL must already be listed in the sitemap.',
        rejected: selection.rejected.slice(0, 20),
      },
      { status: 400 }
    );
  if (selection.accepted.length === 0)
    return Response.json(
      { error: 'No indexable URLs to submit.' },
      { status: 400 }
    );

  const payload = indexNowPayload(selection.accepted, siteUrl);
  if (!payload)
    return Response.json(
      { error: 'IndexNow is not configured.' },
      { status: 503 }
    );

  try {
    const result = await postIndexNow(payload);
    const accepted = result.status === 200 || result.status === 202;
    return Response.json(
      {
        submitted: payload.urlList.length,
        indexNowStatus: result.status,
        ...(accepted ? {} : { detail: result.body.slice(0, 500) }),
      },
      { status: accepted ? 200 : 502 }
    );
  } catch {
    return Response.json(
      { error: 'IndexNow request failed.' },
      { status: 502 }
    );
  }
}
