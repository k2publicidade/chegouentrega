import { NextRequest, NextResponse } from 'next/server';
import { getResidentApiContext } from '@/lib/auth-api-context';
import { prisma } from '@/lib/prisma';
import type {
  DeliverySearchResult,
  ResidentSearchType,
} from '@/types/search';

// GET /api/resident/search - Search for resident panel (apartment-scoped)
export async function GET(request: NextRequest) {
  const startTime = performance.now();

  try {
    const context = await getResidentApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const type = (searchParams.get('type') || 'all') as ResidentSearchType;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);

    if (query.length < 2) {
      return NextResponse.json({
        success: true,
        query,
        type,
        results: {
          deliveries: [],
        },
        total: 0,
        executionTime: 0,
      });
    }

    const results: {
      deliveries: DeliverySearchResult[];
    } = {
      deliveries: [],
    };

    // Search deliveries (apartment-scoped)
    if (type === 'all' || type === 'deliveries') {
      const deliveries = await prisma.delivery.findMany({
        where: {
          apartmentId: context.apartmentId, // Only this resident's apartment
          OR: [
            { trackingNumber: { contains: query, mode: 'insensitive' } },
            { orderNumber: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          apartment: {
            select: {
              number: true,
              block: true,
              residentName: true,
            },
          },
        },
        take: limit,
        orderBy: { arrivalDate: 'desc' },
      });

      results.deliveries = deliveries.map((d) => ({
        id: d.id,
        trackingNumber: d.trackingNumber,
        orderNumber: d.orderNumber,
        status: d.status,
        arrivalDate: d.arrivalDate,
        apartmentNumber: d.apartment.number,
        apartmentBlock: d.apartment.block,
        residentName: d.apartment.residentName,
        _type: 'delivery' as const,
      }));
    }

    const total = results.deliveries.length;
    const executionTime = Math.round(performance.now() - startTime);

    return NextResponse.json({
      success: true,
      query,
      type,
      results,
      total,
      executionTime,
    });
  } catch (error) {
    console.error('Resident search error:', error);
    return NextResponse.json(
      { success: false, error: 'Search failed' },
      { status: 500 }
    );
  }
}
