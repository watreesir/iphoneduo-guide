import { describe, expect, it } from 'vitest';
import { howMuchAnswer } from '@/lib/guide/format';
import { faqsFor } from '@/lib/guide/faqs';
import { startingPrice } from '@/lib/guide/product';

describe('price source of truth', () => {
  it('uses the 256GB row for how-much copy and the price FAQ', () => {
    const row = startingPrice();
    expect(row.storage).toBe('256GB');
    expect(row.hkd).toBe(17499);
    expect(row.cny).toBe(15999);
    expect(row.usd).toBe(1999);
    const answer = howMuchAnswer('en');
    expect(answer).toContain('HK$17,499');
    expect(answer).toContain('RMB 15,999');
    expect(faqsFor('price', 'en')[0]?.answer).toBe(answer);
    expect(faqsFor('home', 'en')[1]?.answer).toBe(answer);
  });
});
