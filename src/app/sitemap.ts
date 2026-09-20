import { availableLanguages } from '@/lib/guide/availability';
import type { MetadataRoute } from 'next';
import { guideSource, newsSource } from '@/lib/guide/source';
import { canIndex, localPath, siteUrl } from '@/lib/guide/site';
import { pricesReviewedAt, reviewedAt } from '@/lib/guide/product';
import { languageInfo } from '@/lib/guide/locales/config';
// Actual editorial changes, not a build-time freshness timestamp.
const pageUpdatedAt: Record<string, string> = {
  '/': pricesReviewedAt,
  '/experience': '2026-09-13T07:09:00Z',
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
  return paths.flatMap((path) =>
    availableLanguages(path).map((locale) => ({
      url: new URL(localPath(locale, path), siteUrl).href,
      lastModified:
        (path === '/experience' && locale === 'en'
          ? '2026-09-16T08:00:00Z'
          : pageUpdatedAt[path]) ||
        (path.startsWith('/news/')
          ? newsSource.getPage(path.slice(6).split('/'), locale)?.data
          : guideSource.getPage(path.slice(1).split('/'), locale)?.data
        )?.reviewedAt ||
        reviewedAt,
      alternates: {
        languages: Object.fromEntries([
          ...availableLanguages(path).map((language) => [
            languageInfo[language].tag,
            new URL(localPath(language, path), siteUrl).href,
          ]),
          ['x-default', new URL(path, siteUrl).href],
        ]),
      },
    }))
  );
}
