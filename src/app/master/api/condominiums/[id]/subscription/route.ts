import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const createSubscriptionSchema = z.object({
  planId: z.string().min(1, "ID do plano é obrigatório"),
  status: z.enum(["ACTIVE", "TRIAL", "SUSPENDED"]).optional().default("ACTIVE"),
  renewalMonths: z.number().int().min(1).optional().default(1),
});

const updateSubscriptionSchema = z.object({
  planId: z.string().min(1).optional(),
  status: z.enum(["ACTIVE", "CANCELLED", "SUSPENDED", "EXPIRED", "TRIAL"]).optional(),
  autoRenew: z.boolean().optional(),
});

// POST - Create a subscription for a condominium
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { id: condominiumId } = await params;
    const body = await request.json();
    const validatedData = createSubscriptionSchema.parse(body);

    // Check if condominium exists
    const condominium = await prisma.condominium.findUnique({
      where: { id: condominiumId },
      include: { subscription: true },
    });

    if (!condominium) {
      return NextResponse.json(
        { error: "Condomínio não encontrado" },
        { status: 404 }
      );
    }

    if (condominium.subscription) {
      return NextResponse.json(
        { error: "Condomínio já possui uma assinatura" },
        { status: 400 }
      );
    }

    // Check if plan exists
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: validatedData.planId },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: "Plano não encontrado ou inativo" },
        { status: 400 }
      );
    }

    // Calculate renewal date
    const startDate = new Date();
    const renewalDate = new Date();
    renewalDate.setMonth(renewalDate.getMonth() + validatedData.renewalMonths);

    // Get current usage
    const apartmentCount = await prisma.apartment.count({
      where: { condominiumId, active: true },
    });
    const adminCount = await prisma.administrator.count({
      where: { condominiumId, active: true },
    });

    const subscription = await prisma.subscription.create({
      data: {
        condominiumId,
        planId: validatedData.planId,
        status: validatedData.status,
        startDate,
        renewalDate,
        currentUsageApartments: apartmentCount,
        currentUsageAdmins: adminCount,
      },
      include: {
        plan: true,
      },
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "SUBSCRIPTION_CREATED",
      "Subscription",
      subscription.id,
      `Assinatura criada para condomínio "${condominium.name}" com plano "${plan.name}"`,
      {
        afterValue: subscription,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ subscription }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao criar assinatura:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// PUT - Update a subscription
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { id: condominiumId } = await params;
    const body = await request.json();
    const validatedData = updateSubscriptionSchema.parse(body);

    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: { plan: true, condominium: true },
    });

    if (!existingSubscription) {
      return NextResponse.json(
        { error: "Assinatura não encontrada" },
        { status: 404 }
      );
    }

    // If changing plan, verify new plan exists
    if (validatedData.planId && validatedData.planId !== existingSubscription.planId) {
      const newPlan = await prisma.subscriptionPlan.findUnique({
        where: { id: validatedData.planId },
      });

      if (!newPlan || !newPlan.isActive) {
        return NextResponse.json(
          { error: "Novo plano não encontrado ou inativo" },
          { status: 400 }
        );
      }
    }

    // Handle cancellation
    const updateData: Record<string, unknown> = { ...validatedData };
    if (validatedData.status === "CANCELLED") {
      updateData.cancelledAt = new Date();
    }

    const updatedSubscription = await prisma.subscription.update({
      where: { condominiumId },
      data: updateData,
      include: { plan: true },
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "SUBSCRIPTION_UPDATED",
      "Subscription",
      existingSubscription.id,
      `Assinatura do condomínio "${existingSubscription.condominium.name}" atualizada`,
      {
        beforeValue: existingSubscription,
        afterValue: updatedSubscription,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ subscription: updatedSubscription });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao atualizar assinatura:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// DELETE - Remove a subscription
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { id: condominiumId } = await params;

    const existingSubscription = await prisma.subscription.findUnique({
      where: { condominiumId },
      include: { condominium: true, plan: true },
    });

    if (!existingSubscription) {
      return NextResponse.json(
        { error: "Assinatura não encontrada" },
        { status: 404 }
      );
    }

    await prisma.subscription.delete({
      where: { condominiumId },
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "SUBSCRIPTION_DELETED",
      "Subscription",
      existingSubscription.id,
      `Assinatura do condomínio "${existingSubscription.condominium.name}" removida`,
      {
        beforeValue: existingSubscription,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao remover assinatura:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
