import { getText } from '@/lib/guide/locales/server';
import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { localPath } from '@/lib/guide/site';
export default async function NotFound() {
  const locale = await getLocale();
  const t = getText(locale);
  return (
    <main id="main" className="not-found">
      <p className="eyebrow">404</p>
      <h1>{locale === 'zh' ? '这里还没有内容。' : t('Nothing here, yet.')}</h1>
      <p>
        {locale === 'zh'
          ? '回到概览，找到你需要的指南。'
          : t('Head back to the overview to find the guide you need.')}
      </p>
      <Link className="text-link" href={localPath(locale)}>
        {locale === 'zh' ? '返回首页' : t('Back to the guide')}
      </Link>
    </main>
  );
}
