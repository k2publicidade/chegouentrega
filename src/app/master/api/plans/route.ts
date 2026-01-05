import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const createPlanSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
  monthlyPrice: z.number().min(0, "Preço mensal deve ser positivo"),
  annualPrice: z.number().min(0, "Preço anual deve ser positivo"),
  maxApartments: z.number().int(),
  maxAdmins: z.number().int(),
  maxResidents: z.number().int(),
  maxDeliveriesPerMonth: z.number().int(),
  features: z.array(z.string()),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().int().optional().default(0),
});

// GET - List all plans
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { subscriptions: true },
        },
      },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error("Erro ao listar planos:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// POST - Create a new plan
export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = createPlanSchema.parse(body);

    // Check if name already exists
    const existingPlan = await prisma.subscriptionPlan.findUnique({
      where: { name: validatedData.name },
    });

    if (existingPlan) {
      return NextResponse.json(
        { error: "Já existe um plano com este nome" },
        { status: 400 }
      );
    }

    const plan = await prisma.subscriptionPlan.create({
      data: validatedData,
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "PLAN_CREATED",
      "SubscriptionPlan",
      plan.id,
      `Plano "${plan.name}" criado`,
      {
        afterValue: plan,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao criar plano:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
