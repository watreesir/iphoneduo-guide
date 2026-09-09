import { Home } from '@/components/guide/home';
import { pageMetadata, type Language } from '@/lib/guide/site';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(
    locale,
    '/',
    locale === 'zh'
      ? 'iPhone Duo：价格、上市时间、规格与购买指南'
      : 'iPhone Duo Guide — Price, Release Date, Specs & Buying Advice',
    locale === 'zh'
      ? '苹果首款折叠屏 iPhone 的独立指南。查阅名称、价格、上市时间与参数，区分已公布信息和报道。'
      : 'An independent guide to Apple’s first foldable iPhone. Explore the name, reported price, release date, specifications and buying questions.'
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ locale: Language }>;
}) {
  const { locale } = await params;
  return <Home locale={locale} />;
}
