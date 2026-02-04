import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Lazy initialize Stripe
function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY não está configurado');
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-01-28.clover',
  });
}

/**
 * POST /api/admin/billing/sync
 * Manualmente sincroniza a assinatura do Stripe com o banco de dados
 * Útil quando webhooks falham ou dados ficam dessincronizados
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

    const condominiumId = administrator.condominiumId;

    // Get current subscription
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Assinatura não encontrada' },
        { status: 404 }
      );
    }

    // Sync results
    const syncResults = {
      stripeSubscriptionId: null as string | null,
      stripeCustomerId: null as string | null,
      status: subscription.status as string,
      currentPeriodStart: null as Date | null,
      currentPeriodEnd: null as Date | null,
      renewalDate: null as Date | null,
      updated: false,
      warnings: [] as string[],
      error: null as string | null,
    };

    // If subscription has no Stripe IDs, there's nothing to sync
    if (!subscription.stripeSubscriptionId) {
      return NextResponse.json({
        ...syncResults,
        warnings: [
          'A assinatura não tem stripeSubscriptionId configurado.',
          'Não há dados do Stripe para sincronizar.',
          'O usuário pode estar em trial sem ter completado o checkout.',
        ],
      });
    }

    try {
      const stripe = getStripe();

      // Fetch subscription from Stripe
      const stripeSubscription = await stripe.subscriptions.retrieve(
        subscription.stripeSubscriptionId
      ) as any;

      // Also fetch expanded subscription with customer details
      const expandedSubscription = await stripe.subscriptions.retrieve(
        subscription.stripeSubscriptionId,
        {
          expand: ['customer', 'default_payment_method'],
        }
      ) as any;

      // Map Stripe status to our status
      const statusMap: Record<string, string> = {
        active: 'ACTIVE',
        trialing: 'TRIAL',
        past_due: 'PAST_DUE',
        canceled: 'CANCELLED',
        incomplete: 'INCOMPLETE',
        incomplete_expired: 'INCOMPLETE_EXPIRED',
        unpaid: 'PAST_DUE',
        paused: 'SUSPENDED',
      };

      const mappedStatus = statusMap[stripeSubscription.status] || subscription.status;

      // Prepare update data
      const updateData: any = {
        status: mappedStatus,
      };

      // Update dates from Stripe
      const periodStart = (expandedSubscription as any).current_period_start;
      const periodEnd = (expandedSubscription as any).current_period_end;
      const cancelAtPeriodEnd = (expandedSubscription as any).cancel_at_period_end;

      if (periodStart) {
        updateData.currentPeriodStart = new Date(periodStart * 1000);
        syncResults.currentPeriodStart = updateData.currentPeriodStart;
      }

      if (periodEnd) {
        updateData.currentPeriodEnd = new Date(periodEnd * 1000);
        syncResults.currentPeriodEnd = updateData.currentPeriodEnd;
        
        // Also update renewalDate to match current_period_end
        updateData.renewalDate = updateData.currentPeriodEnd;
        syncResults.renewalDate = updateData.renewalDate;
      }

      // Ensure stripeCustomerId is set
      if (stripeSubscription.customer && typeof stripeSubscription.customer === 'string') {
        updateData.stripeCustomerId = stripeSubscription.customer;
        syncResults.stripeCustomerId = stripeSubscription.customer;
      } else if (stripeSubscription.customer && typeof stripeSubscription.customer === 'object') {
        updateData.stripeCustomerId = stripeSubscription.customer.id;
        syncResults.stripeCustomerId = stripeSubscription.customer.id;
      }

      syncResults.stripeSubscriptionId = subscription.stripeSubscriptionId;
      syncResults.status = mappedStatus;

      // Check if plan matches
      const stripePriceId = (stripeSubscription as any).items?.data?.[0]?.price?.id;
      const currentPlanPriceId = subscription.billingPeriod === 'monthly' ? subscription.plan.stripeMonthlyPriceId :
                                 subscription.billingPeriod === 'semiannual' ? subscription.plan.stripeSemiannualPriceId :
                                 subscription.plan.stripeAnnualPriceId;

      if (stripePriceId && currentPlanPriceId && stripePriceId !== currentPlanPriceId) {
        syncResults.warnings.push(
          `Preço do Stripe (${stripePriceId}) não bate com o plano atual (${currentPlanPriceId}). ` +
          `Verifique se o plano foi alterado diretamente no Stripe.`
        );
      }

      // Update subscription in database
      await prisma.subscription.update({
        where: { id: subscription.id },
        data: updateData,
      });

      syncResults.updated = true;

      return NextResponse.json({
        ...syncResults,
        message: 'Assinatura sincronizada com sucesso',
        stripeStatus: (stripeSubscription as any).status,
        stripeCancelAtPeriodEnd: (expandedSubscription as any).cancel_at_period_end,
      });

    } catch (stripeError: any) {
      console.error('Erro ao buscar subscription do Stripe:', stripeError);

      // Handle specific Stripe errors
      if (stripeError?.type === 'StripeInvalidRequestError' &&
          stripeError?.code === 'resource_missing') {
        syncResults.warnings.push(
          `Subscription ${subscription.stripeSubscriptionId} não existe mais no Stripe. ` +
          `Pode ter sido cancelada.`
        );
        return NextResponse.json({
          ...syncResults,
          error: 'Subscription não encontrada no Stripe',
        });
      }

      syncResults.error = stripeError?.message || 'Erro ao conectar com Stripe';
      
      return NextResponse.json({
        ...syncResults,
        error: 'Erro ao sincronizar com Stripe',
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erro ao sincronizar assinatura:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao sincronizar assinatura';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/billing/sync
 * Returns current sync status without actually syncing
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

    const condominiumId = administrator.condominiumId;

    // Get current subscription
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: {
        plan: true,
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Assinatura não encontrada' },
        { status: 404 }
      );
    }

    // Return sync status
    return NextResponse.json({
      hasStripeConnection: !!subscription.stripeSubscriptionId,
      hasStripeCustomer: !!subscription.stripeCustomerId,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      needsSync: !subscription.stripeSubscriptionId && subscription.status === 'ACTIVE',
    });

  } catch (error) {
    console.error('Erro ao verificar status de sync:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao verificar status';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
