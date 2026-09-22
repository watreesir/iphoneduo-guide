import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('seven poses drive the renderer, fold and reset; export is a real PNG', async ({
  page,
}, testInfo) => {
  // Seven full-size captures are expensive on CI's software WebGL renderer.
  test.setTimeout(90_000);
  const errors: string[] = [];
  const origins = new Set<string>();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  await page.route('**/plausible.disney-sora.ai/**', (route) => route.abort());
  await page.goto(process.env.VIEWER_PATH || '/');
  await expect(page.getByTestId('viewer-stage')).toHaveAttribute(
    'data-ready',
    'true'
  );
  const poses = [
    ['unfold', 150],
    ['landscape', 180],
    ['portrait', 180],
    ['closed', 0],
    ['seated', 90],
    ['standing', 65],
    ['details', 155],
  ] as const;
  for (const [pose, angle] of poses) {
    await page.getByTestId(`pose-${pose}`).click();
    await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
      'data-fold',
      String(angle)
    );
    await expect(page.getByTestId('viewer-stage')).toHaveAttribute(
      'data-pose',
      pose
    );
    await expect(page.getByTestId(`pose-${pose}`)).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await page.screenshot({ path: testInfo.outputPath(`${pose}.png`) });
  }
  await page.getByTestId('fold-angle').fill('42');
  await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
    'data-fold',
    '42'
  );
  await page.getByTestId('reset-view').click();
  await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
    'data-fold',
    '155'
  );
  await page.getByTestId('pose-unfold').click();
  const initial = await page.getByTestId('viewer-canvas').screenshot();
  await page.locator('[data-finish="ink"]').click();
  await expect(page.locator('[data-finish="ink"]')).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect
    .poll(async () =>
      (await page.getByTestId('viewer-canvas').screenshot()).equals(initial)
    )
    .toBe(false);
  await page.locator('[data-finish="silver"]').click();
  const downloadPending = page.waitForEvent('download');
  await page.getByTestId('capture-png').click();
  const download = await downloadPending;
  expect(download.suggestedFilename()).toBe('duo-unfold.png');
  const path = testInfo.outputPath('export.png');
  await download.saveAs(path);
  const png = await readFile(path);
  expect(png.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  );
  expect(png.length).toBeGreaterThan(15000);
  await page.getByTestId('reset-view').click();
  await page.screenshot({ path: testInfo.outputPath('preview.png') });
  expect(errors).toEqual([]);
  if (!process.env.VIEWER_PATH)
    expect([...origins]).toEqual([new URL(page.url()).origin]);
  expect(
    await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookie: document.cookie,
    }))
  ).toEqual({ local: 0, session: 0, cookie: '' });
});

test('keyboard selection, orbit interaction and narrow screens remain usable', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/plausible.disney-sora.ai/**', (route) => route.abort());
  await page.goto(process.env.VIEWER_PATH || '/');
  await expect(page.getByTestId('viewer-stage')).toHaveAttribute(
    'data-ready',
    'true'
  );
  await page.getByTestId('pose-unfold').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('pose-landscape')).toBeFocused();
  await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
    'data-fold',
    '180'
  );
  await page.getByTestId('fold-angle').focus();
  await page.keyboard.press('Home');
  await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
    'data-fold',
    '0'
  );
  await page.keyboard.press('End');
  await expect(page.getByTestId('viewer-canvas')).toHaveAttribute(
    'data-fold',
    '180'
  );
  await page.getByTestId('viewer-canvas').scrollIntoViewIfNeeded();
  const before = await page.getByTestId('viewer-canvas').screenshot();
  const box = await page.getByTestId('viewer-canvas').boundingBox();
  if (!box) throw new Error('Canvas is not visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 80,
    box.y + box.height / 2 + 30,
    { steps: 6 }
  );
  await page.mouse.up();
  await expect
    .poll(async () =>
      (await page.getByTestId('viewer-canvas').screenshot()).equals(before)
    )
    .toBe(false);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath('mobile.png'),
    fullPage: true,
  });
});

test('blocked WebGL leaves descriptions and links usable, with disabled GPU controls', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      if (args[0] === 'webgl2') return null;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
  await page.route('**/plausible.disney-sora.ai/**', (route) => route.abort());
  await page.goto(process.env.VIEWER_PATH || '/');
  await expect(page.getByTestId('viewer-stage')).toHaveAttribute(
    'data-ready',
    'false'
  );
  await expect(page.locator('#fallback')).toBeVisible();
  await expect(page.getByTestId('fold-angle')).toBeDisabled();
  await expect(page.getByTestId('capture-png')).toBeDisabled();
  await page.getByTestId('pose-standing').click();
  await expect(page.getByTestId('viewer-stage')).toHaveAttribute(
    'data-pose',
    'standing'
  );
  await expect(page.locator('a.source-link')).toHaveAttribute(
    'href',
    'https://github.com/watreesir/duo-web-simulator'
  );
});
