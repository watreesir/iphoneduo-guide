function escapeAttribute(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

export function previewHtml(html: string, pageUrl: URL) {
  const cleaned = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[\s\S]*?<\/object>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '')
    .replace(/<meta[^>]*http-equiv[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
  const href = escapeAttribute(new URL('.', pageUrl).href);
  const base =
    `<base href="${href}"><meta charset="utf-8">` +
    '<meta name="viewport" content="width=1440">' +
    '<style>html,body{margin:0;background:#fff;min-height:100%;}</style>';
  if (/<head\b[^>]*>/i.test(cleaned))
    return cleaned.replace(/<head\b[^>]*>/i, (open) => `${open}${base}`);
  if (/<html\b/i.test(cleaned))
    return cleaned.replace(
      /<html\b[^>]*>/i,
      (open) => `${open}<head>${base}</head>`
    );
  return `<!doctype html><html><head>${base}</head><body>${cleaned}</body></html>`;
}
