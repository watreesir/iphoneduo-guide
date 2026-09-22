import { notFound } from 'next/navigation';
import { Home } from '@/components/guide/home';
import { getText } from '@/lib/guide/locales/server';
import { isLanguage } from '@/lib/guide/locales/config';
import { pageMetadata } from '@/lib/guide/site';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLanguage(locale)) notFound();
  const t = getText(locale);

  return pageMetadata(
    locale,
    '/',
    locale === 'zh'
      ? 'iPhone Duo：各地价格、上市时间与 3D 在线体验'
      : t('iPhone Duo: Prices, Release Date & Interactive 3D Demo'),
    locale === 'zh'
      ? '查看 iPhone Duo 国行、香港、美国与英国各容量价格，了解预购时间、地区购买条件与规格，并试用本站独立制作的 3D 互动体验。'
      : t(
          'Compare iPhone Duo prices in Hong Kong, China, the US and UK. Check preorder dates, explore specs and try our independent interactive 3D demo.'
        )
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Dotted probes such as /sitemap_index.xml skip locale middleware and
  // match this page. notFound() must happen before Home renders; a throw
  // there becomes HTTP 500 in production.
  if (!isLanguage(locale)) notFound();
  return <Home locale={locale} />;
}
