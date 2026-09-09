import { expect, test } from '@playwright/test';
import {
  cleanupE2EUsers,
  loginByForm,
  registerE2EUser,
} from '../fixtures/auth';

test.describe('credit lifecycle', () => {
  test.beforeAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test.afterAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test('grants registration credits and allows the user to consume them', async ({
    page,
    request,
  }) => {
    const user = await registerE2EUser(request);

    await loginByForm(page, user);
    await page.goto('/test');

    const balance = page.getByTestId('credit-balance');
    await expect(balance).toHaveText(/100/);
    await page.getByTestId('credit-consume').click();
    await expect(balance).toHaveText(/90/);
  });
});
