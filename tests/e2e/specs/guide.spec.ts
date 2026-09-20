import { expect, test } from '@playwright/test';

const paths = [
  '/',
  '/name',
  '/price',
  '/release-date',
  '/specs',
  '/buying-guide',
  '/news',
  '/experience',
  '/events/2026-launch',
  '/news/iphone-duo-announced',
  '/about',
  '/editorial-policy',
  '/privacy',
];
test('published pages return HTML in each locale with canonical and alternate URLs', async ({
  request,
}) => {
  for (const prefix of ['', '/zh', '/es', '/ru', '/ko', '/ja'])
    for (const path of paths) {
      const url = `${prefix}${path === '/' && prefix ? '' : path}`;
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      const html = await response.text();
      expect(html).toContain(
        `href="https://iphoneduo.io${url === '/' ? '' : url}"`
      );
      expect(html).toContain('hrefLang="zh-CN"');
      expect(html).toContain(
        process.env.E2E_EXPECT_INDEX === 'true'
          ? 'name="robots" content="index, follow"'
          : 'noindex'
      );
      for (const tag of ['en', 'zh-CN', 'es', 'ru', 'ko', 'ja', 'x-default'])
        expect(html).toContain(`hrefLang="${tag}"`);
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
    '/es/unknown',
    '/ru/news/missing-article',
    '/ko/auth/login',
    '/ja/dashboard',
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
  baseURL,
}) => {
  await page.goto('/price');
  await page.getByTestId('language-switch').click();
  await page.getByTestId('language-option-zh').click();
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
  await page.getByTestId('language-option-en').click();
  await expect(page).toHaveURL(new URL('/price', baseURL).href);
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
test('robots follows deployment indexing policy and social image is served', async ({
  request,
}) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(
    process.env.E2E_EXPECT_INDEX === 'true' ? 'Allow: /' : 'Disallow: /'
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
  expect(await response.text()).toMatch(/<html\b[^>]*\slang="en"/);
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

for (const [locale, query] of [
  ['es', 'precio'],
  ['ru', 'цена'],
  ['ko', '가격'],
  ['ja', '価格'],
]) {
  test(`language ${locale} preserves page, localized search and internal links`, async ({
    page,
  }) => {
    await page.goto('/price');
    await page.getByTestId('language-switch').click();
    await page.getByTestId(`language-option-${locale}`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/price$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await page.getByTestId('search-open').click();
    await page.getByTestId('search-input').fill(query);
    const result = page.locator(
      `[data-testid=search-result][href="/${locale}/price"]`
    );
    await expect(result).toBeVisible();
    await result.click();
    await expect(page.locator('dialog')).not.toBeVisible();
    await page.locator(`.prose a[href="/${locale}/buying-guide"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/buying-guide$`));
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['', '/price', '/specs', '/privacy']) {
      await page.goto(`/${locale}${path}`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth
        ),
        path
      ).toBe(false);
    }
  });
}

const newGuidePaths = [
  '/hong-kong-vs-china',
  '/make-iphone-duo-animation',
  '/size-comparison',
  '/storage',
];
test('translated expansion guides have self canonicals and reciprocal alternate URLs', async ({
  request,
}) => {
  for (const path of newGuidePaths) {
    for (const locale of ['en', 'zh', 'es', 'ru', 'ko', 'ja']) {
      const url = `${locale === 'en' ? '' : `/${locale}`}${path}`;
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      const html = await response.text();
      expect(html).toContain(
        `rel="canonical" href="https://iphoneduo.io${url}"`
      );
      const alternates = [
        ...html.matchAll(/<link[^>]+rel="alternate"[^>]*>/g),
      ].map((match) => match[0]);
      expect(alternates).toHaveLength(7);
      for (const lang of ['en', 'zh', 'es', 'ru', 'ko', 'ja']) {
        expect(alternates).toContain(
          `<link rel="alternate" hrefLang="${lang === 'zh' ? 'zh-CN' : lang}" href="https://iphoneduo.io${lang === 'en' ? '' : `/${lang}`}${path}"/>`
        );
      }
      expect(alternates.join('')).toContain('hrefLang="x-default"');
    }
  }
});
test('new guides can be found and language switching keeps the same article', async ({
  page,
}) => {
  const searches = {
    en: 'storage',
    zh: '容量',
    es: 'almacenamiento',
    ru: 'объём',
    ko: '저장',
    ja: '容量',
  };
  for (const [locale, query] of Object.entries(searches)) {
    const prefix = locale === 'en' ? '' : `/${locale}`;
    await page.goto(prefix || '/');
    await page.getByTestId('search-open').click();
    await page.getByTestId('search-input').fill(query);
    await page
      .locator(`[data-testid=search-result][href="${prefix}/storage"]`)
      .click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/storage$`));
    await page.getByTestId('language-switch').click();
    await expect(page.locator('.language-menu nav a')).toHaveCount(6);
    for (const target of Object.keys(searches)) {
      await expect(
        page.getByTestId(`language-option-${target}`)
      ).toHaveAttribute(
        'href',
        `${target === 'en' ? '' : `/${target}`}/storage`
      );
    }
  }
});
test('screen comparison changes geometry and all new guides fit mobile', async ({
  page,
}) => {
  for (const prefix of ['', '/zh', '/es', '/ru', '/ko', '/ja']) {
    await page.goto(`${prefix}/size-comparison`);
    const before = await page.getByTestId('comparison-results').innerText();
    await page.getByTestId('comparison-ratio').selectOption('4:3');
    await expect(page.getByTestId('comparison-results')).not.toHaveText(before);
    const landscape = await page.getByTestId('comparison-results').innerText();
    await page.getByTestId('comparison-orientation').selectOption('portrait');
    await expect(page.getByTestId('comparison-results')).not.toHaveText(
      landscape
    );
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of newGuidePaths) {
      await page.goto(`${prefix}${path}`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        ),
        `${prefix}${path}`
      ).toBe(true);
    }
  }
});

test('price and experience expose additive FAQ schema without replacing Duo Studio', async ({
  request,
  page,
}) => {
  const price = await (await request.get('/price')).text();
  expect(price).toContain('HK$17,499');
  expect(price).toContain('RMB 15,999');
  expect(price).toContain('How much is the iPhone Duo?');
  expect(price).toContain('"@type":"FAQPage"');
  expect(price).toContain('does not invent an INR');
  expect(price).toContain('data-testid="price-direct-answer"');
  expect(price).toContain('"@type":"Organization"');
  expect(price).toContain('"@type":"WebSite"');

  const experience = await (await request.get('/experience')).text();
  expect(experience).toContain('iPhone Duo 3D Simulator');
  expect(experience).toContain('cannot run real iOS');
  expect(experience).toContain('"@type":"WebApplication"');
  expect(experience).toContain('"@type":"HowTo"');
  expect(experience).toContain('"@type":"FAQPage"');
  expect(experience).not.toContain('AggregateRating');

  await page.goto('/experience');
  await expect(page.getByTestId('reference-showcase')).toBeVisible({
    timeout: 45000,
  });
  await expect(page.locator('iframe.reference-canvas')).toHaveAttribute(
    'src',
    /\/experience\/viewer\/index\.html/
  );
  await expect(page.getByTestId('experience-seo-heading')).toContainText(
    '3D Simulator'
  );
  await expect(page.getByTestId('guide-faq')).toContainText(
    'cannot run real iOS'
  );
});
