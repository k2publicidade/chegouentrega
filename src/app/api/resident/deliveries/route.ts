import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { getResidentApiContext } from '@/lib/auth-api-context';

/**
 * GET /api/resident/deliveries
 * Fetch all deliveries for the authenticated resident's apartment
 */
export async function GET(request: NextRequest) {
  try {
    const context = await getResidentApiContext(request);

    if (!context) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

    const deliveries = await db.delivery.findMany({
      where: {
        apartmentId: context.apartmentId,
      },
      orderBy: {
        arrivalDate: 'desc',
      },
      select: {
        id: true,
        trackingNumber: true,
        status: true,
        sizeType: true,
        arrivalDate: true,
        arrivalTime: true,
        deliveryDate: true,
        deliveryTime: true,
        notes: true,
      },
    });

    return NextResponse.json({
      deliveries,
      total: deliveries.length,
    });
  } catch (error) {
    console.error('Error fetching resident deliveries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch deliveries' },
      { status: 500 }
    );
  }
}
