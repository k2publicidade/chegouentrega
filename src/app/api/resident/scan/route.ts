import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { extractQRCode } from '@/lib/qrcode';
import { z } from 'zod';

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
        qrCodeUnique: qrCodeUnique,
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

    // Update status to PICKED_UP
    const now = new Date();

    const updatedDelivery = await prisma.delivery.update({
      where: { id: delivery.id },
      data: {
        status: 'PICKED_UP',
        deliveryDate: now,
        deliveryTime: now.toTimeString().slice(0, 5),
      },
    });

    // Create history entry
    await prisma.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: delivery.status,
        newStatus: 'PICKED_UP',
        userType: 'RESIDENT',
        userId: session.apartmentId,
        notes: `Retirada confirmada pelo morador ${session.residentName || ''} via QR Code`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Entrega validada com sucesso!',
      data: {
        trackingNumber: updatedDelivery.trackingNumber,
        status: updatedDelivery.status,
      },
    });
  } catch (error) {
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
