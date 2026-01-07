import { Subscription, SubscriptionPlan, Invoice } from '@prisma/client';

/**
 * Subscription with included Plan
 */
export type SubscriptionWithPlan = Subscription & {
  plan: SubscriptionPlan;
};

/**
 * Invoice list item
 */
export type InvoiceListItem = Invoice;
