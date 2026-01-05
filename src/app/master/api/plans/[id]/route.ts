import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const updatePlanSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  monthlyPrice: z.number().min(0).optional(),
  annualPrice: z.number().min(0).optional(),
  maxApartments: z.number().int().optional(),
  maxAdmins: z.number().int().optional(),
  maxResidents: z.number().int().optional(),
  maxDeliveriesPerMonth: z.number().int().optional(),
  features: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

// GET - Get a single plan
export async function GET(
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

    const { id } = await params;

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { subscriptions: true },
        },
        subscriptions: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: {
            condominium: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plano não encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Erro ao buscar plano:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// PUT - Update a plan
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

    const { id } = await params;
    const body = await request.json();
    const validatedData = updatePlanSchema.parse(body);

    const existingPlan = await prisma.subscriptionPlan.findUnique({
      where: { id },
    });

    if (!existingPlan) {
      return NextResponse.json(
        { error: "Plano não encontrado" },
        { status: 404 }
      );
    }

    // Check if new name conflicts with another plan
    if (validatedData.name && validatedData.name !== existingPlan.name) {
      const nameConflict = await prisma.subscriptionPlan.findUnique({
        where: { name: validatedData.name },
      });

      if (nameConflict) {
        return NextResponse.json(
          { error: "Já existe outro plano com este nome" },
          { status: 400 }
        );
      }
    }

    const updatedPlan = await prisma.subscriptionPlan.update({
      where: { id },
      data: validatedData,
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "PLAN_UPDATED",
      "SubscriptionPlan",
      id,
      `Plano "${updatedPlan.name}" atualizado`,
      {
        beforeValue: existingPlan,
        afterValue: updatedPlan,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ plan: updatedPlan });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao atualizar plano:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a plan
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

    const { id } = await params;

    const existingPlan = await prisma.subscriptionPlan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { subscriptions: true },
        },
      },
    });

    if (!existingPlan) {
      return NextResponse.json(
        { error: "Plano não encontrado" },
        { status: 404 }
      );
    }

    // Prevent deletion if plan has active subscriptions
    if (existingPlan._count.subscriptions > 0) {
      return NextResponse.json(
        { error: "Não é possível excluir um plano com assinaturas ativas" },
        { status: 400 }
      );
    }

    await prisma.subscriptionPlan.delete({
      where: { id },
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "PLAN_DELETED",
      "SubscriptionPlan",
      id,
      `Plano "${existingPlan.name}" excluído`,
      {
        beforeValue: existingPlan,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro ao excluir plano:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
