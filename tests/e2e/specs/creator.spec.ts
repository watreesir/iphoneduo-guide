import { expect, test } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

test.describe.configure({ timeout: 120000 });
test.use({ actionTimeout: 15000 });
async function enter(page: import('@playwright/test').Page) {
  await page.goto('/experience?studio=1&mode=phone');
  await expect(page.getByTestId('creator-stage')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60000 }
  );
}

test('creation keeps the original phone usable and assigns local media to shots', async ({
  page,
}, info) => {
  await page.goto('/experience?mode=phone');
  await page.getByTestId('experience-create').click();
  await expect(page.getByTestId('creator-stage')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 60000 }
  );
  let uploads = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST') uploads++;
  });
  await page
    .getByTestId('creator-file-input')
    .setInputFiles(resolve('public/guide/iphone-duo-official.jpg'));
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '1'
  );
  await expect(page.getByTestId('creator-asset-select')).not.toHaveValue('');
  const largeImage = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 3000;
    canvas.height = 1800;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#e33b3b';
    context.fillRect(0, 0, 3000, 900);
    context.fillStyle = '#395bed';
    context.fillRect(0, 900, 3000, 900);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.getByTestId('creator-file-input').setInputFiles({
    name: 'large-photo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(largeImage, 'base64'),
  });
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '2'
  );
  await page.getByTestId('creator-shot-2').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-shot',
    '2'
  );
  // Sample the actual screen after its landscape transition. This catches
  // upside-down CanvasTextures when personal media enters the vendor renderer.
  await page.waitForTimeout(1800);
  const renderFrame = page
    .frames()
    .find((frame) => frame.url().includes('/viewer/index.html'))!;
  const colors = await renderFrame.evaluate(() => {
    const source = (window as any).duoViewer.getCanvas() as HTMLCanvasElement;
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(source, 0, 0);
    return [0.4, 0.6].map((y) => [
      ...context.getImageData(
        Math.round(canvas.width * 0.6),
        Math.round(canvas.height * y),
        1,
        1
      ).data,
    ]);
  });
  expect(colors[0][0]).toBeGreaterThan(colors[0][2] + 60);
  expect(colors[1][2]).toBeGreaterThan(colors[1][0] + 60);
  await page.getByLabel('Media zoom', { exact: true }).fill('1.5');
  await page.getByTestId('creator-template-reveal').click();
  await page.getByTestId('creator-title').fill('Open a little joy');
  await page.getByTestId('creator-preview').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-playing',
    'true'
  );
  await page.getByTestId('creator-preview').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-playing',
    'false'
  );
  expect(uploads).toBe(0);
  await page.screenshot({ path: info.outputPath('creator-desktop.png') });
  await page.locator('.creator-back').click();
  await expect(page.getByTestId('experience-stage')).toHaveAttribute(
    'data-ready',
    'true',
    { timeout: 45000 }
  );
  await page.getByTestId('phone-unlock').click();
  await page.getByTestId('phone-app-calculator').click();
  for (const key of ['2', 'add', '3', 'equals'])
    await page.getByTestId(`phone-calculator-${key}`).click();
  await expect(page.getByTestId('phone-calculator-display')).toHaveText('5');
});

test('exports a playable 1080p film with real duration', async ({
  page,
}, info) => {
  await enter(page);
  await page.getByTestId('creator-duration').selectOption('12');
  await page.getByTestId('creator-ratio').selectOption('1:1');
  const download = page.waitForEvent('download', { timeout: 90000 });
  await page.getByTestId('creator-export').click();
  const file = await download;
  const path = info.outputPath(file.suggestedFilename());
  await file.saveAs(path);
  const bytes = await readFile(path);
  expect(bytes.length).toBeGreaterThan(30000);
  const mime = file.suggestedFilename().endsWith('.mp4')
    ? 'video/mp4'
    : 'video/webm';
  const result = await page.evaluate(
    async ({ base64, mime }) => {
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      const video = document.createElement('video');
      video.muted = true;
      video.src = url;
      await new Promise<void>((resolve, reject) => {
        video.onloadeddata = () => resolve();
        video.onerror = () => reject(new Error('Cannot decode export'));
      });
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('Cannot seek exported film')),
          10000
        );
        video.onseeked = () => {
          clearTimeout(timer);
          resolve();
        };
        video.currentTime = 2;
      });
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d')!;
      context.drawImage(video, 0, 0);
      const pixels = context.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      ).data;
      const colors = new Set<string>();
      for (let i = 0; i < pixels.length; i += 400)
        colors.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
      const result = {
        poster: canvas.toDataURL('image/png'),
        colors: colors.size,
        width: video.videoWidth,
        height: video.videoHeight,
        duration: video.duration,
      };
      video.src = '';
      URL.revokeObjectURL(url);
      return result;
    },
    { base64: bytes.toString('base64'), mime }
  );
  expect(result.colors).toBeGreaterThan(30);
  await writeFile(
    info.outputPath('exported-film-frame.png'),
    Buffer.from(result.poster.split(',')[1], 'base64')
  );
  expect(result.width).toBe(1080);
  expect(result.height).toBe(1080);
  expect(result.duration).toBeGreaterThan(10);
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-playing',
    'false'
  );
  await page.getByTestId('creator-file-input').setInputFiles({
    name: file.suggestedFilename(),
    mimeType: mime,
    buffer: bytes,
  });
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '1'
  );
  await page.getByTestId('creator-preview').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-playing',
    'true'
  );
  await page.getByTestId('creator-preview').click();
  await page.getByTestId('creator-remove').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '0'
  );
});

test('website cards can be edited and applied, and private URLs are rejected', async ({
  page,
  request,
}) => {
  for (const url of [
    'http://localhost',
    'https://127.0.0.1',
    'https://169.254.169.254',
    'https://user:pass@example.com',
    'https://example.com:8443',
  ]) {
    const response = await request.post('/api/experience/website', {
      data: { url },
    });
    expect(response.status()).toBe(400);
  }
  await page.route('**/api/experience/website', (route) =>
    route.fulfill({
      json: {
        hostname: 'example.com',
        sections: [
          { title: 'A new idea', text: 'A little space to tell your story.' },
          { title: 'Made by you', text: 'Details worth opening.' },
        ],
      },
    })
  );
  await enter(page);
  await page.getByTestId('creator-website').click();
  await page.getByTestId('creator-website-url').fill('https://example.com');
  await page.getByTestId('creator-website-generate').click();
  await page
    .getByLabel('Heading', { exact: true })
    .first()
    .fill('Your next adventure');
  await page.getByTestId('creator-website-apply').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-assets',
    '2'
  );
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByTestId('creator-asset-select')).not.toHaveValue('');
});

test('mobile workbench fits the viewport and can return to the phone', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  await page.getByTestId('creator-shot-3').click();
  await expect(page.getByTestId('creator-studio')).toHaveAttribute(
    'data-shot',
    '3'
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    )
  ).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath('creator-mobile.png') });
  await page.locator('.creator-back').click();
  await expect(page.getByTestId('experience-stage')).toBeVisible();
});
