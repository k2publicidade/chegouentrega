import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

// GET - List all condominiums
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const condominiums = await prisma.condominium.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            apartments: true,
            administrators: true,
            deliveries: true,
          },
        },
        subscription: {
          include: {
            plan: {
              select: { name: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ condominiums });
  } catch (error) {
    console.error("Erro ao listar condomínios:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
