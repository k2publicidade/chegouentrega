import { NextRequest, NextResponse } from 'next/server';
import { getMasterApiContext } from '@/lib/master-auth';
import { stripeSubscriptionService } from '@/services/stripe-subscription-service';
import { z } from 'zod';

const portalSchema = z.object({
  subscriptionId: z.string().min(1, 'ID da assinatura é obrigatório'),
});

// POST - Create customer portal session
export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = portalSchema.parse(body);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const result = await stripeSubscriptionService.createPortalSession(
      validated.subscriptionId,
      `${appUrl}/master/subscriptions`
    );

    return NextResponse.json({ url: result.url });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao criar sessão do portal:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
