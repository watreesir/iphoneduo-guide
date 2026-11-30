import { Article, articleMetadata } from '@/components/guide/article';
import { StockStatusCard } from '@/components/guide/stock-tables';
import type { Language } from '@/lib/guide/site';
type Props = { params: Promise<{ locale: Language }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return articleMetadata(locale, 'stock');
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  return (
    <Article
      locale={locale}
      slug="stock"
      className="stock-page"
      lead={<StockStatusCard />}
    />
  );
}
