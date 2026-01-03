import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { generateQRCodeImage } from '@/lib/qrcode';
import { z } from 'zod';
import type { DeliveryStatus } from '@prisma/client';
import { getAdminApiContext } from '@/lib/auth-api-context';

interface RouteContext {
  params: {
    id: string;
  };
}

const statusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'DELIVERED', 'PICKED_UP']),
});

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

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
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = statusUpdateSchema.parse(body);

    const db = createTenantPrisma(context.condominiumId);

    const currentDelivery = await db.delivery.findUnique({
      where: { id: params.id },
    });

    if (!currentDelivery) {
      return NextResponse.json(
        { success: false, error: 'Entrega não encontrada' },
        { status: 404 }
      );
    }

    const validTransitions: Record<DeliveryStatus, DeliveryStatus[]> = {
      PENDING: ['DELIVERED', 'PICKED_UP'],
      DELIVERED: ['PICKED_UP', 'PENDING'],
      PICKED_UP: ['DELIVERED'],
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

    const updateData: any = {
      status: validated.status,
    };

    if (validated.status === 'DELIVERED' || validated.status === 'PICKED_UP') {
      const now = new Date();
      updateData.deliveryDate = now;
      updateData.deliveryTime = now.toTimeString().slice(0, 5);
    }

    const delivery = await db.delivery.update({
      where: { id: params.id },
      data: updateData,
      include: {
        apartment: true,
      },
    });

    await db.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: currentDelivery.status,
        newStatus: validated.status,
        userType: 'ADMIN',
        userId: context.userId,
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
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const db = createTenantPrisma(context.condominiumId);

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
