import Link from 'next/link';
import { getLocale } from 'next-intl/server';
import { localPath } from '@/lib/guide/site';
export default async function NotFound() {
  const locale = await getLocale();
  return (
    <main id="main" className="not-found">
      <p className="eyebrow">404</p>
      <h1>{locale === 'zh' ? '这里还没有内容。' : 'Nothing here, yet.'}</h1>
      <p>
        {locale === 'zh'
          ? '回到概览，找到你需要的指南。'
          : 'Head back to the overview to find the guide you need.'}
      </p>
      <Link className="text-link" href={localPath(locale)}>
        {locale === 'zh' ? '返回首页 →' : 'Back to the guide →'}
      </Link>
    </main>
  );
}
