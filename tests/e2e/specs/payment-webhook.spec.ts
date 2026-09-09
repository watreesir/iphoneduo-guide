import { expect, test } from '@playwright/test';
import Stripe from 'stripe';
import {
  cleanupE2EUsers,
  loginByForm,
  registerE2EUser,
} from '../fixtures/auth';
import { E2E_STRIPE_WEBHOOK_SECRET } from '../fixtures/test-data';

test.describe('Stripe webhook boundary', () => {
  test.beforeAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test.afterAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test('validates signatures and records checkout sessions idempotently', async ({
    page,
    request,
  }) => {
    const missingSignature = await request.post('/api/webhooks/stripe', {
      data: { id: 'evt_missing_signature' },
    });
    expect(missingSignature.status()).toBe(400);

    const invalidSignature = await request.post('/api/webhooks/stripe', {
      data: { id: 'evt_invalid_signature' },
      headers: { 'stripe-signature': 'invalid' },
    });
    await expect(invalidSignature).toBeOK();
    expect(await invalidSignature.json()).toEqual({
      error: 'Webhook handler failed',
      received: true,
    });

    const user = await registerE2EUser(request);
    await loginByForm(page, user);
    const sessionResponse = await page.request.get('/api/auth/get-session');
    await expect(sessionResponse).toBeOK();
    const sessionData = (await sessionResponse.json()) as {
      user: { id: string };
    };

    const suffix = Date.now().toString();
    const checkoutSessionId = `cs_test_e2e_${suffix}`;
    const event = {
      id: `evt_e2e_${suffix}`,
      object: 'event',
      api_version: '2025-02-24.acacia',
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          id: checkoutSessionId,
          object: 'checkout.session',
          customer: `cus_e2e_${suffix}`,
          invoice: `in_e2e_${suffix}`,
          metadata: {
            credits: '100',
            packageId: 'basic',
            priceId: `price_e2e_${suffix}`,
            type: 'credit_purchase',
            userId: sessionData.user.id,
          },
          mode: 'payment',
        },
      },
      livemode: false,
      pending_webhooks: 1,
      request: null,
      type: 'checkout.session.completed',
    };
    const payload = JSON.stringify(event);
    const signature = Stripe.webhooks.generateTestHeaderString({
      payload,
      secret: E2E_STRIPE_WEBHOOK_SECRET,
    });

    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await request.post('/api/webhooks/stripe', {
        data: payload,
        headers: {
          'content-type': 'application/json',
          'stripe-signature': signature,
        },
      });
      await expect(response).toBeOK();
      expect(await response.json()).toEqual({ received: true });
    }

    await page.goto(`/payment?session_id=${checkoutSessionId}`);
    await expect(page.getByTestId('payment-status')).toHaveAttribute(
      'data-status',
      'processing'
    );
  });
});
