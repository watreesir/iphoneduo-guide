import Link from 'next/link';
import { Plus } from 'lucide-react';
import { JsonLd } from './json-ld';
import { faqPageJsonLd } from '@/lib/guide/schema';
import type { FaqItem } from '@/lib/guide/faqs';
import { localPath, type Language } from '@/lib/guide/site';

export function GuideFaq({
  locale,
  items,
  heading,
  eyebrow,
  link,
}: {
  locale: Language;
  items: FaqItem[];
  heading: string;
  eyebrow?: string;
  link?: { href: string; label: string };
}) {
  if (!items.length) return null;
  return (
    <section className="faq-section article-faq" aria-labelledby="guide-faq">
      <JsonLd data={faqPageJsonLd(items)} />
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id="guide-faq">{heading}</h2>
        {link && (
          <Link className="quiet-link" href={localPath(locale, link.href)}>
            {link.label}
          </Link>
        )}
      </div>
      <div className="faq-list">
        {items.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <Plus size={19} />
            </summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
