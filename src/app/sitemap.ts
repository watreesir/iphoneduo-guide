import { availableLanguages, sitemapLanguages } from '@/lib/guide/availability';
import type { MetadataRoute } from 'next';
import { guideSource, newsSource } from '@/lib/guide/source';
import { absolutePageUrl, canIndex, localPath } from '@/lib/guide/site';
import { reviewedAt } from '@/lib/guide/product';
import { languageInfo } from '@/lib/guide/locales/config';
// Actual editorial changes, not a build-time freshness timestamp.
const pageUpdatedAt: Record<string, string> = {
  '/': '2026-11-29T02:12:00Z',
  '/experience': '2026-09-22T05:30:00Z',
  '/privacy': '2026-09-22T05:30:00Z',
};
export default function sitemap(): MetadataRoute.Sitemap {
  if (!canIndex) return [];
  const paths = [
    '/',
    '/news',
    '/experience',
    ...guideSource.getPages('en').map((p) => `/${p.slugs.join('/')}`),
    ...newsSource.getPages('en').map((p) => `/news/${p.slugs.join('/')}`),
  ];
  // English pages, plus ja/es/zh for /experience and /price only.
  // xhtml:link alternates stay on the full language set so they match HTML.
  return paths.flatMap((path) =>
    sitemapLanguages(path).map((locale) => ({
      url: absolutePageUrl(localPath(locale, path)),
      lastModified:
        pageUpdatedAt[path] ||
        (path.startsWith('/news/')
          ? newsSource.getPage(path.slice(6).split('/'), locale)?.data
          : guideSource.getPage(path.slice(1).split('/'), locale)?.data
        )?.reviewedAt ||
        reviewedAt,
      alternates: {
        languages: Object.fromEntries([
          ...availableLanguages(path).map((language) => [
            languageInfo[language].tag,
            absolutePageUrl(localPath(language, path)),
          ]),
          ['x-default', absolutePageUrl(path)],
        ]),
      },
    }))
  );
}
