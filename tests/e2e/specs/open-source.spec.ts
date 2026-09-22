import { expect, test } from '@playwright/test';

test('all experience locales expose working open-source links without changing indexing', async ({
  request,
  page,
}) => {
  for (const prefix of ['', '/zh', '/es', '/ru', '/ko', '/ja']) {
    const response = await request.get(`${prefix}/experience`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('href="/open-source/duo-viewer/index.html"');
    expect(html).toContain(
      'href="https://github.com/watreesir/duo-web-simulator"'
    );
    expect(html).toContain(`href="https://iphoneduo.io${prefix}/experience"`);
  }
  await page.addInitScript(() => {
    (window as Window & { plausible?: () => void }).plausible = () => {
      throw new Error('Analytics blocked');
    };
  });
  await page.goto('/zh/experience');
  await page.getByTestId('open-source-demo').click();
  await expect(page).toHaveURL(/\/open-source\/duo-viewer\/index.html$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex,follow'
  );
  await expect(page.locator('.source-link')).toHaveAttribute(
    'href',
    'https://github.com/watreesir/duo-web-simulator'
  );
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).not.toContain('/open-source/');
});
