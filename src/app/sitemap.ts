import type { MetadataRoute } from 'next';
import { guideSource, newsSource } from '@/lib/guide/source';
import { canIndex, localPath, siteUrl } from '@/lib/guide/site';
import { reviewedAt } from '@/lib/guide/product';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!canIndex) return [];
  const paths = [
    '/',
    '/news',
    ...guideSource.getPages('en').map((p) => `/${p.slugs.join('/')}`),
    ...newsSource.getPages('en').map((p) => `/news/${p.slugs.join('/')}`),
  ];
  return paths.flatMap((path) =>
    ['en', 'zh'].map((locale) => ({
      url: new URL(localPath(locale, path), siteUrl).href,
      lastModified:
        (path.startsWith('/news/')
          ? newsSource.getPage(path.slice(6).split('/'), locale)?.data
          : guideSource.getPage(path.slice(1).split('/'), locale)?.data
        )?.reviewedAt || reviewedAt,
      alternates: {
        languages: {
          en: new URL(localPath('en', path), siteUrl).href,
          'zh-CN': new URL(localPath('zh', path), siteUrl).href,
        },
      },
    }))
  );
}
