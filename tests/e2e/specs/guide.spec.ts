import { expect, test } from '@playwright/test';

const paths = [
  '/',
  '/name',
  '/price',
  '/release-date',
  '/specs',
  '/buying-guide',
  '/news',
  '/events/2026-launch',
  '/experience',
  '/size-comparison',
  '/news/iphone-duo-announced',
  '/about',
  '/editorial-policy',
  '/privacy',
];
test('published pages return HTML in each locale with canonical and alternate URLs', async ({
  request,
}) => {
  for (const prefix of ['', '/zh'])
    for (const path of paths) {
      const url = `${prefix}${path === '/' && prefix ? '' : path}`;
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      const html = await response.text();
      expect(html).toContain(
        `href="https://iphoneduo.io${url === '/' ? '' : url}"`
      );
      expect(html).toContain('hrefLang="zh-CN"');
      expect(html).toContain('noindex');
    }
});
test('obsolete SaaS routes and unknown articles return 404 instead of exposing endpoints', async ({
  request,
}) => {
  for (const path of [
    '/auth/login',
    '/dashboard',
    '/pricing',
    '/docs',
    '/api/auth/session',
    '/api/test/apikey',
    '/api/storage/upload',
    '/api/webhooks/stripe',
    '/api/e2e/users',
    '/news/missing-article',
    '/zh/unknown',
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  expect(
    (await request.post('/api/webhooks/stripe', { data: {} })).status()
  ).toBe(404);
});
test('search filters published guides and navigates to a result', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByTestId('search-open').click();
  await page.getByTestId('search-input').fill('price');
  const priceResult = page.locator(
    '[data-testid=search-result][href="/price"]'
  );
  await expect(priceResult).toBeVisible();
  await priceResult.click();
  await expect(page).toHaveURL(/\/price$/);
  await expect(page.locator('dialog')).not.toBeVisible();
});
test('search handles no results and Escape returns focus to the opener', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByTestId('search-open').click();
  await page.getByTestId('search-input').fill('zzzzzzzzz');
  await expect(page.getByTestId('search-result')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).not.toBeVisible();
  await expect(page.getByTestId('search-open')).toBeFocused();
});
test('locale switch preserves the current guide and search locale', async ({
  page,
}) => {
  await page.goto('/price');
  await page.getByTestId('language-switch').click();
  await expect(page).toHaveURL(/\/zh\/price$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await page.getByTestId('search-open').click();
  await page.getByTestId('search-input').fill('美版');
  await expect(page.getByTestId('search-result')).toHaveAttribute(
    'href',
    '/zh/price'
  );
  await page.keyboard.press('Escape');
  await page.getByTestId('language-switch').click();
  await expect(page).toHaveURL(/^http:\/\/localhost:3100\/price$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
test('mobile menu navigates and the page stays within the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByTestId('menu-open').click();
  await page.locator('.mobile-nav a[href="/specs"]').click();
  await expect(page).toHaveURL(/\/specs$/);
  await expect(page.locator('dialog')).not.toBeVisible();
  for (const path of ['/', '/zh', '/price', '/zh/specs', '/news']) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow, path).toBe(false);
  }
});
test('article table of contents reaches a heading and FAQ expands', async ({
  page,
}) => {
  await page.goto('/price');
  const link = page.locator('.article-aside a').nth(1);
  const target = await link.getAttribute('href');
  await link.click();
  expect(new URL(page.url()).hash).toBe(target);
  await expect(page.locator(target!)).toBeInViewport();
  await page.goto('/');
  await page.locator('.faq-list summary').first().click();
  await expect(page.locator('.faq-list details').first()).toHaveAttribute(
    'open',
    ''
  );
});
test('preview robots prevents indexing and social image is served', async ({
  request,
}) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(
    'Disallow: /'
  );
  const og = await request.get('/opengraph-image');
  expect(og.status()).toBe(200);
  expect(og.headers()['content-type']).toContain('image/png');
});

test('root stays English regardless of browser preference or saved locale', async ({
  request,
}) => {
  const response = await request.get('/', {
    headers: { 'Accept-Language': 'zh-CN,zh;q=0.9', Cookie: 'NEXT_LOCALE=zh' },
  });
  expect(new URL(response.url()).pathname).toBe('/');
  expect(await response.text()).toContain('<html lang="en"');
});
test('video loads only on demand, keeps 16:9 framing and has an external fallback', async ({
  page,
}) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<html><body>Video fixture</body></html>',
    })
  );
  for (const path of ['/', '/zh']) {
    await page.goto(path);
    await expect(page.getByTestId('event-iframe')).toHaveCount(0);
    const bounds = await page.getByTestId('event-player').boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(16 / 9, 2);
    await page.getByTestId('event-play').click();
    await expect(page.getByTestId('event-iframe')).toHaveAttribute(
      'src',
      /youtube-nocookie\.com\/embed\/39BalPDuTo0/
    );
    await expect(
      page.locator(
        '.video-caption a[href="https://www.youtube.com/watch?v=39BalPDuTo0"]'
      )
    ).toBeVisible();
  }
});

test('price page uses one price source in the direct answer and FAQ JSON-LD', async ({
  page,
}) => {
  await page.goto('/price');
  const answer = page.locator('.direct-answer');
  await expect(answer).toContainText('HK$17,499');
  await expect(answer).toContainText('RMB 15,999');
  await expect(answer).toContainText('US$1,999');
  const faq = page.locator('#guide-faq');
  await expect(faq).toBeVisible();
  await page.locator('.article-faq .faq-list summary').first().click();
  await expect(
    page.locator('.article-faq .faq-list details').first()
  ).toHaveAttribute('open', '');
  await expect(
    page.locator('.article-faq .faq-list details').first()
  ).toContainText('HK$17,499');
  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const parsed = jsonLd.map((text) => JSON.parse(text));
  const faqPage = parsed.find((node) => node['@type'] === 'FAQPage');
  expect(faqPage?.mainEntity?.[0]?.name).toContain(
    'How much is the iPhone Duo'
  );
  expect(faqPage?.mainEntity?.[0]?.acceptedAnswer?.text).toContain('HK$17,499');
  expect(faqPage?.mainEntity?.[0]?.acceptedAnswer?.text).toContain(
    'RMB 15,999'
  );
});

test('experience page keeps /experience and states it is not real iOS', async ({
  page,
}) => {
  await page.goto('/experience');
  await expect(page).toHaveURL(/\/experience$/);
  await expect(page.locator('h1')).toContainText('3D Simulator');
  await expect(page.locator('.studio-note')).toContainText('not iOS');
  await expect(page.locator('#guide-faq')).toBeVisible();
  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const parsed = jsonLd.map((text) => JSON.parse(text));
  expect(parsed.some((node) => node['@type'] === 'FAQPage')).toBe(true);
  expect(parsed.some((node) => node['@type'] === 'HowTo')).toBe(true);
  expect(parsed.some((node) => node['@type'] === 'WebApplication')).toBe(true);
  const app = parsed.find((node) => node['@type'] === 'WebApplication');
  expect(app?.aggregateRating).toBeUndefined();
});

test('layout includes Organization and WebSite JSON-LD without trailing slash drift', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('"@type":"Organization"');
  expect(html).toContain('"@type":"WebSite"');
  expect(html).toContain('iPhone Duo Guide');
  expect(html).toContain('rel="canonical" href="https://iphoneduo.io"');
  expect(html).not.toContain('rel="canonical" href="https://iphoneduo.io/"');
});
