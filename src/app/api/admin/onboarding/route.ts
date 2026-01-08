import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface StartTrialRequest {
  condominiumId: string;
  planId: string;
  billingPeriod: 'monthly' | 'semiannual' | 'annual';
}

/**
 * POST /api/admin/onboarding
 * Starts trial subscription for a new condominium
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
    const body: StartTrialRequest = await request.json();
    const { condominiumId, planId, billingPeriod } = body;

    // Validate inputs
    if (!condominiumId || !planId || !billingPeriod) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos' },
        { status: 400 }
      );
    }

    // Verify user is admin of this condominium
    const administrator = await prisma.administrator.findFirst({
      where: {
        authUserId: user.id,
        condominiumId,
      },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 403 }
      );
    }

    // Verify plan exists and is active
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: 'Plano não disponível' },
        { status: 404 }
      );
    }

    // Check if subscription already exists
    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Condomínio já possui uma assinatura' },
        { status: 400 }
      );
    }

    // Calculate trial end date (7 days from now)
    const now = new Date();
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + 7);

    // Calculate renewal date (30 days for monthly, 180 for semiannual, 365 for annual)
    const renewalDate = new Date(now);
    switch (billingPeriod) {
      case 'monthly':
        renewalDate.setDate(renewalDate.getDate() + 30);
        break;
      case 'semiannual':
        renewalDate.setDate(renewalDate.getDate() + 180);
        break;
      case 'annual':
        renewalDate.setDate(renewalDate.getDate() + 365);
        break;
    }

    // Create trial subscription
    const subscription = await prisma.subscription.create({
      data: {
        condominiumId,
        planId,
        status: 'TRIAL',
        startDate: now,
        renewalDate,
        billingPeriod,
        currentPeriodStart: now,
        currentPeriodEnd: trialEnd,
        // Stripe fields will be populated when user subscribes after trial
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        // Initialize usage counters
        currentUsageApartments: 0,
        currentUsageAdmins: 1, // Already has 1 admin
        currentDeliveriesThisMonth: 0,
      },
      include: {
        plan: true,
      },
    });

    // Create welcome notification
    try {
      await prisma.notification.create({
        data: {
          recipientType: 'ADMIN',
          recipientId: administrator.id,
          type: 'SYSTEM_ANNOUNCEMENT',
          title: 'Bem-vindo ao CondomTrack!',
          message: `Seu trial gratuito de 7 dias do plano ${plan.name} começou agora. Explore todos os recursos sem custo.`,
          isRead: false,
        },
      });
    } catch (error) {
      console.error('Error creating welcome notification:', error);
      // Don't fail the request if notification fails
    }

    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription.id,
        planName: subscription.plan.name,
        status: subscription.status,
        trialEnd: subscription.currentPeriodEnd,
        daysRemaining: 7,
      },
    });
  } catch (error) {
    console.error('Error starting trial:', error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Erro ao iniciar trial';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

/**
 * GET /api/admin/onboarding/status
 * Returns onboarding status (checklist completion)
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

    const condominiumId = administrator.condominiumId;

    // Get counts for checklist
    const [apartmentCount, residentCount, deliveryCount] = await Promise.all([
      prisma.apartment.count({
        where: { condominiumId },
      }),
      prisma.resident.count({
        where: {
          apartment: {
            condominiumId,
          },
        },
      }),
      prisma.delivery.count({
        where: { condominiumId },
      }),
    ]);

    const checklistItems = [
      { id: 'apartments', completed: apartmentCount > 0 },
      { id: 'residents', completed: residentCount > 0 },
      { id: 'deliveries', completed: deliveryCount > 0 },
      { id: 'dashboard', completed: false }, // Always available
    ];

    const completedCount = checklistItems.filter((item) => item.completed).length;
    const totalCount = checklistItems.length;
    const progress = (completedCount / totalCount) * 100;

    return NextResponse.json({
      apartmentCount,
      residentCount,
      deliveryCount,
      progress,
      isComplete: completedCount === totalCount,
    });
  } catch (error) {
    console.error('Error fetching onboarding status:', error);

    return NextResponse.json(
      { error: 'Erro ao buscar status de onboarding' },
      { status: 500 }
    );
  }
}
