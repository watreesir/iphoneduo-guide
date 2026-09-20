import { describe, expect, it } from 'vitest';
import { comparisonScreens, fitVideo } from '@/lib/guide/screen-size';
import {
  availableLanguages,
  contentExpansionPaths,
} from '@/lib/guide/availability';

describe('fit without cropping', () => {
  const screen = { diagonal: 5, longPixels: 4, shortPixels: 3 };
  it('fills a matching 4:3 screen and letterboxes a 16:9 picture', () => {
    expect(fitVideo(screen, 4 / 3)).toMatchObject({
      width: 4,
      height: 3,
      area: 12,
      diagonal: 5,
      fill: 1,
    });
    expect(fitVideo(screen, 16 / 9)).toMatchObject({
      videoWidth: 4,
      videoHeight: 2.25,
      area: 9,
      fill: 0.75,
    });
  });
  it('rotates the screen, keeps the source ratio and never exceeds its bounds', () => {
    expect(fitVideo(screen, 4 / 3, true)).toMatchObject({
      width: 3,
      height: 4,
      videoWidth: 3,
      videoHeight: 2.25,
    });
    for (const device of comparisonScreens)
      for (const portrait of [false, true])
        for (const ratio of [16 / 9, 4 / 3, 2.39, 9 / 16]) {
          const fit = fitVideo(device, ratio, portrait);
          expect(fit.videoWidth).toBeLessThanOrEqual(fit.width + 1e-10);
          expect(fit.videoHeight).toBeLessThanOrEqual(fit.height + 1e-10);
          expect(fit.videoWidth / fit.videoHeight).toBeCloseTo(ratio, 10);
          expect(fit.fill).toBeGreaterThan(0);
          expect(fit.fill).toBeLessThanOrEqual(1 + 1e-10);
        }
  });
});

it('preserves six locales on existing pages and exposes only reviewed new versions', () => {
  expect(availableLanguages('/price')).toEqual([
    'en',
    'zh',
    'es',
    'ru',
    'ko',
    'ja',
  ]);
  for (const path of contentExpansionPaths)
    expect(availableLanguages(path)).toEqual([
      'en',
      'zh',
      'es',
      'ru',
      'ko',
      'ja',
    ]);
});
