import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { deliverySchema } from '@/lib/validators';
import { generateUniqueQRCode, generateQRCodeImage } from '@/lib/qrcode';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';

export async function GET(request: NextRequest) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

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
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = deliverySchema.parse(body);

    const db = createTenantPrisma(context.condominiumId);

    const qrCodeUnique = await generateUniqueQRCode();

    const delivery = await db.delivery.create({
      data: {
        condominiumId: context.condominiumId,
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

    await db.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: 'PENDING',
        newStatus: 'PENDING',
        userType: 'ADMIN',
        userId: context.userId,
        notes: 'Entrega registrada no sistema',
      },
    });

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
