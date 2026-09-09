import { Article, articleMetadata } from '@/components/guide/article';
import type { Language } from '@/lib/guide/site';
type Props = { params: Promise<{ locale: Language }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return articleMetadata(locale, 'events/2026-launch');
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <Article locale={locale} slug="events/2026-launch" />;
}
