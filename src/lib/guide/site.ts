import type { Metadata } from 'next';
export type Language = 'en' | 'zh';
export const siteName = 'iPhone Duo Guide';
const configuredUrl = process.env.NEXT_PUBLIC_BASE_URL;
export const siteUrl = configuredUrl || 'https://iphoneduo.io';
export const canIndex = Boolean(
  process.env.VERCEL_ENV === 'production' &&
    configuredUrl &&
    /^https:\/\//.test(configuredUrl) &&
    !/localhost|127\.0\.0\.1|\.vercel\.app/.test(configuredUrl)
);
export function localPath(locale: string, path = '/') {
  return `${locale === 'zh' ? '/zh' : ''}${path === '/' ? (locale === 'zh' ? '' : '/') : path}`;
}
export function absoluteUrl(locale: string, path = '/') {
  const resolved = localPath(locale, path) || '/';
  const url = new URL(resolved, siteUrl);
  if (url.pathname !== '/') {
    url.pathname = url.pathname.replace(/\/$/, '');
  }
  const href = url.href;
  return href === `${siteUrl}/` ? siteUrl : href.replace(/\/$/, '');
}
export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string
): Metadata {
  const canonical = absoluteUrl(locale, path);
  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical,
      languages: {
        en: absoluteUrl('en', path),
        'zh-CN': absoluteUrl('zh', path),
        'x-default': absoluteUrl('en', path),
      },
    },
    robots: { index: canIndex, follow: canIndex },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName,
      url: canonical,
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      images: ['/opengraph-image'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/opengraph-image'],
    },
  };
}
