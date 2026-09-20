import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { GuideAnalytics } from '@/components/guide/analytics';
import { Header } from '@/components/guide/header';
import { Footer } from '@/components/guide/footer';
import { guideSource } from '@/lib/guide/source';
import { JsonLd } from '@/components/guide/json-ld';
import { organizationJsonLd, websiteJsonLd } from '@/lib/guide/schema';
import { localPath, type Language } from '@/lib/guide/site';
import '@/styles/guide.css';
export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'zh' }];
}
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'en' && locale !== 'zh') notFound();
  setRequestLocale(locale);
  const items = guideSource
    .getPages(locale)
    .filter(
      (p) => !['about', 'privacy', 'editorial-policy'].includes(p.slugs[0])
    )
    .map((p) => ({
      title: p.data.title,
      summary: p.data.summary,
      url: localPath(locale, `/${p.slugs.join('/')}`),
    }));
  return (
    <html lang={locale === 'zh' ? 'zh-CN' : 'en'} data-scroll-behavior="smooth">
      <head>
        <GuideAnalytics />
      </head>
      <body>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd(locale === 'zh' ? 'zh' : 'en')} />
        <a className="skip-link" href="#main">
          {locale === 'zh' ? '跳到正文' : 'Skip to content'}
        </a>
        <Header locale={locale as Language} items={items} />
        {children}
        <Footer locale={locale as Language} />
      </body>
    </html>
  );
}
