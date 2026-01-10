import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import {
  stripeCheckoutService,
  type BillingPeriod,
  type CheckoutMode,
} from '@/services/stripe-checkout-service';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

interface CreateCheckoutRequest {
  planId: string;
  billingPeriod: BillingPeriod;
  mode?: CheckoutMode;
}

/**
 * POST /api/admin/checkout/create
 * Creates a Stripe Checkout session for subscription or upgrade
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
    const body: CreateCheckoutRequest = await request.json();
    const { planId, billingPeriod, mode = 'subscription' } = body;

    // Validate inputs
    if (!planId || !billingPeriod) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos' },
        { status: 400 }
      );
    }

    if (!['monthly', 'semiannual', 'annual'].includes(billingPeriod)) {
      return NextResponse.json(
        { error: 'Período de cobrança inválido' },
        { status: 400 }
      );
    }

    // Get admin data
    const administrator = await prisma.administrator.findUnique({
      where: { authUserId: user.id },
      select: {
        condominiumId: true,
        email: true,
      },
    });

    if (!administrator) {
      return NextResponse.json(
        { error: 'Administrador não encontrado' },
        { status: 404 }
      );
    }

    const condominiumId = administrator.condominiumId;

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

    // Check if upgrading from existing subscription
    let existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: { plan: true },
    });

    // If no subscription exists, create a basic trial subscription
    // This will be updated by the webhook after successful checkout
    if (!existingSubscription) {
      const trialEnd = new Date();
      trialEnd.setDate(trialEnd.getDate() + 7);

      const renewalDate = new Date();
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

      existingSubscription = await prisma.subscription.create({
        data: {
          condominiumId,
          planId,
          status: 'TRIAL',
          startDate: new Date(),
          renewalDate,
          billingPeriod,
          currentPeriodStart: new Date(),
          currentPeriodEnd: trialEnd,
          currentUsageApartments: 0,
          currentUsageAdmins: 1,
          currentDeliveriesThisMonth: 0,
          stripeCustomerId: null,
          stripeSubscriptionId: null,
        },
        include: { plan: true },
      });
    }

    // Determine checkout mode
    let checkoutMode: CheckoutMode = mode;
    if (existingSubscription && existingSubscription.planId !== planId) {
      checkoutMode = 'upgrade';
    }

    // Build success and cancel URLs
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const successUrl = `${baseUrl}/admin/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}/admin/checkout/cancelled`;

    // Create checkout session
    const session = await stripeCheckoutService.createCheckoutSession({
      condominiumId,
      planId,
      billingPeriod,
      mode: checkoutMode,
      successUrl,
      cancelUrl,
      customerEmail: administrator.email,
    });

    return NextResponse.json({
      sessionId: session.sessionId,
      url: session.url,
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao criar sessão de checkout';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

/**
 * GET /api/admin/checkout/preview-upgrade
 * Previews the cost of upgrading to a new plan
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
    const billingPeriod = searchParams.get('billingPeriod') as BillingPeriod;

    if (!planId || !billingPeriod) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos' },
        { status: 400 }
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

    // Get upgrade preview
    const preview = await stripeCheckoutService.previewUpgrade(
      condominiumId,
      planId,
      billingPeriod
    );

    return NextResponse.json(preview);
  } catch (error) {
    console.error('Error previewing upgrade:', error);

    const errorMessage =
      error instanceof Error ? error.message : 'Erro ao calcular preview';

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
