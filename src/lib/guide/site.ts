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
export function pageUrl(locale: string, path = '/') {
  const origin = siteUrl.replace(/\/$/, '');
  const relative = localPath(locale, path);
  return relative === '/' ? origin : `${origin}${relative}`;
}
export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string
): Metadata {
  const canonical = pageUrl(locale, path);
  return {
    title,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(
          availableLanguages(path).map((language) => [
            languageInfo[language].tag,
            pageUrl(language, path),
          ])
        ),
        'x-default': pageUrl('en', path),
      },
    },
    robots: { index: canIndex, follow: canIndex },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName,
      url: canonical,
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
