import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

// GET - Get usage data (top condominiums, deliveries, etc)
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: "Não autorizado" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    // Get top condominiums by deliveries
    const topCondominiums = await prisma.condominium.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            deliveries: true,
            apartments: true,
          },
        },
        subscription: {
          select: {
            plan: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        deliveries: {
          _count: "desc",
        },
      },
      take: limit,
    });

    // Get delivery statistics by status
    const deliveryStats = await prisma.delivery.groupBy({
      by: ["status"],
      _count: true,
    });

    // Get deliveries by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const deliveries = await prisma.delivery.findMany({
      where: {
        arrivalDate: { gte: sixMonthsAgo },
      },
      select: {
        arrivalDate: true,
        status: true,
      },
    });

    // Group deliveries by month
    const deliveriesByMonth: Record<string, { total: number; pending: number; delivered: number; pickedUp: number }> = {};

    deliveries.forEach((delivery) => {
      const monthKey = `${delivery.arrivalDate.getFullYear()}-${String(delivery.arrivalDate.getMonth() + 1).padStart(2, "0")}`;

      if (!deliveriesByMonth[monthKey]) {
        deliveriesByMonth[monthKey] = { total: 0, pending: 0, delivered: 0, pickedUp: 0 };
      }

      deliveriesByMonth[monthKey].total++;

      switch (delivery.status) {
        case "PENDING":
          deliveriesByMonth[monthKey].pending++;
          break;
        case "DELIVERED":
          deliveriesByMonth[monthKey].delivered++;
          break;
        case "PICKED_UP":
          deliveriesByMonth[monthKey].pickedUp++;
          break;
      }
    });

    const deliveryChartData = Object.entries(deliveriesByMonth)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Get plan distribution
    const planDistribution = await prisma.subscription.groupBy({
      by: ["planId"],
      where: { status: "ACTIVE" },
      _count: true,
    });

    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        id: { in: planDistribution.map((p) => p.planId) },
      },
    });

    const planChartData = planDistribution.map((p) => ({
      name: plans.find((plan) => plan.id === p.planId)?.name || "Unknown",
      value: p._count,
    }));

    return NextResponse.json({
      topCondominiums: topCondominiums.map((c) => ({
        name: c.name,
        deliveries: c._count.deliveries,
        apartments: c._count.apartments,
        plan: c.subscription?.plan.name || "Sem plano",
      })),
      deliveryStats,
      deliveryChartData,
      planDistribution: planChartData,
    });
  } catch (error) {
    console.error("Erro ao buscar dados de uso:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
