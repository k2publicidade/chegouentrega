import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    // Get condominium stats
    const [totalCondominiums, activeCondominiums] = await Promise.all([
      prisma.condominium.count(),
      prisma.condominium.count({ where: { active: true } }),
    ]);

    // Get apartment and resident stats
    const [totalApartments, totalResidents] = await Promise.all([
      prisma.apartment.count({ where: { active: true } }),
      prisma.resident.count({ where: { active: true } }),
    ]);

    // Get delivery stats
    const [totalDeliveries, pendingDeliveries] = await Promise.all([
      prisma.delivery.count(),
      prisma.delivery.count({ where: { status: "PENDING" } }),
    ]);

    // Get plan stats
    const [totalPlans, activePlans] = await Promise.all([
      prisma.subscriptionPlan.count(),
      prisma.subscriptionPlan.count({ where: { isActive: true } }),
    ]);

    // Calculate monthly revenue from active subscriptions
    const activeSubscriptions = await prisma.subscription.findMany({
      where: { status: "ACTIVE" },
      include: { plan: true },
    });

    const monthlyRevenue = activeSubscriptions.reduce(
      (sum, sub) => sum + sub.plan.monthlyPrice,
      0
    );

    // Get recent condominiums
    const recentCondominiums = await prisma.condominium.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        createdAt: true,
        _count: {
          select: { apartments: true },
        },
      },
    });

    return NextResponse.json({
      totalCondominiums,
      activeCondominiums,
      totalApartments,
      totalResidents,
      totalDeliveries,
      pendingDeliveries,
      totalPlans,
      activePlans,
      monthlyRevenue,
      recentCondominiums,
    });
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
