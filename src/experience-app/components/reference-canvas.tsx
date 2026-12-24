'use client';
import { useText } from '@/lib/guide/locales/provider';

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { createDefaultScreens, drawDefaultScreens } from './default-screens';
import { OwnScene } from './own-scene';
import type { Language } from '@/lib/guide/site';
import type { ScreenCanvases } from './use-screen-capture';

export interface ReferenceViewerApi {
  getCanvas: () => HTMLCanvasElement | null;
  getState: () => { selected: number; fold: number; hinge: number };
}

interface Props {
  locale: Language;
  view: number;
  fold: number;
  free?: boolean;
  playing?: boolean;
  screens?: ScreenCanvases | null;
  mediaVersion?: string;
  onReady: () => void;
  onFailure: () => void;
}

/** Scenes that lay the hinge flat, so screen content turns with the device. */
export const ROLLED_VIEWS = [2, 4, 5];

export const ReferenceCanvas = forwardRef<
  ReferenceViewerApi | undefined,
  Props
>(function ReferenceCanvas(
  {
    locale,
    view,
    fold,
    free = false,
    playing = false,
    screens = null,
    mediaVersion,
    onReady,
    onFailure,
  },
  ref
) {
  const t = useText();
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const hinge = useRef(fold);
  const stage = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onFailure });
  callbacks.current = { onReady, onFailure };
  const state = useRef({ view, fold });
  state.current = { view, fold };
  const [own, setOwn] = useState<ScreenCanvases | null>(null);
  const [drawn, setDrawn] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rolled = ROLLED_VIEWS.includes(view);

  useImperativeHandle(
    ref,
    () => ({
      getCanvas: () => canvas.current,
      getState: () => ({
        selected: state.current.view,
        fold: state.current.fold,
        hinge: hinge.current,
      }),
    }),
    []
  );

  useEffect(() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) {
      callbacks.current.onFailure();
      return;
    }
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    setOwn(createDefaultScreens());
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(motion.matches);
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!own || screens) return;
    let current = true;
    void drawDefaultScreens(own, view, rolled, locale, () => current).then(
      () => {
        if (current) setDrawn((value) => value + 1);
      }
    );
    return () => {
      current = false;
    };
  }, [own, screens, view, rolled, locale]);

  const ready = useCallback((element: HTMLCanvasElement) => {
    canvas.current = element;
    callbacks.current.onReady();
  }, []);
  const failure = useCallback(() => callbacks.current.onFailure(), []);
  const moved = useCallback((value: number) => {
    hinge.current = value;
    if (stage.current) stage.current.dataset.hinge = value.toFixed(4);
  }, []);

  return (
    <div
      ref={stage}
      className="reference-canvas"
      data-testid="reference-viewer"
      data-view={view}
      role="img"
      aria-label={t('Interactive iPhone Duo 3D model')}
    >
      {own && (
        <OwnScene
          view={view}
          fold={fold}
          free={free}
          playing={playing}
          screens={screens ?? own}
          mediaVersion={`${drawn}:${mediaVersion ?? ''}`}
          reducedMotion={reducedMotion}
          onReady={ready}
          onFailure={failure}
          onHinge={moved}
        />
      )}
    </div>
  );
});
