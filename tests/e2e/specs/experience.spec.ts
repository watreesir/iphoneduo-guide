import { expect, type Page, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

test.describe.configure({ timeout: 120000 });
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function openPage(page: Page, path: string) {
  const target = path.includes('/experience')
    ? `${path}${path.includes('?') ? '&' : '?'}mode=phone`
    : path;
  const response = await page.goto(target);
  expect(response?.status()).toBe(200);
}

function livePhone(page: Page) {
  return page.locator('[data-phone-live]:visible');
}

async function ready(page: Page) {
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 45000 }
  );
  await expect(livePhone(page)).toHaveCount(1, { timeout: 30000 });
  await expect(page.getByTestId('experience-upload')).toBeEnabled();
}

async function home(page: Page) {
  const phone = livePhone(page);
  if ((await phone.getAttribute('data-mode')) === 'sleep') {
    await phone.getByTestId('phone-wake').click();
  }
  if ((await phone.getAttribute('data-mode')) === 'lock') {
    await phone.getByTestId('phone-unlock').click();
  }
  if ((await phone.getAttribute('data-mode')) !== 'home') {
    await phone.getByTestId('phone-home').click();
  }
  await expect(phone).toHaveAttribute('data-mode', 'home');
}

async function foldTo(page: Page, angle: '0' | '180') {
  await page.getByTestId('experience-fold').click();
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-angle',
    angle,
    { timeout: 30000 }
  );
  await expect(
    page.locator(
      `[data-duo-live-screen="${angle === '0' ? 'outer' : 'inner'}"]`
    )
  ).toHaveAttribute('data-visible', 'true', { timeout: 30000 });
  await expect(livePhone(page)).toHaveCount(1);
}

async function savedWallpaper(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const preferences = JSON.parse(
      localStorage.getItem('duo-phone-preferences') || '{}'
    );
    return preferences.wallpaperId ?? null;
  });
}

