'use client';
import { useText } from '@/lib/guide/locales/provider';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

export interface ReferenceViewerApi {
  setView: (index: number) => void;
  setFold: (value: number, pointer?: boolean) => void;
  setFree: (value: boolean) => void;
  setScreens: (
    screens: { inner: HTMLCanvasElement; outer: HTMLCanvasElement } | null
  ) => void;
  setPlaying: (value: boolean) => void;
  refresh: () => void;
  getCanvas: () => HTMLCanvasElement | null;
  getState: () => { selected: number; fold: number; hinge: number };
}
type ViewerWindow = Window & { duoViewer?: ReferenceViewerApi };

interface Props {
  view: number;
  fold: number;
  free?: boolean;
  small?: boolean;
  playing?: boolean;
  screens?: { inner: HTMLCanvasElement; outer: HTMLCanvasElement } | null;
  mediaVersion?: string;
  onReady: () => void;
  onFailure: () => void;
  onFold?: (value: number) => void;
  onKey?: (key: string) => void;
}

export const ReferenceCanvas = forwardRef<
  ReferenceViewerApi | undefined,
  Props
>(function ReferenceCanvas(
  {
    view,
    fold,
    free = false,
    small = false,
    playing = false,
    screens = null,
    mediaVersion,
    onReady,
    onFailure,
    onFold,
    onKey,
  },
  ref
) {
  const t = useText();
  const iframe = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const callbacks = useRef({ onReady, onFailure, onFold, onKey });
  callbacks.current = { onReady, onFailure, onFold, onKey };
  const api = () =>
    (iframe.current?.contentWindow as ViewerWindow | null)?.duoViewer;
  useImperativeHandle(ref, () => api(), [ready]);
  useEffect(() => {
    setReady(false);
    let loaded = false;
    const timer = window.setTimeout(() => {
      if (!loaded) callbacks.current.onFailure();
    }, 60000);
    const receive = (event: MessageEvent) => {
      if (
        event.source !== iframe.current?.contentWindow ||
        event.origin !== window.location.origin ||
        event.data?.channel !== 'duo-reference-viewer'
      )
        return;
      if (event.data.type === 'ready') {
        loaded = true;
        window.clearTimeout(timer);
        setReady(true);
        callbacks.current.onReady();
      } else if (event.data.type === 'error') callbacks.current.onFailure();
      else if (event.data.type === 'key' && typeof event.data.key === 'string')
        callbacks.current.onKey?.(event.data.key);
      else if (event.data.type === 'fold' && Number.isFinite(event.data.value))
        callbacks.current.onFold?.(event.data.value);
    };
    window.addEventListener('message', receive);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
    };
  }, [small]);
  useEffect(() => {
    if (ready) api()?.setView(view);
  }, [ready, view]);
  useEffect(() => {
    if (ready && view === 0) api()?.setFold(fold);
  }, [ready, fold, view]);
  useEffect(() => {
    if (ready) api()?.setFree(free);
  }, [ready, free]);
  useEffect(() => {
    if (ready) api()?.setScreens(screens);
  }, [ready, screens]);
  useEffect(() => {
    if (ready) api()?.setPlaying(playing);
  }, [ready, playing]);
  useEffect(() => {
    if (ready && mediaVersion !== undefined) api()?.refresh();
  }, [ready, mediaVersion]);
  return (
    <iframe
      ref={iframe}
      key={String(small)}
      className="reference-canvas"
      src={`/experience/viewer/index.html?small=${small ? '1' : '0'}`}
      title={t('Interactive iPhone Duo 3D model')}
    />
  );
});
