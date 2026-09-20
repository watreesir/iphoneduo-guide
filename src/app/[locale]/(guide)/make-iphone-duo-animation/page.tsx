import { Article, articleMetadata } from '@/components/guide/article';
import type { Language } from '@/lib/guide/site';
type Props = { params: Promise<{ locale: Language }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return articleMetadata(locale, 'make-iphone-duo-animation');
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <Article locale={locale} slug="make-iphone-duo-animation" />;
}
