import { getText } from '@/lib/guide/locales/server';
import { priceDirectAnswer } from '@/lib/guide/money';

export function PriceDirectAnswer({ locale }: { locale: string }) {
  const t = getText(locale);
  return (
    <aside className="price-direct-answer" data-testid="price-direct-answer">
      <p className="eyebrow">
        {locale === 'zh' ? '直接答案' : t('Direct answer')}
      </p>
      <p>{priceDirectAnswer(locale, t)}</p>
    </aside>
  );
}
