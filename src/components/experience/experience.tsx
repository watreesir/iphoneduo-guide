'use client';
import { LanguageMenu } from '@/components/guide/language-menu';
import { useText } from '@/lib/guide/locales/provider';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  Home,
  Film,
  ImagePlus,
  Maximize2,
  MoreHorizontal,
  Power,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { localPath, type Language } from '@/lib/guide/site';
import { PhoneOS } from './phone-os';
import { type PhoneApp, usePhoneSystem } from './phone-system';
import type { SceneProps, StudioScene, StudioView } from './studio-scene';
import { useScreenCapture } from './use-screen-capture';

const Creator = dynamic(
  () => import('./creator-studio').then((module) => module.CreatorStudio),
  { ssr: false }
);

const Scene = dynamic<SceneProps>(
  () => import('./studio-scene').then((module) => module.StudioSceneCanvas),
  { ssr: false }
);

class RenderBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const sceneNames = {
  en: { studio: 'Daylight', gallery: 'Warm light', night: 'Night' },
  zh: { studio: '日光', gallery: '暖光', night: '夜色' },
};
const apps: PhoneApp[] = [
  'home',
  'read',
  'photos',
  'notes',
  'calculator',
  'clock',
  'settings',
  'camera',
];

export function Experience({ locale }: { locale: Language }) {
  const t = useText();

  const zh = locale === 'zh';
  const system = usePhoneSystem(locale);
  const [showcase, setShowcase] = useState(true);
  const [creator, setCreator] = useState<null | 'media' | 'website'>(null);
  const [angle, setAngle] = useState(180);
  const [color, setColor] = useState<'white' | 'night'>('white');
  const [scene, setScene] = useState<StudioScene>('studio');
  const [view, setView] = useState<StudioView>('hero');
  const [viewKey, setViewKey] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [focus, setFocus] = useState(false);
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);
  const [settings, setSettings] = useState(false);
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const capture = useRef<(() => string) | null>(null);
  const stage = useRef<HTMLElement>(null);
  const unavailable = supported === false || failure;
  const { screens, refresh } = useScreenCapture(
    system,
    supported === true && !failure && visible && !creator && !showcase
  );

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    setSupported(Boolean(context));
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motion.matches);
    const updateMotion = () => setReducedMotion(motion.matches);
    const onVisibility = () => setVisible(!document.hidden);
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', onVisibility);
    const query = new URLSearchParams(window.location.search);
    if (query.get('mode') === 'phone' || query.has('angle') || query.has('app'))
      setShowcase(false);
    if (query.get('studio') === '1') setCreator('media');
    const a = query.get('angle');
    if (a === null && window.matchMedia('(max-width: 760px)').matches) {
      setAngle(0);
    }
    if (a !== null && Number.isFinite(Number(a)))
      setAngle(Math.min(180, Math.max(0, Number(a))));
    if (query.get('color') === 'night') setColor('night');
    const s = query.get('scene');
    if (s === 'studio' || s === 'gallery' || s === 'night') setScene(s);
    const app = query.get('app') as PhoneApp;
    if (apps.includes(app)) system.openApp(app);
    return () => {
      motion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [system.openApp]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const changeView = (value: StudioView) => {
    setView(value);
    setViewKey((key) => key + 1);
    setAutoRotate(false);
  };
  const changeAngle = useCallback((value: number) => {
    setAngle(Math.max(0, Math.min(180, value)));
  }, []);
  const fold = async () => {
    // Preserve the exact app and personal photo while the live screen bends,
    // but on a slow phone do not keep the button waiting for it.
    await Promise.race([
      refresh(),
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
    setAngle(angle < 90 ? 180 : 0);
    system.playSystemSound();
    changeView('hero');
  };
  const start = () => {
    setAngle(angle < 1 ? 0 : 180);
    changeView('hero');
    if (window.matchMedia('(max-width: 760px)').matches) setFocus(true);
    system.goHome();
  };
  const reset = () => {
    setAngle(180);
    setColor('white');
    setScene('studio');
    setSettings(false);
    setFocus(false);
    changeView('hero');
    system.lock();
    window.history.replaceState(null, '', window.location.pathname);
  };
  const share = async () => {
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({
      angle: String(Math.round(angle)),
      color,
      scene,
      app: system.app,
    }).toString();
    try {
      await navigator.clipboard.writeText(url.toString());
      setToast(
        zh
          ? '场景链接已复制，私人照片和笔记不会包含在链接里。'
          : t('Scene link copied. Your private photos and notes stay here.')
      );
    } catch {
      window.history.replaceState(null, '', url);
      setToast(
        zh
          ? '场景已保存到地址栏，可复制链接分享。'
          : t('Scene saved in the address bar. Copy the URL to share.')
      );
    }
  };
  const saveImage = async () => {
    setSaving(true);
    try {
      const screenCaptured = await refresh();
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      if (!screenCaptured) throw new Error('Screen capture unavailable');
      const url = capture.current?.();
      if (!url) throw new Error('Renderer unavailable');
      const link = document.createElement('a');
      link.download = `duo-studio-${scene}-${Math.round(angle)}.png`;
      link.href = url;
      link.click();
      setToast(
        zh
          ? '已保存照片，包含当前屏幕上显示的内容。'
          : t('Saved, including the content visible on your screen.')
      );
    } catch {
      setToast(
        zh
          ? '暂时无法保存，请稍后重试。'
          : t('Could not capture. Please try again.')
      );
    } finally {
      setSaving(false);
    }
  };
  const onReady = useCallback((getImage: () => string) => {
    capture.current = getImage;
    setReady(true);
  }, []);
  const onFailure = useCallback(() => {
    setFailure(true);
    setReady(false);
  }, []);

  if (creator)
    return (
      <Creator
        locale={locale}
        openWebsite={creator === 'website'}
        onClose={() => {
          setCreator(null);
          setReady(false);
          const url = new URL(window.location.href);
          url.searchParams.delete('studio');
          window.history.replaceState(null, '', url);
        }}
      />
    );

  if (showcase)
    return (
      <Creator
        locale={locale}
        integrated
        onClose={() => {
          setShowcase(false);
          const url = new URL(window.location.href);
          url.searchParams.set('mode', 'phone');
          window.history.replaceState(null, '', url);
        }}
      />
    );

  return (
    <section
      ref={stage}
      className={`duo-studio duo-studio--${scene}${focus ? ' duo-studio--focus' : ''}`}
      data-testid="experience-stage"
      data-ready={ready && !unavailable}
      data-angle={angle}
      data-color={color}
      data-scene={scene}
      data-app={system.app}
      data-mode={system.mode}
      data-surface={angle < 1 ? 'outer' : 'inner'}
      data-snapshot-ready={Boolean(screens)}
      data-photo-count={system.photos.length}
      aria-label={
        zh ? 'iPhone Duo 互动体验' : t('iPhone Duo interactive experience')
      }
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setFocus(false);
          setSettings(false);
        }
      }}
    >
      <header className="duo-topbar">
        <Link href={localPath(locale)} className="duo-wordmark">
          <span className="duo-logo" aria-hidden="true">
            <i />
            <i />
          </span>
          Duo Studio<span>{zh ? '在线体验' : t('Playground')}</span>
        </Link>
        <div className="duo-topbar-actions">
          <button
            type="button"
            onClick={() => {
              setShowcase(true);
              window.history.replaceState(null, '', window.location.pathname);
            }}
          >
            {zh ? '3D 导览' : t('3D tour')}
          </button>
          <LanguageMenu locale={locale} />
          <Link href={localPath(locale)}>
            <ArrowLeft size={14} />
            <span>{zh ? '返回指南' : t('The guide')}</span>
          </Link>
        </div>
      </header>

      <div className="duo-playground">
        <div className="duo-intro">
          <p className="duo-overline">
            {zh
              ? '在浏览器里，先玩起来。'
              : t('A little closer to your next iPhone.')}
          </p>
          <h1>
            iPhone Duo.
            <br />
            <span>{zh ? '现在，由你。' : t('Make it yours.')}</span>
          </h1>
          <p className="duo-intro-copy">
            {zh
              ? '放进你的照片，点开熟悉的 App。\n每一次展开，都有你的日常。'
              : t(
                  'Your photos. Your everyday apps.\nA whole new space to play.'
                )}
          </p>
          <div className="duo-primary-actions">
            <button
              type="button"
              className="duo-primary"
              data-testid="experience-upload"
              disabled={system.importing || !system.hydrated}
              onClick={system.importPhotos}
            >
              <ImagePlus size={18} />
              {system.importing
                ? zh
                  ? '正在导入…'
                  : t('Importing…')
                : zh
                  ? '导入我的照片'
                  : t('Add my photos')}
            </button>
            <button
              type="button"
              className="duo-start"
              data-testid="experience-start"
              onClick={start}
            >
              {zh ? '开始使用' : t('Start exploring')}
            </button>
          </div>
          <button
            className="duo-create-action"
            data-testid="experience-create"
            type="button"
            onClick={() => setCreator('media')}
          >
            <Film size={16} />
            {zh ? '创作我的 3D 影片' : t('Create your own film')}
          </button>
          <button
            className="duo-website-entry"
            type="button"
            onClick={() => setCreator('website')}
          >
            {zh ? '或从一个网址开始' : t('Or start with your website')}
          </button>
          <p className="duo-private">
            {zh
              ? '无需注册 · 照片仅保存在此浏览器'
              : t('No sign-up. Photos stay in this browser.')}
          </p>
          <div className="duo-first-steps">
            <button
              type="button"
              onClick={() => {
                start();
                system.openApp('photos');
              }}
            >
              <span>01</span>
              {zh ? '把喜欢的照片设成壁纸' : t('Find your new wallpaper')}
            </button>
            <button
              type="button"
              onClick={() => {
                start();
                system.openApp('notes');
              }}
            >
              <span>02</span>
              {zh ? '写下一点想法，再合上' : t('Leave yourself a little note')}
            </button>
            <button
              type="button"
              onClick={() => {
                setAngle(95);
                changeView('back');
              }}
            >
              <span>03</span>
              {zh ? '转到背面，看看每个细节' : t('Explore every side')}
            </button>
          </div>
        </div>

        <div className="duo-device-area">
          <div className="duo-device-label">
            <span className="duo-live-dot" />
            {angle > 0.5 && angle < 179.5
              ? zh
                ? '完全展开或合上，即可操作屏幕'
                : t('Open fully or close to use the screen.')
              : zh
                ? '直接轻触屏幕，开始互动'
                : t('Tap the screen. It’s yours to explore.')}
          </div>
          <div className="duo-canvas-wrap">
            {supported && !failure && (
              <RenderBoundary onFailure={onFailure}>
                <Scene
                  angle={angle}
                  color={color}
                  scene={scene}
                  system={system}
                  screens={screens}
                  locale={locale}
                  view={view}
                  viewKey={viewKey}
                  resting={false}
                  autoRotate={autoRotate}
                  reducedMotion={reducedMotion}
                  active={visible}
                  onReady={onReady}
                  onFailure={onFailure}
                  onAngleChange={changeAngle}
                />
              </RenderBoundary>
            )}
            {!ready && !unavailable && (
              <div className="duo-loading" role="status">
                <span />
                <p>
                  {zh
                    ? '正在准备你的 iPhone…'
                    : t('Getting your iPhone ready…')}
                </p>
              </div>
            )}
            {unavailable && (
              <div className="duo-fallback" data-testid="experience-fallback">
                <p>
                  {zh
                    ? '此浏览器暂不支持 3D，仍可操作屏幕。'
                    : t(
                        '3D is unavailable here. You can still use the screen.'
                      )}
                </p>
                <div className="duo-flat-phone">
                  <PhoneOS system={system} outer />
                </div>
                <Link href={localPath(locale, '/specs')}>
                  {zh ? '查看机身规格' : t('Explore the specifications')}
                </Link>
              </div>
            )}
          </div>
          <div className="duo-device-hint">
            <span className="duo-hint-desktop">
              {zh
                ? '拖动空白处旋转 · 滚轮缩放'
                : t('Drag around the phone to rotate · Scroll to zoom')}
            </span>
            <span className="duo-hint-touch">
              {zh
                ? '拖动空白处旋转 · 双指缩放'
                : t('Drag around the phone · Pinch to zoom')}
            </span>
            <button
              type="button"
              onClick={() => changeView('hero')}
              data-testid="experience-front"
            >
              <RotateCcw size={13} />
              {zh ? '回到正面' : t('Front view')}
            </button>
          </div>
          <div className="duo-controls">
            <button
              type="button"
              className="duo-fold"
              data-testid="experience-fold"
              disabled={unavailable || !ready}
              onClick={() => void fold()}
            >
              <span
                className={`duo-fold-icon${angle < 90 ? ' is-folded' : ''}`}
                aria-hidden="true"
              >
                <i />
                <i />
              </span>
              {angle < 90
                ? zh
                  ? '展开'
                  : t('Unfold')
                : zh
                  ? '合上'
                  : t('Fold')}
            </button>
            <div className="duo-angle">
              <label htmlFor="duo-fold-angle">
                {zh ? '开合' : t('Fold')}
                <output>{Math.round(angle)}°</output>
              </label>
              <input
                id="duo-fold-angle"
                data-testid="experience-angle"
                type="range"
                min="0"
                max="180"
                value={angle}
                disabled={unavailable}
                onChange={(event) => changeAngle(Number(event.target.value))}
                onPointerDown={() => {
                  void refresh();
                }}
                aria-valuetext={`${Math.round(angle)}°`}
              />
            </div>
            <div className="duo-control-divider" />
            <button
              type="button"
              className="duo-icon-button"
              data-testid="experience-power"
              onClick={system.toggleSleep}
              aria-label={
                system.sleeping
                  ? zh
                    ? '唤醒屏幕'
                    : t('Wake screen')
                  : zh
                    ? '熄屏'
                    : t('Sleep screen')
              }
              title={zh ? '电源键' : t('Power')}
            >
              <Power size={19} />
            </button>
            <button
              type="button"
              className="duo-icon-button"
              data-testid="experience-home"
              onClick={system.goHome}
              aria-label={zh ? '返回主屏幕' : t('Home screen')}
              title={zh ? '主屏幕' : t('Home screen')}
            >
              <Home size={19} />
            </button>
            <button
              type="button"
              className="duo-icon-button duo-more"
              data-testid="experience-settings"
              onClick={() => setSettings(!settings)}
              aria-label={zh ? '更多选项' : t('More options')}
              aria-expanded={settings}
              aria-controls="duo-more-options"
            >
              <MoreHorizontal size={22} />
            </button>
          </div>
          {settings && (
            <div className="duo-more-panel" id="duo-more-options">
              <div className="duo-panel-heading">
                <span>{zh ? '按照你的喜好' : t('Set the scene')}</span>
                <button
                  type="button"
                  className="duo-icon-button"
                  onClick={() => setSettings(false)}
                  aria-label={zh ? '关闭更多选项' : t('Close options')}
                >
                  <X size={17} />
                </button>
              </div>
              <fieldset className="duo-finish-options">
                <legend>{zh ? '机身颜色' : t('Finish')}</legend>
                {(['white', 'night'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    data-testid={`experience-color-${value}`}
                    aria-pressed={color === value}
                    onClick={() => setColor(value)}
                  >
                    <i className={`duo-swatch duo-swatch--${value}`} />
                    {value === 'white'
                      ? zh
                        ? '星白色'
                        : t('Star White')
                      : zh
                        ? '夜空色'
                        : t('Night Sky')}
                    {color === value && <Check size={14} />}
                  </button>
                ))}
              </fieldset>
              <fieldset className="duo-light-options">
                <legend>{zh ? '光线' : t('Lighting')}</legend>
                {(['studio', 'gallery', 'night'] as const).map((value) => (
                  <button
                    type="button"
                    key={value}
                    data-testid={`experience-scene-${value}`}
                    aria-pressed={scene === value}
                    onClick={() => setScene(value)}
                  >
                    {zh ? sceneNames.zh[value] : t(sceneNames.en[value])}
                  </button>
                ))}
              </fieldset>
              <div className="duo-panel-actions">
                <button
                  type="button"
                  onClick={() => {
                    setFocus(!focus);
                    setSettings(false);
                  }}
                >
                  <Maximize2 size={16} />
                  {focus
                    ? zh
                      ? '退出沉浸'
                      : t('Exit focus')
                    : zh
                      ? '专注体验'
                      : t('Focus mode')}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate(!autoRotate)}
                  aria-pressed={autoRotate}
                >
                  <RotateCcw size={16} />
                  {zh ? '自动旋转' : t('Auto rotate')}
                </button>
                <button
                  type="button"
                  data-testid="experience-capture"
                  onClick={() => void saveImage()}
                  disabled={!ready || saving}
                >
                  <Camera size={16} />
                  {saving
                    ? zh
                      ? '保存中…'
                      : t('Saving…')
                    : zh
                      ? '保存画面'
                      : t('Save image')}
                </button>
                <button
                  type="button"
                  data-testid="experience-share"
                  onClick={() => void share()}
                >
                  <Share2 size={16} />
                  {zh ? '分享场景' : t('Share scene')}
                </button>
              </div>
              <button
                type="button"
                className="duo-reset"
                data-testid="experience-reset"
                onClick={reset}
              >
                <RotateCcw size={14} />
                {zh ? '恢复初始视角' : t('Reset the scene')}
              </button>
            </div>
          )}
        </div>
      </div>
      {focus && (
        <button
          type="button"
          className="duo-exit-focus"
          onClick={() => setFocus(false)}
        >
          <X size={16} />
          {zh ? '退出沉浸' : t('Exit focus')}
        </button>
      )}
      <footer className="duo-studio-footer">
        <span>
          {zh
            ? '你的照片 · 你的壁纸 · 你的日常'
            : t('Your photos. Your wallpaper. Your everyday.')}
        </span>
        <a href="#experience-about">
          {zh ? '关于此体验' : t('About this experience')}
          <ChevronDown size={13} />
        </a>
      </footer>
      <input
        hidden
        className="duo-file-input"
        type="file"
        ref={system.fileInputRef}
        data-testid="experience-photo-input"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={async (event) => {
          const hasFiles = Boolean(event.target.files?.length);
          if (hasFiles) {
            changeView('hero');
            setAngle((value) => (value < 90 ? 0 : 180));
            system.openApp('photos');
          }
          await system.onFiles(event);
          if (hasFiles && window.matchMedia('(max-width: 760px)').matches) {
            setFocus(true);
          }
        }}
        tabIndex={-1}
        aria-label={zh ? '导入照片文件' : t('Import photo files')}
      />
      <div className="duo-snapshot-source" aria-hidden="true" inert>
        {system.hydrated && <PhoneOS system={system} snapshot />}
        {system.hydrated && <PhoneOS system={system} outer snapshot />}
      </div>
      {toast && (
        <div className="duo-toast" role="status">
          <Check size={16} />
          <span>{toast}</span>
          <button
            type="button"
            aria-label={zh ? '关闭提示' : t('Dismiss notification')}
            onClick={() => setToast('')}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </section>
  );
}
