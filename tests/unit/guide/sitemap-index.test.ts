import { renderSitemapIndex } from '@/lib/guide/sitemap-index-xml';
import { describe, expect, test } from 'vitest';

describe('sitemap index', () => {
  test('lists the urlset and escapes locations', () => {
    const xml = renderSitemapIndex(
      ['https://iphoneduo.io/sitemap.xml'],
      '2026-09-22T05:30:00.000Z'
    );
    expect(xml).toContain(
      '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    );
    expect(xml).toContain('<loc>https://iphoneduo.io/sitemap.xml</loc>');
    expect(xml).toContain('<lastmod>2026-09-22T05:30:00.000Z</lastmod>');
    expect(renderSitemapIndex(['https://example.com/a&b.xml'])).toContain(
      '<loc>https://example.com/a&amp;b.xml</loc>'
    );
  });
});
