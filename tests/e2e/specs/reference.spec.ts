import { expect, type Page, test } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

test.describe.configure({ timeout: 120000 });
test.use({ viewport: { width: 1322, height: 969 } });

async function ready(page: Page) {
  await expect(page.getByTestId('reference-showcase')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60000 }
  );
  const frame = page
    .frames()
    .find((frame) => frame.url().includes('/viewer/index.html'));
  expect(frame).toBeTruthy();
  return frame!;
}

test('media editing stays in the tour and preserves its canvas and folding state', async ({
  page,
}, info) => {
  await page.goto('/experience');
  const frame = await ready(page);
  await frame.evaluate(() => {
    (window as any).__tourIdentity = 'same-canvas';
  });
  await page.getByTestId('reference-fold').fill('0.71');
  const chooser = page.waitForEvent('filechooser');
  await page.getByTestId('reference-create').click();
  await (await chooser).setFiles(
    resolve('public/guide/iphone-duo-official.jpg')
  );
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '1'
  );
  await expect(page.getByTestId('reference-settings')).toHaveAttribute(
    'aria-expanded',
    'true'
  );
  await expect(page).toHaveURL(/\/experience$/);
  await expect(page.locator('iframe.reference-canvas')).toHaveCount(1);
  expect(await frame.evaluate(() => (window as any).__tourIdentity)).toBe(
    'same-canvas'
  );
  await expect
    .poll(() =>
      frame.evaluate(() =>
        Math.abs((window as any).duoViewer.getState().hinge - 0.71)
      )
    )
    .toBeLessThan(0.002);
  await page.getByLabel('Media zoom', { exact: true }).fill('1.3');
  await page.screenshot({ path: info.outputPath('inline-media.png') });
  await page.getByTestId('reference-settings-close').click();
  await expect(page.getByTestId('reference-fold')).toHaveValue('0.71');
  await page.getByTestId('reference-view-5').click();
  await page.getByTestId('reference-settings').click();
  await expect(page.getByTestId('reference-media-scene')).toHaveValue('5');
  await expect(page.getByTestId('creator-asset-select')).not.toHaveValue('');
  await page.getByTestId('reference-media-reset').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '0'
  );
  await page.getByTestId('reference-settings-close').click();
  await expect(page.getByTestId('reference-showcase')).toHaveAttribute(
    'data-view',
    '5'
  );
  expect(await frame.evaluate(() => (window as any).__tourIdentity)).toBe(
    'same-canvas'
  );
});

test('website dialog applies content in place and mobile settings keep a single scene', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/experience/website', (route) =>
    route.fulfill({
      json: {
        hostname: 'example.com',
        sections: [
          { title: 'A new story', text: 'Content from a public page.' },
        ],
      },
    })
  );
  await page.goto('/experience');
  const frame = await ready(page);
  await page.getByTestId('reference-website').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('reference-website')).toBeFocused();
  await page.getByTestId('reference-website').click();
  await page.getByTestId('creator-website-url').fill('https://example.com');
  await page.getByTestId('creator-website-generate').click();
  await page.getByTestId('creator-website-apply').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '1'
  );
  expect(frame.isDetached()).toBe(false);
  await expect(page).toHaveURL(/\/experience$/);
  await expect(page.locator('iframe.reference-canvas')).toHaveCount(1);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  ).toBe(false);
  await page.screenshot({
    path: info.outputPath('inline-mobile.png'),
    fullPage: true,
  });
  await page.getByTestId('creator-duration').selectOption('12');
  const download = page.waitForEvent('download', { timeout: 45000 });
  await page.getByTestId('creator-export').click();
  expect((await download).suggestedFilename()).toMatch(/\.(mp4|webm)$/);
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-playing',
    'false'
  );
  expect(frame.isDetached()).toBe(false);
});

