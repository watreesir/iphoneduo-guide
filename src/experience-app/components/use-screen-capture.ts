'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PhoneSystem } from './phone-system';

export type ScreenCanvases = {
  inner: HTMLCanvasElement;
  outer: HTMLCanvasElement;
};

// The live DOM and the folding texture are two renderings of the same UI.
// Local snapshot copies never accept focus, files, or camera permissions.
export function useScreenCapture(system: PhoneSystem, enabled: boolean) {
  const [screens, setScreens] = useState<ScreenCanvases | null>(null);
  const current = useRef<Promise<boolean> | null>(null);
  const mounted = useRef(true);
  const again = useRef(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async (): Promise<boolean> => {
    if (current.current) {
      again.current = true;
      return current.current;
    }
    const task = async () => {
      let success = false;
      do {
        again.current = false;
        const source = (surface: 'inner' | 'outer') =>
          document.querySelector<HTMLElement>(
            `[data-phone-live="${surface}"]:not([inert])`
          ) ||
          document.querySelector<HTMLElement>(
            `[data-phone-snapshot="${surface}"]`
          );
        const inner = source('inner');
        const outer = source('outer');
        if (!inner || !outer) return false;
        try {
          const { toCanvas } = await import('html-to-image');
          const options = {
            pixelRatio: 1.5,
            skipFonts: true,
            cacheBust: false,
          };
          const raster = async (element: HTMLElement, width: number) => {
            // MediaStream videos have no currentSrc. Give the DOM rasterizer
            // a still frame without stopping the preview or requesting media.
            const videos = [...element.querySelectorAll('video')];
            const posters = videos.map((video) => video.getAttribute('poster'));
            try {
              for (const video of videos) {
                const frame = document.createElement('canvas');
                frame.width = video.videoWidth || 1;
                frame.height = video.videoHeight || 1;
                if (video.readyState >= 2)
                  frame.getContext('2d')?.drawImage(video, 0, 0);
                video.poster = frame.toDataURL('image/png');
              }
              return await toCanvas(element, {
                ...options,
                width,
                height: 630,
              });
            } finally {
              videos.forEach((video, index) => {
                const poster = posters[index];
                if (poster === null) video.removeAttribute('poster');
                else video.setAttribute('poster', poster);
              });
            }
          };
          const inside = await raster(inner, 900);
          const outside = await raster(outer, 450);
          if (mounted.current) {
            const result = { inner: inside, outer: outside };
            setScreens(result);
            setFailed(false);
            success = true;
          }
        } catch {
          success = false;
          if (mounted.current) setFailed(true);
        }
      } while (again.current && mounted.current);
      return success;
    };
    current.current = task();
    const success = await current.current;
    current.current = null;
    return success;
  }, []);

  const photoState = system.photos.map((photo) => photo.id).join(',');
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(() => {
      void refresh();
    }, 160);
    return () => window.clearTimeout(timer);
  }, [
    enabled,
    system.hydrated,
    system.app,
    system.mode,
    system.note,
    system.wallpaperUrl,
    system.currentPhotoUrl,
    system.brightness,
    system.darkMode,
    system.calculator,
    system.browserArticle,
    system.browserQuery,
    system.controlCenterOpen,
    system.switcherOpen,
    system.muted,
    system.screenLightOn,
    system.alwaysOn,
    photoState,
    Math.floor(system.time.getTime() / 60000),
    refresh,
  ]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  return { screens, refresh, failed };
}
