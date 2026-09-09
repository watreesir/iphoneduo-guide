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
export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string
): Metadata {
  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: localPath(locale, path),
      languages: {
        en: localPath('en', path),
        'zh-CN': localPath('zh', path),
        'x-default': path,
      },
    },
    robots: { index: canIndex, follow: canIndex },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName,
      url: localPath(locale, path),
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
