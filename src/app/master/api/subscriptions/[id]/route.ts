import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMasterApiContext } from '@/lib/master-auth';
import { stripeSubscriptionService } from '@/services/stripe-subscription-service';
import { z } from 'zod';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get subscription details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const subscription = await prisma.subscription.findUnique({
      where: { id },
      include: {
        condominium: {
          select: {
            id: true,
            name: true,
            adminEmail: true,
            phone: true,
            address: true,
          },
        },
        plan: true,
        invoices: {
          orderBy: { issuedAt: 'desc' },
          take: 10,
        },
        usageHistory: {
          orderBy: { recordedAt: 'desc' },
          take: 30,
        },
      },
    });

    if (!subscription) {
      return NextResponse.json({ error: 'Assinatura não encontrada' }, { status: 404 });
    }

    return NextResponse.json({ subscription });
  } catch (error) {
    console.error('Erro ao buscar assinatura:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// PATCH - Update subscription (change plan, cancel, reactivate)
const updateSubscriptionSchema = z.object({
  action: z.enum(['change_plan', 'cancel', 'cancel_immediately', 'reactivate']),
  newPlanId: z.string().optional(),
  newBillingPeriod: z.enum(['monthly', 'annual']).optional(),
});

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validated = updateSubscriptionSchema.parse(body);

    const subscription = await prisma.subscription.findUnique({
      where: { id },
    });

    if (!subscription) {
      return NextResponse.json({ error: 'Assinatura não encontrada' }, { status: 404 });
    }

    switch (validated.action) {
      case 'change_plan':
        if (!validated.newPlanId) {
          return NextResponse.json({ error: 'Novo plano é obrigatório' }, { status: 400 });
        }

        if (subscription.stripeSubscriptionId) {
          await stripeSubscriptionService.changePlan(
            id,
            validated.newPlanId,
            validated.newBillingPeriod
          );
        } else {
          // Update locally without Stripe
          const newPlan = await prisma.subscriptionPlan.findUnique({
            where: { id: validated.newPlanId },
          });

          if (!newPlan) {
            return NextResponse.json({ error: 'Novo plano não encontrado' }, { status: 404 });
          }

          await prisma.subscription.update({
            where: { id },
            data: {
              planId: validated.newPlanId,
              billingPeriod: validated.newBillingPeriod || subscription.billingPeriod,
            },
          });
        }
        break;

      case 'cancel':
        if (subscription.stripeSubscriptionId) {
          await stripeSubscriptionService.cancelSubscription(id, false);
        } else {
          await prisma.subscription.update({
            where: { id },
            data: { cancelAtPeriodEnd: true },
          });
        }
        break;

      case 'cancel_immediately':
        if (subscription.stripeSubscriptionId) {
          await stripeSubscriptionService.cancelSubscription(id, true);
        } else {
          await prisma.subscription.update({
            where: { id },
            data: {
              status: 'CANCELLED',
              cancelledAt: new Date(),
            },
          });
        }
        break;

      case 'reactivate':
        if (subscription.stripeSubscriptionId) {
          await stripeSubscriptionService.reactivateSubscription(id);
        } else {
          await prisma.subscription.update({
            where: { id },
            data: {
              cancelAtPeriodEnd: false,
              status: 'ACTIVE',
            },
          });
        }
        break;
    }

    // Fetch updated subscription
    const updatedSubscription = await prisma.subscription.findUnique({
      where: { id },
      include: {
        condominium: true,
        plan: true,
      },
    });

    return NextResponse.json({ subscription: updatedSubscription });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Erro ao atualizar assinatura:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// DELETE - Remove subscription (only for local subscriptions without Stripe)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getMasterApiContext(request);
    if (!context) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const subscription = await prisma.subscription.findUnique({
      where: { id },
    });

    if (!subscription) {
      return NextResponse.json({ error: 'Assinatura não encontrada' }, { status: 404 });
    }

    if (subscription.stripeSubscriptionId) {
      return NextResponse.json(
        { error: 'Não é possível excluir assinatura vinculada ao Stripe. Use a ação de cancelamento.' },
        { status: 400 }
      );
    }

    await prisma.subscription.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir assinatura:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
