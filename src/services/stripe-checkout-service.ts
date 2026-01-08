import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';

// Lazy initialize Stripe to avoid build-time errors
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-12-15.clover',
  });
}

export type BillingPeriod = 'monthly' | 'semiannual' | 'annual';
export type CheckoutMode = 'subscription' | 'upgrade';

interface CreateCheckoutSessionParams {
  condominiumId: string;
  planId: string;
  billingPeriod: BillingPeriod;
  mode: CheckoutMode;
  successUrl: string;
  cancelUrl: string;
  customerEmail?: string;
}

interface CheckoutSessionResult {
  sessionId: string;
  url: string;
}

/**
 * Service for creating and managing Stripe Checkout sessions
 */
export class StripeCheckoutService {
  private stripe: Stripe;

  constructor() {
    this.stripe = getStripe();
  }

  /**
   * Creates a Stripe Checkout session for subscription or upgrade
   */
  async createCheckoutSession(
    params: CreateCheckoutSessionParams
  ): Promise<CheckoutSessionResult> {
    const {
      condominiumId,
      planId,
      billingPeriod,
      mode,
      successUrl,
      cancelUrl,
      customerEmail,
    } = params;

    // Get plan details
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('Plano não encontrado');
    }

    // Get the correct Stripe price ID based on billing period
    const priceId = this.getPriceIdForPeriod(plan, billingPeriod);

    if (!priceId) {
      throw new Error(
        `Preço ${billingPeriod} não disponível para o plano ${plan.name}`
      );
    }

    // Get current subscription if exists
    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
    });

    // Build checkout session params
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: 'subscription',
      customer: existingSubscription?.stripeCustomerId || undefined,
      customer_email: customerEmail,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        condominiumId,
        planId,
        billingPeriod,
        mode,
      },
      subscription_data: {
        metadata: {
          condominiumId,
          planId,
          billingPeriod,
          mode,
        },
      },
    };

    // Configure based on mode
    if (mode === 'subscription') {
      // New subscription with 7-day trial
      sessionParams.subscription_data!.trial_period_days = 7;
      sessionParams.subscription_data!.trial_settings = {
        end_behavior: {
          missing_payment_method: 'cancel',
        },
      };
    } else if (mode === 'upgrade') {
      // Upgrade existing subscription
      if (!existingSubscription?.stripeSubscriptionId) {
        throw new Error('Assinatura atual não encontrada');
      }

      // Enable proration for upgrades
      sessionParams.subscription_data!.proration_behavior = 'create_prorations';

      // Note: We'll cancel the old subscription in the webhook after successful payment
    }

    // Allow promotional codes
    sessionParams.allow_promotion_codes = true;

    // Billing address collection
    sessionParams.billing_address_collection = 'required';

    // Automatic tax calculation (if configured in Stripe)
    sessionParams.automatic_tax = {
      enabled: false, // Enable this if you have Stripe Tax configured
    };

    // Create the checkout session
    const session = await this.stripe.checkout.sessions.create(sessionParams);

    if (!session.url) {
      throw new Error('Falha ao criar sessão de checkout');
    }

    return {
      sessionId: session.id,
      url: session.url,
    };
  }

  /**
   * Retrieves a checkout session by ID
   */
  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return await this.stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription', 'customer'],
    });
  }

  /**
   * Gets the Stripe price ID for a specific billing period
   */
  private getPriceIdForPeriod(
    plan: any,
    period: BillingPeriod
  ): string | null {
    switch (period) {
      case 'monthly':
        return plan.stripeMonthlyPriceId;
      case 'semiannual':
        return plan.stripeSemiannualPriceId;
      case 'annual':
        return plan.stripeAnnualPriceId;
      default:
        return null;
    }
  }

  /**
   * Calculates upgrade preview (estimated proration)
   * Note: Actual proration is calculated by Stripe at checkout
   */
  async previewUpgrade(
    condominiumId: string,
    newPlanId: string,
    newBillingPeriod: BillingPeriod
  ): Promise<{
    currentPlan: string;
    newPlan: string;
    estimatedProration: number;
    nextBillingDate: Date;
  }> {
    // Get current subscription
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      throw new Error('Assinatura atual não encontrada');
    }

    // Get new plan
    const newPlan = await prisma.subscriptionPlan.findUnique({
      where: { id: newPlanId },
    });

    if (!newPlan) {
      throw new Error('Novo plano não encontrado');
    }

    // Get current Stripe subscription for billing cycle info
    let nextBillingDate = new Date();
    if (subscription.stripeSubscriptionId) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const stripeSubscription = await this.stripe.subscriptions.retrieve(
          subscription.stripeSubscriptionId
        ) as any;
        nextBillingDate = new Date(stripeSubscription.current_period_end * 1000);
      } catch (error) {
        console.error('Error fetching Stripe subscription:', error);
      }
    }

    // Calculate estimated proration (simplified)
    const currentPrice = subscription.plan.monthlyPrice;
    const newPrice = this.getPriceForPeriod(newPlan, newBillingPeriod);

    // Estimate proration: difference between plans proportional to time remaining
    const now = new Date().getTime();
    const periodEnd = nextBillingDate.getTime();
    const periodLength = 30 * 24 * 60 * 60 * 1000; // 30 days in ms
    const timeRemaining = Math.max(0, periodEnd - now);
    const proportionRemaining = timeRemaining / periodLength;

    const unusedCredit = currentPrice * proportionRemaining;
    const newCharge = newPrice * proportionRemaining;
    const estimatedProration = Math.max(0, newCharge - unusedCredit);

    return {
      currentPlan: subscription.plan.name,
      newPlan: newPlan.name,
      estimatedProration,
      nextBillingDate,
    };
  }

  /**
   * Gets the price for a specific billing period
   */
  private getPriceForPeriod(plan: any, period: BillingPeriod): number {
    switch (period) {
      case 'monthly':
        return plan.monthlyPrice;
      case 'semiannual':
        return plan.semiannualPrice || plan.monthlyPrice * 6;
      case 'annual':
        return plan.annualPrice;
      default:
        return plan.monthlyPrice;
    }
  }
}

// Lazy singleton instance
let _stripeCheckoutService: StripeCheckoutService | null = null;

export function getStripeCheckoutService(): StripeCheckoutService {
  if (!_stripeCheckoutService) {
    _stripeCheckoutService = new StripeCheckoutService();
  }
  return _stripeCheckoutService;
}

// For backward compatibility
export const stripeCheckoutService = {
  get createCheckoutSession() {
    return getStripeCheckoutService().createCheckoutSession.bind(getStripeCheckoutService());
  },
  get getCheckoutSession() {
    return getStripeCheckoutService().getCheckoutSession.bind(getStripeCheckoutService());
  },
  get previewUpgrade() {
    return getStripeCheckoutService().previewUpgrade.bind(getStripeCheckoutService());
  },
};
