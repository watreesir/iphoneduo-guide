import { loader } from 'fumadocs-core/source';
import { toFumadocsSource } from 'fumadocs-mdx/runtime/server';
import { guide, news } from '../../../.source/server';
const i18n = {
  defaultLanguage: 'en',
  languages: ['en', 'zh'],
  hideLocale: 'default-locale' as const,
  parser: 'dot' as const,
};
export const guideSource = loader({
  baseUrl: '/',
  i18n,
  source: toFumadocsSource(guide, []),
});
export const newsSource = loader({
  baseUrl: '/news',
  i18n,
  source: toFumadocsSource(news, []),
});
