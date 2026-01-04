import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getResidentSession } from '@/lib/resident-jwt';

/**
 * GET /api/resident/deliveries
 * Fetch all deliveries for the authenticated resident's apartment
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getResidentSession();

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const deliveries = await prisma.delivery.findMany({
      where: {
        apartmentId: session.apartmentId,
        condominiumId: session.condominiumId,
      },
      orderBy: {
        arrivalDate: 'desc',
      },
      select: {
        id: true,
        trackingNumber: true,
        orderNumber: true,
        status: true,
        sizeType: true,
        arrivalDate: true,
        arrivalTime: true,
        deliveryDate: true,
        deliveryTime: true,
        notes: true,
        qrCodeUnique: true,
      },
    });

    return NextResponse.json({
      success: true,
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
