'use client';
import { LanguageMenu } from '@/components/guide/language-menu';
import { localizeData } from '@/lib/guide/locales/text';
import { useText } from '@/lib/guide/locales/provider';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Brand } from './brand';
import { Search, X, Menu } from 'lucide-react';
import { copy, navPaths } from '@/lib/guide/copy';
import { localPath, type Language } from '@/lib/guide/site';
type SearchItem = { title: string; summary: string; url: string };
export function Header({
  locale,
  items,
}: {
  locale: Language;
  items: SearchItem[];
}) {
  const t = useText();

  const c = localizeData(t, copy[locale === 'zh' ? 'zh' : 'en']);
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'search' | 'menu'>('search');
  const [query, setQuery] = useState('');
  const path = pathname.replace(/^\/(?:en|zh|es|ru|ko|ja)(?=\/|$)/, '') || '/';
  function open(nextMode: 'search' | 'menu') {
    setMode(nextMode);
    setQuery('');
    dialog.current?.showModal();
    if (nextMode === 'search') input.current?.focus();
  }
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setMode('search');
        setQuery('');
        dialog.current?.showModal();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
  useEffect(() => {
    if (mode === 'search' && dialog.current?.open) input.current?.focus();
  }, [mode]);
  const results = items.filter((item) =>
    `${item.title} ${item.summary}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase())
  );
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link
            href={localPath(locale)}
            className="wordmark"
            aria-label="iPhone Duo Guide"
          >
            <Brand />
          </Link>
          <nav
            className="desktop-nav"
            aria-label={locale === 'zh' ? '主导航' : t('Main navigation')}
          >
            {navPaths.map((href, i) => (
              <Link
                key={href}
                href={localPath(locale, href)}
                prefetch={href === '/experience' ? false : undefined}
                aria-current={path === href ? 'page' : undefined}
              >
                {c.nav[i]}
              </Link>
            ))}
          </nav>
          <div className="header-tools">
            <LanguageMenu locale={locale} />
            <button
              className="icon-button"
              type="button"
              aria-label={c.search}
              onClick={() => open('search')}
              data-testid="search-open"
            >
              <Search size={18} />
            </button>
            <button
              className="icon-button menu-button"
              type="button"
              aria-label={c.menu}
              onClick={() => open('menu')}
              data-testid="menu-open"
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="site-dialog"
        onKeyDownCapture={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            dialog.current?.close();
          }
        }}
        aria-label={mode === 'search' ? c.search : c.menu}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="dialog-content">
          <div className="dialog-top">
            <span>{mode === 'search' ? c.search : c.menu}</span>
            <button
              type="button"
              className="icon-button"
              onClick={() => dialog.current?.close()}
              aria-label={c.close}
              data-testid="dialog-close"
            >
              <X size={22} />
            </button>
          </div>
          {mode === 'search' ? (
            <>
              <label className="search-field">
                <Search size={22} />
                <input
                  ref={input}
                  type="search"
                  name="guide-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  aria-label={c.search}
                  autoComplete="off"
                  data-testid="search-input"
                />
              </label>
              <div className="search-results" aria-live="polite">
                {results.length ? (
                  results.map((item) => (
                    <Link
                      href={item.url}
                      prefetch={
                        item.url.endsWith('/experience') ? false : undefined
                      }
                      key={item.url}
                      onClick={() => dialog.current?.close()}
                      data-testid="search-result"
                    >
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.summary}</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="empty-search">{c.empty}</p>
                )}
              </div>
            </>
          ) : (
            <nav className="mobile-nav">
              {navPaths.map((href, i) => (
                <Link
                  key={href}
                  href={localPath(locale, href)}
                  prefetch={href === '/experience' ? false : undefined}
                  onClick={() => dialog.current?.close()}
                  aria-current={path === href ? 'page' : undefined}
                >
                  {c.nav[i]}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </dialog>
    </>
  );
}
