import type { MetadataRoute } from 'next';
import { canIndex, siteUrl } from '@/lib/guide/site';
export default function robots(): MetadataRoute.Robots {
  return {
    rules: canIndex
      ? {
          userAgent: '*',
          allow: '/',
          // Heavy 3D binaries. Viewer HTML, JS, and CSS stay crawlable.
          disallow: ['/api/', '/experience/viewer/assets/'],
        }
      : { userAgent: '*', disallow: '/' },
    ...(canIndex && { sitemap: `${siteUrl}/sitemap.xml` }),
  };
}
