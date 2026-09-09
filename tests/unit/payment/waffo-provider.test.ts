import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  addCredits: vi.fn(),
  addLifetimeMonthlyCredits: vi.fn(),
  addSubscriptionCredits: vi.fn(),
  createCheckout: vi.fn(),
  getCreditPackageById: vi.fn(),
  verifyWebhook: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  values: vi.fn(),
  set: vi.fn(),
  where: vi.fn(),
  returning: vi.fn(),
  sendPaymentNotification: vi.fn(),
  websiteConfig: {
    credits: { enableCredits: false },
  },
}));

vi.mock('@waffo/pancake-ts', () => ({
  WaffoPancake: class {
    checkout = {
      authenticated: {
        create: mocks.createCheckout,
      },
    };
  },
  verifyWebhook: mocks.verifyWebhook,
  WebhookEventType: {
    OrderCompleted: 'order.completed',
    SubscriptionActivated: 'subscription.activated',
    SubscriptionPaymentSucceeded: 'subscription.payment_succeeded',
    SubscriptionCanceling: 'subscription.canceling',
    SubscriptionUncanceled: 'subscription.uncanceled',
    SubscriptionUpdated: 'subscription.updated',
    SubscriptionCanceled: 'subscription.canceled',
    SubscriptionPastDue: 'subscription.past_due',
    RefundSucceeded: 'refund.succeeded',
    RefundFailed: 'refund.failed',
  },
  WaffoPancakeError: class extends Error {
    status = 400;
    errors = [];
  },
}));

vi.mock('@/config/website', () => ({
  websiteConfig: mocks.websiteConfig,
}));

vi.mock('@/credits/credits', () => ({
  addCredits: mocks.addCredits,
  addLifetimeMonthlyCredits: mocks.addLifetimeMonthlyCredits,
  addSubscriptionCredits: mocks.addSubscriptionCredits,
}));

vi.mock('@/credits/server', () => ({
  getCreditPackageById: mocks.getCreditPackageById,
}));

vi.mock('@/db', () => ({
  getDb: () => ({
    insert: mocks.insert,
    update: mocks.update,
  }),
}));

vi.mock('@/lib/price-plan', () => ({
  findPlanByPlanId: vi.fn(() => ({ id: 'pro' })),
  findPriceInPlan: vi.fn(() => ({
    type: 'subscription',
    priceId: 'PROD_monthly',
    amount: 990,
    currency: 'USD',
  })),
}));

vi.mock('@/notification', () => ({
  sendPaymentNotification: mocks.sendPaymentNotification,
}));

import { WaffoProvider } from '@/payment/provider/waffo';

function event(
  eventType: string,
  data: Record<string, unknown>,
  mode: 'test' | 'prod' = 'test'
) {
  return {
    id: `delivery_${eventType}`,
    eventId: `event_${eventType}`,
    eventType,
    mode,
    data: {
      orderId: 'ORD_test',
      buyerEmail: 'buyer@example.com',
      currency: 'USD',
      amount: '9.90',
      taxAmount: '0.00',
      productName: 'Pro',
      ...data,
    },
  };
}

