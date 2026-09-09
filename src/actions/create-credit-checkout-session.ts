'use server';

import { randomUUID } from 'node:crypto';
import { websiteConfig } from '@/config/website';
import { getCreditPackageById } from '@/credits/server';
import { userActionClient } from '@/lib/safe-action';
import { getUrlWithLocale } from '@/lib/urls';
import { createCreditCheckout, getPaymentProvider } from '@/payment';
import type { CreateCreditCheckoutParams } from '@/payment/types';
import { Routes } from '@/routes';
import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { z } from 'zod';

// Credit checkout schema for validation
// metadata is optional, and may contain referral information if you need
const creditCheckoutSchema = z.object({
  userId: z.string().min(1, { error: 'User ID is required' }),
  packageId: z.string().min(1, { error: 'Package ID is required' }),
  priceId: z.string().min(1, { error: 'Price ID is required' }),
  metadata: z.record(z.string(), z.string()).optional(),
  theme: z.enum(['dark', 'light']).optional(),
});

/**
 * Create a checkout session for a credit package
 */
export const createCreditCheckoutSession = userActionClient
  .inputSchema(creditCheckoutSchema)
  .action(async ({ parsedInput, ctx }) => {
    const { packageId, priceId, metadata, theme } = parsedInput;
    const currentUser = ctx.user;

    try {
      // Get the current locale from the request
      const locale = await getLocale();

      // Find the credit package
      const creditPackage = getCreditPackageById(packageId);
      if (!creditPackage) {
        return {
          success: false,
          error: 'Credit package not found',
        };
      }

      // Add metadata to identify this as a credit purchase
      const customMetadata: Record<string, string> = {
        ...metadata,
        type: 'credit_purchase',
        packageId,
        credits: creditPackage.amount.toString(),
        userId: currentUser.id,
        userName: currentUser.name,
      };

      // https://datafa.st/docs/stripe-checkout-api
      // if datafast analytics is enabled, add the revenue attribution to the metadata
      if (websiteConfig.features.enableDatafastRevenueTrack) {
        const cookieStore = await cookies();
        customMetadata.datafast_visitor_id =
          cookieStore.get('datafast_visitor_id')?.value ?? '';
        customMetadata.datafast_session_id =
          cookieStore.get('datafast_session_id')?.value ?? '';
      }

      const provider = getPaymentProvider();
      const hostsPostCheckoutPage = provider.hostsPostCheckoutPage === true;
      const paymentReference = hostsPostCheckoutPage ? randomUUID() : undefined;
      const checkoutMetadata: Record<string, string> = {
        ...customMetadata,
        ...(paymentReference ? { paymentReference } : {}),
      };

      // Stripe replaces {CHECKOUT_SESSION_ID} on redirect, then the Payment
      // page polls by session id. Waffo hosts its own confirmation page, so
      // pass an order-scoped reference through the webhook-backed payment
      // record instead.
      const isCreem = websiteConfig.payment.provider === 'creem';
      const successUrl = hostsPostCheckoutPage
        ? getUrlWithLocale(
            `${Routes.Payment}?checkout_id=${paymentReference}&callback=${encodeURIComponent(Routes.SettingsCredits)}`,
            locale
          )
        : isCreem
          ? getUrlWithLocale(Routes.SettingsCredits, locale)
          : getUrlWithLocale(
              `${Routes.Payment}?session_id={CHECKOUT_SESSION_ID}&callback=${encodeURIComponent(Routes.SettingsCredits)}`,
              locale
            );
      const cancelUrl = getUrlWithLocale(Routes.SettingsCredits, locale);

      const params: CreateCreditCheckoutParams = {
        packageId,
        priceId,
        customerEmail: currentUser.email,
        metadata: checkoutMetadata,
        successUrl,
        cancelUrl,
        locale,
        theme,
      };

      const result = await createCreditCheckout(params);
      // console.log('create credit checkout session result:', result);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      console.error('Create credit checkout session error:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create checkout session',
      };
    }
  });
