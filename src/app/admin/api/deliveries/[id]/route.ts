import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { generateQRCodeImage } from '@/lib/qrcode';
import { z } from 'zod';
import type { DeliveryStatus } from '@prisma/client';

interface RouteContext {
  params: {
    id: string;
  };
}

// Schema for status update
const statusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'DELIVERED', 'PICKED_UP']),
});

export async function GET(request: NextRequest, { params }: RouteContext) {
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

    // Fetch delivery with apartment and history
    const delivery = await db.delivery.findUnique({
      where: { id: params.id },
      include: {
        apartment: true,
        history: {
          orderBy: { changeDate: 'desc' },
        },
      },
    });

    if (!delivery) {
      return NextResponse.json(
        { success: false, error: 'Entrega não encontrada' },
        { status: 404 }
      );
    }

    // Generate QR code image
    const qrCodeImage = await generateQRCodeImage(delivery.qrCodeUnique);

    return NextResponse.json({
      success: true,
      data: {
        ...delivery,
        qrCodeImage,
      },
    });
  } catch (error) {
    console.error('Delivery GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch delivery' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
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
    const validated = statusUpdateSchema.parse(body);

    // Create tenant-scoped Prisma client
    const db = createTenantPrisma(condominiumId);

    // Fetch current delivery to get current status
    const currentDelivery = await db.delivery.findUnique({
      where: { id: params.id },
    });

    if (!currentDelivery) {
      return NextResponse.json(
        { success: false, error: 'Entrega não encontrada' },
        { status: 404 }
      );
    }

    // Validate status transition
    const validTransitions: Record<DeliveryStatus, DeliveryStatus[]> = {
      PENDING: ['DELIVERED'],
      DELIVERED: ['PICKED_UP'],
      PICKED_UP: [],
    };

    const allowedNextStatuses = validTransitions[currentDelivery.status];
    if (!allowedNextStatuses.includes(validated.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Transição inválida de ${currentDelivery.status} para ${validated.status}`,
        },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData: any = {
      status: validated.status,
    };

    // Set delivery date/time when transitioning to DELIVERED or PICKED_UP
    if (validated.status === 'DELIVERED' || validated.status === 'PICKED_UP') {
      const now = new Date();
      updateData.deliveryDate = now;
      updateData.deliveryTime = now.toTimeString().slice(0, 5); // HH:mm
    }

    // Update delivery
    const delivery = await db.delivery.update({
      where: { id: params.id },
      data: updateData,
      include: {
        apartment: true,
      },
    });

    // Create delivery history record
    await db.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: currentDelivery.status,
        newStatus: validated.status,
        userType: 'ADMIN',
        userId,
        notes: `Status alterado de ${currentDelivery.status} para ${validated.status}`,
      },
    });

    return NextResponse.json({
      success: true,
      data: delivery,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Delivery PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update delivery' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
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

    // Delete delivery (cascade deletes history)
    await db.delivery.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Delivery DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete delivery' },
      { status: 500 }
    );
  }
}
