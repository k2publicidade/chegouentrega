import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Lazy initialize Stripe to avoid build-time errors
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-12-15.clover',
  });
}

interface UpgradeRequest {
  planId: string;
  billingPeriod: 'monthly' | 'semiannual' | 'annual';
}

/**
 * POST /api/admin/billing/upgrade
 * Creates a Stripe checkout session for upgrading to a new plan
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Parse request body
    const body: UpgradeRequest = await request.json();
    const { planId, billingPeriod } = body;

    // Validate inputs
    if (!planId || !billingPeriod) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos' },
        { status: 400 }
      );
    }

    // Get admin data
    const administrator = await prisma.administrator.findUnique({
      where: { authUserId: user.id },
      include: {
        condominium: true,
      },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Administrador não encontrado' },
        { status: 404 }
      );
    }

    // Get current subscription
    let currentSubscription = await prisma.subscription.findUnique({
      where: { condominiumId: administrator.condominiumId },
      include: {
        plan: true,
      },
    });

    // If no subscription exists (legacy condominium), create a trial subscription
    if (!currentSubscription) {
      // Get the Basic plan (lowest tier) for initial subscription
      const basicPlan = await prisma.subscriptionPlan.findFirst({
        where: {
          isActive: true,
          displayOrder: 1, // Basic plan
        },
      });

      if (!basicPlan) {
        return NextResponse.json(
          { error: 'Nenhum plano disponível' },
          { status: 404 }
        );
      }

      // Create initial trial subscription
      const now = new Date();
      const trialEnd = new Date(now);
      trialEnd.setDate(trialEnd.getDate() + 7);

      currentSubscription = await prisma.subscription.create({
        data: {
          condominiumId: administrator.condominiumId,
          planId: basicPlan.id,
          status: 'TRIAL',
          startDate: now,
          renewalDate: trialEnd,
          billingPeriod: billingPeriod,
          currentPeriodStart: now,
          currentPeriodEnd: trialEnd,
          stripeCustomerId: null,
          stripeSubscriptionId: null,
          currentUsageApartments: 0,
          currentUsageAdmins: 1,
          currentDeliveriesThisMonth: 0,
        },
        include: {
          plan: true,
        },
      });
    }

    // Get new plan
    const newPlan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!newPlan || !newPlan.isActive) {
      return NextResponse.json(
        { error: 'Plano não disponível' },
        { status: 404 }
      );
    }

    // Validate upgrade direction (only allow upgrades, not downgrades)
    if (newPlan.monthlyPrice <= currentSubscription.plan.monthlyPrice) {
      return NextResponse.json(
        { error: 'Apenas upgrades são permitidos. Para downgrades, entre em contato com o suporte.' },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    let stripeCustomerId = currentSubscription.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await getStripe().customers.create({
        email: user.email!,
        name: administrator.name,
        metadata: {
          condominiumId: administrator.condominiumId,
          condominiumName: administrator.condominium.name,
        },
      });
      stripeCustomerId = customer.id;

      // Update subscription with customer ID
      await prisma.subscription.update({
        where: { id: currentSubscription.id },
        data: { stripeCustomerId },
      });
    }

    // Determine the price ID based on billing period
    let stripePriceId: string | null = null;
    switch (billingPeriod) {
      case 'monthly':
        stripePriceId = newPlan.stripeMonthlyPriceId;
        break;
      case 'semiannual':
        stripePriceId = newPlan.stripeSemiannualPriceId;
        break;
      case 'annual':
        stripePriceId = newPlan.stripeAnnualPriceId;
        break;
    }

    if (!stripePriceId) {
      return NextResponse.json(
        { error: `Período de cobrança ${billingPeriod} não disponível para este plano` },
        { status: 400 }
      );
    }

    // Check if there's an existing Stripe subscription to upgrade
    if (currentSubscription.stripeSubscriptionId) {
      try {
        // Get current subscription from Stripe
        const stripeSubscription = await getStripe().subscriptions.retrieve(
          currentSubscription.stripeSubscriptionId
        );

        // Update subscription with new plan (immediate upgrade with proration)
        const updatedSubscription = await getStripe().subscriptions.update(
          currentSubscription.stripeSubscriptionId,
          {
            items: [
              {
                id: stripeSubscription.items.data[0].id,
                price: stripePriceId,
              },
            ],
            proration_behavior: 'always_invoice', // Create invoice immediately with proration
            billing_cycle_anchor: 'unchanged', // Keep current billing cycle
            metadata: {
              condominiumId: administrator.condominiumId,
              planId: newPlan.id,
              billingPeriod,
              mode: 'upgrade',
            },
          }
        );

        // Update local subscription
        await prisma.subscription.update({
          where: { id: currentSubscription.id },
          data: {
            planId: newPlan.id,
            billingPeriod,
          },
        });

        // Get the latest invoice for payment details
        const latestInvoice = await getStripe().invoices.retrieve(
          updatedSubscription.latest_invoice as string
        );

        // Access subscription data
        const subData = updatedSubscription as { current_period_end?: number; [key: string]: any };

        return NextResponse.json({
          success: true,
          message: 'Upgrade realizado com sucesso!',
          invoice: {
            id: latestInvoice.id,
            amount: (latestInvoice.amount_due || 0) / 100,
            status: latestInvoice.status,
            invoiceUrl: latestInvoice.hosted_invoice_url,
            invoicePdf: latestInvoice.invoice_pdf,
          },
          subscription: {
            id: updatedSubscription.id,
            status: updatedSubscription.status,
            currentPeriodEnd: subData.current_period_end
              ? new Date(subData.current_period_end * 1000)
              : new Date(),
          },
        });
      } catch (error) {
        console.error('Error upgrading subscription:', error);
        throw new Error('Erro ao fazer upgrade da assinatura. Por favor, tente novamente.');
      }
    } else {
      // No existing Stripe subscription - create checkout session for first payment
      const session = await getStripe().checkout.sessions.create({
        customer: stripeCustomerId,
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
          {
            price: stripePriceId,
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin/billing?upgrade=cancelled`,
        metadata: {
          condominiumId: administrator.condominiumId,
          planId: newPlan.id,
          mode: 'upgrade',
          previousSubscriptionId: currentSubscription.id,
          billingPeriod,
        },
        subscription_data: {
          metadata: {
            condominiumId: administrator.condominiumId,
            planId: newPlan.id,
            billingPeriod,
          },
        },
        allow_promotion_codes: true,
      });

      return NextResponse.json({
        checkoutUrl: session.url,
        sessionId: session.id,
      });
    }
  } catch (error) {
    console.error('Error creating upgrade checkout:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao criar checkout de upgrade';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

/**
 * GET /api/admin/billing/upgrade/preview
 * Returns preview of upgrade costs and proration
 */
