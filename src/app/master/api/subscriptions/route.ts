import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMasterApiContext } from '@/lib/master-auth';
import { stripeSubscriptionService } from '@/services/stripe-subscription-service';
import { z } from 'zod';

// GET - List all subscriptions
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }

    const [subscriptions, total] = await Promise.all([
      prisma.subscription.findMany({
        where,
        include: {
          condominium: {
            select: {
              id: true,
              name: true,
              adminEmail: true,
            },
          },
          plan: {
            select: {
              id: true,
              name: true,
              monthlyPrice: true,
              annualPrice: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.subscription.count({ where }),
    ]);

    return NextResponse.json({
      subscriptions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Erro ao listar assinaturas:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// POST - Create new subscription
const createSubscriptionSchema = z.object({
  condominiumId: z.string().min(1, 'Condomínio é obrigatório'),
  planId: z.string().min(1, 'Plano é obrigatório'),
  billingPeriod: z.enum(['monthly', 'annual']).default('monthly'),
  trialDays: z.number().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createSubscriptionSchema.parse(body);

    // Check if condominium exists
    const condominium = await prisma.condominium.findUnique({
      where: { id: validated.condominiumId },
    });

    if (!condominium) {
      return NextResponse.json({ error: 'Condomínio não encontrado' }, { status: 404 });
    }

    // Check if subscription already exists
    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId: validated.condominiumId },
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Condomínio já possui uma assinatura' },
        { status: 400 }
      );
    }

    // Check if plan exists
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: validated.planId },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    // If plan has Stripe IDs, create via Stripe
    if (plan.stripeProductId && (plan.stripeMonthlyPriceId || plan.stripeAnnualPriceId)) {
      const result = await stripeSubscriptionService.createSubscription({
        condominiumId: validated.condominiumId,
        planId: validated.planId,
        billingPeriod: validated.billingPeriod,
        customerEmail: condominium.adminEmail,
        customerName: condominium.name,
        trialDays: validated.trialDays,
      });

      return NextResponse.json({
        subscription: result.subscription,
        clientSecret: result.clientSecret,
      }, { status: 201 });
    }

    // Create subscription locally without Stripe (for testing/manual)
    const renewalDate = new Date();
    if (validated.billingPeriod === 'annual') {
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
    } else {
      renewalDate.setMonth(renewalDate.getMonth() + 1);
    }

    const subscription = await prisma.subscription.create({
      data: {
        condominiumId: validated.condominiumId,
        planId: validated.planId,
        status: validated.trialDays ? 'TRIAL' : 'ACTIVE',
        startDate: new Date(),
        renewalDate,
        billingPeriod: validated.billingPeriod,
        currentPeriodStart: new Date(),
        currentPeriodEnd: renewalDate,
      },
      include: {
        condominium: true,
        plan: true,
      },
    });

    return NextResponse.json({ subscription }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar assinatura:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
