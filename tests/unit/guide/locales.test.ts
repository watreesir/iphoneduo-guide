import { describe, expect, it } from 'vitest';
import { languages } from '@/lib/guide/locales/config';
import { createText, localizeData } from '@/lib/guide/locales/text';
import es from '@/lib/guide/locales/es.json';
import ru from '@/lib/guide/locales/ru.json';
import ko from '@/lib/guide/locales/ko.json';
import ja from '@/lib/guide/locales/ja.json';
import { localPath } from '@/lib/guide/site';

describe('multilingual navigation and substitution contracts', () => {
  it('keeps default paths stable and creates language-specific paths', () => {
    expect(localPath('en')).toBe('/');
    expect(localPath('en', '/price#china')).toBe('/price#china');
    for (const locale of languages.filter((l) => l !== 'en')) {
      expect(localPath(locale)).toBe(`/${locale}`);
      expect(localPath(locale, '/news/iphone-duo-announced')).toBe(
        `/${locale}/news/iphone-duo-announced`
      );
    }
  });
  it('localizes human-readable fields without corrupting content identifiers', () => {
    const t = createText({ photos: 'fotos', Photos: 'Fotos' });
    expect(
      localizeData(t, {
        id: 'photos',
        slug: 'photos',
        href: '/photos',
        title: 'Photos',
        body: 'photos',
      })
    ).toEqual({
      id: 'photos',
      slug: 'photos',
      href: '/photos',
      title: 'Fotos',
      body: 'fotos',
    });
  });
  it('substitutes values literally and retains English fallback', () => {
    const t = createText({ 'Amount {0}': 'Importe {0}' });
    expect(t('Amount {0}', ['$&'])).toBe('Importe $&');
    expect(t('Unchanged {0}', [12])).toBe('Unchanged 12');
  });
  it('keeps complete dictionaries and does not introduce unknown placeholders', () => {
    const dictionaries = { es, ru, ko, ja };
    for (const messages of Object.values(dictionaries)) {
      expect(Object.keys(messages).sort()).toEqual(Object.keys(es).sort());
      for (const [source, translation] of Object.entries(messages)) {
        expect(translation.trim(), source).not.toBe('');
        const sourceArgs = source.match(/\{\d+\}/g) || [];
        for (const argument of translation.match(/\{\d+\}/g) || [])
          expect(sourceArgs, source).toContain(argument);
        // {1} is an English plural suffix in this single message, not data.
        for (const argument of sourceArgs)
          if (
            !(
              source === '{0} photo{1} saved on this device.' &&
              argument === '{1}'
            )
          )
            expect(translation, source).toContain(argument);
      }
    }
  });
});
