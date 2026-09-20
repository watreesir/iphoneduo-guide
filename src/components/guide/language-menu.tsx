'use client';
import { availableLanguages } from '@/lib/guide/availability';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  languages,
  languageInfo,
  type Language,
} from '@/lib/guide/locales/config';
import { localPath } from '@/lib/guide/site';
import { useText } from '@/lib/guide/locales/provider';
export function LanguageMenu({ locale }: { locale: Language }) {
  const pathname = usePathname();
  const segments = pathname.split('/');
  if (languages.some((language) => language === segments[1]))
    segments.splice(1, 1);
  const path = segments.join('/') || '/';
  const t = useText();
  return (
    <details className="language-menu" key={pathname}>
      <summary data-testid="language-switch" aria-label={t('Language')}>
        {languageInfo[locale].name}
      </summary>
      <nav aria-label={t('Language')}>
        {availableLanguages(path).map((language) => (
          <Link
            key={language}
            href={localPath(language, path)}
            lang={languageInfo[language].tag}
            hrefLang={languageInfo[language].tag}
            aria-current={language === locale ? 'true' : undefined}
            data-testid={`language-option-${language}`}
            prefetch={false}
          >
            {languageInfo[language].name}
          </Link>
        ))}
      </nav>
    </details>
  );
}
