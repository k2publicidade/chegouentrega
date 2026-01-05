import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

// GET - Get revenue data for charts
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

    // Get invoices from the last N months
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const invoices = await prisma.invoice.findMany({
      where: {
        paidAt: { gte: startDate },
        status: "PAID",
      },
      include: {
        subscription: {
          include: {
            plan: true,
          },
        },
      },
      orderBy: { paidAt: "asc" },
    });

    // Group by month
    const revenueByMonth: Record<string, { total: number; byPlan: Record<string, number> }> = {};

    invoices.forEach((invoice) => {
      if (!invoice.paidAt) return;

      const monthKey = `${invoice.paidAt.getFullYear()}-${String(invoice.paidAt.getMonth() + 1).padStart(2, "0")}`;

      if (!revenueByMonth[monthKey]) {
        revenueByMonth[monthKey] = { total: 0, byPlan: {} };
      }

      revenueByMonth[monthKey].total += invoice.totalAmount;

      const planName = invoice.subscription.plan.name;
      if (!revenueByMonth[monthKey].byPlan[planName]) {
        revenueByMonth[monthKey].byPlan[planName] = 0;
      }
      revenueByMonth[monthKey].byPlan[planName] += invoice.totalAmount;
    });

    // Convert to array format for charts
    const chartData = Object.entries(revenueByMonth).map(([month, data]) => ({
      month,
      ...data.byPlan,
      total: data.total,
    }));

    // Get unique plan names
    const plans = [...new Set(invoices.map((i) => i.subscription.plan.name))];

    return NextResponse.json({
      data: chartData,
      plans,
      summary: {
        totalRevenue: chartData.reduce((acc, d) => acc + d.total, 0),
        avgMonthlyRevenue: chartData.length > 0
          ? chartData.reduce((acc, d) => acc + d.total, 0) / chartData.length
          : 0,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar dados de receita:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
