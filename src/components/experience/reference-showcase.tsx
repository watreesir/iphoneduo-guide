'use client';
import { LanguageMenu } from '@/components/guide/language-menu';
import { useText } from '@/lib/guide/locales/provider';

import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Film,
  Globe2,
  LoaderCircle,
  Plus,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-react';
import Link from 'next/link';
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';
import { localPath, type Language } from '@/lib/guide/site';
import { ReferenceCanvas, type ReferenceViewerApi } from './reference-canvas';
import '@/styles/reference-showcase.css';

export const poses = [
  {
    en: 'Foldable design',
    zh: '折叠设计',
    text: 'A wide-open view. A pocket-sized fold. Drag to explore every angle in between.',
    chinese: '宽阔的视野，小巧的折叠。拖动滑块，感受每一个开合角度。',
  },
  {
    en: 'Landscape',
    zh: '横屏',
    text: 'Open it wide. See two apps side by side, with room to read and explore.',
    chinese: '展开大屏，让两个应用并排显示，阅读和探索都更从容。',
  },
  {
    en: 'Portrait',
    zh: '竖屏',
    text: 'Turn the display. Keep a video above the conversation as you scroll and type.',
    chinese: '转动屏幕，上方看视频，下方聊天，让内容随着姿态自然转换。',
  },
  {
    en: 'Closed',
    zh: '闭合',
    text: 'Close the fold. Music fills the outer display, with controls along the side.',
    chinese: '合上手机，音乐来到外屏，常用控件沿屏幕侧边排列。',
  },
  {
    en: 'Seated',
    zh: '坐姿',
    text: 'Settle into a show. The upper display plays while the lower display holds the controls.',
    chinese: '轻轻坐下。上半屏播放节目，下半屏呈现播放控件。',
  },
  {
    en: 'Standing',
    zh: '站立',
    text: 'A new view from your desk. Fold it into a stand and glance at the outer display.',
    chinese: '换个角度，立于桌面。折成支架姿态，让外屏信息一眼可见。',
  },
  {
    en: 'Durability',
    zh: '耐用性',
    text: 'Look closer at the titanium frame, hinge cover, rear glass and camera details.',
    chinese: '转到背面，近距离观察钛金属边框、铰链盖板、背板和相机细节。',
  },
];

