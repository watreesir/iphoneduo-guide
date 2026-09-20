import { howMuchAnswer } from '@/lib/guide/format';
import { sources, startingPrice } from '@/lib/guide/product';
import type { Language } from '@/lib/guide/site';

export function PriceDirectAnswer({ locale }: { locale: Language }) {
  const row = startingPrice();
  const zh = locale === 'zh';
  return (
    <aside
      className="direct-answer"
      aria-label={zh ? '售价速答' : 'Price at a glance'}
    >
      <p className="eyebrow">{zh ? '先看起售价' : 'Direct answer'}</p>
      <p>
        <strong>
          {zh ? `${row.storage} 起售价` : `${row.storage} starting prices`}
        </strong>
      </p>
      <p>{howMuchAnswer(locale)}</p>
      <p className="direct-answer-sources">
        {zh ? '来源：' : 'Sources: '}
        <a href={sources.hk}>Apple Hong Kong</a>
        {' · '}
        <a href={sources.cn}>Apple China</a>
        {' · '}
        <a href={sources.us}>Apple US</a>
        {' · '}
        <a href={sources.uk}>Apple UK</a>
      </p>
    </aside>
  );
}
