import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

interface ResidentSession {
  apartmentId: string;
  condominiumId: string;
  apartmentNumber: string;
  apartmentBlock: string | null;
  residentName: string | null;
  residentEmail: string | null;
  condominiumName: string;
  isResident: boolean;
  loginAt: string;
}

async function getResidentSession(): Promise<ResidentSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('resident_session');

  if (!sessionCookie) {
    return null;
  }

  try {
    return JSON.parse(
      Buffer.from(sessionCookie.value, 'base64').toString('utf-8')
    );
  } catch (e) {
    return null;
  }
}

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
