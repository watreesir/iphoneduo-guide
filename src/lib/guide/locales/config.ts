export const languages = ['en', 'zh', 'es', 'ru', 'ko', 'ja'] as const;
export type Language = (typeof languages)[number];
export const languageInfo = {
  en: { name: 'English', tag: 'en', format: 'en-US', og: 'en_US' },
  zh: { name: '简体中文', tag: 'zh-CN', format: 'zh-CN', og: 'zh_CN' },
  es: { name: 'Español', tag: 'es', format: 'es', og: 'es_ES' },
  ru: { name: 'Русский', tag: 'ru', format: 'ru', og: 'ru_RU' },
  ko: { name: '한국어', tag: 'ko', format: 'ko-KR', og: 'ko_KR' },
  ja: { name: '日本語', tag: 'ja', format: 'ja-JP', og: 'ja_JP' },
} as const;
export function isLanguage(value: string): value is Language {
  return languages.some((language) => language === value);
}
