import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { extractQRCode, isValidQRCode } from '@/lib/qrcode';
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

const previewSchema = z.object({
  qrCode: z.string().min(1, 'QR Code e obrigatorio'),
});

/**
 * Preview endpoint - returns delivery info without marking as picked up
 * Used to show confirmation dialog before final validation
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getResidentSession();

    if (!session) {
      return NextResponse.json(
        { error: 'Nao autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = previewSchema.parse(body);

    // Extract the actual code
    const qrCodeUnique = extractQRCode(validated.qrCode);

    if (!qrCodeUnique) {
      return NextResponse.json(
        { error: 'Codigo QR invalido' },
        { status: 400 }
      );
    }

    if (!isValidQRCode(qrCodeUnique)) {
      return NextResponse.json(
        { error: 'Formato de codigo QR invalido' },
        { status: 400 }
      );
    }

    // Find delivery with this QR code
    const delivery = await prisma.delivery.findFirst({
      where: {
        qrCodeUnique: qrCodeUnique,
      },
      include: {
        apartment: {
          select: {
            number: true,
            block: true,
          },
        },
      },
    });

    if (!delivery) {
      return NextResponse.json(
        { error: 'Entrega nao encontrada para este QR Code' },
        { status: 404 }
      );
    }

    // Verify ownership (security check)
    if (delivery.apartmentId !== session.apartmentId) {
      return NextResponse.json(
        { error: 'Esta entrega nao pertence ao seu apartamento' },
        { status: 403 }
      );
    }

    // Check status
    if (delivery.status === 'PICKED_UP') {
      const pickedUpDate = delivery.deliveryDate
        ? new Date(delivery.deliveryDate).toLocaleDateString('pt-BR')
        : 'data desconhecida';
      return NextResponse.json(
        {
          error: `Esta entrega ja foi retirada em ${pickedUpDate}`,
          alreadyPickedUp: true
        },
        { status: 400 }
      );
    }

    // Return delivery preview data
    return NextResponse.json({
      success: true,
      data: {
        id: delivery.id,
        trackingNumber: delivery.trackingNumber,
        notes: delivery.notes,
        sizeType: delivery.sizeType,
        status: delivery.status,
        arrivalDate: delivery.arrivalDate,
        arrivalTime: delivery.arrivalTime,
        apartment: {
          number: delivery.apartment.number,
          block: delivery.apartment.block,
        },
        qrCodeUnique: qrCodeUnique,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error('Preview error:', error);
    return NextResponse.json(
      { error: 'Erro ao processar QR Code' },
      { status: 500 }
    );
  }
}
