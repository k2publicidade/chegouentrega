import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminApiContext } from '@/lib/auth-api-context';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Get the delivery with apartment info
    const delivery = await prisma.delivery.findFirst({
      where: {
        id,
        condominiumId: context.condominiumId,
      },
      include: {
        apartment: true,
        condominium: true,
      },
    });

    if (!delivery) {
      return NextResponse.json(
        { success: false, error: 'Entrega não encontrada' },
        { status: 404 }
      );
    }

    // Check if apartment has email
    if (!delivery.apartment.residentEmail) {
      return NextResponse.json(
        { success: false, error: 'Este apartamento não possui email cadastrado' },
        { status: 400 }
      );
    }

    // Check if apartment has access code
    if (!delivery.apartment.accessCode) {
      return NextResponse.json(
        { success: false, error: 'Este apartamento não possui código de acesso' },
        { status: 400 }
      );
    }

    // Check delivery status
    if (delivery.status === 'PICKED_UP') {
      return NextResponse.json(
        { success: false, error: 'Esta entrega já foi retirada' },
        { status: 400 }
      );
    }

    const sizeLabels: Record<string, string> = {
      SMALL: 'Pequeno',
      MEDIUM: 'Médio',
      LARGE: 'Grande',
      EXTRA_LARGE: 'Extra Grande',
    };

    // Send notification email (dynamic import to prevent build-time analysis)
    const { sendDeliveryNotification } = await import('@/lib/email');
    await sendDeliveryNotification({
      to: delivery.apartment.residentEmail,
      residentName: delivery.apartment.residentName || 'Morador',
      apartmentNumber: delivery.apartment.number,
      apartmentBlock: delivery.apartment.block || undefined,
      trackingNumber: delivery.trackingNumber,
      accessCode: delivery.apartment.accessCode,
      arrivalDate: format(new Date(delivery.arrivalDate), 'dd/MM/yyyy', { locale: ptBR }),
      arrivalTime: delivery.arrivalTime,
      sizeType: sizeLabels[delivery.sizeType] || delivery.sizeType,
      condominiumName: delivery.condominium.name,
    });

    // Log the notification
    await prisma.deliveryHistory.create({
      data: {
        deliveryId: delivery.id,
        previousStatus: delivery.status,
        newStatus: delivery.status,
        userType: 'ADMIN',
        userId: context.userId,
        notes: `Lembrete de entrega enviado por email para ${delivery.apartment.residentEmail}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Email enviado com sucesso para ${delivery.apartment.residentEmail}`,
    });
  } catch (error) {
    console.error('Notify error:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao enviar notificação' },
      { status: 500 }
    );
  }
}
