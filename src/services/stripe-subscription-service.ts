import { stripe, formatPriceForStripe, STRIPE_STATUS_MAP, STRIPE_INVOICE_STATUS_MAP } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import { subscriptionLogger, billingLogger, logError } from '@/lib/logger';
import { withRetry } from '@/lib/retry';
import Stripe from 'stripe';

// ============================================
// PLAN SYNC SERVICE
// ============================================

export class StripePlanService {
  /**
   * Sync a subscription plan to Stripe (create product and prices)
   */
  async syncPlanToStripe(planId: string) {
    subscriptionLogger.info({ planId }, 'Starting plan sync to Stripe');

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      subscriptionLogger.error({ planId }, 'Plan not found');
      throw new Error('Plano não encontrado');
    }

    let productId = plan.stripeProductId;

    // Create or update product with retry logic
    if (!productId) {
      const product = await withRetry(
        () => stripe.products.create({
          name: plan.name,
          description: plan.description,
          metadata: {
            planId: plan.id,
            maxApartments: plan.maxApartments.toString(),
            maxAdmins: plan.maxAdmins.toString(),
          },
        }),
        {
          maxAttempts: 3,
          onRetry: (attempt, error) => {
            subscriptionLogger.warn({ planId, attempt, error: error.message }, 'Retrying product creation');
          },
        }
      );
      productId = product.id;
      subscriptionLogger.info({ planId, productId }, 'Stripe product created');
    } else {
      await withRetry(
        () => stripe.products.update(productId!, {
          name: plan.name,
          description: plan.description,
          metadata: {
            planId: plan.id,
            maxApartments: plan.maxApartments.toString(),
            maxAdmins: plan.maxAdmins.toString(),
          },
        }),
        { maxAttempts: 3 }
      );
      subscriptionLogger.info({ planId, productId }, 'Stripe product updated');
    }

    // Create monthly price
    const monthlyPrice = await stripe.prices.create({
      product: productId,
      unit_amount: formatPriceForStripe(plan.monthlyPrice),
      currency: 'brl',
      recurring: { interval: 'month' },
      metadata: { planId: plan.id, billingPeriod: 'monthly' },
    });

    // Archive old monthly price if exists
    if (plan.stripeMonthlyPriceId) {
      await stripe.prices.update(plan.stripeMonthlyPriceId, { active: false });
    }

    // Create semiannual price (if exists)
    let semiannualPriceId = plan.stripeSemiannualPriceId;
    if (plan.semiannualPrice) {
      const semiannualPrice = await stripe.prices.create({
        product: productId,
        unit_amount: formatPriceForStripe(plan.semiannualPrice),
        currency: 'brl',
        recurring: { interval: 'month', interval_count: 6 }, // 6 months
        metadata: { planId: plan.id, billingPeriod: 'semiannual' },
      });
      semiannualPriceId = semiannualPrice.id;

      // Archive old semiannual price if exists
      if (plan.stripeSemiannualPriceId) {
        await stripe.prices.update(plan.stripeSemiannualPriceId, { active: false });
      }
    }

    // Create annual price
    const annualPrice = await stripe.prices.create({
      product: productId,
      unit_amount: formatPriceForStripe(plan.annualPrice),
      currency: 'brl',
      recurring: { interval: 'year' },
      metadata: { planId: plan.id, billingPeriod: 'annual' },
    });

    // Archive old annual price if exists
    if (plan.stripeAnnualPriceId) {
      await stripe.prices.update(plan.stripeAnnualPriceId, { active: false });
    }

    // Update local plan with Stripe IDs
    const updatedPlan = await prisma.subscriptionPlan.update({
      where: { id: planId },
      data: {
        stripeProductId: productId,
        stripeMonthlyPriceId: monthlyPrice.id,
        stripeSemiannualPriceId: semiannualPriceId || undefined,
        stripeAnnualPriceId: annualPrice.id,
      },
    });

