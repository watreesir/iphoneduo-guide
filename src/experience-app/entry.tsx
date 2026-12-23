import { createRoot } from 'react-dom/client';
import { Experience } from '@/components/experience/experience';
import { LanguageProvider } from '@/lib/guide/locales/provider';
import { isLanguage } from '@/lib/guide/locales/config';
import type { Dictionary } from '@/lib/guide/locales/text';
// All styles go in one file, because lazy chunks do not load their own.
import '@/styles/experience.css';
import '@/styles/creator-studio.css';
import '@/styles/phone-os.css';
import '@/styles/reference-showcase.css';
import './skin.css';

// One chunk per language, so a visitor downloads only their own text.
const dictionaries: Record<string, () => Promise<{ default: Dictionary }>> = {
  es: () => import('@/lib/guide/locales/es.json'),
  ru: () => import('@/lib/guide/locales/ru.json'),
  ko: () => import('@/lib/guide/locales/ko.json'),
  ja: () => import('@/lib/guide/locales/ja.json'),
};

async function mount(root: HTMLElement) {
  const value = root.dataset.locale ?? 'en';
  const locale = isLanguage(value) ? value : 'en';
  const messages = (await dictionaries[locale]?.())?.default ?? {};
  createRoot(root).render(
    <LanguageProvider messages={messages}>
      <Experience locale={locale} />
    </LanguageProvider>
  );
}

const root = document.getElementById('duo-experience');
if (root) void mount(root);
