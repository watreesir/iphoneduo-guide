import { isPageAvailable } from '@/lib/guide/availability';
import { getText } from '@/lib/guide/locales/server';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { GuideAnalytics } from '@/components/guide/analytics';
import { Header } from '@/components/guide/header';
import { Footer } from '@/components/guide/footer';
import { guideSource } from '@/lib/guide/source';
import { localPath, type Language } from '@/lib/guide/site';
import { siteGraphJsonLd } from '@/lib/guide/json-ld';
import { JsonLd } from '@/components/guide/json-ld';
import '@/styles/guide.css';
import {
  languages,
  languageInfo,
  isLanguage,
} from '@/lib/guide/locales/config';
import { getDictionary } from '@/lib/guide/locales/server';
import { LanguageProvider } from '@/lib/guide/locales/provider';
export function generateStaticParams() {
  return languages.map((locale) => ({ locale }));
}
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = getText(locale);

  if (!isLanguage(locale)) notFound();
  setRequestLocale(locale);
  const items = guideSource
    .getPages(locale)
    .filter(
      (p) =>
        isPageAvailable(`/${p.slugs.join('/')}`, locale) &&
        !['about', 'privacy', 'editorial-policy'].includes(p.slugs[0])
    )
    .map((p) => ({
      title: p.data.title,
      summary: p.data.summary,
      url: localPath(locale, `/${p.slugs.join('/')}`),
    }));
  items.push({
    title:
      locale === 'zh'
        ? 'iPhone Duo 3D 在线体验'
        : t('iPhone Duo 3D Experience'),
    summary:
      locale === 'zh'
        ? '旋转、开合、切换光线，在原创模拟场景中探索折叠形态与示例应用。'
        : t(
            'Rotate, fold and change the light. Explore the folding form and sample apps in an independent interactive reconstruction.'
          ),
    url: localPath(locale, '/experience'),
  });
  return (
    <html lang={languageInfo[locale].tag} data-scroll-behavior="smooth">
      <head>
        <GuideAnalytics />
        <JsonLd data={siteGraphJsonLd(locale)} />
      </head>
      <body>
        <LanguageProvider messages={getDictionary(locale)}>
          <a className="skip-link" href="#main">
            {locale === 'zh' ? '跳到正文' : t('Skip to content')}
          </a>
          <Header locale={locale as Language} items={items} />
          {children}
          <Footer locale={locale as Language} />
        </LanguageProvider>
      </body>
    </html>
  );
}
