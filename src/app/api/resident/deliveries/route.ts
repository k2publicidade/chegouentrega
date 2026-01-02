import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';

/**
 * GET /api/resident/deliveries
 * Fetch all deliveries for the authenticated resident's apartment
 */
export async function GET(request: NextRequest) {
  try {
    const condominiumId = request.headers.get('x-condominium-id');
    const apartmentId = request.headers.get('x-apartment-id');
    const userRole = request.headers.get('x-user-role');

    // Verify authentication and authorization
    if (!condominiumId || !apartmentId || userRole !== 'RESIDENT') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(condominiumId);

    // Fetch deliveries for the resident's apartment
    const deliveries = await db.delivery.findMany({
      where: {
        apartmentId: apartmentId,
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
