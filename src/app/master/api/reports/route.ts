import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMasterApiContext } from "@/lib/master-auth";

// GET - Get general reports data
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
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const dateFilter: Record<string, Date> = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    // Get KPIs
    const [
      totalCondominiums,
      activeCondominiums,
      totalSubscriptions,
      activeSubscriptions,
      totalInvoices,
      paidInvoices,
      totalRevenue,
      pendingRevenue,
    ] = await Promise.all([
      prisma.condominium.count(),
      prisma.condominium.count({ where: { active: true } }),
      prisma.subscription.count(),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.invoice.count(),
      prisma.invoice.count({ where: { status: "PAID" } }),
      prisma.invoice.aggregate({
        where: { status: "PAID" },
        _sum: { totalAmount: true },
      }),
      prisma.invoice.aggregate({
        where: { status: "PENDING" },
        _sum: { totalAmount: true },
      }),
    ]);

    // Calculate MRR (Monthly Recurring Revenue)
    const mrr = await prisma.subscription.findMany({
      where: { status: "ACTIVE" },
      include: { plan: true },
    });

    const mrrValue = mrr.reduce((acc, sub) => acc + sub.plan.monthlyPrice, 0);

    // Get subscription distribution by plan
    const planDistribution = await prisma.subscription.groupBy({
      by: ["planId"],
      where: { status: "ACTIVE" },
      _count: true,
    });

    const planDetails = await prisma.subscriptionPlan.findMany({
      where: {
        id: { in: planDistribution.map((p) => p.planId) },
      },
    });

    const planDistributionWithNames = planDistribution.map((p) => ({
      ...p,
      planName: planDetails.find((d) => d.id === p.planId)?.name || "Unknown",
    }));

    // Get invoice status distribution
    const invoiceDistribution = await prisma.invoice.groupBy({
      by: ["status"],
      _count: true,
      _sum: { totalAmount: true },
    });

    return NextResponse.json({
      kpis: {
        totalCondominiums,
        activeCondominiums,
        totalSubscriptions,
        activeSubscriptions,
        totalInvoices,
        paidInvoices,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        pendingRevenue: pendingRevenue._sum.totalAmount || 0,
        mrr: mrrValue,
        churnRate: totalSubscriptions > 0
          ? (((totalSubscriptions - activeSubscriptions) / totalSubscriptions) * 100).toFixed(2)
          : 0,
      },
      planDistribution: planDistributionWithNames,
      invoiceDistribution,
    });
  } catch (error) {
    console.error("Erro ao gerar relatórios:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
