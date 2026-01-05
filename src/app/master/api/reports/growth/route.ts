import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

// GET - Get growth data for charts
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
    const months = parseInt(searchParams.get("months") || "12");

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    // Get condominiums created in the period
    const condominiums = await prisma.condominium.findMany({
      where: {
        createdAt: { gte: startDate },
      },
      select: {
        id: true,
        createdAt: true,
        active: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Get subscriptions created in the period
    const subscriptions = await prisma.subscription.findMany({
      where: {
        createdAt: { gte: startDate },
      },
      select: {
        id: true,
        createdAt: true,
        status: true,
        cancelledAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Group by month
    const growthByMonth: Record<string, {
      newCondominiums: number;
      newSubscriptions: number;
      cancellations: number;
    }> = {};

    // Initialize months
    for (let i = 0; i < months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      growthByMonth[monthKey] = {
        newCondominiums: 0,
        newSubscriptions: 0,
        cancellations: 0,
      };
    }

    condominiums.forEach((condo) => {
      const monthKey = `${condo.createdAt.getFullYear()}-${String(condo.createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (growthByMonth[monthKey]) {
        growthByMonth[monthKey].newCondominiums++;
      }
    });

    subscriptions.forEach((sub) => {
      const createdMonthKey = `${sub.createdAt.getFullYear()}-${String(sub.createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (growthByMonth[createdMonthKey]) {
        growthByMonth[createdMonthKey].newSubscriptions++;
      }

      if (sub.cancelledAt) {
        const cancelledMonthKey = `${sub.cancelledAt.getFullYear()}-${String(sub.cancelledAt.getMonth() + 1).padStart(2, "0")}`;
        if (growthByMonth[cancelledMonthKey]) {
          growthByMonth[cancelledMonthKey].cancellations++;
        }
      }
    });

    // Convert to array and sort
    const chartData = Object.entries(growthByMonth)
      .map(([month, data]) => ({
        month,
        ...data,
        netGrowth: data.newSubscriptions - data.cancellations,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Calculate cumulative totals
    let cumulativeCondos = 0;
    let cumulativeSubs = 0;
    const cumulativeData = chartData.map((item) => {
      cumulativeCondos += item.newCondominiums;
      cumulativeSubs += item.newSubscriptions - item.cancellations;
      return {
        ...item,
        cumulativeCondominiums: cumulativeCondos,
        cumulativeSubscriptions: cumulativeSubs,
      };
    });

    return NextResponse.json({
      data: cumulativeData,
      summary: {
        totalNewCondominiums: condominiums.length,
        totalNewSubscriptions: subscriptions.length,
        totalCancellations: subscriptions.filter((s) => s.cancelledAt).length,
        netGrowth: subscriptions.length - subscriptions.filter((s) => s.cancelledAt).length,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar dados de crescimento:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
