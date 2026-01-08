import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/subscription
 * Returns current subscription data for authenticated admin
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
      select: {
        condominiumId: true,
      },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Administrador não encontrado' },
        { status: 404 }
      );
    }

    // Get subscription
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId: administrator.condominiumId },
      include: {
        plan: {
          select: {
            id: true,
            name: true,
            description: true,
            monthlyPrice: true,
            semiannualPrice: true,
            annualPrice: true,
            maxApartments: true,
            maxAdmins: true,
            features: true,
          },
        },
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'Assinatura não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: subscription.id,
      status: subscription.status,
      planId: subscription.planId,
      plan: subscription.plan,
      startDate: subscription.startDate,
      renewalDate: subscription.renewalDate,
      trialEnd: subscription.status === 'TRIAL' ? subscription.currentPeriodEnd : null,
      billingPeriod: subscription.billingPeriod,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      currentUsageApartments: subscription.currentUsageApartments,
      currentUsageAdmins: subscription.currentUsageAdmins,
      currentDeliveriesThisMonth: subscription.currentDeliveriesThisMonth,
      stripeCustomerId: subscription.stripeCustomerId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao buscar assinatura';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