test('the reference tour renders locally and the slider drives the actual hinge', async ({
  page,
}, info) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (/apple\.com|youware\.app/.test(request.url()))
      external.push(request.url());
  });
  await page.goto('/experience');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const frame = await ready(page);
  const slider = page.getByTestId('reference-fold');
  await slider.focus();
  await slider.press('Home');
  await expect
    .poll(() =>
      frame.evaluate(() => (window as any).duoViewer.getState().hinge)
    )
    .toBeLessThan(0.01);
  await page.screenshot({ path: info.outputPath('closed.png') });
  await slider.press('End');
  await expect
    .poll(() =>
      frame.evaluate(() => (window as any).duoViewer.getState().hinge)
    )
    .toBeGreaterThan(0.99);
  await page.screenshot({ path: info.outputPath('open.png') });
  await slider.fill('0.776');
  await expect
    .poll(() =>
      frame.evaluate(() =>
        Math.abs((window as any).duoViewer.getState().hinge - 0.776)
      )
    )
    .toBeLessThan(0.001);
  await page.screenshot({ path: info.outputPath('fold-0776.png') });
  const data = await frame.evaluate(() =>
    (window as any).duoViewer.getCanvas().toDataURL('image/png')
  );
  const bytes = Buffer.from(data.split(',')[1], 'base64');
  expect(bytes.length).toBeGreaterThan(70000);
  await writeFile(info.outputPath('rendered-canvas.png'), bytes);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('seven poses render distinct screens and free rotation returns to the tour', async ({
  page,
}, info) => {
  await page.goto('/experience');
  const frame = await ready(page);
  const images: string[] = [];
  for (let view = 1; view <= 6; view++) {
    await page.getByTestId(`reference-view-${view}`).click();
    await expect
      .poll(() =>
        frame.evaluate(() => (window as any).duoViewer.getState().selected)
      )
      .toBe(view);
    // Allow the reference spring camera and screen wipe to reach the shot.
    await page.waitForTimeout(1800);
    images.push(
      await frame.evaluate(() =>
        (window as any).duoViewer.getCanvas().toDataURL()
      )
    );
    await page.screenshot({ path: info.outputPath(`pose-${view}.png`) });
  }
  expect(new Set(images).size).toBe(6);
  await expect(
    page.getByRole('button', { name: 'Next scene', exact: true })
  ).toBeDisabled();
  await page.getByTestId('reference-free').click();
  await expect(page.getByTestId('reference-reopen')).toBeVisible();
  await page.waitForTimeout(1500);
  const before = await frame.evaluate(() =>
    (window as any).duoViewer.getCanvas().toDataURL()
  );
  const box = (await page.locator('iframe.reference-canvas').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.45);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.78, box.y + box.height * 0.55, {
    steps: 24,
  });
  await page.mouse.up();
  await page.waitForTimeout(1200);
  const after = await frame.evaluate(() =>
    (window as any).duoViewer.getCanvas().toDataURL()
  );
  expect(after).not.toBe(before);
  await frame.locator('body').press('Escape');
  await expect(page.getByTestId('reference-showcase')).toHaveAttribute(
    'data-free',
    'false'
  );
  await expect(page.getByTestId('reference-view-0')).toBeVisible();
});

test('mobile uses the small scene and can enter the working phone', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/zh/experience');
  const frame = await ready(page);
  expect(frame.url()).toContain('small=1');
  await page.getByTestId('reference-fold').fill('0');
  await expect
    .poll(() =>
      frame.evaluate(() => (window as any).duoViewer.getState().hinge)
    )
    .toBeLessThan(0.01);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  ).toBe(true);
  await page.screenshot({
    path: info.outputPath('mobile.png'),
    fullPage: true,
  });
  await page.getByTestId('reference-phone').click();
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 45000 }
  );
  await expect(page).toHaveURL(/mode=phone/);
  await page.getByTestId('phone-unlock').click();
  await page.getByTestId('phone-app-calculator').click();
  for (const key of ['4', 'add', '5', 'equals'])
    await page.getByTestId(`phone-calculator-${key}`).click();
  await expect(page.getByTestId('phone-calculator-display')).toHaveText('9');
});

test('a failed WebGL viewer offers a working phone fallback', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: any[]
    ) {
      if (String(args[0]).includes('webgl')) return null;
      return original.apply(this, args as any);
    } as typeof original;
  });
  await page.goto('/experience');
  await page
    .getByRole('button', { name: 'Open the phone experience', exact: true })
    .click({ timeout: 60000 });
  await expect(page.getByTestId('experience-stage')).toBeVisible();
  await page.getByTestId('phone-unlock').click();
  await page.getByTestId('phone-app-calculator').click();
  for (const key of ['1', 'add', '1', 'equals'])
    await page.getByTestId(`phone-calculator-${key}`).click();
  await expect(page.getByTestId('phone-calculator-display')).toHaveText('2');
});

test('tour language menu reaches all four localized studios and remains usable on mobile', async ({
  page,
}) => {
  await page.goto('/experience');
  for (const locale of ['es', 'ru', 'ko', 'ja']) {
    const menu = page.locator('.reference-header .language-menu');
    await menu.getByTestId('language-switch').click();
    await menu.getByTestId(`language-option-${locale}`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/experience$`));
    await ready(page);
    await page.getByTestId('reference-fold').fill('0.4');
    await expect(page.getByTestId('reference-fold')).toHaveValue('0.4');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth
      ),
      locale
    ).toBe(false);
  }
});
