import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractQRCode } from '@/lib/qrcode';
import { getResidentSession } from '@/lib/resident-jwt';
import { z } from 'zod';

const scanSchema = z.object({
  qrCode: z.string().min(1, 'QR Code é obrigatório'),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getResidentSession();

    if (!session) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = scanSchema.parse(body);

    // Extract the actual code (handles both JSON-encoded and raw codes)
    const qrCodeUnique = extractQRCode(validated.qrCode);

    if (!qrCodeUnique) {
      return NextResponse.json(
        { error: 'Código QR inválido' },
        { status: 400 }
      );
    }

    // Find delivery with this QR code
    const delivery = await prisma.delivery.findFirst({
      where: {
        qrCodeUnique,
        condominiumId: session.condominiumId,
        apartmentId: session.apartmentId,
      },
      include: {
        apartment: true,
      },
    });

    if (!delivery) {
      return NextResponse.json(
        { error: 'Entrega não encontrada para este QR Code' },
        { status: 404 }
      );
    }

    // Verify ownership (security check)
    if (delivery.apartmentId !== session.apartmentId) {
      return NextResponse.json(
        { error: 'Esta entrega não pertence ao seu apartamento' },
        { status: 403 }
      );
    }

    // Check status
    if (delivery.status === 'PICKED_UP') {
      return NextResponse.json(
        { error: 'Esta entrega já foi retirada anteriormente' },
        { status: 400 }
      );
    }

    // Update status to PICKED_UP using transaction for atomicity
    const now = new Date();
    const pickupTimeMinutes = Math.floor(
      (now.getTime() - new Date(delivery.arrivalDate).getTime()) / (1000 * 60)
    );

    const result = await prisma.$transaction(async (tx) => {
      // Update delivery status
      const updatedDelivery = await tx.delivery.update({
        where: { id: delivery.id, status: { not: 'PICKED_UP' } },
        data: {
          status: 'PICKED_UP',
          deliveryDate: now,
          deliveryTime: now.toTimeString().slice(0, 5),
        },
      });

      // Create history entry
      await tx.deliveryHistory.create({
        data: {
          deliveryId: delivery.id,
          previousStatus: delivery.status,
          newStatus: 'PICKED_UP',
          userType: 'RESIDENT',
          userId: session.apartmentId,
          notes: `Retirada confirmada pelo morador ${session.residentName || ''} via QR Code`,
        },
      });

      // Update resident stats for gamification
      await tx.residentStats.upsert({
        where: { apartmentId: session.apartmentId },
        create: {
          apartmentId: session.apartmentId,
          totalPickups: 1,
          fastestPickup: pickupTimeMinutes,
          avgPickupTime: pickupTimeMinutes,
          currentStreak: 1,
          longestStreak: 1,
          lastPickupDate: now,
        },
        update: {
          totalPickups: { increment: 1 },
          lastPickupDate: now,
          // Update fastest pickup if this one was faster
          fastestPickup: {
            set: pickupTimeMinutes,
          },
          // Update streak (picked up within 24 hours = streak continues)
          currentStreak: { increment: 1 },
        },
      });

      return updatedDelivery;
    });

    return NextResponse.json({
      success: true,
      message: 'Entrega validada com sucesso!',
      data: {
        trackingNumber: result.trackingNumber,
        status: result.status,
        pickupTimeMinutes,
      },
    });
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
      return NextResponse.json({ error: 'Retirada já registrada.' }, { status: 409 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error('Scan error:', error);
    return NextResponse.json(
      { error: 'Erro ao processar QR Code' },
      { status: 500 }
    );
  }
}
