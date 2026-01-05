import Stripe from 'stripe';

// Initialize Stripe client only if secret key is available
// This allows the app to run without Stripe for development
let stripeClient: Stripe | null = null;

if (process.env.STRIPE_SECRET_KEY) {
  stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-12-15.clover',
    typescript: true,
  });
}

// Export stripe client with type assertion
// Will throw error if used without STRIPE_SECRET_KEY configured
export const stripe = stripeClient as Stripe;

// Helper to check if Stripe is configured
export function isStripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

// Helper to format price for Stripe (converts BRL to centavos)
export function formatPriceForStripe(price: number): number {
  return Math.round(price * 100);
}

// Helper to format price from Stripe (converts centavos to BRL)
export function formatPriceFromStripe(price: number): number {
  return price / 100;
}

// Subscription status mapping
export const STRIPE_STATUS_MAP: Record<string, string> = {
  active: 'ACTIVE',
  past_due: 'SUSPENDED',
  unpaid: 'SUSPENDED',
  canceled: 'CANCELLED',
  incomplete: 'TRIAL',
  incomplete_expired: 'EXPIRED',
  trialing: 'TRIAL',
  paused: 'SUSPENDED',
};

// Invoice status mapping
export const STRIPE_INVOICE_STATUS_MAP: Record<string, string> = {
  draft: 'PENDING',
  open: 'PENDING',
  paid: 'PAID',
  uncollectible: 'FAILED',
  void: 'CANCELLED',
};
