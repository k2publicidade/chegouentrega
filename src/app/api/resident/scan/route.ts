import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { getResidentApiContext } from '@/lib/auth-api-context';
import { z } from 'zod';

const scanSchema = z.object({
    qrCode: z.string(),
});

export async function POST(request: NextRequest) {
    try {
        const context = await getResidentApiContext(request);

        if (!context) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const validated = scanSchema.parse(body);

        const db = createTenantPrisma(context.condominiumId);

        // Find delivery with this QR code
        const delivery = await db.delivery.findUnique({
            where: {
                qrCodeUnique: validated.qrCode,
            },
            include: {
                apartment: true
            }
        });

        if (!delivery) {
            return NextResponse.json(
                { error: 'Entrega não encontrada' },
                { status: 404 }
            );
        }

        // Verify ownership (security check)
        // The delivery must belong to the resident's apartment
        if (delivery.apartmentId !== context.apartmentId) {
            return NextResponse.json(
                { error: 'Esta entrega não pertence ao seu apartamento' },
                { status: 403 }
            );
        }

        // Check status
        if (delivery.status === 'PICKED_UP') {
            return NextResponse.json(
                { error: 'Entrega já foi retirada' },
                { status: 400 }
            );
        }

        // Update status to PICKED_UP
        const now = new Date();

        // We update using the context-aware db client
        const updatedDelivery = await db.delivery.update({
            where: { id: delivery.id },
            data: {
                status: 'PICKED_UP',
                deliveryDate: now,
                deliveryTime: now.toTimeString().slice(0, 5)
            }
        });

        // Create history entry
        // Note: We need to use `prisma.deliveryHistory` because `createTenantPrisma` might not include it in its query extension?
        // Wait, `createTenantPrisma` usually returns extended client that has all models but overrides specific ones.
        // However, `deliveryHistory` is NOT in the extension list of `createTenantPrisma`.
        // So it should be accessible normally via `db.deliveryHistory`.

        await db.deliveryHistory.create({
            data: {
                deliveryId: delivery.id,
                previousStatus: delivery.status,
                newStatus: 'PICKED_UP',
                userType: 'RESIDENT',
                userId: context.userId,
                notes: 'Retirada confirmada pelo morador via QR Code'
            }
        });

        return NextResponse.json({
            success: true,
            data: updatedDelivery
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
            { error: 'Failed to process scan' },
            { status: 500 }
        );
    }
}
