import Link from 'next/link';
import { Brand } from './brand';
import { copy } from '@/lib/guide/copy';
import { localPath, type Language } from '@/lib/guide/site';
export function Footer({ locale }: { locale: Language }) {
  const c = copy[locale];
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Link
            className="footer-wordmark"
            href={localPath(locale)}
            aria-label="iPhone Duo Guide"
          >
            <Brand />
          </Link>
          <p>{c.footer}</p>
        </div>
        <nav aria-label={locale === 'zh' ? '网站信息' : 'Site information'}>
          <Link href={localPath(locale, '/about')}>{c.about}</Link>
          <Link href={localPath(locale, '/editorial-policy')}>{c.policy}</Link>
          <Link href={localPath(locale, '/privacy')}>{c.privacy}</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 iPhone Duo Guide</span>
        <span>{c.independent}</span>
      </div>
    </footer>
  );
}
