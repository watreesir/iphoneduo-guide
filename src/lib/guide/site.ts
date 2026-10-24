import { availableLanguages } from './availability';
import type { Metadata } from 'next';
import { languageInfo, isLanguage } from './locales/config';
export type { Language } from './locales/config';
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
  const prefix = locale === 'en' ? '' : `/${locale}`;
  return `${prefix}${path === '/' ? (prefix ? '' : '/') : path}`;
}

// Next metadata prints the site root as origin with no trailing slash.
// `new URL('/').href` keeps the slash, so sitemap loc and alternates use this.
export function absolutePageUrl(path: string) {
  const url = new URL(path, siteUrl);
  if (url.pathname === '/' && url.searchParams.size === 0) return url.origin;
  return url.href;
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
        ...Object.fromEntries(
          availableLanguages(path).map((language) => [
            languageInfo[language].tag,
            localPath(language, path),
          ])
        ),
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
      locale: languageInfo[isLanguage(locale) ? locale : 'en'].og,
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
