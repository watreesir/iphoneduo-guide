import { getAllCreditPackages, getCreditPackageById } from '@/credits/server';
import {
  findPlanByPlanId,
  findPlanByPriceId,
  findPriceInPlan,
  getAllPricePlans,
} from '@/lib/price-plan';
import { describe, expect, test, vi } from 'vitest';

describe('pricing catalog', () => {
  test('exposes the configured free, pro, and lifetime plans', () => {
    expect(getAllPricePlans().map((plan) => plan.id)).toEqual([
      'free',
      'pro',
      'lifetime',
    ]);
    expect(findPlanByPlanId('free')).toMatchObject({
      credits: { amount: 50, enable: true, expireDays: 30 },
      isFree: true,
    });
  });

  test('finds plans and prices by their public identifiers', () => {
    expect(findPlanByPriceId('price_pro_monthly_test')?.id).toBe('pro');
    expect(findPriceInPlan('pro', 'price_pro_yearly_test')).toMatchObject({
      amount: 9900,
      interval: 'year',
    });
    expect(findPlanByPriceId('price_missing')).toBeUndefined();
  });

  test('returns no price when the requested plan does not exist', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(findPriceInPlan('missing', 'price_missing')).toBeUndefined();
    expect(error).toHaveBeenCalledOnce();

    error.mockRestore();
  });
});

describe('credit package catalog', () => {
  test('exposes all configured package IDs', () => {
    expect(getAllCreditPackages().map((pkg) => pkg.id)).toEqual([
      'basic',
      'standard',
      'premium',
      'enterprise',
    ]);
  });

  test('returns package details by ID', () => {
    expect(getCreditPackageById('basic')).toMatchObject({
      amount: 100,
      expireDays: 30,
      price: { amount: 990, priceId: 'price_credits_basic_test' },
    });
    expect(getCreditPackageById('missing')).toBeUndefined();
  });
});
