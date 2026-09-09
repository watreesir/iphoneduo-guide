import type { MetadataRoute } from 'next';
import { canIndex, siteUrl } from '@/lib/guide/site';
export default function robots(): MetadataRoute.Robots {
  return {
    rules: canIndex
      ? { userAgent: '*', allow: '/', disallow: ['/api/'] }
      : { userAgent: '*', disallow: '/' },
    ...(canIndex && { sitemap: `${siteUrl}/sitemap.xml` }),
  };
}
