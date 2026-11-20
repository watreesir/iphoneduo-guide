import sitemap from '@/app/sitemap';
import type { MetadataRoute } from 'next';
import { renderSitemapIndex } from '@/lib/guide/sitemap-index-xml';
import { siteUrl } from '@/lib/guide/site';

function latestModified(entries: MetadataRoute.Sitemap) {
  let latest = Number.NEGATIVE_INFINITY;
  for (const entry of entries) {
    if (!entry.lastModified) continue;
    const time = new Date(entry.lastModified).getTime();
    if (Number.isFinite(time) && time > latest) latest = time;
  }
  return Number.isFinite(latest) ? new Date(latest).toISOString() : undefined;
}

export function sitemapIndexXml() {
  const entries = sitemap();
  const origin = siteUrl.replace(/\/$/, '');
  return renderSitemapIndex([`${origin}/sitemap.xml`], latestModified(entries));
}

export function sitemapIndexResponse() {
  return new Response(sitemapIndexXml(), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
