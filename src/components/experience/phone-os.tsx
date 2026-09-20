'use client';
import { languageInfo } from '@/lib/guide/locales/config';
import { localizeData } from '@/lib/guide/locales/text';
import { useText } from '@/lib/guide/locales/provider';

import {
  ArrowLeft,
  ArrowUp,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  Copy,
  Flashlight,
  Heart,
  ImagePlus,
  Images,
  LayoutGrid,
  LockKeyhole,
  Moon,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  Wallpaper,
  X,
} from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_WALLPAPER_URL,
  type PhoneApp,
  type PhoneSystem,
} from './phone-system';
import '@/styles/phone-os.css';

const SnapshotContext = createContext(false);
const ActiveContext = createContext(true);
const appNames = {
  en: {
    home: 'Home',
    read: 'Safari',
    photos: 'Photos',
    notes: 'Notes',
    calculator: 'Calculator',
    clock: 'Clock',
    settings: 'Settings',
    camera: 'Camera',
  },
  zh: {
    home: '主屏幕',
    read: 'Safari',
    photos: '照片',
    notes: '备忘录',
    calculator: '计算器',
    clock: '时钟',
    settings: '设置',
    camera: '相机',
  },
};
const homeApps: PhoneApp[] = [
  'photos',
  'camera',
  'notes',
  'read',
  'clock',
  'calculator',
  'settings',
];

function useIds() {
  const snapshot = useContext(SnapshotContext);
  return (id: string) => (snapshot ? undefined : id);
}

function PhoneWallpaper({ system }: { system: PhoneSystem }) {
  if (system.wallpaperUrl) {
    return (
      <div
        className="phone-wallpaper-layers phone-wallpaper-personal"
        aria-hidden="true"
      >
        <img src={system.wallpaperUrl} alt="" draggable={false} />
      </div>
    );
  }
  return (
    <div className="phone-wallpaper-layers" aria-hidden="true">
      <img
        className="phone-wallpaper-sky"
        src="/experience/wallpaper/sky_3k_cropped-wallpaper_png.png"
        alt=""
        draggable={false}
      />
      <img
        className="phone-wallpaper-hills"
        src="/experience/wallpaper/hills_5k_cropped-wallpaper_png.png"
        alt=""
        draggable={false}
      />
      <img
        className="phone-wallpaper-far"
        src="/experience/wallpaper/dune_far_3k_cropped-wallpaper_png.png"
        alt=""
        draggable={false}
      />
      <img
        className="phone-wallpaper-near"
        src={DEFAULT_WALLPAPER_URL}
        alt=""
        draggable={false}
      />
    </div>
  );
}

function PhoneIcon({ app, small = false }: { app: PhoneApp; small?: boolean }) {
  return (
    <span
      className={`phone-icon phone-icon-${app}${small ? ' phone-icon-small' : ''}`}
      aria-hidden="true"
    >
      {app === 'photos' ? (
        <span className="phone-flower">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ '--petal': i } as CSSProperties} />
          ))}
        </span>
      ) : null}
      {app === 'read' ? (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="27" fill="#fafdff" />
          <circle
            cx="32"
            cy="32"
            r="24.5"
            fill="#e9f6ff"
            stroke="#93c5e5"
            strokeWidth="0.8"
          />
          <g stroke="#489acb" strokeLinecap="round">
            {Array.from({ length: 24 }, (_, tick) => (
              <line
                key={tick}
                x1="32"
                y1="9"
                x2="32"
                y2={tick % 3 === 0 ? '13' : '11'}
                strokeWidth={tick % 3 === 0 ? '1.4' : '0.8'}
                transform={`rotate(${tick * 15} 32 32)`}
              />
            ))}
          </g>
          <path
            d="M18 46 28 28 36 36Z"
            fill="#ffffff"
            stroke="#6c9eba"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path
            d="M46 18 36 36 28 28Z"
            fill="#fb484f"
            stroke="#e53641"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <circle
            cx="32"
            cy="32"
            r="2"
            fill="#fff"
            stroke="#567d9b"
            strokeWidth="0.6"
          />
        </svg>
      ) : null}
      {app === 'notes' ? (
        <span className="phone-note-lines">
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {app === 'camera' ? <Camera strokeWidth={2} /> : null}
      {app === 'settings' ? <Settings strokeWidth={1.7} /> : null}
      {app === 'clock' ? (
        <span className="phone-clock-face">
          <i />
          <b />
        </span>
      ) : null}
      {app === 'calculator' ? (
        <span className="phone-calc-icon">
          <i>+</i>
          <i>−</i>
          <i>×</i>
          <i>=</i>
        </span>
      ) : null}
    </span>
  );
}

function StatusBar({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  const time = system.time.toLocaleTimeString(
    system.locale === 'en' ? 'en-GB' : languageInfo[system.locale].format,
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }
  );
  return (
    <div className="phone-status">
      <span>{time}</span>
      <button
        type="button"
        className="phone-status-controls"
        data-testid={tid('phone-control-center')}
        onClick={() => system.setControlCenterOpen(!system.controlCenterOpen)}
        aria-label={system.zh ? '控制中心' : t('Control Center')}
      >
        {system.muted ? <VolumeX size={13} /> : null}
        <span className="phone-signal">
          <i />
          <i />
          <i />
          <i />
        </span>
        <svg viewBox="0 0 22 17" width="17" height="14" aria-hidden="true">
          <path
            d="M2 5.5a14 14 0 0 1 18 0M5 9a9 9 0 0 1 12 0M8 12.5a4.5 4.5 0 0 1 6 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="11" cy="15" r="1.2" fill="currentColor" />
        </svg>
        <span className="phone-battery">
          <i />
        </span>
      </button>
    </div>
  );
}

