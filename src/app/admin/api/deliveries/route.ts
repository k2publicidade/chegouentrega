import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { deliverySchema } from '@/lib/validators';
import { generateUniqueQRCode, generateQRCodeImage } from '@/lib/qrcode';
import { z } from 'zod';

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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    // Build where clause
    const where: any = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { trackingNumber: { contains: search, mode: 'insensitive' } },
        {
          apartment: {
            OR: [
              { number: { contains: search, mode: 'insensitive' } },
              { residentName: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    // Fetch deliveries with apartment data
    const deliveries = await db.delivery.findMany({
      where,
      include: {
        apartment: true,
      },
      orderBy: { arrivalDate: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    console.error('Deliveries GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch deliveries' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Extract condominium ID and user ID from middleware-injected headers
    const condominiumId = request.headers.get('x-condominium-id');
    const userId = request.headers.get('x-user-id');

    if (!condominiumId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validated = deliverySchema.parse(body);

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Generate unique QR code
    const qrCodeUnique = await generateUniqueQRCode();

    // Create delivery with status PENDING
    const delivery = await db.delivery.create({
      data: {
        condominiumId, // Explicitly set even though it's auto-injected by tenant-scoped Prisma
        apartmentId: validated.apartmentId,
        trackingNumber: validated.trackingNumber,
        qrCodeUnique,
        sizeType: validated.sizeType,
        arrivalDate: new Date(validated.arrivalDate),
        arrivalTime: validated.arrivalTime,
        notes: validated.notes || null,
        status: 'PENDING',
      },
      include: {
        apartment: true,
      },
    });

    // Create delivery history record
    await db.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: 'PENDING',
        newStatus: 'PENDING',
        userType: 'ADMIN',
        userId,
        notes: 'Entrega registrada no sistema',
      },
    });

    // Generate QR code image
    const qrCodeImage = await generateQRCodeImage(qrCodeUnique);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...delivery,
          qrCodeImage,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Deliveries POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create delivery' },
      { status: 500 }
    );
  }
}
