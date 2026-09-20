'use client';
import type { Language } from '@/lib/guide/locales/config';
import { useText } from '@/lib/guide/locales/provider';

import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

export type PhoneApp =
  | 'home'
  | 'read'
  | 'photos'
  | 'notes'
  | 'calculator'
  | 'clock'
  | 'settings'
  | 'camera';
export type PhoneMode = 'sleep' | 'lock' | 'home' | 'app';
export const DEFAULT_WALLPAPER_URL =
  '/experience/wallpaper/dune_close_3k_cropped-wallpaper_png.png';
export type PhonePhoto = {
  id: string;
  name: string;
  url: string;
  favorite: boolean;
  createdAt: number;
  sessionOnly?: boolean;
};
type StoredPhoto = Omit<PhonePhoto, 'url'> & { blob: Blob };
type Preferences = {
  wallpaperId: string | null;
  brightness: number;
  darkMode: boolean;
  muted: boolean;
  alwaysOn: boolean;
};

const PREF_KEY = 'duo-phone-preferences';
const NOTE_KEY = 'duo-studio-note';
const MAX_PHOTOS = 12;
const MAX_BYTES = 15 * 1024 * 1024;
let database: Promise<IDBDatabase> | null = null;

function openPhotoDatabase() {
  if (!database) {
    database = new Promise<IDBDatabase>((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('Photo storage is unavailable.'));
        return;
      }
      const request = indexedDB.open('duo-phone-demo', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('photos')) {
          db.createObjectStore('photos', { keyPath: 'id' });
        }
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => {
          request.result.close();
          database = null;
        };
        resolve(request.result);
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Photo storage is busy.'));
    }).catch((error) => {
      database = null;
      throw error;
    });
  }
  return database;
}

async function readPhotos() {
  const db = await openPhotoDatabase();
  return new Promise<StoredPhoto[]>((resolve, reject) => {
    const transaction = db.transaction('photos', 'readonly');
    const request = transaction.objectStore('photos').getAll();
    request.onsuccess = () => resolve(request.result as StoredPhoto[]);
    request.onerror = () => reject(request.error);
  });
}

async function writePhoto(record: StoredPhoto | string, remove = false) {
  const db = await openPhotoDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('photos', 'readwrite');
    const store = transaction.objectStore('photos');
    if (remove && typeof record === 'string') store.delete(record);
    else store.put(record);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function resizePhoto(file: Blob): Promise<Blob> {
  const temporaryUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error('This image could not be read.'));
      element.src = temporaryUrl;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error('This image has no dimensions.');
    }
    const factor = Math.min(
      1,
      1600 / Math.max(image.naturalWidth, image.naturalHeight)
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * factor));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * factor));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is unavailable.');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error('Image conversion failed.')),
        file.type === 'image/png' ? 'image/png' : 'image/jpeg',
        0.91
      );
    });
  } finally {
    URL.revokeObjectURL(temporaryUrl);
  }
}

// A small arithmetic parser; calculator input is never executed as JavaScript.
export function calculatePhoneExpression(expression: string): number {
  const source = expression
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-');
  const tokens = source.match(
    /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[()+*/%-]/gi
  );
  if (!tokens || tokens.join('') !== source) {
    throw new Error('Invalid expression.');
  }
  let at = 0;
  const atom = (): number => {
    const token = tokens[at++];
    let value: number;
    if (token === '-' || token === '−') value = -atom();
    else if (token === '+') value = atom();
    else if (token === '(') {
      value = sum();
      if (tokens[at++] !== ')') throw new Error('Unclosed expression.');
    } else {
      value = Number(token);
      if (!Number.isFinite(value)) throw new Error('Invalid number.');
    }
    while (tokens[at] === '%') {
      at += 1;
      value /= 100;
    }
    return value;
  };
  const product = (): number => {
    let value = atom();
    while (tokens[at] === '*' || tokens[at] === '/') {
      const operation = tokens[at++];
      const right = atom();
      value = operation === '*' ? value * right : value / right;
    }
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[at] === '+' || tokens[at] === '-') {
      const operation = tokens[at++];
      const right = product();
      value = operation === '+' ? value + right : value - right;
    }
    return value;
  };
  const answer = sum();
  if (at !== tokens.length || !Number.isFinite(answer)) {
    throw new Error('The calculation has no finite result.');
  }
  return Number(answer.toPrecision(12));
}

