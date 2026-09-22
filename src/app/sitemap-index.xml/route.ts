import { sitemapIndexResponse } from '@/lib/guide/sitemap-index';

// Crawlers probe this alias. robots.txt keeps advertising /sitemap.xml,
// which Google already reads. This index points at that same urlset.
export function GET() {
  return sitemapIndexResponse();
}
