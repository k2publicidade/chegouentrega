import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMasterApiContext } from '@/lib/master-auth';
import { stripeSubscriptionService } from '@/services/stripe-subscription-service';
import { z } from 'zod';

const checkoutSchema = z.object({
  condominiumId: z.string().min(1, 'Condomínio é obrigatório'),
  planId: z.string().min(1, 'Plano é obrigatório'),
  billingPeriod: z.enum(['monthly', 'annual']).default('monthly'),
});

// POST - Create checkout session for a condominium
export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = checkoutSchema.parse(body);

    // Get condominium
    const condominium = await prisma.condominium.findUnique({
      where: { id: validated.condominiumId },
    });

    if (!condominium) {
      return NextResponse.json({ error: 'Condomínio não encontrado' }, { status: 404 });
    }

    // Get plan
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: validated.planId },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    if (!plan.stripeProductId) {
      return NextResponse.json(
        { error: 'Plano não sincronizado com Stripe. Sincronize o plano primeiro.' },
        { status: 400 }
      );
    }

    // Create checkout session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const result = await stripeSubscriptionService.createCheckoutSession({
      condominiumId: validated.condominiumId,
      planId: validated.planId,
      billingPeriod: validated.billingPeriod,
      customerEmail: condominium.adminEmail,
      customerName: condominium.name,
      successUrl: `${appUrl}/master/subscriptions/success`,
      cancelUrl: `${appUrl}/master/condominiums/${validated.condominiumId}`,
    });

    return NextResponse.json({
      sessionId: result.sessionId,
      url: result.url,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar sessão de checkout:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