describe('Waffo provider boundary', () => {
  beforeEach(() => {
    process.env.WAFFO_MERCHANT_ID = 'MER_test';
    process.env.WAFFO_PRIVATE_KEY =
      '-----BEGIN PRIVATE KEY-----\\ntest\\n-----END PRIVATE KEY-----';
    mocks.websiteConfig.credits.enableCredits = false;
    mocks.createCheckout.mockReset();
    mocks.getCreditPackageById.mockReset();
    mocks.verifyWebhook.mockReset();
    mocks.insert.mockReset();
    mocks.update.mockReset();
    mocks.values.mockReset();
    mocks.set.mockReset();
    mocks.where.mockReset();
    mocks.returning.mockReset();
    mocks.addCredits.mockReset();
    mocks.addLifetimeMonthlyCredits.mockReset();
    mocks.addSubscriptionCredits.mockReset();
    mocks.sendPaymentNotification.mockReset();

    mocks.insert.mockReturnValue({ values: mocks.values });
    mocks.update.mockReturnValue({ set: mocks.set });
    mocks.set.mockReturnValue({ where: mocks.where });
    mocks.where.mockReturnValue({ returning: mocks.returning });
    mocks.values.mockResolvedValue(undefined);
    mocks.returning.mockResolvedValue([
      { userId: 'user_123', priceId: 'PROD_monthly' },
    ]);
    mocks.createCheckout.mockResolvedValue({
      checkoutUrl: 'https://pancake.waffo.ai/checkout/CHK_test',
      sessionId: 'CHK_test',
      expiresAt: '2026-08-01T00:00:00.000Z',
    });
    mocks.getCreditPackageById.mockReturnValue({
      id: 'basic',
      amount: 100,
      expireDays: 30,
      price: {
        priceId: 'PROD_credit_basic',
        amount: 990,
        currency: 'USD',
      },
    });
  });

  test('creates an authenticated checkout with metadata and a unique order reference', async () => {
    const provider = new WaffoProvider();

    await expect(
      provider.createCheckout({
        planId: 'pro',
        priceId: 'PROD_monthly',
        customerEmail: 'buyer@example.com',
        successUrl: 'https://example.com/payment?checkout_id=ref',
        metadata: { userId: 'user_123', userName: 'Buyer' },
      })
    ).resolves.toEqual({
      id: 'CHK_test',
      url: 'https://pancake.waffo.ai/checkout/CHK_test',
    });

    expect(mocks.createCheckout).toHaveBeenCalledWith({
      buyerIdentity: 'user_123',
      buyerEmail: 'buyer@example.com',
      currency: 'USD',
      metadata: {
        userId: 'user_123',
        userName: 'Buyer',
        planId: 'pro',
        priceId: 'PROD_monthly',
      },
      orderMerchantExternalId: expect.any(String),
      productId: 'PROD_monthly',
      successUrl: 'https://example.com/payment?checkout_id=ref',
    });

    const [args] = mocks.createCheckout.mock.calls[0];
    expect(args.orderMerchantExternalId).not.toBe('user_123');
    expect(args.orderMerchantExternalId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
  });

  test('maps locale and theme to the hosted checkout', async () => {
    const provider = new WaffoProvider();

    await provider.createCheckout({
      planId: 'pro',
      priceId: 'PROD_monthly',
      customerEmail: 'buyer@example.com',
      locale: 'zh',
      theme: 'dark',
      metadata: { userId: 'user_123' },
    });

    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({ language: 'zh-Hans', darkMode: true })
    );

    mocks.createCheckout.mockClear();
    await provider.createCheckout({
      planId: 'pro',
      priceId: 'PROD_monthly',
      customerEmail: 'buyer@example.com',
      locale: 'en',
      theme: 'light',
      metadata: { userId: 'user_123' },
    });

    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({ language: 'en', darkMode: false })
    );
  });

  test('creates a credit-package checkout with purchase metadata', async () => {
    const provider = new WaffoProvider();

    await provider.createCreditCheckout({
      packageId: 'basic',
      priceId: 'PROD_credit_basic',
      customerEmail: 'buyer@example.com',
      metadata: { userId: 'user_123' },
    });

    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'PROD_credit_basic',
        metadata: {
          userId: 'user_123',
          type: 'credit_purchase',
          packageId: 'basic',
          credits: '100',
          priceId: 'PROD_credit_basic',
        },
      })
    );
  });

  test('records a lifetime order and carries the webhook order reference', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('order.completed', {
        orderId: 'ORD_lifetime',
        paymentId: 'PAY_lifetime',
        orderMerchantExternalId: 'checkout_ref',
        orderMetadata: {
          planId: 'lifetime',
          priceId: 'PROD_lifetime',
          userId: 'user_123',
        },
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.values).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'ORD_lifetime',
        invoiceId: 'PAY_lifetime',
        sessionId: 'checkout_ref',
        scene: 'lifetime',
        status: 'completed',
        paid: true,
        userId: 'user_123',
      })
    );
    expect(mocks.sendPaymentNotification).toHaveBeenCalled();
  });

  test('records a credit order and grants the configured package credits', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('order.completed', {
        orderId: 'ORD_credit',
        paymentId: 'PAY_credit',
        orderMetadata: {
          type: 'credit_purchase',
          packageId: 'basic',
          credits: '100',
          priceId: 'PROD_credit_basic',
          userId: 'user_123',
        },
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.values).toHaveBeenCalledWith(
      expect.objectContaining({ scene: 'credit', invoiceId: 'PAY_credit' })
    );
    expect(mocks.addCredits).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user_123',
        amount: 100,
        paymentId: 'PAY_credit',
        type: 'PURCHASE_PACKAGE',
      })
    );
  });

  test('inserts an active subscription and grants initial credits', async () => {
    mocks.websiteConfig.credits.enableCredits = true;
    mocks.verifyWebhook.mockReturnValue(
      event('subscription.activated', {
        orderId: 'ORD_subscription',
        paymentId: 'PAY_subscription',
        orderStatus: 'active',
        billingPeriod: 'monthly',
        currentPeriodStart: '2026-08-01T00:00:00.000Z',
        currentPeriodEnd: '2026-09-01T00:00:00.000Z',
        orderMetadata: {
          planId: 'pro',
          priceId: 'PROD_monthly',
          userId: 'user_123',
        },
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.values).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'ORD_subscription',
        subscriptionId: 'ORD_subscription',
        interval: 'month',
        status: 'active',
        paid: true,
        type: 'subscription',
      })
    );
    expect(mocks.addSubscriptionCredits).toHaveBeenCalledWith(
      'user_123',
      'PROD_monthly'
    );
  });

  test('updates a subscription on renewal and grants renewal credits', async () => {
    mocks.websiteConfig.credits.enableCredits = true;
    mocks.verifyWebhook.mockReturnValue(
      event('subscription.payment_succeeded', {
        orderId: 'ORD_subscription',
        orderStatus: 'active',
        currentPeriodEnd: '2026-09-01T00:00:00.000Z',
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.set).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'active',
        paid: true,
        cancelAtPeriodEnd: false,
      })
    );
    expect(mocks.addSubscriptionCredits).toHaveBeenCalledWith(
      'user_123',
      'PROD_monthly'
    );
  });

  test('keeps a canceling subscription active until period end', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('subscription.canceling', {
        orderId: 'ORD_subscription',
        orderStatus: 'canceling',
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.set).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'active',
        paid: true,
        cancelAtPeriodEnd: true,
      })
    );
  });

  test('syncs product and interval on subscription changes', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('subscription.updated', {
        orderId: 'ORD_subscription',
        orderStatus: 'active',
        billingPeriod: 'yearly',
        productMetadata: { priceId: 'PROD_yearly' },
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.set).toHaveBeenCalledWith(
      expect.objectContaining({
        priceId: 'PROD_yearly',
        interval: 'year',
        status: 'active',
      })
    );
  });

  test('ignores a webhook from the wrong Waffo environment', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event(
        'order.completed',
        {
          orderId: 'ORD_prod',
          paymentId: 'PAY_prod',
          orderMetadata: {
            priceId: 'PROD_lifetime',
            userId: 'user_123',
          },
        },
        'prod'
      )
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  test('marks a refunded payment as unpaid by payment or order id', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('refund.succeeded', {
        orderId: 'ORD_lifetime',
        paymentId: 'PAY_lifetime',
        refundStatus: 'succeeded',
      })
    );

    await new WaffoProvider().handleWebhookEvent('{}', 'signed');

    expect(mocks.set).toHaveBeenCalledWith(
      expect.objectContaining({ paid: false, updatedAt: expect.any(Date) })
    );
  });

  test('does not fail when a webhook replay hits a unique payment row', async () => {
    mocks.verifyWebhook.mockReturnValue(
      event('order.completed', {
        orderId: 'ORD_duplicate',
        paymentId: 'PAY_duplicate',
        orderMetadata: {
          priceId: 'PROD_lifetime',
          userId: 'user_123',
        },
      })
    );
    mocks.values.mockRejectedValueOnce(
      new Error('duplicate key value violates unique constraint')
    );

    await expect(
      new WaffoProvider().handleWebhookEvent('{}', 'signed')
    ).resolves.toBeUndefined();
  });

  test('returns the shared hosted portal URL without a customer record', async () => {
    const provider = new WaffoProvider();

    await expect(
      provider.createCustomerPortal({
        customerId: 'user_123',
        returnUrl: 'https://example.com/settings/billing',
      })
    ).resolves.toEqual({
      url: 'https://pancake.waffo.ai/consumer/portal/login',
    });
    expect(provider.requiresCustomerId).toBe(false);
    expect(provider.hostsPostCheckoutPage).toBe(true);
  });

  test('requires the merchant id and private key', () => {
    const previousMerchant = process.env.WAFFO_MERCHANT_ID;
    const previousKey = process.env.WAFFO_PRIVATE_KEY;
    try {
      delete process.env.WAFFO_MERCHANT_ID;
      expect(() => new WaffoProvider()).toThrow(/WAFFO_MERCHANT_ID/);
      process.env.WAFFO_MERCHANT_ID = 'MER_test';
      delete process.env.WAFFO_PRIVATE_KEY;
      expect(() => new WaffoProvider()).toThrow(/WAFFO_PRIVATE_KEY/);
    } finally {
      if (previousMerchant === undefined) {
        delete process.env.WAFFO_MERCHANT_ID;
      } else {
        process.env.WAFFO_MERCHANT_ID = previousMerchant;
      }
      if (previousKey === undefined) {
        delete process.env.WAFFO_PRIVATE_KEY;
      } else {
        process.env.WAFFO_PRIVATE_KEY = previousKey;
      }
    }
  });
});
