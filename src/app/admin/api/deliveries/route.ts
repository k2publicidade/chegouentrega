import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma, prisma } from '@/lib/prisma';
import { deliverySchema } from '@/lib/validators';
import { generateUniqueQRCode, generateQRCodeImage } from '@/lib/qrcode';
import { z } from 'zod';
import { getAdminApiContext } from '@/lib/auth-api-context';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { canCreateDelivery } from '@/lib/subscription-limits';
import { trackDeliveryCreated } from '@/services/usage-tracking-service';

// Force dynamic rendering - don't pre-render during build
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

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
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100); // Max 100
    const skip = (page - 1) * limit;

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

    // Execute count and findMany in parallel for better performance
    const [total, deliveries] = await Promise.all([
      db.delivery.count({ where }),
      db.delivery.findMany({
        where,
        include: {
          apartment: true,
        },
        orderBy: { arrivalDate: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: deliveries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: skip + deliveries.length < total,
      },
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

    // Check subscription limits
    const limitCheck = await canCreateDelivery(context.condominiumId);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: limitCheck.message || 'Limite de entregas atingido',
          code: 'LIMIT_REACHED',
          limitInfo: {
            current: limitCheck.current,
            limit: limitCheck.limit,
            status: limitCheck.status,
          },
        },
        { status: 402 } // 402 Payment Required
      );
    }

    const db = createTenantPrisma(context.condominiumId);

    const apartment = await db.apartment.findFirst({
      where: { id: validated.apartmentId, active: true },
      select: { id: true },
    });
    if (!apartment) {
      return NextResponse.json({ success: false, error: 'Apartamento não encontrado' }, { status: 404 });
    }

    const qrCodeUnique = await generateUniqueQRCode();

    const qrCodeImage = await generateQRCodeImage(qrCodeUnique);
    const delivery = await prisma.$transaction(async tx => {
      const created = await tx.delivery.create({
        data: {
          condominiumId: context.condominiumId,
          apartmentId: validated.apartmentId,
          trackingNumber: validated.trackingNumber,
          orderNumber: validated.orderNumber || null,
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

      await tx.deliveryHistory.create({
        data: {
          deliveryId: created.id,
          previousStatus: 'PENDING',
          newStatus: 'PENDING',
          userType: 'ADMIN',
          userId: context.userId,
          notes: 'Entrega registrada no sistema',
        },
      });

      return created;
    });

    // A saved delivery remains valid even if the mail provider rejects the message.
    let notification = 'no_address';
    if (delivery.apartment.residentEmail && delivery.apartment.accessCode) {
      try {
        // Get condominium info using standard prisma client
        const condominium = await prisma.condominium.findUnique({
          where: { id: context.condominiumId },
          include: { settings: { select: { notifyResidentOnArrival: true } } },
        });

        if (condominium?.settings?.notifyResidentOnArrival === false) {
          notification = 'disabled';
        } else {
          const sizeLabels: Record<string, string> = {
            SMALL: 'Pequeno',
            MEDIUM: 'Médio',
            LARGE: 'Grande',
            EXTRA_LARGE: 'Extra Grande',
          };

          // Dynamic import to prevent build-time analysis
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
            condominiumName: condominium?.name || 'Condomínio',
          });

          notification = 'accepted';
        }
      } catch {
        notification = 'failed';
        console.error('Falha no aviso de chegada pelo Resend.');
      }
      if (notification !== 'disabled') {
        await prisma.deliveryHistory.create({
          data: {
            deliveryId: delivery.id, previousStatus: 'PENDING', newStatus: 'PENDING',
            userType: 'ADMIN', userId: context.userId,
            notes: notification === 'accepted' ? 'Aviso aceito pelo Resend para envio.' :
              'Aviso por e-mail não enviado. Avise o morador e tente reenviar.',
          },
        }).catch(() => console.error('Não foi possível registrar o resultado do aviso.'));
      }
    }

    // Track delivery creation for usage statistics
    await trackDeliveryCreated(context.condominiumId);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...delivery,
          qrCodeImage,
          notification,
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
