import { Article } from '@/components/guide/article';
import { isPageAvailable } from '@/lib/guide/availability';
import { getText } from '@/lib/guide/locales/server';
import { priceSeoTitle } from '@/lib/guide/money';
import { guideSource } from '@/lib/guide/source';
import { pageMetadata, type Language } from '@/lib/guide/site';
import { notFound } from 'next/navigation';
type Props = { params: Promise<{ locale: Language }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const page = guideSource.getPage(['price'], locale);
  if (!page || !isPageAvailable('/price', locale)) notFound();
  return pageMetadata(
    locale,
    '/price',
    priceSeoTitle(locale, getText(locale)),
    page.data.summary
  );
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <Article locale={locale} slug="price" />;
}
