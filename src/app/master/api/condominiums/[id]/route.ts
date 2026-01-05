import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext, logAuditAction } from "@/lib/master-auth";
import { z } from "zod";

const updateCondominiumSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  active: z.boolean().optional(),
});

// GET - Get a single condominium with full details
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

    const condominium = await prisma.condominium.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            apartments: true,
            administrators: true,
            deliveries: true,
          },
        },
        administrators: {
          select: {
            id: true,
            name: true,
            email: true,
            active: true,
            createdAt: true,
          },
        },
        subscription: {
          include: {
            plan: true,
            invoices: {
              take: 5,
              orderBy: { issuedAt: "desc" },
            },
            usageHistory: {
              take: 10,
              orderBy: { recordedAt: "desc" },
            },
          },
        },
        settings: true,
      },
    });

    if (!condominium) {
      return NextResponse.json(
        { error: "Condomínio não encontrado" },
        { status: 404 }
      );
    }

    // Get delivery stats
    const deliveryStats = await prisma.delivery.groupBy({
      by: ["status"],
      where: { condominiumId: id },
      _count: true,
    });

    return NextResponse.json({
      condominium,
      deliveryStats,
    });
  } catch (error) {
    console.error("Erro ao buscar condomínio:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// PUT - Update a condominium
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
    const validatedData = updateCondominiumSchema.parse(body);

    const existingCondo = await prisma.condominium.findUnique({
      where: { id },
    });

    if (!existingCondo) {
      return NextResponse.json(
        { error: "Condomínio não encontrado" },
        { status: 404 }
      );
    }

    const updatedCondo = await prisma.condominium.update({
      where: { id },
      data: validatedData,
    });

    // Log audit action
    await logAuditAction(
      context.userId,
      "CONDOMINIUM_UPDATED",
      "Condominium",
      id,
      `Condomínio "${updatedCondo.name}" atualizado`,
      {
        beforeValue: existingCondo,
        afterValue: updatedCondo,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
      }
    );

    return NextResponse.json({ condominium: updatedCondo });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Dados inválidos", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Erro ao atualizar condomínio:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
