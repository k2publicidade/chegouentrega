import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Force dynamic rendering to always fetch fresh data
export const dynamic = 'force-dynamic';

/**
 * GET /api/plans
 * Public endpoint to fetch all active subscription plans
 * Used by pricing page and registration flow
 */
export async function GET() {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        displayOrder: 'asc',
      },
      select: {
        id: true,
        name: true,
        description: true,
        monthlyPrice: true,
        semiannualPrice: true,
        annualPrice: true,
        maxApartments: true,
        maxAdmins: true,
        features: true,
        isActive: true,
      },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar planos' },
      { status: 500 }
    );
  }
}