    return {
      plan: updatedPlan,
      stripeProductId: productId,
      stripeMonthlyPriceId: monthlyPrice.id,
      stripeSemiannualPriceId: semiannualPriceId,
      stripeAnnualPriceId: annualPrice.id,
    };
  }

  /**
   * Sync all active plans to Stripe
   */
  async syncAllPlansToStripe() {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { isActive: true },
    });

    const results = [];
    for (const plan of plans) {
      try {
        const result = await this.syncPlanToStripe(plan.id);
        results.push({ success: true, planId: plan.id, ...result });
      } catch (error) {
        results.push({ success: false, planId: plan.id, error: String(error) });
      }
    }

    return results;
  }
}

// ============================================
// SUBSCRIPTION SERVICE
// ============================================

export class StripeSubscriptionService {
  /**
   * Create or get Stripe customer for a condominium
   */
  async getOrCreateCustomer(condominiumId: string, email: string, name: string) {
    // Check if subscription already has a customer
    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
    });

    if (existingSubscription?.stripeCustomerId) {
      return existingSubscription.stripeCustomerId;
    }

    // Search for existing customer by email
    const existingCustomers = await stripe.customers.list({
      email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0].id;
    }

    // Create new customer
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: { condominiumId },
    });

    return customer.id;
  }

  /**
   * Create a checkout session for subscription
   */
  async createCheckoutSession(params: {
    condominiumId: string;
    planId: string;
    billingPeriod: 'monthly' | 'annual';
    customerEmail: string;
    customerName: string;
    successUrl: string;
    cancelUrl: string;
  }) {
    const { condominiumId, planId, billingPeriod, customerEmail, customerName, successUrl, cancelUrl } = params;

    // Get plan with Stripe price IDs
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('Plano não encontrado');
    }

    const priceId = billingPeriod === 'annual' ? plan.stripeAnnualPriceId : plan.stripeMonthlyPriceId;

    if (!priceId) {
      throw new Error('Plano não sincronizado com Stripe. Sincronize o plano primeiro.');
    }

    // Get or create customer
    const customerId = await this.getOrCreateCustomer(condominiumId, customerEmail, customerName);

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card', 'boleto'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        condominiumId,
        planId,
        billingPeriod,
      },
      subscription_data: {
        metadata: {
          condominiumId,
          planId,
          billingPeriod,
        },
      },
      locale: 'pt-BR',
      allow_promotion_codes: true,
      billing_address_collection: 'required',
    });

    return {
      sessionId: session.id,
      url: session.url,
    };
  }

  /**
   * Create subscription directly (for manual creation by master admin)
   */
  async createSubscription(params: {
    condominiumId: string;
    planId: string;
    billingPeriod: 'monthly' | 'annual';
    customerEmail: string;
    customerName: string;
    trialDays?: number;
  }) {
    const { condominiumId, planId, billingPeriod, customerEmail, customerName, trialDays } = params;

    // Get plan
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('Plano não encontrado');
    }

    const priceId = billingPeriod === 'annual' ? plan.stripeAnnualPriceId : plan.stripeMonthlyPriceId;

    if (!priceId) {
      throw new Error('Plano não sincronizado com Stripe');
    }

    // Get or create customer
    const customerId = await this.getOrCreateCustomer(condominiumId, customerEmail, customerName);

    // Create subscription in Stripe
    const stripeSubscriptionResponse = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      metadata: { condominiumId, planId, billingPeriod },
      trial_period_days: trialDays,
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
    });

    // Access subscription data from response
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subData = stripeSubscriptionResponse as any;

    // Calculate renewal date (30 days default if not available)
    const currentPeriodEnd = subData.current_period_end || Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;
    const currentPeriodStart = subData.current_period_start || Math.floor(Date.now() / 1000);
    const renewalDate = new Date(currentPeriodEnd * 1000);

    // Create or update local subscription
    const subscription = await prisma.subscription.upsert({
      where: { condominiumId },
      create: {
        condominiumId,
        planId,
        status: trialDays ? 'TRIAL' : 'INCOMPLETE',
        startDate: new Date(),
        renewalDate,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subData.id,
        billingPeriod,
        currentPeriodStart: new Date(currentPeriodStart * 1000),
        currentPeriodEnd: renewalDate,
      },
      update: {
        planId,
        status: trialDays ? 'TRIAL' : 'INCOMPLETE',
        renewalDate,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subData.id,
        billingPeriod,
        currentPeriodStart: new Date(currentPeriodStart * 1000),
        currentPeriodEnd: renewalDate,
      },
    });

    // Get client secret for payment
    const latestInvoice = subData.latest_invoice;
    const paymentIntent = latestInvoice?.payment_intent;

    return {
      subscription,
      stripeSubscription: subData,
      clientSecret: paymentIntent?.client_secret,
    };
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string, cancelImmediately = false) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription?.stripeSubscriptionId) {
      throw new Error('Assinatura não encontrada ou sem vínculo com Stripe');
    }

    if (cancelImmediately) {
      await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);

      await prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
      });
    } else {
      await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });

      await prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          cancelAtPeriodEnd: true,
        },
      });
    }

    return { success: true };
  }

  /**
   * Reactivate a subscription that was set to cancel at period end
   */
  async reactivateSubscription(subscriptionId: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription?.stripeSubscriptionId) {
      throw new Error('Assinatura não encontrada');
    }

    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: false,
    });

    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        cancelAtPeriodEnd: false,
      },
    });

    return { success: true };
  }

  /**
   * Change subscription plan
   */
  async changePlan(subscriptionId: string, newPlanId: string, newBillingPeriod?: 'monthly' | 'annual') {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription?.stripeSubscriptionId) {
      throw new Error('Assinatura não encontrada');
    }

    const newPlan = await prisma.subscriptionPlan.findUnique({
      where: { id: newPlanId },
    });

    if (!newPlan) {
      throw new Error('Novo plano não encontrado');
    }

    const billingPeriod = newBillingPeriod || subscription.billingPeriod;
    const priceId = billingPeriod === 'annual' ? newPlan.stripeAnnualPriceId : newPlan.stripeMonthlyPriceId;

    if (!priceId) {
      throw new Error('Plano não sincronizado com Stripe');
    }

    // Get current Stripe subscription
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId) as any;

    // Update subscription item
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      items: [
        {
          id: stripeSubscription.items?.data?.[0]?.id,
          price: priceId,
        },
      ],
      proration_behavior: 'create_prorations',
      metadata: {
        ...(stripeSubscription.metadata || {}),
        planId: newPlanId,
        billingPeriod,
      },
    });

    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        planId: newPlanId,
        billingPeriod,
      },
    });

    return { success: true };
  }

  /**
   * Get subscription portal URL for customer self-service
   */
  async createPortalSession(subscriptionId: string, returnUrl: string) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription?.stripeCustomerId) {
      throw new Error('Assinatura não encontrada');
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: returnUrl,
    });

    return { url: session.url };
  }
}

