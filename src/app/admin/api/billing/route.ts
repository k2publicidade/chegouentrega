import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Lazy initialize Stripe to avoid build-time errors
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-12-15.clover',
  });
}

/**
 * GET /admin/api/billing
 * Retorna dados da assinatura atual do condomínio
 */
export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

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

    // Fetch subscription with plan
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

    // Fetch invoices through subscription
    const invoices = await prisma.invoice.findMany({
      where: { subscriptionId: subscription.id },
      orderBy: { issuedAt: 'desc' },
      take: 10,
    });

    // Fetch current usage
    const db = createTenantPrisma(condominiumId);
    const [apartmentCount, adminCount] = await Promise.all([
      db.apartment.count(),
      prisma.administrator.count({ where: { condominiumId } }),
    ]);

    return NextResponse.json({
      subscription,
      invoices,
      usage: {
        apartments: apartmentCount,
        administrators: adminCount,
      },
    });
  } catch (error) {
    console.error('Error fetching billing data:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar dados de cobrança' },
      { status: 500 }
    );
  }
}

/**
 * POST /admin/api/billing/portal
 * Cria sessão do Stripe Customer Portal
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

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

    // Get subscription
    const subscription = await prisma.subscription.findUnique({
      where: { condominiumId },
    });

    if (!subscription || !subscription.stripeCustomerId) {
      return NextResponse.json(
        { error: 'Cliente Stripe não encontrado' },
        { status: 404 }
      );
    }

    // Create portal session
    const stripe = getStripe();
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/billing`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    return NextResponse.json(
      { error: 'Erro ao criar sessão do portal' },
      { status: 500 }
    );
  }
}
