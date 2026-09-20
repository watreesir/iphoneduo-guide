import type { MetadataRoute } from 'next';
import { guideSource, newsSource } from '@/lib/guide/source';
import { canIndex, absoluteUrl } from '@/lib/guide/site';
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
      url: absoluteUrl(locale, path),
      lastModified:
        (path.startsWith('/news/')
          ? newsSource.getPage(path.slice(6).split('/'), locale)?.data
          : guideSource.getPage(path.slice(1).split('/'), locale)?.data
        )?.reviewedAt || reviewedAt,
      alternates: {
        languages: {
          en: absoluteUrl('en', path),
          'zh-CN': absoluteUrl('zh', path),
        },
      },
    }))
  );
}
