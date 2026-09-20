import { Plus } from 'lucide-react';
import { getText } from '@/lib/guide/locales/server';
import { faqPageJsonLd } from '@/lib/guide/json-ld';
import type { FaqItem } from '@/lib/guide/faqs';
import { JsonLd } from './json-ld';

export function GuideFaq({
  locale,
  items,
  pageUrl,
  heading,
}: {
  locale: string;
  items: readonly FaqItem[];
  pageUrl: string;
  heading?: string;
}) {
  const t = getText(locale);
  if (items.length === 0) return null;
  const title =
    heading || (locale === 'zh' ? '常见问题' : t('Frequently asked questions'));
  return (
    <section className="article-faq" id="faq" data-testid="guide-faq">
      <JsonLd data={faqPageJsonLd(pageUrl, items, locale)} />
      <p className="eyebrow">{locale === 'zh' ? '问答' : t('Questions')}</p>
      <h2>{title}</h2>
      <div className="faq-list">
        {items.map((item) => (
          <details key={item.q}>
            <summary>
              {item.q}
              <Plus size={19} />
            </summary>
            <div className="faq-answer">
              <p>{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
