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
      ? 'iPhone Duo 独立指南：价格、上市时间、规格与 3D 模拟器'
      : 'iPhone Duo Guide: Prices, Release Date, Specs & 3D Simulator',
    locale === 'zh'
      ? '独立指南，不与内页抢同一主词。查港版/国行售价、10 月预购与开售，或打开 3D 模拟体验。'
      : 'An independent hub for iPhone Duo. Compare Hong Kong, China, US and UK prices, check the October schedule, or open the 3D simulator.'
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
