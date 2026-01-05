import { NextRequest, NextResponse } from 'next/server';
import { getMasterApiContext } from '@/lib/master-auth';
import { stripePlanService } from '@/services/stripe-subscription-service';
import { z } from 'zod';

const syncSchema = z.object({
  planId: z.string().optional(),
  syncAll: z.boolean().optional(),
});

// POST - Sync plan(s) to Stripe
export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const validated = syncSchema.parse(body);

    if (validated.syncAll) {
      // Sync all active plans
      const results = await stripePlanService.syncAllPlansToStripe();

      const successful = results.filter(r => r.success);
      const failed = results.filter(r => !r.success);

      return NextResponse.json({
        message: `${successful.length} planos sincronizados com sucesso`,
        results: {
          successful: successful.length,
          failed: failed.length,
          details: results,
        },
      });
    }

    if (validated.planId) {
      // Sync single plan
      const result = await stripePlanService.syncPlanToStripe(validated.planId);

      return NextResponse.json({
        message: 'Plano sincronizado com sucesso',
        plan: result.plan,
        stripe: {
          productId: result.stripeProductId,
          monthlyPriceId: result.stripeMonthlyPriceId,
          annualPriceId: result.stripeAnnualPriceId,
        },
      });
    }

    return NextResponse.json(
      { error: 'Informe planId ou syncAll: true' },
      { status: 400 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao sincronizar plano:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
