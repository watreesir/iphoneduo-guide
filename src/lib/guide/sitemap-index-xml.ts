function xmlEscape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function renderSitemapIndex(locations: string[], lastModified?: string) {
  const body = locations
    .map((location) => {
      const lastmod = lastModified
        ? `\n    <lastmod>${xmlEscape(lastModified)}</lastmod>`
        : '';
      return `  <sitemap>\n    <loc>${xmlEscape(location)}</loc>${lastmod}\n  </sitemap>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>
`;
}