function HomeScreen({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  return (
    <div className="phone-home-screen">
      <div className="phone-home-widget">
        <p>
          {system.time.toLocaleDateString(languageInfo[system.locale].format, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <strong>
          {system.time.toLocaleTimeString(
            system.locale === 'en'
              ? 'en-GB'
              : languageInfo[system.locale].format,
            {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }
          )}
        </strong>
      </div>
      <div className="phone-app-grid">
        {homeApps.map((app) => (
          <button
            key={app}
            type="button"
            data-testid={tid(`phone-app-${app}`)}
            onClick={() => system.openApp(app)}
          >
            <PhoneIcon app={app} />
            <span>{system.zh ? appNames.zh[app] : t(appNames.en[app])}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="phone-home-search"
        onClick={() => system.openApp('read')}
      >
        <Search size={13} />
        {system.zh ? '搜索指南' : t('Search guide')}
      </button>
      <div className="phone-dock">
        {(['read', 'photos', 'notes', 'camera'] as PhoneApp[]).map((app) => (
          <button
            key={app}
            type="button"
            aria-label={system.zh ? appNames.zh[app] : t(appNames.en[app])}
            onClick={() => system.openApp(app)}
          >
            <PhoneIcon app={app} />
          </button>
        ))}
      </div>
    </div>
  );
}

function LockScreen({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  const swipeStart = useRef(0);
  return (
    <div
      className="phone-lock-screen"
      onPointerDown={(event) => {
        swipeStart.current = event.clientY;
      }}
      onPointerUp={(event) => {
        if (swipeStart.current - event.clientY > 40) system.unlock();
      }}
    >
      <div className="phone-lock-date">
        <LockKeyhole size={18} />
        <p>
          {system.time.toLocaleDateString(languageInfo[system.locale].format, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <strong>
          {system.time.toLocaleTimeString(
            system.locale === 'en'
              ? 'en-GB'
              : languageInfo[system.locale].format,
            {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }
          )}
        </strong>
      </div>
      <div className="phone-lock-tools">
        <button
          type="button"
          onClick={() => system.setScreenLightOn(true)}
          aria-label={system.zh ? '打开屏幕照明' : t('Turn on screen light')}
        >
          <Flashlight size={20} />
        </button>
        <button
          type="button"
          onClick={() => system.openApp('camera')}
          aria-label={system.zh ? '打开相机' : t('Open Camera')}
        >
          <Camera size={21} />
        </button>
      </div>
      <button
        type="button"
        className="phone-unlock"
        data-testid={tid('phone-unlock')}
        onClick={system.unlock}
      >
        <ArrowUp size={15} />
        <span>
          {system.zh ? '向上轻扫或轻点解锁' : t('Swipe up or tap to open')}
        </span>
      </button>
    </div>
  );
}

function AppFrame({
  title,
  system,
  actions,
  children,
  className = '',
}: {
  title: string;
  system: PhoneSystem;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`phone-app-screen ${className}`}>
      <header className="phone-app-header">
        <h1>{title}</h1>
        <div>{actions}</div>
      </header>
      {children}
    </section>
  );
}

function PhotosApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const current = system.currentPhoto;
  const photos = favoritesOnly
    ? system.photos.filter((photo) => photo.favorite)
    : system.photos;
  if (current)
    return (
      <section className="phone-photo-detail">
        <header>
          <button
            type="button"
            onClick={() => {
              system.setSelectedPhotoId(null);
              setConfirmDelete(false);
            }}
            aria-label={system.zh ? '返回图库' : t('Back to library')}
          >
            <ChevronLeft size={22} />
          </button>
          <div>
            <strong>
              {new Date(current.createdAt).toLocaleDateString(
                languageInfo[system.locale].format,
                { month: 'long', day: 'numeric' }
              )}
            </strong>
            <span>{current.name}</span>
          </div>
          <button
            type="button"
            onClick={() => system.setWallpaper(current.id)}
            data-testid={tid('phone-photo-wallpaper')}
            aria-label={system.zh ? '设为壁纸' : t('Set as wallpaper')}
          >
            <Wallpaper size={20} />
          </button>
        </header>
        <div className="phone-photo-view">
          <img src={current.url} alt={current.name} draggable={false} />
          <button
            type="button"
            className="phone-photo-prev"
            onClick={() => system.nextPhoto(-1)}
            aria-label={system.zh ? '上一张' : t('Previous photo')}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="phone-photo-next"
            onClick={() => system.nextPhoto(1)}
            aria-label={system.zh ? '下一张' : t('Next photo')}
          >
            <ChevronRight size={22} />
          </button>
        </div>
        <footer>
          <button
            type="button"
            onClick={() => system.favoritePhoto(current.id)}
            data-testid={tid('phone-photo-favorite')}
            aria-label={system.zh ? '切换收藏' : t('Toggle favorite')}
            aria-pressed={current.favorite}
          >
            <Heart
              size={23}
              fill={current.favorite ? 'currentColor' : 'none'}
            />
          </button>
          <span>
            {system.photos.findIndex((photo) => photo.id === current.id) + 1} /{' '}
            {system.photos.length}
          </span>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            data-testid={tid('phone-photo-delete')}
            aria-label={system.zh ? '删除照片' : t('Delete photo')}
          >
            <Trash2 size={21} />
          </button>
        </footer>
        {confirmDelete ? (
          <div className="phone-confirm">
            <div>
              <strong>
                {system.zh ? '删除此照片？' : t('Delete this photo?')}
              </strong>
              <p>
                {system.zh
                  ? '将从此模拟器的本机图库中移除，原始文件不受影响。'
                  : t(
                      'Remove it from this simulator’s local library. Your original file stays unchanged.'
                    )}
              </p>
              <button
                type="button"
                className="phone-danger"
                data-testid={tid('phone-photo-delete-confirm')}
                onClick={() => {
                  void system.deletePhoto(current.id);
                  setConfirmDelete(false);
                }}
              >
                {system.zh ? '删除照片' : t('Delete photo')}
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)}>
                {system.zh ? '取消' : t('Cancel')}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    );
  return (
    <AppFrame
      title={system.zh ? '照片' : t('Photos')}
      system={system}
      className="phone-photos-app"
      actions={
        <button
          type="button"
          data-testid={tid('phone-photo-import')}
          onClick={system.importPhotos}
          disabled={system.importing || !system.hydrated}
          aria-label={system.zh ? '导入照片' : t('Import photos')}
        >
          <Plus size={25} />
        </button>
      }
    >
      <div className="phone-library-tabs">
        <button
          type="button"
          aria-pressed={!favoritesOnly}
          onClick={() => setFavoritesOnly(false)}
        >
          {system.zh ? '图库' : t('Library')}
        </button>
        <button
          type="button"
          aria-pressed={favoritesOnly}
          onClick={() => setFavoritesOnly(true)}
        >
          {system.zh ? '个人收藏' : t('Favorites')}
        </button>
        <span>
          {photos.length} {system.zh ? '张' : t('photos')}
        </span>
      </div>
      {photos.length ? (
        <div className="phone-photo-grid">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              data-testid={tid(`phone-photo-open-${index}`)}
              onClick={() => system.setSelectedPhotoId(photo.id)}
              aria-label={photo.name}
            >
              <img src={photo.url} alt="" draggable={false} />
              {photo.favorite ? <Heart size={15} fill="white" /> : null}
            </button>
          ))}
        </div>
      ) : (
        <div className="phone-empty">
          <Images size={46} strokeWidth={1.3} />
          <h2>
            {favoritesOnly
              ? system.zh
                ? '喜欢的瞬间，放在这里'
                : t('Your favorite moments')
              : system.zh
                ? '把你的照片，装进来'
                : t('Make this phone yours')}
          </h2>
          <p>
            {favoritesOnly
              ? system.zh
                ? '打开照片，轻点爱心即可收藏。'
                : t('Open a photo and tap the heart to add it here.')
              : system.zh
                ? '导入自己的照片，浏览、收藏，或设为壁纸。照片只保存在当前浏览器。'
                : t(
                    'Import your photos. Browse, favorite, or make one your wallpaper. Everything stays in this browser.'
                  )}
          </p>
          {!favoritesOnly ? (
            <button
              type="button"
              className="phone-primary"
              onClick={system.importPhotos}
              disabled={system.importing || !system.hydrated}
            >
              <ImagePlus size={18} />
              {system.importing
                ? system.zh
                  ? '正在导入…'
                  : t('Importing…')
                : system.zh
                  ? '选择照片'
                  : t('Choose photos')}
            </button>
          ) : null}
        </div>
      )}
      <p className="phone-library-caption">
        {system.importing
          ? system.zh
            ? '正在处理照片…'
            : t('Preparing your photos…')
          : system.zh
            ? 'JPG / PNG / WebP · 每张 15 MB 内 · 最多 12 张'
            : t('JPG / PNG / WebP · Under 15 MB each · Up to 12 photos')}
      </p>
    </AppFrame>
  );
}

function NotesApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  return (
    <AppFrame
      title={system.zh ? '备忘录' : t('Notes')}
      system={system}
      className="phone-notes-app"
      actions={
        <span className="phone-saved">
          <Check size={14} />
          {system.storageAvailable
            ? system.zh
              ? '已保存'
              : t('Saved')
            : system.zh
              ? '仅此会话'
              : t('This session')}
        </span>
      }
    >
      <div className="phone-note-layout">
        <aside>
          <span>{system.zh ? '我的备忘录' : t('MY NOTES')}</span>
          <div>
            <strong>
              {system.note.split('\n')[0] ||
                (system.zh ? '一条新想法' : t('A fresh thought'))}
            </strong>
            <p>{system.zh ? '在此设备上' : t('On this device')}</p>
          </div>
        </aside>
        <div className="phone-note-editor">
          <p>
            {system.time.toLocaleDateString(
              languageInfo[system.locale].format,
              {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }
            )}
          </p>
          <textarea
            data-testid={tid('phone-notes-input')}
            value={system.note}
            onChange={(event) => system.setNote(event.target.value)}
            placeholder={
              system.zh ? '写下你的第一个想法…' : t('Write your first thought…')
            }
            aria-label={system.zh ? '备忘录内容' : t('Note text')}
            maxLength={10000}
            spellCheck
          />
        </div>
      </div>
    </AppFrame>
  );
}

function CalculatorApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  const keys = [
    'AC',
    '±',
    '%',
    '÷',
    '7',
    '8',
    '9',
    '×',
    '4',
    '5',
    '6',
    '−',
    '1',
    '2',
    '3',
    '+',
    '⌫',
    '0',
    '.',
    '=',
  ];
  return (
    <section className="phone-calculator">
      <div className="phone-calculator-inner">
        <div className="phone-calculator-caption">
          {system.zh ? '计算器' : t('Calculator')}
        </div>
        <output
          data-testid={tid('phone-calculator-display')}
          aria-live="polite"
        >
          {system.calculator}
        </output>
        <div className="phone-calculator-keys">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              className={
                ['÷', '×', '−', '+', '='].includes(key)
                  ? 'is-operator'
                  : ['AC', '±', '%'].includes(key)
                    ? 'is-modifier'
                    : ''
              }
              data-testid={tid(
                `phone-calculator-${key === '=' ? 'equals' : key === '+' ? 'add' : key === '×' ? 'multiply' : key === '÷' ? 'divide' : key === '−' ? 'subtract' : key}`
              )}
              onClick={() => system.calculatorKey(key)}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function stopwatchText(ms: number) {
  const minutes = Math.floor(ms / 60000)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor((ms % 60000) / 1000)
    .toString()
    .padStart(2, '0');
  const hundredths = Math.floor((ms % 1000) / 10)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}.${hundredths}`;
}

function ClockApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  return (
    <AppFrame
      title={system.zh ? '秒表' : t('Stopwatch')}
      system={system}
      className="phone-clock-app"
    >
      <div className="phone-stopwatch">
        <output data-testid={tid('phone-stopwatch-display')}>
          {stopwatchText(system.stopwatchMs)}
        </output>
        <div>
          <button
            type="button"
            className="phone-stopwatch-secondary"
            onClick={
              system.stopwatchRunning
                ? system.lapStopwatch
                : system.resetStopwatch
            }
          >
            {system.stopwatchRunning
              ? system.zh
                ? '计次'
                : t('Lap')
              : system.zh
                ? '复位'
                : t('Reset')}
          </button>
          <button
            type="button"
            data-testid={tid('phone-stopwatch-toggle')}
            className={
              system.stopwatchRunning
                ? 'phone-stopwatch-stop'
                : 'phone-stopwatch-start'
            }
            onClick={system.toggleStopwatch}
          >
            {system.stopwatchRunning
              ? system.zh
                ? '停止'
                : t('Stop')
              : system.zh
                ? '启动'
                : t('Start')}
          </button>
        </div>
      </div>
      <div className="phone-stopwatch-laps">
        {system.stopwatchLaps.map((lap, i) => (
          <div key={`${lap}-${i}`}>
            <span>
              {system.zh ? '第' : t('Lap ')}
              {system.stopwatchLaps.length - i}
              {system.zh ? '次' : ''}
            </span>
            <span>{stopwatchText(lap)}</span>
          </div>
        ))}
      </div>
      <p className="phone-clock-footer">
        <Clock3 size={17} />
        {system.zh
          ? '离开此应用后仍会继续计时'
          : t('Keeps time while you explore other apps')}
      </p>
    </AppFrame>
  );
}

function SettingsApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  return (
    <AppFrame
      title={system.zh ? '设置' : t('Settings')}
      system={system}
      className="phone-settings-app"
    >
      <div className="phone-settings-scroll">
        <div className="phone-settings-profile">
          <span>D</span>
          <div>
            <strong>{system.zh ? '你的 Duo' : t('Your Duo')}</strong>
            <p>
              {system.zh
                ? '独立交互模拟 · 本地体验'
                : t('Independent interactive demo · Local experience')}
            </p>
          </div>
        </div>
        <h2>{system.zh ? '显示与声音' : t('DISPLAY & SOUND')}</h2>
        <div className="phone-settings-group">
          <label className="phone-setting-row">
            <span>
              <Sun size={20} />
              {system.zh ? '常亮显示（模拟）' : t('Always-on display (demo)')}
            </span>
            <input
              type="checkbox"
              role="switch"
              data-testid={tid('phone-always-on')}
              aria-checked={system.alwaysOn}
              checked={system.alwaysOn}
              onChange={(event) => system.setAlwaysOn(event.target.checked)}
            />
          </label>
          <label className="phone-setting-row">
            <span>
              <Moon size={20} />
              {system.zh ? '深色外观' : t('Dark appearance')}
            </span>
            <input
              data-testid={tid('phone-dark-mode')}
              type="checkbox"
              role="switch"
              aria-checked={system.darkMode}
              checked={system.darkMode}
              onChange={(event) => system.setDarkMode(event.target.checked)}
            />
          </label>
          <label className="phone-setting-row">
            <span>
              {system.muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              {system.zh ? '模拟器静音' : t('Simulator sounds off')}
            </span>
            <input
              type="checkbox"
              role="switch"
              aria-checked={system.muted}
              checked={system.muted}
              onChange={(event) => system.setMuted(event.target.checked)}
            />
          </label>
          <label className="phone-brightness-row">
            <span>
              <Sun size={20} />
              {system.zh ? '屏幕亮度' : t('Screen brightness')}
            </span>
            <input
              type="range"
              min="0.35"
              max="1"
              step="0.01"
              value={system.brightness}
              data-testid={tid('phone-brightness')}
              onChange={(event) =>
                system.setBrightness(Number(event.target.value))
              }
            />
          </label>
        </div>
        <h2>{system.zh ? '壁纸' : t('WALLPAPER')}</h2>
        <div className="phone-settings-group">
          <button
            type="button"
            className="phone-setting-row"
            onClick={() => system.openApp('photos')}
          >
            <span>
              <Images size={20} />
              {system.zh ? '从照片选择壁纸' : t('Choose a photo')}
            </span>
            <ChevronRight size={17} />
          </button>
          <button
            type="button"
            className="phone-setting-row"
            onClick={() => system.setWallpaper(null)}
          >
            <span>
              <Wallpaper size={20} />
              {system.zh ? '恢复默认壁纸' : t('Restore default wallpaper')}
            </span>
            {!system.wallpaperId ? <Check size={18} /> : null}
          </button>
        </div>
        <h2>{system.zh ? '设备' : t('DEVICE')}</h2>
        <div className="phone-settings-group">
          <button
            type="button"
            className="phone-setting-row"
            data-testid={tid('phone-lock')}
            onClick={system.lock}
          >
            <span>
              <LockKeyhole size={19} />
              {system.zh ? '锁定屏幕' : t('Lock screen')}
            </span>
            <ChevronRight size={17} />
          </button>
          <button
            type="button"
            className="phone-setting-row"
            onClick={system.sleep}
          >
            <span>
              <Moon size={19} />
              {system.zh ? '熄灭屏幕' : t('Turn display off')}
            </span>
            <ChevronRight size={17} />
          </button>
        </div>
        <p className="phone-settings-footnote">
          {system.zh
            ? '这是浏览器中的独立交互模拟，不是真实 iOS。照片与备忘录保存在当前浏览器，可在照片应用中逐张删除。'
            : t(
                'An independent browser simulation, not iOS. Photos and notes stay in this browser. Remove photos individually from the Photos app.'
              )}
        </p>
      </div>
    </AppFrame>
  );
}

const articles = {
  en: [
    {
      id: 'welcome',
      title: 'Make room for your day',
      tag: 'GETTING STARTED',
      body: 'Start on the outside screen, then open the device and keep exploring. Your note, selected app, photos, and wallpaper stay with you as the display changes.',
      section: 'A phone you can make your own',
      detail:
        'Add a photo from your device, set it as the wallpaper, and write a note directly on the screen. The calculator and stopwatch work too. This is an independent browser demo with a selection of working apps—not a complete copy of iOS.',
    },
    {
      id: 'photos',
      title: 'Your memories, a wider view',
      tag: 'PHOTOS & WALLPAPER',
      body: 'Open Photos and tap the plus button. You can add up to 12 JPG, PNG, or WebP photos, each under 15 MB. Imported images are resized for this demo and stored in this browser.',
      section: 'Keep a favorite close',
      detail:
        'Open a photo, tap the heart to favorite it, or tap the wallpaper icon to put it on both screens. Deleting a photo only removes the demo’s local copy. Your original file is never changed or uploaded.',
    },
    {
      id: 'privacy',
      title: 'A little guide to this demo',
      tag: 'HOW IT WORKS',
      body: 'This browser experience reconstructs a foldable phone for hands-on exploration. The hardware model and app interfaces are independent simulations. They do not run iOS or connect to phone services.',
      section: 'Local by design',
      detail:
        'Notes, photos, and preferences are saved locally when browser storage is available. Camera access is requested only after you tap Start Camera. Closing the camera stops the live stream. This Safari-style app searches only the three built-in guide articles.',
    },
  ],
  zh: [
    {
      id: 'welcome',
      title: '给日常，多一点空间',
      tag: '开始体验',
      body: '先在外屏上开始，再展开设备继续探索。你正在编辑的备忘录、打开的应用、照片和壁纸，都会随着屏幕形态保留下来。',
      section: '把这部手机，变成你的',
      detail:
        '从本机导入照片，设成壁纸，直接在屏幕上写下想法。计算器和秒表也可以实际使用。这是包含部分可用应用的独立浏览器模拟，并非完整的 iOS 系统。',
    },
    {
      id: 'photos',
      title: '让你的回忆，完整展开',
      tag: '照片与壁纸',
      body: '打开照片，轻点右上角加号。可导入最多 12 张 JPG、PNG 或 WebP 照片，每张不超过 15 MB。图片会缩放至适合体验的尺寸，并保存在当前浏览器中。',
      section: '把喜欢的画面，放在身边',
      detail:
        '打开一张照片，轻点爱心收藏，或点壁纸图标同时设为锁屏和主屏幕壁纸。删除操作仅移除此模拟器中的本机副本，原始文件不会改变，也不会被上传。',
    },
    {
      id: 'privacy',
      title: '关于这次体验',
      tag: '它如何工作',
      body: '这个浏览器体验重建了一部可以动手探索的折叠手机。硬件模型与应用界面属于独立模拟，不会运行真实 iOS，也不会连接电话服务。',
      section: '留在本机，随时继续',
      detail:
        '当浏览器支持存储时，备忘录、照片和偏好会保存在本机。只有点下“启动相机”才会请求相机权限，离开相机会关闭视频流。这个 Safari 风格的应用只搜索内置的三篇体验指南。',
    },
  ],
};

function SafariApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  const all = localizeData(t, articles[system.zh ? 'zh' : 'en']);
  const article = all.find((item) => item.id === system.browserArticle);
  const query = system.browserQuery.trim().toLocaleLowerCase();
  const matches = all.filter((item) =>
    `${item.title} ${item.body} ${item.detail}`
      .toLocaleLowerCase()
      .includes(query)
  );
  return (
    <section className="phone-safari">
      <div className="phone-safari-content">
        {article ? (
          <article>
            <span>{article.tag}</span>
            <h1>{article.title}</h1>
            <p>{article.body}</p>
            <div className="phone-guide-landscape" />
            <h2>{article.section}</h2>
            <p>{article.detail}</p>
          </article>
        ) : (
          <>
            <div className="phone-safari-start">
              <Compass size={35} />
              <h1>{system.zh ? 'Duo 体验指南' : t('The Duo guide')}</h1>
              <p>
                {system.zh
                  ? '内置文章 · 可搜索与阅读'
                  : t('Built-in articles · Search and explore')}
              </p>
            </div>
            <div className="phone-safari-results">
              {matches.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  data-testid={tid(`phone-browser-article-${item.id}`)}
                  onClick={() => system.setBrowserArticle(item.id)}
                >
                  <span>{item.tag}</span>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <ChevronRight size={18} />
                </button>
              ))}
              {matches.length === 0 ? (
                <p className="phone-search-empty">
                  {system.zh
                    ? '未找到相关内置文章。'
                    : t('No matching built-in articles.')}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>
      <div className="phone-safari-bar">
        <button
          type="button"
          onClick={() => {
            system.setBrowserArticle(null);
            system.setBrowserQuery('');
          }}
          aria-label={system.zh ? '返回起始页' : t('Back to start page')}
        >
          <ChevronLeft size={22} />
        </button>
        <label>
          <Search size={15} />
          <input
            data-testid={tid('phone-browser-search')}
            value={system.browserQuery}
            onChange={(event) => {
              system.setBrowserQuery(event.target.value);
              system.setBrowserArticle(null);
            }}
            placeholder={
              system.zh ? '搜索内置指南' : t('Search the built-in guide')
            }
            aria-label={
              system.zh ? '搜索内置指南' : t('Search the built-in guide')
            }
          />
        </label>
        <span>{system.zh ? '本地' : t('Local')}</span>
      </div>
    </section>
  );
}

function CameraApp({ system }: { system: PhoneSystem }) {
  const t = useText();

  const snapshot = useContext(SnapshotContext);
  const surfaceActive = useContext(ActiveContext);
  const activeSurfaceRef = useRef(surfaceActive);
  activeSurfaceRef.current = surfaceActive;
  const tid = useIds();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const alive = useRef(true);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    alive.current = true;
    const stopWhenHidden = () => {
      if (document.hidden) {
        streamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setActive(false);
      }
    };
    document.addEventListener('visibilitychange', stopWhenHidden);
    return () => {
      alive.current = false;
      document.removeEventListener('visibilitychange', stopWhenHidden);
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);
  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  };
  useEffect(() => {
    if (!surfaceActive) {
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setActive(false);
    }
  }, [surfaceActive]);
  const startCamera = async () => {
    if (snapshot || busy || !surfaceActive) return;
    setBusy(true);
    setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      if (!alive.current || !activeSurfaceRef.current || document.hidden) {
        stream.getTracks().forEach((track) => {
          track.stop();
        });
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      if (
        !alive.current ||
        !activeSurfaceRef.current ||
        document.hidden ||
        streamRef.current !== stream
      ) {
        stream.getTracks().forEach((track) => {
          track.stop();
        });
        return;
      }
      setActive(true);
    } catch {
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      if (alive.current) setActive(false);
      if (alive.current)
        setError(
          system.zh
            ? '无法使用相机。请允许浏览器访问摄像头，或改为导入照片。'
            : t(
                'Camera unavailable. Allow camera access in your browser, or import a photo instead.'
              )
        );
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  const capture = async () => {
    const video = videoRef.current;
    if (!video?.videoWidth || busy) return;
    setBusy(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable.');
      context.drawImage(video, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92)
      );
      if (!blob) throw new Error('capture');
      const photo = await system.addPhoto(
        blob,
        `Duo-${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}.jpg`
      );
      if (photo) {
        system.playSystemSound();
        system.setNotice(
          photo.sessionOnly
            ? system.zh
              ? '照片已加入图库，但浏览器无法持久保存。'
              : t(
                  'Photo added for this session. Browser storage is unavailable.'
                )
            : system.zh
              ? '照片已加入本机图库。'
              : t('Photo added to your local library.')
        );
      }
    } catch {
      setError(
        system.zh
          ? '未能保存照片，请重试。'
          : t('Could not save the photo. Please try again.')
      );
    } finally {
      if (alive.current) setBusy(false);
    }
  };
  return (
    <section className="phone-camera-app">
      <div className="phone-camera-view">
        {!snapshot ? (
          <video
            ref={videoRef}
            muted
            playsInline
            aria-label={system.zh ? '实时相机预览' : t('Live camera preview')}
          />
        ) : system.currentPhotoUrl ? (
          <img src={system.currentPhotoUrl} alt="" />
        ) : null}
        {!active || snapshot ? (
          <div className="phone-camera-start">
            <Camera size={46} strokeWidth={1.2} />
            <h2>{system.zh ? '看看此刻的世界' : t('A view of right now')}</h2>
            <p>
              {system.zh
                ? '使用本机摄像头。只在你点击后请求权限，照片保存在本地。'
                : t(
                    'Use this device’s camera. Permission is requested only when you tap. Photos stay local.'
                  )}
            </p>
            <button
              type="button"
              data-testid={tid('phone-camera-start')}
              onClick={startCamera}
              disabled={busy}
              className="phone-primary"
            >
              {busy
                ? system.zh
                  ? '正在连接…'
                  : t('Connecting…')
                : system.zh
                  ? '启动相机'
                  : t('Start camera')}
            </button>
            <button type="button" onClick={system.importPhotos}>
              {system.zh ? '或从本机导入照片' : t('Or import a photo')}
            </button>
            {error ? <p className="phone-camera-error">{error}</p> : null}
          </div>
        ) : (
          <>
            <div className="phone-camera-grid">
              <i />
              <i />
            </div>
            <button
              type="button"
              className="phone-camera-stop"
              onClick={stopCamera}
            >
              {system.zh ? '关闭相机' : t('Stop camera')}
            </button>
          </>
        )}
      </div>
      <div className="phone-camera-controls">
        <button
          type="button"
          onClick={() => system.openApp('photos')}
          aria-label={system.zh ? '打开照片' : t('Open Photos')}
        >
          {system.currentPhotoUrl ? (
            <img src={system.currentPhotoUrl} alt="" />
          ) : (
            <Images size={26} />
          )}
        </button>
        <button
          type="button"
          data-testid={tid('phone-camera-capture')}
          className="phone-shutter"
          onClick={capture}
          disabled={!active || busy}
          aria-label={system.zh ? '拍摄照片' : t('Take photo')}
        />
        <span>{system.zh ? '照片' : t('PHOTO')}</span>
      </div>
    </section>
  );
}

function ControlCenter({ system }: { system: PhoneSystem }) {
  const t = useText();

  const tid = useIds();
  return (
    <div className="phone-control-panel">
      <header>
        <strong>{system.zh ? '控制中心' : t('Control Center')}</strong>
        <button
          type="button"
          onClick={() => system.setControlCenterOpen(false)}
          aria-label={system.zh ? '关闭控制中心' : t('Close Control Center')}
        >
          <X size={22} />
        </button>
      </header>
      <div className="phone-control-grid">
        <button
          type="button"
          aria-pressed={system.muted}
          onClick={() => system.setMuted(!system.muted)}
        >
          {system.muted ? <VolumeX /> : <Volume2 />}
          <span>
            {system.muted
              ? system.zh
                ? '静音已开启'
                : t('Sounds off')
              : system.zh
                ? '声音已开启'
                : t('Sounds on')}
          </span>
        </button>
        <button
          type="button"
          aria-pressed={system.darkMode}
          onClick={() => system.setDarkMode(!system.darkMode)}
        >
          <Moon />
          <span>{system.zh ? '深色外观' : t('Dark appearance')}</span>
        </button>
        <button type="button" onClick={system.lock}>
          <LockKeyhole />
          <span>{system.zh ? '锁定屏幕' : t('Lock screen')}</span>
        </button>
        <button type="button" onClick={system.sleep}>
          <Moon />
          <span>{system.zh ? '熄屏' : t('Display off')}</span>
        </button>
      </div>
      <label className="phone-control-brightness">
        <Sun size={23} />
        <input
          type="range"
          data-testid={tid('phone-control-brightness')}
          min="0.35"
          max="1"
          step="0.01"
          value={system.brightness}
          onChange={(event) => system.setBrightness(Number(event.target.value))}
          aria-label={system.zh ? '屏幕亮度' : t('Screen brightness')}
        />
        <span>{Math.round(system.brightness * 100)}%</span>
      </label>
      <p>
        {system.zh
          ? '这些控制仅改变模拟器。'
          : t('These controls affect the simulator.')}
      </p>
    </div>
  );
}

function AppSwitcher({ system }: { system: PhoneSystem }) {
  const t = useText();

  return (
    <div className="phone-switcher">
      <header>
        <strong>{system.zh ? '最近使用' : t('Recent apps')}</strong>
        <button
          type="button"
          onClick={() => system.setSwitcherOpen(false)}
          aria-label={system.zh ? '关闭' : t('Close')}
        >
          <X size={22} />
        </button>
      </header>
      {system.recentApps.length ? (
        <div>
          {system.recentApps.map((app) => (
            <article key={app}>
              <button
                type="button"
                className="phone-switcher-close"
                onClick={() => system.dismissApp(app)}
                aria-label={`${system.zh ? '关闭' : t('Close')} ${system.zh ? appNames.zh[app] : t(appNames.en[app])}`}
              >
                <X size={16} />
              </button>
              <button type="button" onClick={() => system.openApp(app)}>
                <PhoneIcon app={app} />
                <strong>
                  {system.zh ? appNames.zh[app] : t(appNames.en[app])}
                </strong>
                {app === 'notes' ? (
                  <p>
                    {system.note ||
                      (system.zh
                        ? '记下你的想法'
                        : t('A place for your thoughts'))}
                  </p>
                ) : app === 'photos' && system.photos[0] ? (
                  <img src={system.photos[0].url} alt="" />
                ) : (
                  <span className="phone-switcher-open">
                    {system.zh ? '继续使用' : t('Continue')}{' '}
                    <ChevronRight size={15} />
                  </span>
                )}
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p>
          {system.zh
            ? '打开应用后，会显示在这里。'
            : t('Apps you open will appear here.')}
        </p>
      )}
    </div>
  );
}

export function PhoneOS({
  system,
  outer = false,
  snapshot = false,
  active = true,
}: {
  system: PhoneSystem;
  outer?: boolean;
  snapshot?: boolean;
  active?: boolean;
}) {
  const t = useText();

  const style = {
    '--phone-brightness': system.screenLightOn
      ? 1
      : system.sleeping && system.alwaysOn
        ? system.brightness * 0.34
        : system.brightness,
    '--phone-wallpaper': `url("${system.wallpaperUrl || DEFAULT_WALLPAPER_URL}")`,
  } as CSSProperties;
  const tid = (id: string) => (snapshot || !active ? undefined : id);
  const showWallpaper =
    system.mode === 'home' ||
    system.mode === 'lock' ||
    (system.sleeping && system.alwaysOn);
  return (
    <SnapshotContext.Provider value={snapshot || !active}>
      <ActiveContext.Provider value={active && !snapshot}>
        <div
          className={`phone-os${outer ? ' phone-os-outer' : ''}${system.darkMode ? ' phone-os-dark' : ''}${showWallpaper ? ' phone-os-wallpaper' : ''}${system.sleeping && system.alwaysOn ? ' phone-os-always-on' : ''}${system.app === 'calculator' || system.app === 'camera' ? ' phone-os-black-app' : ''}`}
          style={style}
          data-phone-snapshot={
            snapshot ? (outer ? 'outer' : 'inner') : undefined
          }
          data-phone-live={!snapshot ? (outer ? 'outer' : 'inner') : undefined}
          data-mode={system.mode}
          data-app={system.app}
          aria-hidden={snapshot || !active || undefined}
          inert={snapshot || !active || undefined}
          onPointerDown={(event) => event.stopPropagation()}
          onPointerMove={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onWheel={(event) => event.stopPropagation()}
        >
          {showWallpaper ? <PhoneWallpaper system={system} /> : null}
          {system.sleeping ? (
            <button
              type="button"
              className="phone-sleep-screen"
              data-testid={tid('phone-wake')}
              onClick={system.wake}
              aria-label={
                system.zh ? '轻点唤醒屏幕' : t('Tap to wake the display')
              }
            >
              {system.alwaysOn ? (
                <span className="phone-aod-time">
                  <span>
                    {system.time.toLocaleDateString(
                      languageInfo[system.locale].format,
                      { weekday: 'long', month: 'long', day: 'numeric' }
                    )}
                  </span>
                  <strong>
                    {system.time.toLocaleTimeString(
                      system.locale === 'en'
                        ? 'en-GB'
                        : languageInfo[system.locale].format,
                      { hour: '2-digit', minute: '2-digit', hour12: false }
                    )}
                  </strong>
                </span>
              ) : null}
            </button>
          ) : (
            <>
              <StatusBar system={system} />
              {system.mode === 'lock' ? (
                <LockScreen system={system} />
              ) : system.mode === 'home' ? (
                <HomeScreen system={system} />
              ) : system.app === 'photos' ? (
                <PhotosApp system={system} />
              ) : system.app === 'notes' ? (
                <NotesApp system={system} />
              ) : system.app === 'calculator' ? (
                <CalculatorApp system={system} />
              ) : system.app === 'clock' ? (
                <ClockApp system={system} />
              ) : system.app === 'settings' ? (
                <SettingsApp system={system} />
              ) : system.app === 'camera' ? (
                <CameraApp system={system} />
              ) : system.app === 'read' ? (
                <SafariApp system={system} />
              ) : (
                <HomeScreen system={system} />
              )}
              {system.mode !== 'lock' ? (
                <div className="phone-system-navigation">
                  <button
                    type="button"
                    className="phone-recents-button"
                    data-testid={tid('phone-recents')}
                    onClick={() => system.setSwitcherOpen(!system.switcherOpen)}
                    aria-label={system.zh ? '最近使用的应用' : t('Recent apps')}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="phone-home-indicator"
                    data-testid={tid('phone-home')}
                    onClick={system.goHome}
                    aria-label={
                      system.zh ? '返回主屏幕' : t('Go to Home Screen')
                    }
                  />
                  <button
                    type="button"
                    className="phone-controls-button"
                    onClick={() =>
                      system.setControlCenterOpen(!system.controlCenterOpen)
                    }
                    aria-label={system.zh ? '控制中心' : t('Control Center')}
                  >
                    <SlidersHorizontal size={15} />
                  </button>
                </div>
              ) : (
                <div className="phone-lock-indicator" />
              )}
              {system.switcherOpen ? <AppSwitcher system={system} /> : null}
              {system.controlCenterOpen ? (
                <ControlCenter system={system} />
              ) : null}
              {system.notice ? (
                <div
                  className="phone-toast"
                  role={snapshot ? undefined : 'status'}
                >
                  {system.notice}
                </div>
              ) : null}
            </>
          )}
          {system.screenLightOn ? (
            <button
              type="button"
              className="phone-screen-light"
              onClick={() => system.setScreenLightOn(false)}
              aria-label={
                system.zh ? '关闭屏幕照明' : t('Turn screen light off')
              }
            >
              <Sun size={30} />
              <span>
                {system.zh
                  ? '轻点关闭屏幕照明'
                  : t('Tap to turn screen light off')}
              </span>
            </button>
          ) : null}
        </div>
      </ActiveContext.Provider>
    </SnapshotContext.Provider>
  );
}