export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const planId = searchParams.get('planId');
    const billingPeriod = searchParams.get('billingPeriod') as 'monthly' | 'semiannual' | 'annual';

    if (!planId || !billingPeriod) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos' },
        { status: 400 }
      );
    }

    // Get admin data
    const administrator = await prisma.administrator.findUnique({
      where: { authUserId: user.id },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Administrador não encontrado' },
        { status: 404 }
      );
    }

    // Get current subscription
    const currentSubscription = await prisma.subscription.findUnique({
      where: { condominiumId: administrator.condominiumId },
      include: {
        plan: true,
      },
    });

    if (!currentSubscription) {
      return NextResponse.json(
        { error: 'Assinatura não encontrada' },
        { status: 404 }
      );
    }

    // Get new plan
    const newPlan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!newPlan || !newPlan.isActive) {
      return NextResponse.json(
        { error: 'Plano não disponível' },
        { status: 404 }
      );
    }

    // Calculate pricing
    const getCurrentPrice = () => {
      switch (currentSubscription.billingPeriod) {
        case 'monthly':
          return currentSubscription.plan.monthlyPrice;
        case 'semiannual':
          return currentSubscription.plan.semiannualPrice || currentSubscription.plan.monthlyPrice * 6;
        case 'annual':
          return currentSubscription.plan.annualPrice;
      }
    };

    const getNewPrice = () => {
      switch (billingPeriod) {
        case 'monthly':
          return newPlan.monthlyPrice;
        case 'semiannual':
          return newPlan.semiannualPrice || newPlan.monthlyPrice * 6;
        case 'annual':
          return newPlan.annualPrice;
      }
    };

    const currentPrice = getCurrentPrice() || 0;
    const newPrice = getNewPrice() || 0;

    // Calculate days remaining in current period
    const now = new Date();
    const periodEnd = currentSubscription.currentPeriodEnd ? new Date(currentSubscription.currentPeriodEnd) : new Date();
    const periodStart = currentSubscription.currentPeriodStart ? new Date(currentSubscription.currentPeriodStart) : new Date();
    const totalDays = Math.ceil((periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.ceil((periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const daysUsed = totalDays - daysRemaining;

    // Calculate proration (simplified - Stripe will do exact calculation)
    const usedAmount = (currentPrice / totalDays) * daysUsed;
    const creditAmount = currentPrice - usedAmount;
    const estimatedCharge = newPrice - creditAmount;

    return NextResponse.json({
      currentPlan: {
        id: currentSubscription.plan.id,
        name: currentSubscription.plan.name,
        price: currentPrice,
        billingPeriod: currentSubscription.billingPeriod,
      },
      newPlan: {
        id: newPlan.id,
        name: newPlan.name,
        price: newPrice,
        billingPeriod,
      },
      proration: {
        daysRemaining,
        totalDays,
        creditAmount: Math.max(0, creditAmount),
        estimatedCharge: Math.max(0, estimatedCharge),
        nextBillingDate: periodEnd,
      },
      benefits: {
        apartmentIncrease: Math.max(0, newPlan.maxApartments - currentSubscription.plan.maxApartments),
        adminIncrease: Math.max(0, newPlan.maxAdmins - currentSubscription.plan.maxAdmins),
        newFeatures: newPlan.features.filter(
          (f) => !currentSubscription.plan.features.includes(f)
        ),
      },
    });
  } catch (error) {
    console.error('Error calculating upgrade preview:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao calcular preview de upgrade';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
