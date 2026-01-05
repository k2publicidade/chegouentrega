import { NextRequest, NextResponse } from 'next/server';
import { getAdminApiContext } from '@/lib/auth-api-context';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import type {
  DeliverySearchResult,
  ApartmentSearchResult,
  AdminSearchResult,
  AdminSearchType,
} from '@/types/search';

// GET /admin/api/search - Search for admin panel (tenant-scoped)
export async function GET(request: NextRequest) {
  const startTime = performance.now();

  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const type = (searchParams.get('type') || 'all') as AdminSearchType;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50);

    if (query.length < 2) {
      return NextResponse.json({
        success: true,
        query,
        type,
        results: {
          deliveries: [],
          apartments: [],
          admins: [],
        },
        total: 0,
        executionTime: 0,
      });
    }

    const db = createTenantPrisma(context.condominiumId);
    const results: {
      deliveries: DeliverySearchResult[];
      apartments: ApartmentSearchResult[];
      admins: AdminSearchResult[];
    } = {
      deliveries: [],
      apartments: [],
      admins: [],
    };

    // Search deliveries (tenant-scoped)
    if (type === 'all' || type === 'deliveries') {
      const deliveries = await db.delivery.findMany({
        where: {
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

    // Search apartments (tenant-scoped)
    if (type === 'all' || type === 'apartments') {
      const apartments = await db.apartment.findMany({
        where: {
          OR: [
            { number: { contains: query, mode: 'insensitive' } },
            { block: { contains: query, mode: 'insensitive' } },
            { residentName: { contains: query, mode: 'insensitive' } },
            { residentEmail: { contains: query, mode: 'insensitive' } },
            { residentPhone: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { number: 'asc' },
      });

      results.apartments = apartments.map((a) => ({
        id: a.id,
        number: a.number,
        block: a.block,
        residentName: a.residentName,
        residentEmail: a.residentEmail,
        residentPhone: a.residentPhone,
        active: a.active,
        _type: 'apartment' as const,
      }));
    }

    // Search admins (same condominium)
    if (type === 'all' || type === 'admins') {
      const admins = await prisma.administrator.findMany({
        where: {
          condominiumId: context.condominiumId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { name: 'asc' },
      });

      results.admins = admins.map((a) => ({
        id: a.id,
        name: a.name,
        email: a.email,
        active: a.active,
        _type: 'admin' as const,
      }));
    }

    const total =
      results.deliveries.length +
      results.apartments.length +
      results.admins.length;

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
    console.error('Admin search error:', error);
    return NextResponse.json(
      { success: false, error: 'Search failed' },
      { status: 500 }
    );
  }
}
