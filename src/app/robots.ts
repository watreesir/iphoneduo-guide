import type { MetadataRoute } from 'next';
import { canIndex, siteUrl } from '@/lib/guide/site';
export default function robots(): MetadataRoute.Robots {
  return {
    rules: canIndex
      ? {
          userAgent: '*',
          allow: '/',
          // Heavy 3D binaries. Viewer HTML, JS, and CSS stay crawlable.
          // RSC prefetch query strings are not documents; Google renders HTML.
          disallow: [
            '/api/',
            '/experience/viewer/assets/',
            '/*?_rsc=',
            '/*&_rsc=',
          ],
        }
      : { userAgent: '*', disallow: '/' },
    ...(canIndex && { sitemap: `${siteUrl}/sitemap.xml` }),
  };
}
