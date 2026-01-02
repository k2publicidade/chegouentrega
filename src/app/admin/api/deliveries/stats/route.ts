import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Extract condominium ID from middleware-injected headers
    const condominiumId = request.headers.get('x-condominium-id');

    if (!condominiumId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Calculate date ranges
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);

    // Aggregate delivery counts
    const [total, pending, delivered, pickedUp, todayCount, weekCount] = await Promise.all([
      db.delivery.count(),
      db.delivery.count({ where: { status: 'PENDING' } }),
      db.delivery.count({ where: { status: 'DELIVERED' } }),
      db.delivery.count({ where: { status: 'PICKED_UP' } }),
      db.delivery.count({
        where: {
          arrivalDate: {
            gte: startOfToday,
          },
        },
      }),
      db.delivery.count({
        where: {
          arrivalDate: {
            gte: startOfWeek,
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total,
        pending,
        delivered,
        pickedUp,
        todayCount,
        weekCount,
      },
    });
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