test('the visible home gateway, language switch and search reach both experiences', async ({
  page,
}) => {
  for (const prefix of ['', '/zh']) {
    await openPage(page, prefix || '/');
    const gateway = page.locator('.hero').getByTestId('experience-enter');
    await expect(gateway).toBeInViewport({ ratio: 0.8 });
    await gateway.click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/experience$`), {
      timeout: 30000,
    });
    await expect(page.getByTestId('reference-showcase')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      prefix ? 'zh-CN' : 'en'
    );
    const alternate = prefix ? '' : '/zh';
    const menu = page.locator('.reference-header .language-menu');
    await menu.getByTestId('language-switch').click();
    await menu
      .getByTestId(`language-option-${alternate ? 'zh' : 'en'}`)
      .click();
    await expect(page).toHaveURL(new RegExp(`${alternate}/experience$`), {
      timeout: 30000,
    });
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      alternate ? 'zh-CN' : 'en'
    );
    await page.locator(`.reference-brand[href="${alternate || '/'}"]`).click();
    await expect(page.getByTestId('search-open')).toBeVisible();
    await page.getByTestId('search-open').click();
    await page.getByTestId('search-input').fill('3D');
    await page
      .locator(`[data-testid="search-result"][href="${alternate}/experience"]`)
      .click();
    await expect(page).toHaveURL(new RegExp(`${alternate}/experience$`), {
      timeout: 30000,
    });
    await expect(page.locator('dialog.site-dialog')).not.toBeVisible();
  }
});

test('folding, finish, lighting and reset update the physical device', async ({
  page,
}, testInfo) => {
  await openPage(page, '/experience');
  await ready(page);
  const stage = page.getByTestId('experience-stage');
  await expect(stage).toHaveAttribute('data-angle', '180');
  await page.getByTestId('experience-angle').focus();
  await page.keyboard.press('Home');
  await expect(stage).toHaveAttribute('data-angle', '0');
  await expect(livePhone(page)).toHaveAttribute('data-phone-live', 'outer', {
    timeout: 30000,
  });
  await page.keyboard.press('End');
  await expect(stage).toHaveAttribute('data-angle', '180');
  await expect(livePhone(page)).toHaveAttribute('data-phone-live', 'inner', {
    timeout: 30000,
  });
  await foldTo(page, '0');
  await page.screenshot({
    path: testInfo.outputPath('experience-closed-desktop.png'),
  });
  await foldTo(page, '180');
  await page.getByTestId('experience-settings').click();
  await page.getByTestId('experience-color-night').click();
  await expect(stage).toHaveAttribute('data-color', 'night');
  for (const scene of ['gallery', 'night', 'studio']) {
    await page.getByTestId(`experience-scene-${scene}`).click();
    await expect(stage).toHaveAttribute('data-scene', scene);
  }
  await page.getByTestId('experience-scene-gallery').click();
  await page.getByTestId('experience-reset').click();
  await expect(stage).toHaveAttribute('data-angle', '180');
  await expect(stage).toHaveAttribute('data-color', 'white');
  await expect(stage).toHaveAttribute('data-scene', 'studio');
  await expect(stage).toHaveAttribute('data-mode', 'lock');
  await home(page);
  await page.screenshot({
    path: testInfo.outputPath('experience-desktop.png'),
  });
});

test('the embedded phone wakes, unlocks, calculates and resumes its locked app', async ({
  page,
}) => {
  await openPage(page, '/experience');
  await ready(page);
  const stage = page.getByTestId('experience-stage');
  await expect(stage).toHaveAttribute('data-mode', 'lock');
  await page.getByTestId('experience-power').click();
  await expect(stage).toHaveAttribute('data-mode', 'sleep');
  await livePhone(page).getByTestId('phone-wake').click();
  await expect(stage).toHaveAttribute('data-mode', 'lock');
  await home(page);
  await livePhone(page).getByTestId('phone-app-calculator').click();
  await expect(stage).toHaveAttribute('data-app', 'calculator');
  for (const key of ['2', '5', 'multiply', '4', 'equals']) {
    await livePhone(page).getByTestId(`phone-calculator-${key}`).click();
  }
  await expect(
    livePhone(page).getByTestId('phone-calculator-display')
  ).toHaveText('100');
  await home(page);
  await livePhone(page).getByTestId('phone-app-settings').click();
  await livePhone(page).getByTestId('phone-lock').click();
  await expect(stage).toHaveAttribute('data-mode', 'lock');
  await livePhone(page).getByTestId('phone-unlock').click();
  await expect(stage).toHaveAttribute('data-mode', 'app');
  await expect(stage).toHaveAttribute('data-app', 'settings');
});

test('notes autosave across both physical displays and browser reloads', async ({
  page,
}, testInfo) => {
  const note = 'A thought for tomorrow.\n下一次旅行，去看海。';
  const updated = `${note}\nWritten on the outer screen.`;
  await openPage(page, '/zh/experience');
  await ready(page);
  await home(page);
  await livePhone(page).getByTestId('phone-app-notes').click();
  await livePhone(page).getByTestId('phone-notes-input').fill(note);
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('duo-studio-note')))
    .toBe(note);
  await foldTo(page, '0');
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    note
  );
  await livePhone(page).getByTestId('phone-notes-input').fill(updated);
  await foldTo(page, '180');
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    updated
  );
  await page.reload();
  await ready(page);
  await home(page);
  await livePhone(page).getByTestId('phone-app-notes').click();
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    updated
  );
  await page.screenshot({
    path: testInfo.outputPath('experience-note-desktop.png'),
  });
  await livePhone(page).getByTestId('phone-notes-input').fill('');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('duo-studio-note')))
    .toBe('');
  await page.reload();
  await ready(page);
  await home(page);
  await livePhone(page).getByTestId('phone-app-notes').click();
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    ''
  );
});

test('local photos become persistent wallpapers and can be deleted without an upload request', async ({
  page,
}, testInfo) => {
  await openPage(page, '/experience');
  await ready(page);
  const posts: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url());
  });
  await page
    .getByTestId('experience-photo-input')
    .setInputFiles(
      resolve(process.cwd(), 'public/guide/iphone-duo-official.jpg')
    );
  const stage = page.getByTestId('experience-stage');
  await expect(stage).toHaveAttribute('data-photo-count', '1');
  await expect(stage).toHaveAttribute('data-app', 'photos');
  const thumbnail = livePhone(page).getByTestId('phone-photo-open-0');
  await expect(thumbnail).toBeVisible();
  await expect
    .poll(() =>
      thumbnail
        .locator('img')
        .evaluate(
          (image) =>
            (image as HTMLImageElement).complete &&
            (image as HTMLImageElement).naturalWidth > 0
        )
    )
    .toBe(true);
  await thumbnail.click();
  await livePhone(page).getByTestId('phone-photo-favorite').click();
  await expect(
    livePhone(page).getByTestId('phone-photo-favorite')
  ).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({
    path: testInfo.outputPath('experience-photo-desktop.png'),
  });
  await livePhone(page).getByTestId('phone-photo-wallpaper').click();
  await expect.poll(() => savedWallpaper(page)).not.toBeNull();
  const wallpaperId = await savedWallpaper(page);
  await home(page);
  await expect
    .poll(() =>
      livePhone(page).evaluate((phone) =>
        (phone as HTMLElement).style.getPropertyValue('--phone-wallpaper')
      )
    )
    .toContain('blob:');
  await page.screenshot({
    path: testInfo.outputPath('experience-wallpaper-desktop.png'),
  });
  await foldTo(page, '0');
  await expect
    .poll(() =>
      livePhone(page).evaluate((phone) =>
        (phone as HTMLElement).style.getPropertyValue('--phone-wallpaper')
      )
    )
    .toContain('blob:');
  await page.reload();
  await ready(page);
  await expect(stage).toHaveAttribute('data-photo-count', '1');
  expect(await savedWallpaper(page)).toBe(wallpaperId);
  await home(page);
  await livePhone(page).getByTestId('phone-app-photos').click();
  await livePhone(page).getByTestId('phone-photo-open-0').click();
  await expect(
    livePhone(page).getByTestId('phone-photo-favorite')
  ).toHaveAttribute('aria-pressed', 'true');
  await livePhone(page).getByTestId('phone-photo-delete').click();
  await livePhone(page).getByTestId('phone-photo-delete-confirm').click();
  await expect(stage).toHaveAttribute('data-photo-count', '0');
  await expect.poll(() => savedWallpaper(page)).toBeNull();
  await page.reload();
  await ready(page);
  await expect(stage).toHaveAttribute('data-photo-count', '0');
  expect(posts).toEqual([]);
});

test('mobile navigation opens a readable outer screen and preserves edits while folding', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openPage(page, '/zh');
  await page.getByTestId('menu-open').click();
  await page.locator('.mobile-nav a[href="/zh/experience"]').click();
  await expect(page).toHaveURL(/\/zh\/experience$/);
  await page.getByTestId('reference-phone').click();
  await ready(page);
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-angle',
    '0'
  );
  await expect(livePhone(page)).toHaveAttribute('data-phone-live', 'outer');
  await home(page);
  await livePhone(page).getByTestId('phone-app-notes').click();
  const note = '从手机留下的一点想法。';
  await livePhone(page).getByTestId('phone-notes-input').fill(note);
  await foldTo(page, '180');
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    note
  );
  await foldTo(page, '0');
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    note
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);
  await home(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: testInfo.outputPath('experience-mobile.png') });
});

test('scene sharing excludes personal data and capture downloads a real PNG', async ({
  page,
  context,
}, testInfo) => {
  const privateNote = 'Private thought: keep this out of the shared link.';
  await page.addInitScript(
    (note) => localStorage.setItem('duo-studio-note', note),
    privateNote
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPage(
    page,
    '/experience?angle=180&color=night&scene=gallery&app=notes'
  );
  await ready(page);
  const stage = page.getByTestId('experience-stage');
  await expect(stage).toHaveAttribute('data-color', 'night');
  await expect(stage).toHaveAttribute('data-scene', 'gallery');
  await expect(livePhone(page).getByTestId('phone-notes-input')).toHaveValue(
    privateNote
  );
  await page.getByTestId('experience-settings').click();
  const downloadPending = page.waitForEvent('download');
  await page.getByTestId('experience-capture').click();
  const download = await downloadPending;
  expect(download.suggestedFilename()).toBe('duo-studio-gallery-180.png');
  const capturePath = testInfo.outputPath('duo-studio-capture.png');
  await download.saveAs(capturePath);
  const png = await readFile(capturePath);
  expect(png.length).toBeGreaterThan(15000);
  expect(png.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  );
  await page.getByTestId('experience-share').click();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  const shared = new URL(clipboard);
  expect(shared.origin).toBe(new URL(page.url()).origin);
  expect(shared.pathname).toBe('/experience');
  expect(Object.fromEntries(shared.searchParams)).toEqual({
    angle: '180',
    color: 'night',
    scene: 'gallery',
    app: 'notes',
  });
  expect(decodeURIComponent(clipboard)).not.toContain(privateNote);
  expect(
    await page.evaluate(() => localStorage.getItem('duo-studio-note'))
  ).toBe(privateNote);
});

test('WebGL fallback retains working OS apps and guide navigation', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args
    ) {
      if (args[0] === 'webgl2') return null;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
  await openPage(page, '/zh/experience');
  await expect(page.getByTestId('experience-fallback')).toBeVisible();
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-ready',
    'false'
  );
  await home(page);
  await livePhone(page).getByTestId('phone-app-calculator').click();
  for (const key of ['7', 'add', '5', 'equals']) {
    await livePhone(page).getByTestId(`phone-calculator-${key}`).click();
  }
  await expect(
    livePhone(page).getByTestId('phone-calculator-display')
  ).toHaveText('12');
  await home(page);
  await livePhone(page).getByTestId('phone-app-read').click();
  await livePhone(page).getByTestId('phone-browser-search').fill('照片');
  await livePhone(page).getByTestId('phone-browser-article-photos').click();
  await expect(
    livePhone(page).locator('.phone-safari-content article')
  ).toBeVisible();
  await page
    .getByTestId('experience-fallback')
    .locator('a[href="/zh/specs"]')
    .click();
  await expect(page).toHaveURL(/\/zh\/specs$/);
  await expect(page.getByTestId('search-open')).toBeVisible();
});

test('camera access is explicit and synthetic media stops when its screen is hidden', async ({
  page,
}) => {
  await page.addInitScript(() => {
    let requests = 0;
    let stopped = 0;
    const stoppedTracks = new Set<MediaStreamTrack>();
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      configurable: true,
      value: () => {
        document.documentElement.dataset.cameraRequests = String(++requests);
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 240;
        const context = canvas.getContext('2d');
        const stream = canvas.captureStream(10);
        if (context) {
          context.fillStyle = '#e9a65c';
          context.fillRect(0, 0, 320, 240);
        }
        for (const track of stream.getTracks()) {
          const stop = track.stop.bind(track);
          track.stop = () => {
            stop();
            if (!stoppedTracks.has(track)) {
              stoppedTracks.add(track);
              document.documentElement.dataset.cameraStopped = String(
                ++stopped
              );
            }
          };
        }
        return new Promise<MediaStream>((resolveStream) => {
          if (document.documentElement.dataset.cameraDeferred === 'true') {
            document.addEventListener(
              'duo-test-camera-resolve',
              () => resolveStream(stream),
              { once: true }
            );
          } else resolveStream(stream);
        });
      },
    });
  });
  await openPage(page, '/experience?app=camera');
  await ready(page);
  await expect(livePhone(page).getByTestId('phone-camera-start')).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-camera-requests'
  );
  await livePhone(page).getByTestId('phone-camera-start').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-requests',
    '1'
  );
  await expect(
    livePhone(page).getByTestId('phone-camera-capture')
  ).toBeEnabled();
  await home(page);
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-stopped',
    '1'
  );
  await livePhone(page).getByTestId('phone-app-camera').click();
  await livePhone(page).getByTestId('phone-camera-start').click();
  await expect(
    livePhone(page).getByTestId('phone-camera-capture')
  ).toBeEnabled();
  await page.getByTestId('experience-power').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-stopped',
    '2'
  );
  await livePhone(page).getByTestId('phone-wake').click();
  await livePhone(page).getByTestId('phone-unlock').click();
  await livePhone(page).getByTestId('phone-camera-start').click();
  await expect(
    livePhone(page).getByTestId('phone-camera-capture')
  ).toBeEnabled();
  await foldTo(page, '0');
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-stopped',
    '3'
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-requests',
    '3'
  );
  await page.evaluate(() => {
    document.documentElement.dataset.cameraDeferred = 'true';
  });
  await livePhone(page).getByTestId('phone-camera-start').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-requests',
    '4'
  );
  await page.getByTestId('experience-home').click();
  await page.evaluate(() =>
    document.dispatchEvent(new Event('duo-test-camera-resolve'))
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-camera-stopped',
    '4'
  );
});
