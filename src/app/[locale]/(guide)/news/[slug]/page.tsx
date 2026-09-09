import { Article, articleMetadata } from '@/components/guide/article';
import { newsSource } from '@/lib/guide/source';
import type { Language } from '@/lib/guide/site';
type Props = { params: Promise<{ locale: Language; slug: string }> };
export function generateStaticParams() {
  return newsSource.getPages('en').map((p) => ({ slug: p.slugs[0] }));
}
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  return articleMetadata(locale, slug, true);
}
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  return <Article locale={locale} slug={slug} isNews />;
}