// ============================================
// WEBHOOK HANDLER SERVICE
// ============================================

export class StripeWebhookService {
  /**
   * Handle subscription created/updated event
   * Using any type due to Stripe SDK type incompatibilities
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async handleSubscriptionChange(stripeSubscription: any) {
    const condominiumId = stripeSubscription.metadata?.condominiumId;
    const planId = stripeSubscription.metadata?.planId;
    const billingPeriod = stripeSubscription.metadata?.billingPeriod || 'monthly';

    if (!condominiumId) {
      console.error('Webhook: Missing condominiumId in subscription metadata');
      return;
    }

    const status = STRIPE_STATUS_MAP[stripeSubscription.status] || 'ACTIVE';
    const currentPeriodEnd = stripeSubscription.current_period_end || Math.floor(Date.now() / 1000);
    const currentPeriodStart = stripeSubscription.current_period_start || Math.floor(Date.now() / 1000);
    const startDate = stripeSubscription.start_date || Math.floor(Date.now() / 1000);

    await prisma.subscription.upsert({
      where: { stripeSubscriptionId: stripeSubscription.id },
      create: {
        condominiumId,
        planId: planId || '',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: status as any,
        startDate: new Date(startDate * 1000),
        renewalDate: new Date(currentPeriodEnd * 1000),
        stripeCustomerId: stripeSubscription.customer as string,
        stripeSubscriptionId: stripeSubscription.id,
        billingPeriod,
        currentPeriodStart: new Date(currentPeriodStart * 1000),
        currentPeriodEnd: new Date(currentPeriodEnd * 1000),
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end || false,
      },
      update: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: status as any,
        renewalDate: new Date(currentPeriodEnd * 1000),
        currentPeriodStart: new Date(currentPeriodStart * 1000),
        currentPeriodEnd: new Date(currentPeriodEnd * 1000),
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end || false,
        cancelledAt: stripeSubscription.canceled_at ? new Date(stripeSubscription.canceled_at * 1000) : null,
      },
    });
  }

  /**
   * Handle subscription deleted event
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async handleSubscriptionDeleted(stripeSubscription: any) {
    await prisma.subscription.updateMany({
      where: { stripeSubscriptionId: stripeSubscription.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });
  }

  /**
   * Handle invoice paid event
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async handleInvoicePaid(stripeInvoice: any) {
    const subscriptionId = stripeInvoice.subscription as string;

    // Find local subscription
    const subscription = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId: subscriptionId },
    });

    if (!subscription) {
      console.error('Webhook: Subscription not found for invoice', stripeInvoice.id);
      return;
    }

    // Generate invoice number
    const invoiceCount = await prisma.invoice.count({
      where: { subscriptionId: subscription.id },
    });
    const invoiceNumber = `INV-${subscription.id.slice(-6).toUpperCase()}-${(invoiceCount + 1).toString().padStart(4, '0')}`;

    // Create or update invoice
    await prisma.invoice.upsert({
      where: { stripeInvoiceId: stripeInvoice.id },
      create: {
        subscriptionId: subscription.id,
        invoiceNumber,
        status: 'PAID',
        amount: (stripeInvoice.subtotal || 0) / 100,
        tax: (stripeInvoice.tax || 0) / 100,
        discount: (stripeInvoice.total_discount_amounts?.reduce((sum: number, d: { amount: number }) => sum + d.amount, 0) || 0) / 100,
        totalAmount: (stripeInvoice.amount_paid || 0) / 100,
        dueDate: stripeInvoice.due_date ? new Date(stripeInvoice.due_date * 1000) : new Date(),
        paidAt: new Date(),
        stripeInvoiceId: stripeInvoice.id,
        stripePaymentIntentId: stripeInvoice.payment_intent as string,
        invoiceUrl: stripeInvoice.hosted_invoice_url || undefined,
        invoicePdf: stripeInvoice.invoice_pdf || undefined,
      },
      update: {
        status: 'PAID',
        paidAt: new Date(),
        invoiceUrl: stripeInvoice.hosted_invoice_url || undefined,
        invoicePdf: stripeInvoice.invoice_pdf || undefined,
      },
    });

    // Update subscription status to active if it was incomplete
    if (subscription.status === 'INCOMPLETE' || subscription.status === 'PAST_DUE') {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'ACTIVE' },
      });
    }

    // Create notification for invoice paid
    try {
      // Get all admins for this condominium
      const admins = await prisma.administrator.findMany({
        where: { condominiumId: subscription.condominiumId },
        select: { id: true },
      });

      // Create notifications for all admins
      for (const admin of admins) {
        await prisma.notification.create({
          data: {
            recipientType: 'ADMIN',
            recipientId: admin.id,
            type: 'INVOICE_PAID',
            title: 'Pagamento Confirmado',
            message: `Seu pagamento de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((stripeInvoice.amount_paid || 0) / 100)} foi processado com sucesso.`,
            isRead: false,
          },
        });
      }
    } catch (error) {
      console.error('Error creating invoice paid notification:', error);
      // Não falha o webhook se a notificação falhar
    }
  }

  /**
   * Handle invoice payment failed event
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async handleInvoiceFailed(stripeInvoice: any) {
    const existingInvoice = await prisma.invoice.findFirst({
      where: { stripeInvoiceId: stripeInvoice.id },
    });

    if (existingInvoice) {
      await prisma.invoice.update({
        where: { id: existingInvoice.id },
        data: { status: 'FAILED' },
      });
    }

    // Update subscription status
    const subscription = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId: stripeInvoice.subscription as string },
    });

    if (subscription) {
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'PAST_DUE' },
      });

      // Create notification for invoice failed
      try {
        // Get all admins for this condominium
        const admins = await prisma.administrator.findMany({
          where: { condominiumId: subscription.condominiumId },
          select: { id: true },
        });

        // Create notifications for all admins
        for (const admin of admins) {
          await prisma.notification.create({
            data: {
              recipientType: 'ADMIN',
              recipientId: admin.id,
              type: 'INVOICE_FAILED',
              title: 'Falha no Pagamento',
              message: `Houve um problema ao processar seu pagamento de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((stripeInvoice.amount_due || 0) / 100)}. Por favor, atualize suas informações de pagamento.`,
              isRead: false,
            },
          });
        }
      } catch (error) {
        console.error('Error creating invoice failed notification:', error);
        // Não falha o webhook se a notificação falhar
      }
    }
  }

  /**
   * Handle checkout session completed event
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async handleCheckoutCompleted(session: any) {
    const condominiumId = session.metadata?.condominiumId;
    const planId = session.metadata?.planId;
    const billingPeriod = session.metadata?.billingPeriod || 'monthly';
    const mode = session.metadata?.mode || 'subscription';

    if (!condominiumId || !planId) {
      console.error('Webhook: Missing metadata in checkout session');
      return;
    }

    // Fetch the full subscription details from Stripe to get trial information
    let stripeSubscription: any = null;
    if (session.subscription) {
      try {
        stripeSubscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );
      } catch (error) {
        console.error('Error fetching subscription from Stripe:', error);
      }
    }

    // Determine if subscription is in trial
    const isInTrial = stripeSubscription?.trial_end && stripeSubscription.trial_end > Math.floor(Date.now() / 1000);
    const status = isInTrial ? 'TRIAL' : 'ACTIVE';

    // Calculate dates
    const startDate = stripeSubscription?.start_date
      ? new Date(stripeSubscription.start_date * 1000)
      : new Date();
    const currentPeriodEnd = stripeSubscription?.current_period_end
      ? new Date(stripeSubscription.current_period_end * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default
    const trialEnd = stripeSubscription?.trial_end
      ? new Date(stripeSubscription.trial_end * 1000)
      : null;

    // If it's an upgrade, force ACTIVE status regardless of trial_end (the trial was likely preserved from previous plan but we want to show as active)
    const isUpgrade = mode === 'upgrade';
    const finalStatus = isUpgrade ? 'ACTIVE' : status;

    // The subscription will be handled by subscription.created event
    // But we can update customer ID and trial status here
    if (session.customer && session.subscription) {
      const subscription = await prisma.subscription.upsert({
        where: { condominiumId },
        create: {
          condominiumId,
          planId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          status: finalStatus as any,
          startDate,
          renewalDate: currentPeriodEnd,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          billingPeriod,
          currentPeriodStart: startDate,
          currentPeriodEnd,
        },
        update: {
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          status: finalStatus as any,
          currentPeriodStart: startDate,
          currentPeriodEnd,
        },
      });

      // Create welcome notification for new trial subscriptions
      if (isInTrial && mode === 'subscription') {
        try {
          // Get all admins for this condominium
          const admins = await prisma.administrator.findMany({
            where: { condominiumId },
            select: { id: true },
          });

          // Get plan details for message
          const plan = await prisma.subscriptionPlan.findUnique({
            where: { id: planId },
            select: { name: true },
          });

          const trialDays = trialEnd
            ? Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
            : 7;

          // Create notifications for all admins
          for (const admin of admins) {
            await prisma.notification.create({
              data: {
                recipientType: 'ADMIN',
                recipientId: admin.id,
                type: 'SYSTEM_ANNOUNCEMENT',
                title: 'Trial Iniciado com Sucesso!',
                message: `Bem-vindo ao plano ${plan?.name || 'selecionado'}! Seu trial gratuito de ${trialDays} dias começou agora. Explore todos os recursos sem custo.`,
                isRead: false,
              },
            });
          }
        } catch (error) {
          console.error('Error creating trial started notification:', error);
          // Don't fail webhook if notification fails
        }
      }

      // Create upgrade notification if mode is upgrade
      if (mode === 'upgrade') {
        try {
          const admins = await prisma.administrator.findMany({
            where: { condominiumId },
            select: { id: true },
          });

          const plan = await prisma.subscriptionPlan.findUnique({
            where: { id: planId },
            select: { name: true },
          });

          for (const admin of admins) {
            await prisma.notification.create({
              data: {
                recipientType: 'ADMIN',
                recipientId: admin.id,
                type: 'SYSTEM_ANNOUNCEMENT',
                title: 'Plano Atualizado!',
                message: `Seu plano foi atualizado para ${plan?.name || 'novo plano'} com sucesso. Aproveite os novos recursos!`,
                isRead: false,
              },
            });
          }
        } catch (error) {
          console.error('Error creating upgrade notification:', error);
        }
      }
    }
  }
}

// Lazy singleton instances
let _stripePlanService: StripePlanService | null = null;
let _stripeSubscriptionService: StripeSubscriptionService | null = null;
let _stripeWebhookService: StripeWebhookService | null = null;

export function getStripePlanService(): StripePlanService {
  if (!_stripePlanService) {
    _stripePlanService = new StripePlanService();
  }
  return _stripePlanService;
}

export function getStripeSubscriptionService(): StripeSubscriptionService {
  if (!_stripeSubscriptionService) {
    _stripeSubscriptionService = new StripeSubscriptionService();
  }
  return _stripeSubscriptionService;
}

export function getStripeWebhookService(): StripeWebhookService {
  if (!_stripeWebhookService) {
    _stripeWebhookService = new StripeWebhookService();
  }
  return _stripeWebhookService;
}

// For backward compatibility
export const stripePlanService = {
  get syncPlanToStripe() {
    return getStripePlanService().syncPlanToStripe.bind(getStripePlanService());
  },
  get syncAllPlansToStripe() {
    return getStripePlanService().syncAllPlansToStripe.bind(getStripePlanService());
  },
};

export const stripeSubscriptionService = {
  get getOrCreateCustomer() {
    return getStripeSubscriptionService().getOrCreateCustomer.bind(getStripeSubscriptionService());
  },
  get createCheckoutSession() {
    return getStripeSubscriptionService().createCheckoutSession.bind(getStripeSubscriptionService());
  },
  get createSubscription() {
    return getStripeSubscriptionService().createSubscription.bind(getStripeSubscriptionService());
  },
  get cancelSubscription() {
    return getStripeSubscriptionService().cancelSubscription.bind(getStripeSubscriptionService());
  },
  get reactivateSubscription() {
    return getStripeSubscriptionService().reactivateSubscription.bind(getStripeSubscriptionService());
  },
  get changePlan() {
    return getStripeSubscriptionService().changePlan.bind(getStripeSubscriptionService());
  },
  get createPortalSession() {
    return getStripeSubscriptionService().createPortalSession.bind(getStripeSubscriptionService());
  },
};

export const stripeWebhookService = {
  get handleSubscriptionChange() {
    return getStripeWebhookService().handleSubscriptionChange.bind(getStripeWebhookService());
  },
  get handleSubscriptionDeleted() {
    return getStripeWebhookService().handleSubscriptionDeleted.bind(getStripeWebhookService());
  },
  get handleInvoicePaid() {
    return getStripeWebhookService().handleInvoicePaid.bind(getStripeWebhookService());
  },
  get handleInvoiceFailed() {
    return getStripeWebhookService().handleInvoiceFailed.bind(getStripeWebhookService());
  },
  get handleCheckoutCompleted() {
    return getStripeWebhookService().handleCheckoutCompleted.bind(getStripeWebhookService());
  },
};