export function usePhoneSystem(locale: Language) {
  const t = useText();

  const zh = locale === 'zh';
  const [app, setApp] = useState<PhoneApp>('home');
  const [mode, setMode] = useState<PhoneMode>('lock');
  // A deterministic boot clock avoids a server/browser time-zone mismatch.
  const [time, setTime] = useState(() => new Date(2026, 3, 1, 9, 41));
  const [note, updateNote] = useState('');
  const [photos, setPhotos] = useState<PhonePhoto[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [wallpaperId, setWallpaperId] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  const [muted, setMuted] = useState(false);
  const [alwaysOn, setAlwaysOn] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState('');
  const [recentApps, setRecentApps] = useState<PhoneApp[]>([]);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [screenLightOn, setScreenLightOn] = useState(false);
  const [calculator, setCalculator] = useState('0');
  const [calculated, setCalculated] = useState(false);
  const [stopwatchElapsed, setStopwatchElapsed] = useState(0);
  const [stopwatchStartedAt, setStopwatchStartedAt] = useState<number | null>(
    null
  );
  const [stopwatchTick, setStopwatchTick] = useState(0);
  const [stopwatchLaps, setStopwatchLaps] = useState<number[]>([]);
  const [browserQuery, setBrowserQuery] = useState('');
  const [browserArticle, setBrowserArticle] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoRecords = useRef(new Map<string, StoredPhoto>());
  const photoUrls = useRef(new Map<string, string>());
  const storageAvailableRef = useRef(true);
  const audioRef = useRef<AudioContext | null>(null);
  const photosRef = useRef(photos);
  const importBusy = useRef(false);
  const photoSlots = useRef(0);
  const mounted = useRef(true);
  photosRef.current = photos;

  useEffect(() => {
    setTime(new Date());
    const interval = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;
    mounted.current = true;
    try {
      updateNote(localStorage.getItem(NOTE_KEY) || '');
      let preferences: Partial<Preferences> = {};
      const rawPreferences = localStorage.getItem(PREF_KEY);
      try {
        const value = JSON.parse(rawPreferences || '{}');
        if (value && typeof value === 'object') preferences = value;
      } catch {
        // A malformed preference record does not make storage unavailable.
      }
      if (typeof preferences.wallpaperId === 'string')
        setWallpaperId(preferences.wallpaperId);
      if (typeof preferences.brightness === 'number')
        setBrightness(Math.min(1, Math.max(0.35, preferences.brightness)));
      if (typeof preferences.darkMode === 'boolean')
        setDarkMode(preferences.darkMode);
      if (typeof preferences.muted === 'boolean') setMuted(preferences.muted);
      if (typeof preferences.alwaysOn === 'boolean')
        setAlwaysOn(preferences.alwaysOn);
    } catch {
      setStorageAvailable(false);
    }
    readPhotos()
      .then((records) => {
        if (cancelled) return;
        const loaded = records
          .filter((record) => record.blob instanceof Blob)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, MAX_PHOTOS)
          .map((record) => {
            photoRecords.current.set(record.id, record);
            const url = URL.createObjectURL(record.blob);
            photoUrls.current.set(record.id, url);
            return {
              id: record.id,
              name: record.name,
              favorite: record.favorite,
              createdAt: record.createdAt,
              url,
            };
          });
        setPhotos(loaded);
      })
      .catch(() => {
        if (!cancelled) setStorageAvailable(false);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
      mounted.current = false;
      for (const url of photoUrls.current.values()) URL.revokeObjectURL(url);
      photoUrls.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        PREF_KEY,
        JSON.stringify({ wallpaperId, brightness, darkMode, muted, alwaysOn })
      );
    } catch {
      setStorageAvailable(false);
    }
  }, [wallpaperId, brightness, darkMode, muted, alwaysOn, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 5500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (stopwatchStartedAt === null) return;
    const interval = window.setInterval(() => setStopwatchTick(Date.now()), 50);
    return () => window.clearInterval(interval);
  }, [stopwatchStartedAt]);

  const storageWarning = useCallback(() => {
    storageAvailableRef.current = false;
    setStorageAvailable(false);
    setNotice(
      zh
        ? '浏览器无法保存数据，本次操作仅在当前页面有效。'
        : t(
            'Browser storage is unavailable. Changes last for this session only.'
          )
    );
  }, [zh]);

  const setNote = useCallback(
    (value: string) => {
      updateNote(value);
      try {
        localStorage.setItem(NOTE_KEY, value);
      } catch {
        storageWarning();
      }
    },
    [storageWarning]
  );

  const openApp = useCallback((next: PhoneApp) => {
    setScreenLightOn(false);
    setApp(next);
    setMode(next === 'home' ? 'home' : 'app');
    setSwitcherOpen(false);
    setControlCenterOpen(false);
    if (next !== 'home')
      setRecentApps((items) =>
        [next, ...items.filter((item) => item !== next)].slice(0, 7)
      );
  }, []);
  const goHome = useCallback(() => openApp('home'), [openApp]);
  const unlock = useCallback(() => {
    setMode(app === 'home' ? 'home' : 'app');
  }, [app]);
  const lock = useCallback(() => {
    setScreenLightOn(false);
    setMode('lock');
    setSwitcherOpen(false);
    setControlCenterOpen(false);
  }, []);
  const sleep = useCallback(() => {
    setScreenLightOn(false);
    setMode('sleep');
    setSwitcherOpen(false);
    setControlCenterOpen(false);
  }, []);
  const wake = useCallback(() => setMode('lock'), []);
  const toggleSleep = useCallback(() => {
    setScreenLightOn(false);
    setMode((current) => (current === 'sleep' ? 'lock' : 'sleep'));
    setSwitcherOpen(false);
    setControlCenterOpen(false);
  }, []);

  const addPhoto = useCallback(
    async (blob: Blob, name: string) => {
      if (!hydrated) {
        setNotice(
          zh
            ? '图库正在载入，请稍候再试。'
            : t('The library is loading. Please try again in a moment.')
        );
        return null;
      }
      if (photosRef.current.length + photoSlots.current >= MAX_PHOTOS) {
        setNotice(
          zh
            ? '最多保存 12 张照片，请先删除一张。'
            : t('The library holds 12 photos. Remove one to add another.')
        );
        return null;
      }
      photoSlots.current += 1;
      try {
        const resized = await resizePhoto(blob);
        const id = crypto.randomUUID();
        const record: StoredPhoto = {
          id,
          name,
          blob: resized,
          favorite: false,
          createdAt: Date.now(),
        };
        let sessionOnly = false;
        try {
          await writePhoto(record);
        } catch {
          sessionOnly = true;
          if (mounted.current) storageWarning();
        }
        if (!mounted.current) return null;
        photoRecords.current.set(id, record);
        const url = URL.createObjectURL(resized);
        photoUrls.current.set(id, url);
        const item: PhonePhoto = {
          id,
          name,
          url,
          favorite: false,
          createdAt: record.createdAt,
          sessionOnly,
        };
        const next = [item, ...photosRef.current];
        photosRef.current = next;
        setPhotos(next);
        return item;
      } finally {
        photoSlots.current -= 1;
      }
    },
    [storageWarning, zh, hydrated]
  );

  const onFiles = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      event.target.value = '';
      if (!files.length || importBusy.current) return;
      if (!hydrated) {
        setNotice(
          zh
            ? '图库正在载入，请稍候再试。'
            : t('The library is loading. Please try again in a moment.')
        );
        return;
      }
      importBusy.current = true;
      setImporting(true);
      let imported = 0;
      let rejected = 0;
      try {
        for (const file of files) {
          if (!mounted.current) break;
          if (
            !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
            file.size > MAX_BYTES ||
            photosRef.current.length >= MAX_PHOTOS
          ) {
            rejected += 1;
            continue;
          }
          try {
            if (await addPhoto(file, file.name)) imported += 1;
            else rejected += 1;
          } catch {
            rejected += 1;
          }
        }
        if (!mounted.current) return;
        setSelectedPhotoId(null);
        openApp('photos');
        if (rejected > 0)
          setNotice(
            zh
              ? `已导入 ${imported} 张。仅支持 15 MB 内的 JPG、PNG、WebP，最多 12 张。`
              : t(
                  'Imported {0}. Use JPG, PNG or WebP under 15 MB, up to 12 photos.',
                  [imported]
                )
          );
        else if (imported > 0 && storageAvailableRef.current)
          setNotice(
            zh
              ? `已在本机保存 ${imported} 张照片。`
              : t('{0} photo{1} saved on this device.', [
                  imported,
                  imported === 1 ? '' : 's',
                ])
          );
      } finally {
        importBusy.current = false;
        if (mounted.current) setImporting(false);
      }
    },
    [addPhoto, openApp, zh, hydrated]
  );

  const importPhotos = useCallback(() => {
    if (!hydrated) {
      setNotice(
        zh
          ? '图库正在载入，请稍候再试。'
          : t('The library is loading. Please try again in a moment.')
      );
      return;
    }
    fileInputRef.current?.click();
  }, [hydrated, zh]);
  const deletePhoto = useCallback(
    async (id: string) => {
      try {
        await writePhoto(id, true);
      } catch {
        storageWarning();
      }
      const next = photosRef.current.filter((item) => item.id !== id);
      photosRef.current = next;
      setPhotos(next);
      setSelectedPhotoId((selected) => (selected === id ? null : selected));
      setWallpaperId((wallpaper) => (wallpaper === id ? null : wallpaper));
      photoRecords.current.delete(id);
      const url = photoUrls.current.get(id);
      if (url) URL.revokeObjectURL(url);
      photoUrls.current.delete(id);
    },
    [storageWarning]
  );

  const favoritePhoto = useCallback(
    async (id: string) => {
      const existing = photoRecords.current.get(id);
      if (!existing) return;
      const record = { ...existing, favorite: !existing.favorite };
      try {
        await writePhoto(record);
      } catch {
        storageWarning();
      }
      photoRecords.current.set(id, record);
      setPhotos((items) =>
        items.map((item) =>
          item.id === id ? { ...item, favorite: record.favorite } : item
        )
      );
    },
    [storageWarning]
  );

  const setWallpaper = useCallback(
    (id: string | null) => {
      setWallpaperId(id);
      setNotice(
        zh
          ? '锁屏与主屏幕壁纸已更新。'
          : t('Lock Screen and Home Screen wallpaper updated.')
      );
    },
    [zh]
  );

  const nextPhoto = useCallback((direction: number) => {
    const items = photosRef.current;
    if (!items.length) return;
    setSelectedPhotoId((id) => {
      const index = items.findIndex((item) => item.id === id);
      return items[
        (Math.max(index, 0) + direction + items.length) % items.length
      ].id;
    });
  }, []);

  const calculatorKey = useCallback(
    (key: string) => {
      if (key === 'AC') {
        setCalculator('0');
        setCalculated(false);
        return;
      }
      if (key === '=') {
        try {
          setCalculator(String(calculatePhoneExpression(calculator)));
        } catch {
          setCalculator(zh ? '错误' : t('Error'));
        }
        setCalculated(true);
        return;
      }
      if (key === '±') {
        try {
          setCalculator(String(-calculatePhoneExpression(calculator)));
          setCalculated(true);
        } catch {
          setCalculator('0');
        }
        return;
      }
      setCalculator((current) => {
        if (key === '⌫') return current.slice(0, -1) || '0';
        if (!/^[0-9e.+×÷%()−-]+$/i.test(current)) current = '0';
        const operator = ['+', '−', '×', '÷'].includes(key);
        if (operator) {
          const normalized = key === '−' ? '-' : key;
          return /[+×÷-]$/.test(current)
            ? current.slice(0, -1) + normalized
            : current + normalized;
        }
        if (current.length > 35) return current;
        if (key === '%')
          return /[\d)%]$/.test(current) ? `${current}%` : current;
        if (calculated || current === '0') return key === '.' ? '0.' : key;
        if (key === '.' && /\d*\.\d*$/.test(current)) return current;
        return current + key;
      });
      setCalculated(false);
    },
    [calculator, calculated, zh]
  );

  const stopwatchMs =
    stopwatchElapsed +
    (stopwatchStartedAt === null
      ? 0
      : Math.max(0, (stopwatchTick || Date.now()) - stopwatchStartedAt));
  const toggleStopwatch = useCallback(() => {
    if (stopwatchStartedAt === null) {
      setStopwatchTick(Date.now());
      setStopwatchStartedAt(Date.now());
    } else {
      setStopwatchElapsed(
        (elapsed) => elapsed + Date.now() - stopwatchStartedAt
      );
      setStopwatchStartedAt(null);
    }
  }, [stopwatchStartedAt]);
  const resetStopwatch = useCallback(() => {
    setStopwatchElapsed(0);
    setStopwatchStartedAt(null);
    setStopwatchTick(0);
    setStopwatchLaps([]);
  }, []);
  const lapStopwatch = useCallback(() => {
    if (stopwatchStartedAt !== null)
      setStopwatchLaps((laps) =>
        [stopwatchElapsed + Date.now() - stopwatchStartedAt, ...laps].slice(
          0,
          25
        )
      );
  }, [stopwatchElapsed, stopwatchStartedAt]);

  const playSystemSound = useCallback(() => {
    if (muted) return;
    try {
      const context = audioRef.current || new AudioContext();
      audioRef.current = context;
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(840, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        420,
        context.currentTime + 0.06
      );
      gain.gain.setValueAtTime(0.028, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + 0.065
      );
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.07);
    } catch {
      // Sound is optional; visual controls still work if audio is unavailable.
    }
  }, [muted]);
  useEffect(
    () => () => {
      void audioRef.current?.close();
    },
    []
  );
  const clearNotice = useCallback(() => setNotice(''), []);
  const dismissApp = useCallback(
    (dismissed: PhoneApp) => {
      setRecentApps((items) => items.filter((item) => item !== dismissed));
      if (app === dismissed) goHome();
    },
    [app, goHome]
  );

  const currentPhoto =
    photos.find((item) => item.id === selectedPhotoId) || null;
  return {
    locale,
    zh,
    app,
    mode,
    time,
    note,
    photos,
    selectedPhotoId,
    currentPhoto,
    currentPhotoUrl: currentPhoto?.url || photos[0]?.url || null,
    wallpaperUrl: photos.find((item) => item.id === wallpaperId)?.url || null,
    wallpaperId,
    brightness,
    darkMode,
    muted,
    alwaysOn,
    hydrated,
    storageAvailable,
    importing,
    notice,
    recentApps,
    switcherOpen,
    controlCenterOpen,
    screenLightOn,
    locked: mode === 'lock',
    sleeping: mode === 'sleep',
    fileInputRef,
    onFiles,
    importPhotos,
    addPhoto,
    deletePhoto,
    favoritePhoto,
    setSelectedPhotoId,
    nextPhoto,
    setWallpaper,
    setBrightness,
    setDarkMode,
    setMuted,
    setAlwaysOn,
    setNote,
    setNotice,
    setSwitcherOpen,
    setControlCenterOpen,
    setScreenLightOn,
    openApp,
    goHome,
    unlock,
    lock,
    sleep,
    wake,
    toggleSleep,
    clearNotice,
    dismissApp,
    playSystemSound,
    calculator,
    calculatorKey,
    stopwatchMs,
    stopwatchRunning: stopwatchStartedAt !== null,
    stopwatchLaps,
    toggleStopwatch,
    resetStopwatch,
    lapStopwatch,
    browserQuery,
    setBrowserQuery,
    browserArticle,
    setBrowserArticle,
  };
}

export type PhoneSystem = ReturnType<typeof usePhoneSystem>;
