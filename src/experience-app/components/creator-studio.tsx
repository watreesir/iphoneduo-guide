'use client';
import { websiteApi } from './website-api';
import { useText } from '@/lib/guide/locales/provider';

import {
  ArrowLeft,
  Check,
  Film,
  Globe2,
  ImagePlus,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Language } from '@/lib/guide/site';
import {
  ReferenceCanvas,
  type ReferenceViewerApi,
  ROLLED_VIEWS,
} from './reference-canvas';
import { preloadDefaultScreens } from './default-screens';
import { ReferenceShowcase, poses } from './reference-showcase';
import {
  drawFilmAsset,
  filmFrame,
  filmPoses,
  type FilmAsset,
  type FilmCrop,
  type FilmTemplate,
} from './film-timeline';
import { rasterizeWebsite } from './website-preview';
import '@/styles/creator-studio.css';

const defaultCrop: FilmCrop = { fit: 'cover', zoom: 1, x: 0, y: 0 };
// Viewer scene for each film shot.
const filmViews = [0, 0, 1, 2, 4, 0];
const MAX_ASSETS = 12;
type Shot = FilmCrop & { assetId?: string };
function cleanupAsset(asset: FilmAsset) {
  if (asset.source instanceof HTMLVideoElement) {
    asset.source.pause();
    asset.source.removeAttribute('src');
    asset.source.load();
  }
  URL.revokeObjectURL(asset.url);
}
async function loadAsset(file: File): Promise<FilmAsset> {
  const video = ['video/mp4', 'video/webm', 'video/quicktime'].includes(
    file.type
  );
  if (
    (!video &&
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) ||
    file.size > (video ? 80 : 15) * 1024 * 1024
  )
    throw new Error('format');
  let url = URL.createObjectURL(file);
  let source: HTMLImageElement | HTMLVideoElement = video
    ? document.createElement('video')
    : new Image();
  try {
    if (!video) {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      }).catch(() => createImageBitmap(file));
      const maxEdge = Math.max(bitmap.width, bitmap.height);
      const scale = maxEdge > 2560 ? 2560 / maxEdge : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        bitmap.close();
        throw new Error('decode');
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(
          resolve,
          file.type === 'image/png' ? 'image/png' : 'image/jpeg',
          0.92
        )
      );
      if (!blob) throw new Error('decode');
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      source = new Image();
      source.src = url;
      await source.decode();
    } else
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('decode')), 12000);
        const done = () => {
          clearTimeout(timer);
          resolve();
        };
        source.onerror = () => {
          clearTimeout(timer);
          reject(new Error('decode'));
        };
        if (source instanceof HTMLVideoElement) {
          source.muted = true;
          source.loop = true;
          source.playsInline = true;
          source.preload = 'auto';
          source.onloadeddata = done;
        }
        source.src = url;
      });
    const width =
      source instanceof HTMLVideoElement
        ? source.videoWidth
        : source.naturalWidth;
    const height =
      source instanceof HTMLVideoElement
        ? source.videoHeight
        : source.naturalHeight;
    if (!width || !height || width * height > 50_000_000)
      throw new Error('size');
    return {
      id: crypto.randomUUID(),
      name: file.name,
      url,
      kind: video ? 'video' : 'image',
      source,
      width,
      height,
    };
  } catch (error) {
    if (source instanceof HTMLVideoElement) {
      source.removeAttribute('src');
      source.load();
    }
    URL.revokeObjectURL(url);
    throw error;
  }
}
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function wrap(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
  lines: number
) {
  const words = [...text];
  let row = '';
  let count = 0;
  for (const word of words) {
    if (context.measureText(row + word).width > width) {
      context.fillText(row, x, y + count * lineHeight);
      count++;
      row = '';
      if (count >= lines) return;
    }
    row += word;
  }
  if (row) context.fillText(row, x, y + count * lineHeight);
}
export function CreatorStudio({
  locale,
  onClose,
  openWebsite = false,
  integrated = false,
}: {
  locale: Language;
  onClose: () => void;
  openWebsite?: boolean;
  integrated?: boolean;
}) {
  const t = useText();

  const zh = locale === 'zh';
  const [assets, setAssets] = useState<FilmAsset[]>([]);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  const [shots, setShots] = useState<Shot[]>(() =>
    (integrated ? poses : filmPoses).map(() => ({ ...defaultCrop }))
  );
  const [shot, setShot] = useState(0);
  const [template, setTemplate] = useState<FilmTemplate>('tour');
  const [duration, setDuration] = useState(18);
  const [ratio, setRatio] = useState('16:9');
  const [running, setRunning] = useState(false);
  const [visible, setVisible] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(openWebsite);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [generating, setGenerating] = useState(false);
  const [title, setTitle] = useState(t('Hello, you.'));
  const [subtitle, setSubtitle] = useState(t('A little surprise inside.'));
  const [websiteResult, setWebsiteResult] = useState<{
    hostname: string;
    html?: string;
    sections: { title: string; text: string }[];
  } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (website) {
      returnFocus.current = document.activeElement as HTMLElement;
      dialog.current?.showModal();
    } else returnFocus.current?.focus({ preventScroll: true });
  }, [website]);
  const stage = useRef<HTMLDivElement>(null);
  const viewer = useRef<ReferenceViewerApi | undefined>(undefined);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const exportCanvas = useRef<HTMLCanvasElement | null>(null);
  const cancelExport = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const importLock = useRef(false);
  const mounted = useRef(true);
  const [canvases, setCanvases] = useState<{
    inner: HTMLCanvasElement;
    outer: HTMLCanvasElement;
  } | null>(null);
  const frame = running
    ? filmFrame(progress, template)
    : { shot, pose: filmPoses[shot] };
  const activeShot =
    integrated && running ? [3, 0, 1, 2, 4, 3][frame.shot] : frame.shot;
  const view = integrated && !running ? shot : filmViews[frame.shot];
  const rolled = ROLLED_VIEWS.includes(view);
  const selected = shots[shot];
  const mediaIds =
    template === 'reveal'
      ? [shots[integrated ? 3 : 0].assetId, shots[integrated ? 1 : 2].assetId]
      : [shots[activeShot].assetId];
  const liveMedia =
    visible &&
    (running ||
      (integrated &&
        assets.some(
          (asset) => asset.kind === 'video' && mediaIds.includes(asset.id)
        )));
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  const pause = useCallback(() => {
    setRunning(false);
    for (const asset of assetsRef.current)
      if (asset.source instanceof HTMLVideoElement) asset.source.pause();
    if (recorder.current?.state === 'recording') recorder.current.stop();
  }, []);
  useEffect(() => {
    mounted.current = true;
    const inner = document.createElement('canvas');
    inner.width = 1440;
    inner.height = 1012;
    const outer = document.createElement('canvas');
    outer.width = 720;
    outer.height = 1012;
    setCanvases({ inner, outer });
    const hide = () => {
      setVisible(!document.hidden);
      if (document.hidden) {
        cancelExport.current = true;
        pause();
      }
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      mounted.current = false;
      abort.current?.abort();
      cancelExport.current = true;
      if (recorder.current?.state === 'recording') recorder.current.stop();
      stream.current?.getTracks().forEach((t) => {
        t.stop();
      });
      assetsRef.current.forEach(cleanupAsset);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [pause]);
  useEffect(() => {
    if (!canvases || !visible) return;
    let raf = 0;
    const draw = () => {
      const outerShot =
        template === 'reveal' ? shots[integrated ? 3 : 0] : shots[activeShot];
      const innerShot =
        template === 'reveal' ? shots[integrated ? 1 : 2] : shots[activeShot];
      for (const [canvas, setting] of [
        [canvases.inner, innerShot],
        [canvases.outer, outerShot],
      ] as const) {
        const context = canvas.getContext('2d');
        if (context)
          drawFilmAsset(
            context,
            assets.find((a) => a.id === setting.assetId),
            setting,
            canvas === canvases.outer
              ? title
              : template === 'reveal'
                ? subtitle
                : title,
            canvas === canvases.outer
              ? zh
                ? '展开，发现你的故事。'
                : t('Open to find your story.')
              : subtitle,
            t('DUO / YOUR STORY'),
            rolled
          );
      }
      if (liveMedia) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [
    canvases,
    assets,
    shots,
    activeShot,
    rolled,
    template,
    title,
    subtitle,
    zh,
    running,
    visible,
    integrated,
    liveMedia,
  ]);
  useEffect(() => {
    for (const asset of assets) {
      if (!(asset.source instanceof HTMLVideoElement)) continue;
      const ids =
        template === 'reveal'
          ? [
              shots[integrated ? 3 : 0].assetId,
              shots[integrated ? 1 : 2].assetId,
            ]
          : [shots[activeShot].assetId];
      if (liveMedia && ids.includes(asset.id))
        void asset.source.play().catch(() => {
          if (mounted.current)
            setMessage(
              zh
                ? '视频无法播放，请换一种格式。'
                : t('This video could not play. Try another format.')
            );
        });
      else asset.source.pause();
    }
  }, [liveMedia, activeShot, assets, shots, template, zh, integrated]);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      setProgress(p);
      const output = exportCanvas.current;
      const source = viewer.current?.getCanvas();
      if (output && source) {
        const ctx = output.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, output.width, output.height);
          const scale = Math.min(
            output.width / source.width,
            output.height / source.height
          );
          const w = source.width * scale;
          const h = source.height * scale;
          ctx.drawImage(
            source,
            (output.width - w) / 2,
            (output.height - h) / 2,
            w,
            h
          );
        }
      }
      if (p >= 1) {
        pause();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, duration, pause]);
  const setCrop = (patch: Partial<Shot>) =>
    setShots((current) =>
      current.map((item, index) =>
        index === shot ? { ...item, ...patch } : item
      )
    );
  const addFiles = async (files: File[]) => {
    if (importLock.current) return 0;
    importLock.current = true;
    setImporting(true);
    let rejected = 0;
    const next: FilmAsset[] = [];
    for (const file of files.slice(0, MAX_ASSETS - assetsRef.current.length)) {
      try {
        const asset = await loadAsset(file);
        if (!mounted.current) {
          cleanupAsset(asset);
          break;
        }
        next.push(asset);
      } catch {
        rejected++;
      }
    }
    if (mounted.current) {
      const all = [...assetsRef.current, ...next];
      setAssets(all);
      if (next.length)
        setShots((current) =>
          current.map((s, i) => ({
            ...s,
            assetId: next[(i - shot + current.length) % next.length].id,
          }))
        );
      setMessage(
        rejected
          ? zh
            ? '部分素材无法读取。支持 JPG、PNG、WebP 和浏览器可播放的视频。'
            : t(
                'Some files could not be read. Use JPG, PNG, WebP or a browser-compatible video.'
              )
          : zh
            ? `已加入 ${next.length} 个素材，并自动分配镜头。`
            : t('{0} assets added and arranged across your shots.', [
                next.length,
              ])
      );
      setImporting(false);
      if (integrated && next.length) setSettingsOpen(true);
    } else next.forEach(cleanupAsset);
    importLock.current = false;
    return next.length;
  };
  const preview = () => {
    setProgress(0);
    setRunning(true);
    setMessage('');
  };
  const exportFilm = async () => {
    if (!ready || typeof MediaRecorder === 'undefined') {
      setMessage(
        zh
          ? '此浏览器不支持录制，请使用新版 Chrome 或 Safari。'
          : t('Recording is unavailable. Try a current Chrome or Safari.')
      );
      return;
    }
    const mime = [
      'video/mp4;codecs=avc1.424028',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mime) {
      setMessage(
        zh ? '没有可用的视频编码器。' : t('No supported video encoder.')
      );
      return;
    }
    cancelExport.current = false;
    setExporting(true);
    setMessage('');
    const defaultScreens =
      template !== 'reveal' &&
      title === t('Hello, you.') &&
      subtitle === t('A little surprise inside.') &&
      shots.some((item) => !item.assetId);
    if (defaultScreens) {
      try {
        await preloadDefaultScreens(filmViews);
      } catch {
        cancelExport.current = true;
        if (mounted.current)
          setMessage(
            zh ? '录制失败，请重试。' : t('Recording failed. Please try again.')
          );
      }
      if (cancelExport.current || !mounted.current) {
        if (mounted.current) setExporting(false);
        return;
      }
    }
    try {
      const output = document.createElement('canvas');
      [output.width, output.height] =
        ratio === '9:16'
          ? [1080, 1920]
          : ratio === '1:1'
            ? [1080, 1080]
            : [1920, 1080];
      exportCanvas.current = output;
      stream.current = output.captureStream(30);
      const media = new MediaRecorder(stream.current, {
        mimeType: mime,
        videoBitsPerSecond: 8_000_000,
      });
      recorder.current = media;
      const chunks: BlobPart[] = [];
      media.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      media.onerror = () => {
        cancelExport.current = true;
        pause();
        if (mounted.current)
          setMessage(
            zh ? '录制失败，请重试。' : t('Recording failed. Please try again.')
          );
      };
      media.onstop = () => {
        stream.current?.getTracks().forEach((t) => {
          t.stop();
        });
        exportCanvas.current = null;
        recorder.current = null;
        if (!mounted.current) return;
        setExporting(false);
        if (!cancelExport.current && chunks.length) {
          const extension = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
          download(
            new Blob(chunks, { type: mime }),
            `duo-story-${ratio.replace(':', 'x')}.${extension}`
          );
          setMessage(
            zh
              ? `已导出 ${extension.toUpperCase()} 作品。`
              : t('{0} film exported.', [extension.toUpperCase()])
          );
        } else
          setMessage(
            zh
              ? '录制已取消，没有导出不完整的作品。'
              : t('Recording cancelled. No incomplete film was exported.')
          );
      };
      media.start(250);
      preview();
    } catch {
      stream.current?.getTracks().forEach((t) => {
        t.stop();
      });
      exportCanvas.current = null;
      setExporting(false);
      setMessage(
        zh
          ? '无法开始录制，请换一个浏览器。'
          : t('Could not start recording. Try another browser.')
      );
    }
  };
  const generateWebsite = async () => {
    setGenerating(true);
    setMessage('');
    abort.current = new AbortController();
    try {
      const response = await fetch(websiteApi('/api/experience/website'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl }),
        signal: abort.current.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (typeof result.html === 'string' && result.html.trim()) {
        try {
          const file = await rasterizeWebsite(
            result.html,
            abort.current.signal
          );
          if (!mounted.current) return;
          const added = await addFiles([file]);
          if (mounted.current && added) {
            setWebsite(false);
            setWebsiteResult(null);
            return;
          }
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError')
            throw error;
        }
      }
      if (Array.isArray(result.sections) && result.sections.length) {
        setWebsiteResult(result);
        return;
      }
      throw new Error('preview');
    } catch (error) {
      if (
        mounted.current &&
        !(error instanceof Error && error.name === 'AbortError')
      )
        setMessage(
          zh
            ? error instanceof Error &&
              error.message === 'This address is not supported.'
              ? '本地代理拦截了这个网址，开发服务器读不到页面。换一个能打开的公开网站，或直接上传截图。'
              : '页面无法显示在手机上。请换一个网址，或改用截图。'
            : error instanceof Error &&
                error.message === 'This address is not supported.'
              ? t(
                  'Local proxy DNS blocked this URL. Try another page, a screenshot, or production.'
                )
              : t(
                  'This page could not be shown. Try another URL or upload a screenshot.'
                )
        );
    } finally {
      if (mounted.current) setGenerating(false);
    }
  };
  const applyWebsite = async () => {
    if (!websiteResult) return;
    const files: File[] = [];
    for (const [index, section] of websiteResult.sections.entries()) {
      const canvas = document.createElement('canvas');
      canvas.width = 1440;
      canvas.height = 1012;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.fillStyle = index % 2 ? '#eee9dc' : '#133c46';
      ctx.fillRect(0, 0, 1440, 1012);
      ctx.fillStyle = index % 2 ? '#193b42' : '#f1e8d4';
      ctx.font = '500 28px system-ui';
      ctx.fillText(websiteResult.hostname.toUpperCase(), 90, 110);
      ctx.font = '500 88px Georgia';
      wrap(ctx, section.title, 90, 310, 1250, 105, 3);
      ctx.font = '400 33px system-ui';
      wrap(ctx, section.text, 90, 685, 1200, 48, 4);
      ctx.font = '500 25px system-ui';
      ctx.fillText(`0${index + 1} / YOUR STORY`, 90, 945);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (blob)
        files.push(
          new File([blob], `${section.title.slice(0, 35)}.png`, {
            type: 'image/png',
          })
        );
    }
    await addFiles(files);
    if (mounted.current) {
      setWebsite(false);
      setWebsiteResult(null);
    }
  };
  const disabled = running || importing || exporting;
  const poseList = integrated ? poses : filmPoses;
  const poseName = zh ? poseList[activeShot].zh : t(poseList[activeShot].en);
  const exportButton = (
    <button
      className="creator-export creator-primary"
      type="button"
      data-testid="creator-export"
      disabled={!ready || disabled}
      onClick={() => void exportFilm()}
    >
      {exporting ? <LoaderCircle className="creator-spin" size={18} /> : null}
      {zh ? '导出视频' : integrated ? t('Export video') : t('Export your film')}
    </button>
  );
  const workspace = (
    <div
      className={
        integrated
          ? 'creator-workspace creator-inline-workspace'
          : 'creator-workspace'
      }
    >
      <div className="creator-stage-column">
        {!integrated && (
          <div
            className="creator-stage creator-stage--studio"
            ref={stage}
            style={{ aspectRatio: ratio.replace(':', '/') }}
            data-testid="creator-stage"
            data-ready={ready}
          >
            {canvases && !failed && (
              <ReferenceCanvas
                locale={locale}
                ref={viewer}
                view={view}
                fold={frame.pose.angle / 180}
                playing={running && visible}
                mediaVersion={JSON.stringify([
                  shots,
                  assets.map((a) => a.id),
                  title,
                  subtitle,
                  template,
                  activeShot,
                  visible,
                ])}
                screens={
                  assets.length ||
                  title !== t('Hello, you.') ||
                  subtitle !== t('A little surprise inside.') ||
                  template === 'reveal'
                    ? canvases
                    : null
                }
                onReady={onReady}
                onFailure={onFailure}
              />
            )}
            {!ready && (
              <div className="creator-loading">
                {failed ? (
                  zh ? (
                    '此浏览器无法渲染 3D。请返回手机体验或使用支持 WebGL 的浏览器。'
                  ) : (
                    t(
                      '3D is unavailable. Return to the phone or use a WebGL-capable browser.'
                    )
                  )
                ) : (
                  <>
                    <LoaderCircle className="creator-spin" size={24} />
                    {zh ? '正在布置摄影棚…' : t('Setting your stage…')}
                  </>
                )}
              </div>
            )}
            <div className="creator-stage-label">
              <i />
              {poseName}
            </div>
            <span className="creator-stage-corner">DUO / STUDIO</span>
          </div>
        )}
        <div className="creator-playback">
          <button
            type="button"
            data-testid="creator-preview"
            disabled={!ready || importing || (exporting && !running)}
            onClick={() => {
              if (running) {
                cancelExport.current = true;
                pause();
              } else preview();
            }}
          >
            {running ? <Pause size={17} /> : <Play size={17} />}{' '}
            {running
              ? zh
                ? '停止'
                : t('Stop')
              : zh
                ? '播放作品'
                : integrated
                  ? t('Preview')
                  : t('Play your film')}
          </button>
          {integrated && exportButton}
          <progress value={progress} max={1} />
          <span>
            {String(Math.round(progress * duration)).padStart(2, '0')} /{' '}
            {duration}s
          </span>
        </div>
        {!integrated && (
          <fieldset
            className="creator-shots"
            aria-label={zh ? '镜头' : t('Shots')}
          >
            {filmPoses.map((pose, index) => {
              const media = assets.find((a) => a.id === shots[index].assetId);
              return (
                <button
                  key={pose.id}
                  type="button"
                  data-testid={`creator-shot-${index}`}
                  disabled={disabled}
                  aria-pressed={activeShot === index}
                  onClick={() => setShot(index)}
                >
                  <span className="creator-shot-image">
                    {media?.kind === 'image' ? (
                      <img src={media.url} alt="" />
                    ) : media?.kind === 'video' ? (
                      <Film size={23} />
                    ) : (
                      <span
                        className="creator-shot-line"
                        style={{
                          transform: `rotate(${index === 3 ? 90 : index * 6}deg)`,
                        }}
                      />
                    )}
                  </span>
                  <span>
                    <small>0{index + 1}</small>
                    {zh ? pose.zh : t(pose.en)}
                  </span>
                </button>
              );
            })}
          </fieldset>
        )}
      </div>
      <aside className="creator-editor">
        <div className="creator-editor-title">
          <span>{zh ? '制作你的作品' : t('Make it yours')}</span>
          {integrated ? (
            <button
              type="button"
              data-testid="reference-settings-close"
              aria-label={zh ? '关闭设置' : t('Close settings')}
              onClick={() => {
                setSettingsOpen(false);
                document
                  .querySelector<HTMLButtonElement>(
                    '[data-testid="reference-settings"]'
                  )
                  ?.focus();
              }}
            >
              <X size={18} />
            </button>
          ) : (
            <span>✳</span>
          )}
        </div>
        {integrated && (
          <label>
            {zh ? '当前场景' : t('Current scene')}
            <select
              data-testid="reference-media-scene"
              value={shot}
              disabled={disabled}
              onChange={(event) => setShot(Number(event.target.value))}
            >
              {poses.map((pose, index) => (
                <option key={pose.en} value={index}>
                  {zh ? pose.zh : t(pose.en)}
                </option>
              ))}
            </select>
          </label>
        )}
        <details className="creator-story" open={!integrated}>
          <summary>{zh ? '故事与动画' : t('Story & animation')}</summary>
          <fieldset disabled={disabled}>
            <legend>{zh ? '01 / 选择故事' : t('01 / THE STORY')}</legend>
            <div className="creator-template-options">
              {(['tour', 'reveal', 'loop'] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={template === value}
                  data-testid={`creator-template-${value}`}
                  onClick={() => setTemplate(value)}
                >
                  {value === 'tour'
                    ? zh
                      ? '产品巡游'
                      : t('Showcase')
                    : value === 'reveal'
                      ? zh
                        ? '折叠揭晓'
                        : t('A surprise')
                      : zh
                        ? '开合循环'
                        : t('The loop')}
                </button>
              ))}
            </div>
            {template === 'reveal' && (
              <p className="creator-help">
                {zh
                  ? integrated
                    ? '闭合场景是封面，横屏场景是展开后的惊喜。'
                    : '镜头 01 是外屏封面，镜头 03 是展开后的惊喜。'
                  : integrated
                    ? t(
                        'Closed is your cover. Landscape is the surprise inside.'
                      )
                    : t(
                        'Shot 01 is your cover. Shot 03 is the surprise inside.'
                      )}
              </p>
            )}
            <label>
              {zh ? '封面标题' : t('Cover line')}
              <input
                value={title}
                maxLength={22}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="creator-title"
              />
            </label>
            <label>
              {zh ? '里面的惊喜' : t('The inside story')}
              <input
                value={subtitle}
                maxLength={45}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </label>
            <p className="creator-help">
              {zh
                ? '文字用于没有分配素材的镜头。'
                : t('Text appears on shots without assigned media.')}
            </p>
          </fieldset>
        </details>
        <fieldset disabled={disabled}>
          <legend>{zh ? '02 / 当前镜头' : t('02 / THIS SHOT')}</legend>
          <label>
            {zh ? '选择素材' : t('Screen content')}
            <select
              data-testid="creator-asset-select"
              value={selected.assetId || ''}
              onChange={(e) =>
                setCrop({ assetId: e.target.value || undefined })
              }
            >
              <option value="">
                {zh ? '默认屏幕 / 故事卡片' : t('Default screen / story card')}
              </option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.kind === 'video' ? '▶ ' : ''}
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <div className="creator-inline">
            <label>
              {zh ? '画面适配' : t('Fit')}
              <select
                value={selected.fit}
                onChange={(e) =>
                  setCrop({ fit: e.target.value as FilmCrop['fit'] })
                }
              >
                <option value="cover">{zh ? '填满' : t('Fill screen')}</option>
                <option value="contain">{zh ? '完整' : t('Show all')}</option>
              </select>
            </label>
            <button
              type="button"
              className="creator-text-action"
              onClick={() =>
                setShots((current) => current.map(() => ({ ...selected })))
              }
            >
              {zh ? '应用全部' : t('Apply to all')}
            </button>
          </div>
          {selected.assetId && (
            <>
              <label>
                {zh ? '缩放' : t('Zoom')}
                <input
                  aria-label={zh ? '素材缩放' : t('Media zoom')}
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={selected.zoom}
                  onChange={(e) => setCrop({ zoom: Number(e.target.value) })}
                />
              </label>
              <div className="creator-inline">
                {(['x', 'y'] as const).map((axis) => (
                  <label key={axis}>
                    {axis === 'x'
                      ? zh
                        ? '水平'
                        : t('Horizontal')
                      : zh
                        ? '垂直'
                        : t('Vertical')}
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.05"
                      value={selected[axis]}
                      onChange={(e) =>
                        setCrop({ [axis]: Number(e.target.value) })
                      }
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="creator-text-action"
                onClick={() => setCrop(defaultCrop)}
              >
                <RotateCcw size={13} />
                {zh ? '重置裁切' : t('Reset crop')}
              </button>
              <button
                type="button"
                className="creator-text-action creator-remove"
                data-testid="creator-remove"
                onClick={() => {
                  const asset = assets.find((a) => a.id === selected.assetId);
                  if (!asset) return;
                  setAssets((current) =>
                    current.filter((a) => a.id !== asset.id)
                  );
                  setShots((current) =>
                    current.map((s) =>
                      s.assetId === asset.id ? { ...s, assetId: undefined } : s
                    )
                  );
                  setTimeout(() => cleanupAsset(asset), 100);
                }}
              >
                <X size={13} />
                {zh ? '从作品中移除此素材' : t('Remove from this film')}
              </button>
            </>
          )}
        </fieldset>
        {integrated && (
          <button
            type="button"
            className="creator-text-action"
            data-testid="reference-media-reset"
            disabled={disabled}
            onClick={() => {
              const removed = assetsRef.current;
              setAssets([]);
              setShots(poses.map(() => ({ ...defaultCrop })));
              setTitle(t('Hello, you.'));
              setSubtitle(t('A little surprise inside.'));
              setTemplate('tour');
              setMessage('');
              setTimeout(() => removed.forEach(cleanupAsset), 100);
            }}
          >
            <RotateCcw size={14} />
            {zh
              ? '清空素材，恢复原始屏幕'
              : t('Clear media & restore original screens')}
          </button>
        )}
        <fieldset disabled={disabled}>
          <legend>{zh ? '03 / 画幅与时长' : t('03 / FORMAT & LENGTH')}</legend>
          <div className="creator-inline">
            <label>
              {zh ? '画幅' : t('Format')}
              <select
                value={ratio}
                data-testid="creator-ratio"
                onChange={(e) => setRatio(e.target.value)}
              >
                <option>16:9</option>
                <option>9:16</option>
                <option>1:1</option>
              </select>
            </label>
            <label>
              {zh ? '时长' : t('Length')}
              <select
                value={duration}
                data-testid="creator-duration"
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {[12, 18, 24, 30].map((d) => (
                  <option key={d} value={d}>
                    {d}s
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
        {!integrated && exportButton}
        <p className="creator-help">
          {zh
            ? '1080p · 30 fps · 静音视频。MP4（浏览器支持时），否则 WebM。录制期间请保持此页可见。'
            : t(
                '1080p · 30 fps · Silent film. MP4 where supported, otherwise WebM. Keep this page visible while recording.'
              )}
        </p>
      </aside>
    </div>
  );
  return (
    <section
      className={integrated ? 'creator creator-integrated' : 'creator'}
      data-testid="creator-studio"
      data-shot={activeShot}
      data-playing={running}
      data-assets={assets.length}
    >
      {integrated ? (
        <ReferenceShowcase
          locale={locale}
          onPhone={onClose}
          onCreate={(mode) => {
            if (mode === 'website') {
              setWebsite(true);
              setMessage('');
            } else input.current?.click();
          }}
          onSettings={() => setSettingsOpen((open) => !open)}
          settingsPanel={settingsOpen ? workspace : null}
          creative={{
            viewer,
            screens:
              shots[activeShot].assetId ||
              title !== t('Hello, you.') ||
              subtitle !== t('A little surprise inside.') ||
              template === 'reveal'
                ? canvases
                : null,
            mediaVersion: JSON.stringify([
              shots,
              assets.map((a) => a.id),
              title,
              subtitle,
              template,
              activeShot,
              visible,
            ]),
            playing: running && visible,
            mediaPlaying: liveMedia,
            disabled,
            view: shot,
            onView: setShot,
            playback: running
              ? { view, fold: frame.pose.angle / 180 }
              : undefined,
            onReady,
            onFailure,
          }}
        />
      ) : (
        <>
          <header className="creator-header">
            <button
              className="creator-back"
              type="button"
              onClick={onClose}
              disabled={running}
            >
              <ArrowLeft size={17} />
              <span>Duo Studio</span>
            </button>
            <span className="creator-edition">
              {zh ? '创作工作台 / 01' : t('THE CREATIVE EDITION / 01')}
            </span>
            <div>
              <button
                type="button"
                data-testid="creator-website"
                disabled={disabled}
                onClick={() => {
                  setWebsite(true);
                  setMessage('');
                }}
              >
                <Globe2 size={16} />
                {zh ? '从网址创作' : t('From a website')}
              </button>
              <button
                className="creator-primary"
                type="button"
                data-testid="creator-upload"
                disabled={disabled || assets.length >= MAX_ASSETS}
                onClick={() => input.current?.click()}
              >
                <ImagePlus size={16} />
                {importing
                  ? zh
                    ? '导入中…'
                    : t('Importing…')
                  : zh
                    ? '加入素材'
                    : t('Add media')}
              </button>
            </div>
          </header>
          <div className="creator-heading">
            <div>
              <p>
                {zh
                  ? '你的内容，值得一次漂亮的登场。'
                  : t('A SMALL SCREEN. A STORY OF YOUR OWN.')}
              </p>
              <h1>
                {zh ? (
                  '让你的故事，展开。'
                ) : (
                  <>
                    {t('Your story.')}
                    <br />
                    <em>{t('Beautifully unfolded.')}</em>
                  </>
                )}
              </h1>
            </div>
            <p>
              {zh
                ? '放入照片、视频或网页内容。\n选择镜头，做一部属于你的作品。'
                : t(
                    'A photo. A film. A little surprise.\nMake something worth opening.'
                  )}
            </p>
          </div>
        </>
      )}
      {!integrated && workspace}
      {!integrated && (
        <footer className="creator-footer">
          <span>
            {zh
              ? '在本机创作。无需注册。'
              : t('Made here. Kept here. No account needed.')}
          </span>
          <span>
            {assets.length} / 12{' '}
            {zh
              ? '个素材 · 本次创作仅在当前页面保存'
              : t('assets · This creation stays in this session')}
          </span>
        </footer>
      )}
      {message && (
        <div className="creator-notice" role="status">
          <span>{message}</span>
          <button
            type="button"
            aria-label={zh ? '关闭提示' : t('Dismiss')}
            onClick={() => setMessage('')}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <input
        ref={input}
        hidden
        data-testid="creator-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = '';
          void addFiles(files);
        }}
      />
      {website && (
        <dialog
          ref={dialog}
          className="creator-modal-backdrop"
          aria-labelledby="creator-web-title"
          onCancel={() => {
            abort.current?.abort();
            setGenerating(false);
            setWebsite(false);
            setWebsiteResult(null);
          }}
        >
          <section className="creator-modal">
            <button
              type="button"
              className="creator-modal-close"
              aria-label={zh ? '关闭网址创作' : t('Close website creator')}
              onClick={() => {
                abort.current?.abort();
                setGenerating(false);
                setWebsite(false);
                setWebsiteResult(null);
              }}
            >
              <X size={20} />
            </button>
            <p className="creator-kicker">{t('WEBSITE')}</p>
            {message && <p role="status">{message}</p>}
            <h2 id="creator-web-title">
              {zh
                ? '把网页放到 iPhone Duo 上。'
                : t('Your website.\nOn iPhone Duo.')}
            </h2>
            <p>
              {zh
                ? '输入公开网址，页面会按原样显示在手机屏幕上。'
                : t(
                    'Enter a public URL and the page appears on the phone screens.'
                  )}
            </p>
            {!websiteResult ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void generateWebsite();
                }}
              >
                <label>
                  {zh ? '公开网页地址' : t('Public webpage URL')}
                  <input
                    required
                    type="url"
                    value={websiteUrl}
                    placeholder="https://your-website.com"
                    data-testid="creator-website-url"
                    disabled={generating}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                  />
                </label>
                <button
                  className="creator-primary"
                  type="submit"
                  data-testid="creator-website-generate"
                  disabled={generating || assets.length >= MAX_ASSETS}
                >
                  {generating ? (
                    <LoaderCircle className="creator-spin" size={17} />
                  ) : (
                    <Globe2 size={17} />
                  )}{' '}
                  {generating
                    ? zh
                      ? '正在放到屏幕上…'
                      : t('Placing your page…')
                    : zh
                      ? '显示在手机上'
                      : t('Show this page')}
                </button>
                <p className="creator-help">
                  {zh
                    ? '网址会发送到本站服务器读取页面。登录、验证码或无法公开打开的页面可能显示不完整，可改用截图。'
                    : t(
                        'The URL is sent to our server to read the page. Login, verification and private pages may not appear fully; upload a screenshot instead.'
                      )}
                </p>
              </form>
            ) : (
              <>
                <div className="creator-web-results">
                  {websiteResult.sections.map((section, index) => (
                    <div key={`${websiteResult.hostname}-${index}`}>
                      <label>
                        {zh ? '标题' : t('Heading')}
                        <input
                          value={section.title}
                          maxLength={100}
                          onChange={(e) =>
                            setWebsiteResult({
                              ...websiteResult,
                              sections: websiteResult.sections.map((s, i) =>
                                i === index
                                  ? { ...s, title: e.target.value }
                                  : s
                              ),
                            })
                          }
                        />
                      </label>
                      <textarea
                        aria-label={zh ? '卡片正文' : t('Card text')}
                        value={section.text}
                        maxLength={240}
                        onChange={(e) =>
                          setWebsiteResult({
                            ...websiteResult,
                            sections: websiteResult.sections.map((s, i) =>
                              i === index ? { ...s, text: e.target.value } : s
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="creator-primary"
                  disabled={importing}
                  data-testid="creator-website-apply"
                  onClick={() => void applyWebsite()}
                >
                  <Check size={16} />
                  {zh ? '应用到作品' : t('Apply to your film')}
                </button>
              </>
            )}
          </section>
        </dialog>
      )}
    </section>
  );
}