export function ReferenceShowcase({
  locale,
  onCreate,
  onPhone,
  onSettings,
  settingsPanel,
  creative,
}: {
  locale: Language;
  onCreate: (mode: 'media' | 'website') => void;
  onPhone: () => void;
  onSettings?: () => void;
  settingsPanel?: ReactNode;
  creative?: {
    viewer: RefObject<ReferenceViewerApi | undefined>;
    screens: { inner: HTMLCanvasElement; outer: HTMLCanvasElement } | null;
    mediaVersion: string;
    playing: boolean;
    mediaPlaying: boolean;
    disabled: boolean;
    view: number;
    onView: (view: number) => void;
    playback?: { view: number; fold: number };
    onReady: () => void;
    onFailure: () => void;
  };
}) {
  const t = useText();

  const zh = locale === 'zh';
  const [view, setView] = useState(0);
  const [fold, setFold] = useState(1 / 3);
  const [free, setFree] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [small, setSmall] = useState<boolean | null>(null);
  const region = useRef<HTMLElement>(null);
  const reopen = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (creative) setView(creative.view);
  }, [creative?.view]);
  useEffect(() => {
    const query = matchMedia('(max-width: 734px)');
    const update = () => {
      setReady(false);
      setSmall(query.matches);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const select = (index: number) => {
    const next = Math.min(6, Math.max(0, index));
    setView(next);
    creative?.onView(next);
    setFree(false);
    requestAnimationFrame(() => region.current?.focus({ preventScroll: true }));
  };
  const close = () => {
    setFree(true);
    requestAnimationFrame(() => reopen.current?.focus());
  };
  return (
    <section
      className={`reference-showcase${settingsPanel ? ' has-editor' : ''}${creative?.playing ? ' is-playing' : ''}`}
      data-testid="reference-showcase"
      data-ready={ready}
      data-view={view}
      data-free={free}
    >
      <header className="reference-header">
        <div>
          <Link className="reference-brand" href={localPath(locale)}>
            <ArrowLeft size={12} /> IPHONE DUO / STUDIO
          </Link>
          <h1>{zh ? '近一点，再近一点。' : t('Take a closer look.')}</h1>
        </div>
        <nav aria-label={zh ? '工作台' : t('Studio')}>
          <LanguageMenu locale={locale} />
          <button
            type="button"
            data-testid="reference-website"
            disabled={creative?.disabled}
            onClick={() => onCreate('website')}
          >
            <Globe2 size={16} />
            <span>{zh ? '从网址生成' : t('From a website')}</span>
          </button>
          <button
            type="button"
            className="reference-primary"
            data-testid="reference-create"
            disabled={creative?.disabled}
            onClick={() => onCreate('media')}
          >
            <Plus size={17} />
            <span>{zh ? '上传素材' : t('Add your media')}</span>
          </button>
          <button
            type="button"
            onClick={() => (onSettings ? onSettings() : onCreate('media'))}
            data-testid="reference-settings"
            aria-expanded={Boolean(settingsPanel)}
            aria-label={zh ? '创作与导出' : t('Create and export')}
          >
            <Film size={16} />
            <span>{zh ? '调整与导出' : t('Adjust & export')}</span>
          </button>
        </nav>
      </header>
      <div className="reference-body">
        {settingsPanel && (
          <aside
            className="reference-editor"
            aria-label={zh ? '调整与导出' : t('Adjust and export')}
          >
            {settingsPanel}
          </aside>
        )}
        <section
          className={`reference-stage${free ? ' is-free' : ''}`}
          aria-label={zh ? 'iPhone Duo 3D 展示' : t('iPhone Duo 3D tour')}
          onKeyDown={(event) => {
            if (creative?.playing) return;
            if ((event.target as HTMLElement).tagName === 'INPUT') return;
            if (event.key === 'Escape') close();
            else if (
              ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(
                event.key
              )
            ) {
              event.preventDefault();
              select(
                view +
                  (['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1)
              );
            }
          }}
        >
          <div
            className="reference-render"
            data-testid={creative ? 'creator-stage' : undefined}
            data-ready={ready}
          >
            {small !== null && !failed && (
              <ReferenceCanvas
                ref={creative?.viewer}
                key={`${small}-${attempt}`}
                view={creative?.playback?.view ?? view}
                fold={creative?.playback?.fold ?? fold}
                free={creative?.playing ? false : free}
                screens={creative?.screens}
                mediaVersion={creative?.mediaVersion}
                playing={creative?.mediaPlaying}
                small={small}
                onReady={() => {
                  setReady(true);
                  creative?.onReady();
                }}
                onFailure={() => {
                  setFailed(true);
                  setReady(false);
                  creative?.onFailure();
                }}
                onFold={setFold}
                onKey={(key) => {
                  if (creative?.playing) return;
                  if (key === 'Escape') {
                    if (free) select(view);
                    else close();
                  } else if (!free)
                    select(
                      view +
                        (['ArrowDown', 'ArrowRight'].includes(key) ? 1 : -1)
                    );
                }}
              />
            )}
          </div>
          {!ready && (
            <div className="reference-loading" role="status">
              {failed ? (
                <>
                  <p>
                    {zh
                      ? '3D 场景未能载入。'
                      : t('The 3D scene could not load.')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFailed(false);
                      setAttempt(attempt + 1);
                    }}
                  >
                    <RotateCcw size={16} />
                    {zh ? '重新载入' : t('Try again')}
                  </button>
                  <button type="button" onClick={onPhone}>
                    {zh ? '打开手机体验' : t('Open the phone experience')}
                  </button>
                </>
              ) : (
                <>
                  <LoaderCircle size={24} />
                  <span>
                    {zh
                      ? '正在载入模型、材质与光影…'
                      : t('Loading the model, materials and light…')}
                  </span>
                </>
              )}
            </div>
          )}
          {!free && (
            <>
              <button
                type="button"
                className="reference-round reference-close"
                data-testid="reference-free"
                onClick={close}
                aria-label={zh ? '自由旋转' : t('Explore freely')}
                disabled={!ready}
              >
                <X size={17} />
              </button>
              <div className="reference-navigation">
                <button
                  type="button"
                  className="reference-round"
                  disabled={!ready || view === 0}
                  onClick={() => select(view - 1)}
                  aria-label={zh ? '上一个场景' : t('Previous scene')}
                >
                  <ChevronUp size={15} />
                </button>
                <button
                  type="button"
                  className="reference-round"
                  disabled={!ready || view === 6}
                  onClick={() => select(view + 1)}
                  aria-label={zh ? '下一个场景' : t('Next scene')}
                >
                  <ChevronDown size={15} />
                </button>
              </div>
              <div className="reference-controls">
                {poses.map((pose, index) => (
                  <div
                    key={pose.en}
                    className={
                      view === index
                        ? 'reference-item is-active'
                        : 'reference-item'
                    }
                  >
                    <button
                      type="button"
                      className="reference-pose"
                      data-testid={`reference-view-${index}`}
                      aria-expanded={view === index}
                      aria-controls={`reference-panel-${index}`}
                      disabled={!ready}
                      onClick={() => select(index)}
                    >
                      <span>
                        <Plus size={14} />
                      </span>
                      {zh ? pose.zh : t(pose.en)}
                    </button>
                    {view === index && (
                      <section
                        className="reference-panel"
                        ref={region}
                        id={`reference-panel-${index}`}
                        tabIndex={-1}
                        aria-label={zh ? pose.zh : t(pose.en)}
                      >
                        <p>
                          <strong>{zh ? pose.zh : t(pose.en)}.</strong>{' '}
                          {zh ? pose.chinese : t(pose.text)}
                        </p>
                        {index === 0 && (
                          <>
                            <label htmlFor="reference-fold">
                              {zh
                                ? '拖动滑块，展开或折叠'
                                : t('Drag to open and close')}
                            </label>
                            <div
                              className="reference-slider"
                              style={{ '--fold': fold } as CSSProperties}
                            >
                              <input
                                id="reference-fold"
                                data-testid="reference-fold"
                                type="range"
                                min="0"
                                max="1"
                                step="0.001"
                                value={fold}
                                disabled={!ready}
                                aria-valuetext={`${Math.round(fold * 100)}% ${zh ? '展开' : t('open')}`}
                                onChange={(event) =>
                                  setFold(Number(event.target.value))
                                }
                                onPointerUp={() => {
                                  if (fold < 0.08) setFold(0);
                                  else if (fold > 0.92) setFold(1);
                                }}
                              />
                              <ArrowLeftRight size={22} />
                            </div>
                          </>
                        )}
                      </section>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          {free && (
            <div className="reference-free-controls">
              <p>
                {zh
                  ? '拖动旋转，近距离探索。'
                  : t('Drag to rotate. Explore every detail.')}
              </p>
              <button
                type="button"
                ref={reopen}
                data-testid="reference-reopen"
                onClick={() => select(view)}
              >
                <Plus size={16} />
                {zh ? '返回场景导览' : t('Back to the tour')}
              </button>
            </div>
          )}
          <span className="sr-only" aria-live="polite">
            {zh ? poses[view].zh : t(poses[view].en)}
          </span>
        </section>
      </div>
      <footer className="reference-footer">
        <span>
          {zh
            ? '独立体验 · 模型与展示素材来源于'
            : t('Independent experience · Model and visual assets from')}{' '}
          <a
            href="https://www.apple.com/iphone-duo/"
            target="_blank"
            rel="noreferrer"
          >
            Apple
          </a>
        </span>
        <button type="button" data-testid="reference-phone" onClick={onPhone}>
          <Smartphone size={15} />
          {zh ? '打开可操作的手机' : t('Try the phone')}
        </button>
      </footer>
    </section>
  );
}
